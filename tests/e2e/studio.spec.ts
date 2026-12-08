import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const MUSEUM_RUNTIME_REQUEST =
  /three(\.module)?\.js|museum\.glb|\/museum\/architecture\/|components\/astra|awakening|lightmap/i;
const STUDIO_ENTRANCE_REQUEST = /\/studio\/artwork\/studio-entrance-/i;
const STUDIO_RENDERER_ASSET = /\/studio\/immersive\//i;
const ANY_STUDIO_ARTWORK_REQUEST = /\/studio\/artwork\//i;

function trackPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    if (/_rsc=.*(access control checks|cancelled|Load failed)/.test(e.message))
      return;
    errors.push(e.message);
  });
  return errors;
}

async function expectNoOverflow(page: Page) {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.clientWidth + 1);
}

async function settleMuseum(page: Page) {
  const museum = page.locator("[data-astra]");
  await expect(museum).toHaveAttribute("data-state", /ready|fallback/, {
    timeout: 60000,
  });
  await expect(page.locator("[data-awakening]")).toHaveCount(0, {
    timeout: 30000,
  });
  return (await museum.getAttribute("data-state")) as "ready" | "fallback";
}

test.describe("The Private Studio & Museum Integration (BILLY v1.1.0 — STUDIO-03C)", () => {
  test("direct entry isolates runtime completely from Three.js, Museum 3D assets, and portal transition artwork", async ({
    browser,
    baseURL,
  }) => {
    for (const locale of ["en", "vi"] as const) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      const page = await context.newPage();
      const errors = trackPageErrors(page);
      const leakedRequests: string[] = [];

      page.on("request", (req) => {
        if (
          MUSEUM_RUNTIME_REQUEST.test(req.url()) ||
          STUDIO_ENTRANCE_REQUEST.test(req.url()) ||
          STUDIO_RENDERER_ASSET.test(req.url())
        ) {
          leakedRequests.push(req.url());
        }
      });

      const response = await page.goto(`${baseURL}/${locale}/work-with-me`, {
        waitUntil: "networkidle",
      });
      expect(response?.status()).toBe(200);

      await expect(page.locator("canvas")).toHaveCount(0);
      await expect(page.locator("[data-astra]")).toHaveCount(0);
      await expect(page.locator("[data-awakening]")).toHaveCount(0);
      await expect(page.locator("[data-studio-portal]")).toHaveCount(0);
      expect(leakedRequests).toEqual([]);
      expect(errors).toEqual([]);

      const heroImgLoaded = await page.evaluate(() => {
        const img = document.querySelector<HTMLImageElement>(
          "#invitation picture img",
        );
        return Boolean(img && img.complete && img.naturalWidth > 0);
      });
      expect(heroImgLoaded).toBe(true);

      await context.close();
    }
  });

  test("Museum initial entry exposes commercial navigation without preloading Studio artwork", async ({
    page,
  }) => {
    const errors = trackPageErrors(page);
    const studioRequests: string[] = [];
    page.on("request", (req) => {
      if (
        ANY_STUDIO_ARTWORK_REQUEST.test(req.url()) ||
        STUDIO_RENDERER_ASSET.test(req.url())
      ) {
        studioRequests.push(req.url());
      }
    });

    await page.goto("/en", { waitUntil: "domcontentloaded" });
    await settleMuseum(page);

    const navLink = page.locator("[data-museum-studio-nav]");
    await expect(navLink).toBeVisible();
    await expect(navLink).toHaveAttribute("href", "/en/work-with-me");
    expect(studioRequests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("Maker invitation crosses the Cinematic Portal into Studio, restores Maker on return, and survives repeated journeys", async ({
    page,
    isMobile,
  }) => {
    test.skip(
      isMobile,
      "Full WebGL Maker portal round-trip runs on desktop engines",
    );
    const errors = trackPageErrors(page);

    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const state = await settleMuseum(page);

    if (state === "ready") {
      // Navigate to Chapter 05 — The Maker
      const chapters = page.locator('[data-astra] nav button[aria-label^="0"]');
      await expect(chapters).toHaveCount(5);
      await chapters.nth(4).click();
      await expect(page.locator("[data-astra]")).toHaveAttribute(
        "data-beat",
        "7",
        { timeout: 20000 },
      );

      // Maker preserves direct mailto contact alongside the new Studio invitation
      await expect(
        page.locator('[data-astra] a[href^="mailto:"]').first(),
      ).toBeVisible();
      const portalTrigger = page.locator(
        '[data-studio-portal-trigger="maker"]',
      );
      await expect(portalTrigger).toBeVisible();

      const geometry = "**/studio/immersive/*/studio.glb";
      let resumeLoad = () => {};
      const waiting = new Promise<void>((resolve) => {
        resumeLoad = resolve;
      });
      await page.route(geometry, async (route) => {
        await waiting;
        await route.continue();
      });
      // The route and Maker handoff can exchange ownership as soon as navigation commits.
      await portalTrigger.click();
      await expect(page).toHaveURL(/\/en\/studio$/, { timeout: 15000 });
      await expect(
        page.locator('[data-studio-threshold="preparing"]'),
      ).toBeVisible();
      resumeLoad();
      await expect(page.locator("[data-studio-portal]")).toHaveCount(0, {
        timeout: 8000,
      });
      // Museum runtime must be unmounted behind Studio
      await expect(page.locator("[data-astra]")).toHaveCount(0);

      // Return to Museum restores The Maker (beat 7)
      await page
        .locator('[data-immersive-studio] header a[href="/en"]')
        .click();
      await expect(page).toHaveURL(/\/en$/, { timeout: 15000 });
      await settleMuseum(page);
      await expect(page.locator("[data-astra]")).toHaveAttribute(
        "data-beat",
        "7",
        { timeout: 15000 },
      );

      // Second repeated round-trip via header commercial link
      await page.locator("[data-museum-studio-nav]").click();
      await expect(page).toHaveURL(/\/en\/work-with-me$/, { timeout: 15000 });
      await expect(page.locator("canvas")).toHaveCount(0);
      await page.goBack();
      await expect(page).toHaveURL(/\/en$/, { timeout: 15000 });
      await settleMuseum(page);
      await expect(page.locator("[data-astra]")).toHaveAttribute(
        "data-beat",
        "7",
      );
      await page.goForward();
      await expect(page).toHaveURL(/\/en\/work-with-me$/, { timeout: 15000 });
      await expect(
        page.locator("[data-astra], [data-studio-portal], canvas"),
      ).toHaveCount(0);
    } else {
      // Fallback (no WebGL): readable Archive Maker invitation still crosses cleanly
      const archiveInvite = page.locator(
        '[data-archive-studio-invite] a[href="/en/studio"]',
      );
      await expect(archiveInvite).toBeVisible();
      await archiveInvite.click();
      await expect(page).toHaveURL(/\/en\/studio$/);
    }

    expect(errors).toEqual([]);
  });

  test("Maker handoff respects reduced motion and needs no static entrance image", async ({
    browser,
    baseURL,
    isMobile,
  }) => {
    test.skip(isMobile, "Portal fallback checks run on desktop engines");

    // 1. Reduced-motion: navigates immediately with zero portal overlay
    {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();
      await page.goto(`${baseURL}/en`, { waitUntil: "domcontentloaded" });
      const state = await settleMuseum(page);
      if (state === "ready") {
        await page
          .locator('[data-astra] nav button[aria-label^="0"]')
          .nth(4)
          .click();
        await expect(page.locator("[data-astra]")).toHaveAttribute(
          "data-beat",
          "7",
        );
        await page.locator('[data-studio-portal-trigger="maker"]').click();
        await expect(page.locator("[data-studio-portal]")).toHaveCount(0);
        await expect(page).toHaveURL(/\/en\/studio$/, { timeout: 15000 });
      }
      await ctx.close();
    }

    // 2. The threshold is drawn from inline SVG. The former R01 placeholder is unnecessary.
    {
      const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      const page = await ctx.newPage();
      const entranceImages: string[] = [];
      page.on("request", (request) => {
        if (
          request.resourceType() === "image" &&
          request.url().includes("studio-entrance")
        )
          entranceImages.push(request.url());
      });
      await page.goto(`${baseURL}/en`, { waitUntil: "domcontentloaded" });
      const state = await settleMuseum(page);
      if (state === "ready") {
        await page
          .locator('[data-astra] nav button[aria-label^="0"]')
          .nth(4)
          .click();
        await expect(page.locator("[data-astra]")).toHaveAttribute(
          "data-beat",
          "7",
        );
        await page.locator('[data-studio-portal-trigger="maker"]').click();
        await expect(page).toHaveURL(/\/en\/studio$/, { timeout: 15000 });
        await expect(page.locator("[data-studio-portal]")).toHaveCount(0, {
          timeout: 8000,
        });
        expect(entranceImages).toEqual([]);
      }
      await ctx.close();
    }
  });

  test("progressive disclosure, deep links, bilingual switching, and contextual Solution & Case-Study inquiry all work seamlessly", async ({
    page,
  }) => {
    const errors = trackPageErrors(page);
    await page.goto("/en/work-with-me", { waitUntil: "networkidle" });

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Every built world begins with a conversation.",
    );
    await expect(page.locator("[data-studio-solution]")).toHaveCount(5);
    await expect(page.locator("[data-studio-method-stage]")).toHaveCount(5);
    await expect(page.locator("[data-studio-engagement]")).toHaveCount(3);
    await expect(page.locator("[data-studio-evidence-state]")).toHaveAttribute(
      "data-studio-evidence-state",
      "ready",
    );

    // All 5 solutions start collapsed by default (Level 1 scannable, Level 2 in SSR HTML)
    const openSolutionsCount = await page
      .locator("details[data-solution-details][open]")
      .count();
    expect(openSolutionsCount).toBe(0);

    // Expand Solution 02 -> click "Discuss this direction" -> pre-selects composer topic
    const sol2Details = page.locator(
      'details[data-solution-details="business-operations-automation"]',
    );
    await sol2Details.locator("> summary").click();
    await expect(sol2Details).toHaveAttribute("open", "");
    await sol2Details
      .locator('a[data-solution-inquiry="business-operations-automation"]')
      .click();
    await expect(
      page.locator("[data-studio-composer] select").first(),
    ).toHaveValue("Business Operations & Automation");
    const mailtoHref = await page
      .locator("[data-studio-composer] [data-studio-mailto]")
      .getAttribute("href");
    expect(decodeURIComponent(mailtoHref!)).toContain(
      "Business Operations & Automation",
    );

    // Method stage progressive disclosure expands cleanly
    const discoverRationale = page.locator(
      'details[data-method-rationale="discover"]',
    );
    await discoverRationale.locator("> summary").click();
    await expect(discoverRationale).toHaveAttribute("open", "");

    // Deep link to a collapsed solution automatically opens its Level 2 details
    await page.goto("/en/work-with-me#solution-custom-software-platforms", {
      waitUntil: "networkidle",
    });
    await expect(
      page.locator(
        'details[data-solution-details="custom-software-platforms"]',
      ),
    ).toHaveAttribute("open", "");

    // Language switch preserves /work-with-me context
    await page.locator("[data-studio-locale-switch]").click();
    await expect(page).toHaveURL(/\/vi\/work-with-me$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Mỗi thế giới được kiến tạo đều bắt đầu từ một cuộc trò chuyện.",
    );

    // Contextual Case Study -> Studio inquiry pre-fills both topic & reference work
    await page.goto("/en/work/freight-operations", {
      waitUntil: "networkidle",
    });
    await page.locator("[data-case-studio-cta]").click();
    await expect(page).toHaveURL(
      /\/en\/work-with-me\?topic=business-operations-automation&ref=freight-operations#conversation/,
    );
    await expect(
      page.locator("[data-studio-composer] select").first(),
    ).toHaveValue("Business Operations & Automation");
    await expect(
      page.locator("[data-studio-composer] textarea").first(),
    ).toHaveValue(/Freight Operations Platform/);
    await expect(page.locator("[data-studio-prefill-note]")).toBeVisible();

    // Visitor can freely change the pre-selected focus and model
    await page.locator("[data-studio-composer] select").first().selectOption({
      label: "Custom Software Platforms",
    });
    await expect(
      page.locator("[data-studio-composer] select").first(),
    ).toHaveValue("Custom Software Platforms");
    expect(errors).toEqual([]);
  });

  test("meets automated WCAG 2.1 AA axe checks (collapsed & expanded), keyboard operation, and reduced-motion support", async ({
    page,
    browserName,
    isMobile,
  }) => {
    const errors = trackPageErrors(page);
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const locale of ["en", "vi"] as const) {
      await page.goto(`/${locale}/work-with-me`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);

      // Default collapsed state
      const axeDefault = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        axeDefault.violations.filter(
          (v) => v.impact === "critical" || v.impact === "serious",
        ),
        `/${locale}/work-with-me (default) axe violations: ${axeDefault.violations.map((v) => v.id).join(", ")}`,
      ).toEqual([]);

      // Expanded Solution + Method disclosure state
      await page
        .locator(
          'details[data-solution-details="digital-brand-experiences"] > summary',
        )
        .click();
      await page
        .locator('details[data-method-rationale="discover"] > summary')
        .click();
      const axeExpanded = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        axeExpanded.violations.filter(
          (v) => v.impact === "critical" || v.impact === "serious",
        ),
        `/${locale}/work-with-me (expanded) axe violations: ${axeExpanded.violations.map((v) => v.id).join(", ")}`,
      ).toEqual([]);
    }

    if (!isMobile) {
      await page.goto("/en/work-with-me", { waitUntil: "networkidle" });
      if (browserName !== "webkit") {
        await page.keyboard.press("Tab");
        await expect(page.locator('a[href="#studio-main"]')).toBeFocused();
      }
      const firstToggle = page.locator(
        'details[data-solution-details="digital-brand-experiences"] > summary',
      );
      await firstToggle.focus();
      await page.keyboard.press("Enter");
      await expect(
        page.locator(
          'details[data-solution-details="digital-brand-experiences"]',
        ),
      ).toHaveAttribute("open", "");
    }
    expect(errors).toEqual([]);
  });

  test("remains completely readable, expandable, and navigable with JavaScript disabled", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();

    // Museum -> Studio link works cleanly with JS disabled
    await page.goto(`${baseURL}/vi`, { waitUntil: "domcontentloaded" });
    await page.locator("[data-museum-studio-nav]").click();
    await expect(page).toHaveURL(/\/vi\/work-with-me$/);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Mỗi thế giới được kiến tạo đều bắt đầu từ một cuộc trò chuyện.",
    );
    await expect(page.locator("[data-studio-solution]")).toHaveCount(5);

    // Native <details> Progressive Disclosure works with zero JavaScript
    const solDetails = page.locator(
      'details[data-solution-details="digital-brand-experiences"]',
    );
    await solDetails.locator("> summary").click();
    await expect(solDetails).toHaveAttribute("open", "");

    await expect(
      page.locator("[data-studio-composer] [data-studio-mailto]"),
    ).toHaveAttribute("href", /^mailto:tranbao64416@gmail\.com\?subject=/);

    // Native <details> mobile menu works with zero JavaScript
    await page.locator("header details summary").click();
    await expect(page.locator("header details")).toHaveAttribute("open", "");

    await expectNoOverflow(page);
    await context.close();
  });

  test("maintains zero horizontal overflow and above-the-fold CTA across responsive & short-mobile viewports", async ({
    browser,
    baseURL,
    isMobile,
  }) => {
    test.skip(
      isMobile,
      "multi-viewport matrix runs on desktop browser projects",
    );
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
      { width: 768, height: 1024 },
      { width: 667, height: 375 },
      { width: 430, height: 932 },
      { width: 390, height: 844 },
      { width: 375, height: 667 },
      { width: 320, height: 568 },
    ];

    for (const locale of ["en", "vi"] as const) {
      for (const vp of viewports) {
        const context = await browser.newContext({ viewport: vp });
        const page = await context.newPage();
        await page.goto(`${baseURL}/${locale}/work-with-me`, {
          waitUntil: "networkidle",
        });
        await page.evaluate(() => document.fonts.ready);
        await expectNoOverflow(page);

        const ctaBox = await page
          .locator("[data-studio-hero-cta]")
          .boundingBox();
        expect(
          ctaBox,
          `CTA missing at ${locale} ${vp.width}x${vp.height}`,
        ).not.toBeNull();
        if (vp.height >= 667) {
          expect(
            ctaBox!.y + ctaBox!.height,
            `CTA below fold at ${locale} ${vp.width}x${vp.height}`,
          ).toBeLessThanOrEqual(vp.height + 4);
        }
        await context.close();
      }
    }
  });

  test("publishes valid metadata, canonical/hreflang, OG artwork, JSON-LD, and sitemap entries", async ({
    page,
    request,
  }) => {
    for (const locale of ["en", "vi"] as const) {
      await page.goto(`/${locale}/work-with-me`, {
        waitUntil: "domcontentloaded",
      });
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`/${locale}/work-with-me$`),
      );
      await expect(
        page.locator('link[rel="alternate"][hreflang="en"]'),
      ).toHaveAttribute("href", /\/en\/work-with-me$/);
      await expect(
        page.locator('link[rel="alternate"][hreflang="vi"]'),
      ).toHaveAttribute("href", /\/vi\/work-with-me$/);
      await expect(
        page.locator('link[rel="alternate"][hreflang="x-default"]'),
      ).toHaveAttribute("href", /\/en\/work-with-me$/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /\/studio\/artwork\/desktop-hero-1280w\.webp$/,
      );
      await expect(
        page.locator('script[type="application/ld+json"]'),
      ).toHaveCount(1);
    }

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();
    expect(xml).toContain("/en/work-with-me");
    expect(xml).toContain("/vi/work-with-me");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
  });
});
