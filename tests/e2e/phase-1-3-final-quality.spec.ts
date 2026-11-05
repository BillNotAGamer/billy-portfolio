import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidenceRoot = path.resolve(
  process.cwd(),
  process.env.PHASE13_FINAL_CAPTURE === "1"
    ? "docs/phase-1-3/evidence-final"
    : "test-results/phase-1-3-final-quality",
);

async function settle(page: Page, selector = "body") {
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
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

async function waitForAnchor(page: Page, selector: string) {
  await expect
    .poll(async () => {
      const box = await page.locator(selector).boundingBox();
      return box?.y ?? Number.POSITIVE_INFINITY;
    })
    .toBeLessThan(96);
}

async function geometry(page: Page, selector: string) {
  return page.evaluate((targetSelector) => {
    const nav = document.querySelector<HTMLElement>(".case12-nav");
    const section = document.querySelector<HTMLElement>(targetSelector);
    const heading = section?.querySelector<HTMLElement>("h2");
    if (!nav || !section || !heading)
      throw new Error("Missing chapter geometry");
    const navRect = nav.getBoundingClientRect();
    const sectionRect = section.getBoundingClientRect();
    const headingRect = heading.getBoundingClientRect();
    return {
      scrollY: Math.round(window.scrollY),
      navPosition: getComputedStyle(nav).position,
      navTop: Math.round(navRect.top),
      navBottom: Math.round(navRect.bottom),
      navHeight: Math.round(navRect.height),
      sectionTop: Math.round(sectionRect.top),
      headingTop: Math.round(headingRect.top),
      sectionClearsNav: sectionRect.top >= navRect.bottom,
      headingClearsNav: headingRect.top >= navRect.bottom,
      hash: window.location.hash,
    };
  }, selector);
}

test("verify sticky chapter navigation and create faithful replacement evidence", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await mkdir(path.join(evidenceRoot, "sticky-navigation"), {
    recursive: true,
  });
  const observations: Array<Record<string, unknown>> = [];
  const cases = [
    {
      name: "hospitality",
      route: "/en/work/hospitality-platform",
    },
    {
      name: "client-portal",
      route: "/en/work/logistics-client-portal",
    },
  ] as const;

  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const item of cases) {
    await page.goto(item.route);
    await settle(page, "#experience");

    await page.locator("#experience").screenshot({
      path: path.join(
        evidenceRoot,
        "sticky-navigation",
        `${item.name}-01-element-capture-artifact.png`,
      ),
    });
    const artifact = await geometry(page, "#experience");
    expect(artifact.sectionClearsNav).toBe(false);

    const anchorPage = await page.context().newPage();
    await anchorPage.setViewportSize({ width: 1440, height: 1000 });
    await anchorPage.goto(item.route);
    const experienceLink = anchorPage.locator(
      '.case12-nav a[href="#experience"]',
    );
    await experienceLink.focus();
    await expect(experienceLink).toBeFocused();
    await anchorPage.keyboard.press("Enter");
    await expect(anchorPage).toHaveURL(/#experience$/);
    await waitForAnchor(anchorPage, "#experience");
    const anchor = await geometry(anchorPage, "#experience");
    expect(anchor.sectionClearsNav).toBe(true);
    expect(anchor.headingClearsNav).toBe(true);
    await anchorPage.screenshot({
      path: path.join(
        evidenceRoot,
        "sticky-navigation",
        `${item.name}-02-anchor-settled.png`,
      ),
    });

    await anchorPage.goBack();
    await expect(anchorPage).not.toHaveURL(/#experience$/);
    await anchorPage.goForward();
    await expect(anchorPage).toHaveURL(/#experience$/);
    await waitForAnchor(anchorPage, "#experience");
    const historyForward = await geometry(anchorPage, "#experience");
    expect(historyForward.headingClearsNav).toBe(true);

    await anchorPage.evaluate(() => {
      const section = document.querySelector<HTMLElement>("#experience");
      const nav = document.querySelector<HTMLElement>(".case12-nav");
      if (!section || !nav) throw new Error("Missing manual scroll target");
      window.scrollTo({
        top: section.offsetTop - nav.offsetHeight - 16,
        behavior: "instant",
      });
    });
    const manual = await geometry(anchorPage, "#experience");
    expect(manual.headingClearsNav).toBe(true);

    observations.push({
      route: item.route,
      desktop: { artifact, anchor, historyForward, manual },
    });
    await anchorPage.close();
  }

  await page.setViewportSize({ width: 375, height: 812 });
  for (const [index, item] of cases.entries()) {
    await page.goto(`${item.route}#experience`);
    await settle(page, "#experience");
    const mobile = await geometry(page, "#experience");
    expect(mobile.navPosition).toBe("relative");
    expect(mobile.headingClearsNav).toBe(true);
    observations[index].mobile = mobile;
    await page.screenshot({
      path: path.join(
        evidenceRoot,
        "sticky-navigation",
        `${item.name}-03-mobile-anchor.png`,
      ),
      fullPage: false,
    });
  }

  await writeFile(
    path.join(evidenceRoot, "sticky-navigation", "geometry.json"),
    `${JSON.stringify(
      {
        finding:
          "Element-level screenshots auto-scroll the section to the viewport edge while the real sticky navigation remains fixed; direct anchors, deliberate manual entry, history restoration, and the non-sticky mobile layout keep headings clear.",
        viewportDesktop: "1440x1000 CSS px",
        viewportMobile: "375x812 CSS px",
        observations,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});

test("Vietnamese case studies use natural public copy and reflow cleanly", async ({
  page,
}) => {
  await mkdir(path.join(evidenceRoot, "vietnamese"), { recursive: true });
  const cases = [
    {
      name: "hospitality",
      route: "/vi/work/hospitality-platform",
      control: "Quy tắc kinh doanh",
      expected: "Khả năng tiếp nhận chỗ và điều kiện khóa được đánh giá.",
    },
    {
      name: "client-portal",
      route: "/vi/work/logistics-client-portal",
      control: "Trạng thái giao diện",
      expected: "Trạng thái đang xử lý và hành vi xác thực luôn hiển thị rõ.",
    },
  ] as const;

  for (const viewport of [
    { label: "desktop", width: 1440, height: 1000 },
    { label: "mobile", width: 375, height: 812 },
  ]) {
    await page.setViewportSize(viewport);
    for (const item of cases) {
      await page.goto(`${item.route}#experience`);
      await settle(page, "#experience");
      await page
        .getByRole("button", { name: new RegExp(item.control) })
        .click();
      await settle(page, ".decision-sequence");
      await expect(page.getByText(item.expected)).toBeAttached();
      const visibleCopy = await page.locator(".phase12-case").innerText();
      expect(visibleCopy).not.toMatch(
        /\b(workflow|staff|availability|localized|self-service|request|response|production|case study|media)\b/i,
      );
      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(
        dimensions.clientWidth + 1,
      );
      await page.screenshot({
        path: path.join(
          evidenceRoot,
          "vietnamese",
          `${item.name}-${viewport.label}.png`,
        ),
      });
    }
  }
});
