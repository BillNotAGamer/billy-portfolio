import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function waitForVisualSettle(page: Page, selector: string) {
  await page.evaluate(async () => document.fonts.ready);
  await page.locator(selector).evaluate(async (element) => {
    await Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished.catch(() => undefined)),
    );
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

async function expectNoSeriousAxeViolations(page: Page, context: string) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    result.violations.filter(
      ({ impact }) => impact === "critical" || impact === "serious",
    ),
    `${context}: ${result.violations.map(({ id }) => id).join(", ")}`,
  ).toEqual([]);
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(
    dimensions.clientWidth + 1,
  );
}

test("Museum is the default bilingual identity, with no retired homepage", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Billy — The Museum of Built Worlds",
  );
  await expect(
    page.locator(".hero, .proof-experience, .work-index"),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "VI", exact: true }).click();
  await expect(page).toHaveURL(/\/vi$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );
  // Absolute, on the site's own origin (lib/site.ts), with both languages and a default.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https?:\/\/[^/]+\/vi$/,
  );
  await expect(
    page.locator('link[rel="alternate"][hreflang="x-default"]'),
  ).toHaveAttribute("href", /\/en$/);
});

test("retired entry routes permanently redirect to the canonical Museum", async ({
  request,
}) => {
  for (const locale of ["en", "vi"]) {
    for (const [suffix, target] of [
      ["museum", `/${locale}`],
      ["work", `/${locale}#collection`],
    ]) {
      const response = await request.get(`/${locale}/${suffix}`, {
        maxRedirects: 0,
      });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(target);
    }
  }
  const diagnostic = await request.get(
    "/en/museum?lcview=-2.6%2C8.6&tag=a&tag=b",
    { maxRedirects: 0 },
  );
  expect(diagnostic.status()).toBe(308);
  const destination = new URL(
    diagnostic.headers().location,
    "http://localhost",
  );
  expect(destination.pathname).toBe("/en");
  expect(destination.searchParams.get("lcview")).toBe("-2.6,8.6");
  expect(destination.searchParams.getAll("tag")).toEqual(["a", "b"]);
});

test("Museum collection and every bilingual case study remain connected", async ({
  page,
  request,
}) => {
  await page.goto("/en");
  await page.getByRole("link", { name: /^Archive/ }).click();
  await expect(page).toHaveURL(/\/en#collection$/);
  await expect(page.locator("#collection article")).toHaveCount(3);
  await page
    .locator('#collection a[href="/en/work/freight-operations"]')
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Freight Operations",
  );
  await page.locator(".locale-switch a").click();
  await expect(page).toHaveURL(/\/vi\/work\/freight-operations$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await page.locator(".case-back").click();
  await expect(page).toHaveURL(/\/vi#collection$/);
  for (const locale of ["en", "vi"])
    for (const slug of [
      "freight-operations",
      "hospitality-platform",
      "logistics-client-portal",
    ]) {
      expect((await request.get(`/${locale}/work/${slug}`)).status()).toBe(200);
    }
});

test("Museum chapters and exhibit notes support keyboard operation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const museum = page.locator("[data-astra]");
  await expect(museum).toHaveAttribute("data-state", "ready", {
    timeout: 60000,
  });
  // The interface appears as the loading composition reveals the museum (Phase 06).
  await expect(museum).not.toHaveAttribute("data-veil", "awakening");
  // Five connected destinations: Light Court, Threshold, Grand Hall, Gallery Wing, The Maker.
  const chapters = page.locator('[data-astra] nav button[aria-label^="0"]');
  await expect(chapters).toHaveCount(5);
  await page.locator('button[aria-label="03 The Grand Hall"]').focus();
  await page.keyboard.press("Enter");
  await expect(museum).toHaveAttribute("data-beat", "2");
  // The Grand Hall's establishing view lists the three signature works with their projects.
  for (const name of [
    "The Stratified Order Freight Operations Platform",
    "The Art of Welcome Hospitality Brand & Reservation Platform",
    "The Passage of Clarity Bilingual Logistics Client Portal",
  ])
    await expect(page.getByRole("button", { name })).toBeVisible();
  const exhibit = page.getByRole("button", { name: "The Stratified Order" });
  await exhibit.focus();
  await page.keyboard.press("Enter");
  await expect(museum).toHaveAttribute("data-beat", "3");
  await expect(museum).toHaveAttribute("data-chapter", "2");
  const control = page.locator("[data-astra] button[aria-expanded]");
  await control.focus();
  await page.keyboard.press("Enter");
  await expect(control).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("heading", { name: "The Stratified Order" }),
  ).toBeVisible();
  await expect(page.locator("#exhibit-details")).toContainText(
    "one accountable record path",
  );
  await expect(page.locator("#exhibit-details")).toContainText(
    "The operational cross-section",
  );
  await expect(page.locator("#exhibit-details")).toContainText(
    "Structured jobsheet and charge workflows",
  );
  await page.keyboard.press("Enter");
  await expect(control).toHaveAttribute("aria-expanded", "false");
  for (const [i, beat] of [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 6],
    [4, 7],
  ]) {
    await chapters.nth(i).focus();
    await page.keyboard.press("Enter");
    await expect(museum).toHaveAttribute("data-beat", String(beat));
    await expect(museum).toHaveAttribute("data-chapter", String(i));
    await expect(chapters.nth(i)).toHaveAttribute("aria-current", "step");
  }
  // The final portrait room presents the creator, philosophy and contact beside the portrait.
  await expect(page.locator('[data-astra] a[href^="mailto:"]')).toBeVisible();
});

