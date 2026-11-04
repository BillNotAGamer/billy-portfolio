import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function settle(page: Page, selector: string) {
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

async function expectNoSeriousAxeViolations(page: Page, context: string) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    result.violations.filter(
      ({ impact }) => impact === "critical" || impact === "serious",
    ),
    context,
  ).toEqual([]);
}

test("System Folio initializes readable with all three arguments available", async ({
  page,
}) => {
  await page.goto("/en");
  await expect(page.locator(".proof-folio")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Experience" })).toBeChecked();
  await expect(page.locator(".mode-argument h3")).toHaveCount(3);
  await expect(page.locator(".mode-argument")).toHaveCount(3);
  await expect(
    page.locator('.mode-argument[data-active="true"]'),
  ).toContainText("Clarity at the point of action");
});

test("rapid Proof Mode switching resolves to a complete uncorrupted state", async ({
  page,
}) => {
  await page.goto("/en");
  const sequence = ["System", "Evidence", "Experience", "Evidence", "System"];
  for (const name of sequence) {
    await page.getByRole("radio", { name }).check();
  }
  await settle(page, ".proof-experience");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(page.locator(".proof-experience")).toHaveAttribute(
    "data-mode",
    "system",
  );
  await expect(
    page.locator('.mode-argument[data-active="true"] h3'),
  ).toHaveText("Logic behind every visible state.");
  await expect(page.locator(".mode-argument h3")).toHaveCount(3);
});

test("signature controls work by keyboard and touch without hover", async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto("/en");
  const system = page.getByRole("radio", { name: "System" });
  await system.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Evidence" })).toBeChecked();
  const trust = page.getByRole("button", { name: /Trust/ });
  await trust.tap();
  await expect(trust).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".layer-detail")).toContainText("permissions");
  await context.close();
});

test("navigation during signature motion leaves no active effects or console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/en");
  await page.getByRole("radio", { name: "System" }).check();
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
    ),
  ).toBe(0);
});

test("Workflow Trace supports direct jumps and spatial keyboard movement", async ({
  page,
}) => {
  await page.goto("/en/work/freight-operations");
  const first = page.getByRole("button", { name: /Job record/ });
  await first.focus();
  await page.keyboard.press("End");
  const last = page.getByRole("button", { name: /Reporting readiness/ });
  await expect(last).toBeFocused();
  await expect(last).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("button", { name: /Role visibility/ }),
  ).toBeFocused();
  await expect(page.locator(".workflow-trace")).toHaveAttribute(
    "data-step",
    "4",
  );
});

test("reduced motion keeps signature and trace visually equivalent", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("radio", { name: "Evidence" }).check();
  const motion = await page.evaluate(() => ({
    folio: getComputedStyle(document.querySelector(".mode-argument")!)
      .transitionDuration,
    field: getComputedStyle(document.querySelector(".spatial-field svg")!)
      .transitionDuration,
    hero: getComputedStyle(document.querySelector(".hero__field")!)
      .animationDuration,
  }));
  for (const value of Object.values(motion)) {
    expect(Number.parseFloat(value)).toBeLessThanOrEqual(0.01);
  }
  await expect(
    page.locator('.mode-argument[data-active="true"] h3'),
  ).toHaveText("Claims carry their provenance.");
  await expectNoSeriousAxeViolations(page, "reduced System Folio");
});

test("EN and VI reflow at a 200 percent zoom equivalent viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 900 });
  for (const locale of ["en", "vi"]) {
    await page.goto(`/${locale}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".proof-folio")).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(
      dimensions.clientWidth + 1,
    );
  }
});

test("conceptual diagrams keep visible prose equivalents and labels", async ({
  page,
}) => {
  await page.goto("/en");
  await expect(page.locator(".field-caption")).toContainText(
    "not a production architecture diagram",
  );
  await expect(page.locator(".layer-detail")).toBeVisible();
  const captions = page.locator(".project-plate figcaption");
  await expect(captions).toHaveCount(3);
  await expect(captions).toHaveText([
    "Conceptual map of a freight record path.",
    "Conceptual study of the guest-to-staff relationship.",
    "Fictionalized study of a bilingual request and response.",
  ]);
});
