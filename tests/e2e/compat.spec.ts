import { expect, test, type Page } from "@playwright/test";

/**
 * Phase 06 compatibility (D51): the same visitor path in Chromium, Firefox and WebKit, on desktop
 * and phone emulations (playwright.cms.config.ts "compat-*" projects). Browser emulation, not real
 * devices. Where an engine offers no WebGL here, the readable museum is the expected result.
 */
function collect(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    // Navigating away cancels Next.js's route prefetches; WebKit reports the cancelled fetch as
    // "… ?_rsc=… due to access control checks" (Chromium: net::ERR_ABORTED). Nothing a visitor sees.
    if (/_rsc=.*(access control checks|cancelled|Load failed)/.test(e.message))
      return;
    errors.push(e.message);
  });
  return errors;
}
async function settle(page: Page) {
  const museum = page.locator("[data-astra]");
  await expect(museum).toHaveAttribute("data-state", /ready|fallback/, {
    timeout: 90000,
  });
  await expect(page.locator("[data-awakening]")).toHaveCount(0, {
    timeout: 30000,
  });
  return (await museum.getAttribute("data-state")) as "ready" | "fallback";
}

test("the museum opens, reveals itself and stays navigable", async ({
  page,
  isMobile,
}) => {
  const errors = collect(page);
  await page.goto("/en");
  // The loading composition is part of the first HTML, before any script runs.
  await expect(page.locator("[data-awakening]")).toHaveCount(1);
  const state = await settle(page);
  test.info().annotations.push({ type: "renderer", description: state });
  if (state === "ready") {
    await expect(page.locator("[data-scene] canvas")).toHaveCount(1);
    const chapters = page.locator('[data-astra] nav button[aria-label^="0"]');
    await expect(chapters).toHaveCount(5);
    // Touch and pointer alike: the Maker is one tap away and its contact is reachable.
    if (isMobile) await chapters.nth(4).tap();
    else await chapters.nth(4).click();
    await expect(page.locator("[data-astra]")).toHaveAttribute(
      "data-beat",
      "7",
    );
    await expect(
      page.locator('[data-astra] a[href^="mailto:"]').first(),
    ).toBeVisible({ timeout: 15000 });
  }
  // Whatever the renderer, the archive and the maker's contact are in the HTML.
  await expect(page.locator("#collection article").first()).toBeVisible();
  await expect(page.locator("#about-title")).toBeAttached();
  await expect(page.locator('#collection a[href^="mailto:"]')).toHaveCount(1);
  // No horizontal overflow on any engine or width.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test("keyboard reaches the chapters and the archive", async ({
  page,
  isMobile,
  browserName,
}) => {
  test.skip(isMobile, "keyboard path is covered on desktop engines");
  const errors = collect(page);
  await page.goto("/vi");
  const state = await settle(page);
  // Tab order: Chromium and Firefox. WebKit moves Tab focus to links only when the platform
  // setting allows it (Safari's "Press Tab to highlight each item"); there the controls are still
  // checked by focus and Enter below.
  if (browserName !== "webkit") {
    await page.keyboard.press("Tab");
    await expect(page.locator("a[href='#collection']").first()).toBeFocused();
  } else
    test.info().annotations.push({
      type: "webkit",
      description:
        "Tab-to-link depends on the platform setting; focus + Enter checked",
    });
  if (state === "ready") {
    const hall = page.locator('button[aria-label="03 Đại sảnh"]');
    await hall.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-astra]")).toHaveAttribute(
      "data-beat",
      "2",
    );
  }
  await page.keyboard.press("Shift+Tab");
  expect(errors).toEqual([]);
});

test("reduced motion and the readable case studies", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = collect(page);
  await page.goto("/en/work/freight-operations");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/vi");
  await settle(page);
  await expect(page.locator("#collection article")).toHaveCount(3);
  expect(errors).toEqual([]);
});