test("Museum fallback retains semantic content and case links without WebGL", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (/webgl/i.test(type)) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/vi");
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "fallback",
    { timeout: 60000 },
  );
  await expect(page.locator("#collection article")).toHaveCount(3);
  await expect(page.locator('#collection a[href^="mailto:"]')).toBeVisible();
});

test("Museum and supporting case content remain readable without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const locale of ["en", "vi"]) {
    await page.goto(`/${locale}#collection`);
    await expect(page.locator("#collection article")).toHaveCount(3);
    await expect(page.locator("#collection noscript")).toBeVisible();
    await page
      .locator(`#collection a[href="/${locale}/work/freight-operations"]`)
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".workflow-trace")).toBeVisible();
  }
  await context.close();
});

test("Workflow Trace exposes selectable stages", async ({ page }) => {
  await page.goto("/en/work/freight-operations");
  const stage = page.getByRole("button", { name: /Charge records/ });
  await stage.click();
  await expect(stage).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".trace-detail")).toContainText("VAT-sensitive");
  await expect(
    page.getByText(/sequence requires owner validation/i),
  ).toBeVisible();
});

test("all Workflow Trace stages support keyboard, contrast, and mobile flow", async ({
  page,
}) => {
  await page.goto("/en/work/freight-operations");
  const trace = page.locator(".workflow-trace");
  const controls = trace.getByRole("button");
  await expect(controls).toHaveCount(5);

  for (let index = 0; index < 5; index += 1) {
    const control = controls.nth(index);
    await control.focus();
    await page.keyboard.press("Enter");
    await expect(control).toHaveAttribute("aria-pressed", "true");
    await expect(trace).toHaveAttribute("data-step", String(index + 1));
    await waitForVisualSettle(page, ".workflow-trace");
  }

  await expectNoSeriousAxeViolations(page, "Workflow Trace stage 5");
  const railProgress = await page.locator(".trace-rail").evaluate((rail) => {
    const railWidth = rail.getBoundingClientRect().width;
    const progressWidth = Number.parseFloat(
      getComputedStyle(rail, "::after").width,
    );
    return progressWidth / railWidth;
  });
  expect(railProgress).toBeGreaterThanOrEqual(0.99);
  await page.setViewportSize({ width: 375, height: 812 });
  await expectNoHorizontalOverflow(page);
  await expect(controls.nth(4)).toBeVisible();
  await expect(page.locator(".trace-detail")).toContainText(
    "Reporting readiness",
  );
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`Museum has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    for (const locale of ["en", "vi"]) {
      await page.goto(`/${locale}`);
      await expectNoHorizontalOverflow(page);
    }
  });
}

test("core pages have no serious automated accessibility violations", async ({
  page,
}) => {
  for (const route of [
    "/en",
    "/vi",
    "/en/work",
    "/en/work/freight-operations",
  ]) {
    await page.goto(route);
    await expectNoSeriousAxeViolations(page, route);
  }
});

test("English homepage has no console errors and local links resolve", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/en");
  const localHrefs = await page
    .locator('a[href^="/"]')
    .evaluateAll(
      (links) =>
        [
          ...new Set(
            links.map((link) => link.getAttribute("href")).filter(Boolean),
          ),
        ] as string[],
    );
  for (const href of localHrefs) {
    const route = href.split("#")[0];
    if (!route) continue;
    const response = await request.get(route);
    expect(response.ok(), route).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("engineering route is disabled and rejected scene routes are absent", async ({
  request,
}) => {
  for (const route of [
    "/en/museum-engineering",
    "/museum-lab/journey-01",
    "/museum-lab/living-museum",
    "/prototype/arrival",
  ]) {
    expect((await request.get(route)).status(), route).toBe(404);
  }
});
