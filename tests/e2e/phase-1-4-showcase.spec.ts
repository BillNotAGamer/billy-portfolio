import { expect, test, type Page } from "@playwright/test";

async function waitForFonts(page: Page) {
  await page.evaluate(async () => document.fonts.ready);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

function collectBrowserErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (request) => {
    const failure = request.failure();
    // A request the browser cancels because the test navigates on (a speculative route prefetch,
    // an image still downloading) is not a failure; every other network error still is.
    if (failure?.errorText === "net::ERR_ABORTED") return;
    errors.push(`${request.method()} ${request.url()}: ${failure?.errorText}`);
  });
  return errors;
}

test("curated local showcase journey reaches every presentation scene", async ({
  page,
}) => {
  const errors = collectBrowserErrors(page);

  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
  await waitForFonts(page);
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );
  await page.getByRole("link", { name: /^Archive/ }).click();
  await page
    .locator('#collection a[href="/en/work/freight-operations"]')
    .click();
  await expect(page).toHaveURL(/\/en\/work\/freight-operations$/);
  await page.getByRole("radio", { name: "System" }).check();
  await expect(page.locator(".cross-section")).toHaveAttribute(
    "data-lens",
    "system",
  );
  const workflowControls = page.locator(".workflow-trace .trace-step");
  await workflowControls.last().click();
  await expect(workflowControls.last()).toHaveAttribute("aria-pressed", "true");

  await page.locator('.case12-nav a[href="#evidence"]').focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#evidence$/);
  await expect
    .poll(
      async () => (await page.locator("#evidence").boundingBox())?.y ?? 9999,
    )
    .toBeLessThan(96);

  await page.goto("/en/work/hospitality-platform");
  await page.locator(".decision-sequence__controls button").last().click();
  await expect(
    page.locator(".decision-sequence__controls button").last(),
  ).toHaveAttribute("aria-pressed", "true");

  await page.goto("/en/work/logistics-client-portal");
  await page.locator(".decision-sequence__controls button").last().click();
  await expect(page.locator(".decision-sequence")).toHaveAttribute(
    "data-step",
    "4",
  );

  await page.goto("/en#collection");
  await expect(page.locator('#collection a[href^="mailto:"]')).toBeVisible();
  await page.goto("/en");
  await page.getByRole("link", { name: "VI", exact: true }).click();
  await expect(page).toHaveURL(/\/vi$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );

  expect(errors).toEqual([]);
});

test("showcase controls, sticky anchors, reduced motion, and localized reflow remain compatible", async ({
  page,
}) => {
  const errors = collectBrowserErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.goto("/vi/work/freight-operations");
  await waitForFonts(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.locator(".cross-section svg")).toBeVisible();
  await expect(
    page.locator(".cross-section__controls input").first(),
  ).toBeChecked();

  const systemControl = page.locator(
    'input[name="cross-section-lens"][value="system"]',
  );
  await systemControl.focus();
  await page.keyboard.press("Space");
  await expect(systemControl).toBeChecked();

  const chapterLink = page.locator('.case12-nav a[href="#experience"]');
  await chapterLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#experience$/);
  const targetTop = await expect
    .poll(
      async () => (await page.locator("#experience").boundingBox())?.y ?? 9999,
    )
    .toBeLessThan(96);
  void targetTop;

  const geometry = await page.evaluate(() => {
    const root = document.documentElement;
    const nav = document.querySelector<HTMLElement>(".case12-nav");
    const target = document.querySelector<HTMLElement>("#experience h2");
    const svg = document.querySelector<SVGElement>(".cross-section svg");
    if (!nav || !target || !svg) throw new Error("Missing showcase geometry");
    const navRect = nav.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const svgRect = svg.getBoundingClientRect();
    return {
      overflow: root.scrollWidth - root.clientWidth,
      headingClearsNav: targetRect.top >= navRect.bottom,
      svgWidth: svgRect.width,
      svgHeight: svgRect.height,
      clipPath: CSS.supports("clip-path", "polygon(0 0, 100% 0, 100% 100%)"),
      motionDuration: getComputedStyle(
        document.querySelector<HTMLElement>(".cross-plane")!,
      ).transitionDuration,
    };
  });
  expect(geometry.overflow).toBeLessThanOrEqual(1);
  expect(geometry.headingClearsNav).toBe(true);
  expect(geometry.svgWidth).toBeGreaterThan(0);
  expect(geometry.svgHeight).toBeGreaterThan(0);
  expect(geometry.clipPath).toBe(true);
  expect(Number.parseFloat(geometry.motionDuration)).toBeLessThanOrEqual(
    0.00001,
  );

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/vi/work/logistics-client-portal#experience");
  await waitForFonts(page);
  const mobile = await page.evaluate(() => ({
    overflow:
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
    navPosition: getComputedStyle(
      document.querySelector<HTMLElement>(".case12-nav")!,
    ).position,
  }));
  expect(mobile.overflow).toBeLessThanOrEqual(1);
  expect(mobile.navPosition).toBe("relative");
  await expect(
    page.locator(".decision-sequence__controls button").first(),
  ).toBeVisible();

  expect(errors).toEqual([]);
});
