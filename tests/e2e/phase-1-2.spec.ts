import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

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
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    result.violations.filter(
      ({ impact }) => impact === "critical" || impact === "serious",
    ),
    `${context}: ${result.violations.map(({ id }) => id).join(", ")}`,
  ).toEqual([]);
}

async function expectNoOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(
    dimensions.clientWidth + 1,
  );
}

test("Operational Cross-Section renders every lens and settles to the final rapid input", async ({
  page,
}) => {
  await page.goto("/en/work/freight-operations");
  const crossSection = page.locator(".cross-section");
  await expect(crossSection).toBeVisible();
  await expect(page.getByRole("radio", { name: "Experience" })).toBeChecked();
  await expect(page.locator(".cross-section__arguments article")).toHaveCount(
    3,
  );

  for (const lens of ["System", "Evidence", "Experience", "System"]) {
    await page.getByRole("radio", { name: lens }).check();
  }

  await settle(page, ".cross-section");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(crossSection).toHaveAttribute("data-lens", "system");
  await expect(
    page.locator('.cross-section__arguments article[data-active="true"] h3'),
  ).toContainText("Rules connect");
  for (const article of await page
    .locator(".cross-section__arguments article")
    .all()) {
    await expect(article).toBeVisible();
  }
});

test("Operational Cross-Section supports keyboard, touch, reverse selection, and stable focus", async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto("/en/work/freight-operations");
  const experience = page.getByRole("radio", { name: "Experience" });
  await experience.focus();
  await page.keyboard.press("ArrowRight");
  const system = page.getByRole("radio", { name: "System" });
  await expect(system).toBeChecked();
  await expect(system).toBeFocused();
  await page.getByText("Evidence", { exact: true }).first().tap();
  await expect(page.getByRole("radio", { name: "Evidence" })).toBeChecked();
  await experience.check();
  await expect(experience).toBeChecked();
  await expectNoOverflow(page);
  await context.close();
});

test("navigation during cross-section motion is immediate and leaves no errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/en/work/freight-operations");
  await page.getByRole("radio", { name: "System" }).check();
  await page.getByRole("link", { name: /Back to work/ }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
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

test("reduced motion resolves all new project interactions without content loss", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/work/freight-operations");
  await page.getByRole("radio", { name: "Evidence" }).check();
  const motion = await page.evaluate(() => ({
    plane: getComputedStyle(document.querySelector(".cross-plane")!)
      .transitionDuration,
    path: getComputedStyle(document.querySelector(".cross-path")!)
      .transitionDuration,
  }));
  for (const duration of Object.values(motion)) {
    for (const value of duration.split(",")) {
      expect(Number.parseFloat(value)).toBeLessThanOrEqual(0.01);
    }
  }
  await expect(
    page.locator('.cross-section__arguments article[data-active="true"]'),
  ).toContainText("source limits");
  await expect(page.locator(".cross-section__disclaimer")).toBeVisible();
  await expectNoSeriousAxeViolations(page, "reduced cross-section");

  await page.goto("/en/work/hospitality-platform");
  await page.getByRole("button", { name: /Operational outcome/ }).click();
  await expect(page.locator(".decision-sequence__stage article")).toContainText(
    "clear result",
  );
  const animationDuration = await page
    .locator(".decision-sequence__stage article")
    .evaluate((element) => getComputedStyle(element).animationDuration);
  expect(Number.parseFloat(animationDuration)).toBeLessThanOrEqual(0.01);
});

test("Hospitality and Portal sequences support every state and spatial keyboard movement", async ({
  page,
}) => {
  const cases = [
    {
      route: "/en/work/hospitality-platform",
      controls: 3,
      final: /Operational outcome/,
    },
    {
      route: "/en/work/logistics-client-portal",
      controls: 4,
      final: /Localized output/,
    },
  ];

  for (const item of cases) {
    await page.goto(item.route);
    const sequence = page.locator(".decision-sequence");
    const controls = sequence.getByRole("button");
    await expect(controls).toHaveCount(item.controls);
    await controls.first().focus();
    await page.keyboard.press("End");
    await expect(controls.last()).toBeFocused();
    await expect(controls.last()).toHaveAttribute("aria-pressed", "true");
    await expect(controls.last()).toHaveAccessibleName(item.final);
    await page.keyboard.press("ArrowLeft");
    await expect(controls.nth(item.controls - 2)).toBeFocused();
    await expect(page.locator(".decision-sequence__transcript li")).toHaveCount(
      item.controls,
    );
  }
});

test("all case studies expose differentiated bilingual chapters, evidence labels, metadata, and related work", async ({
  page,
}) => {
  for (const locale of ["en", "vi"]) {
    for (const slug of [
      "freight-operations",
      "hospitality-platform",
      "logistics-client-portal",
    ]) {
      await page.goto(`/${locale}/work/${slug}#system`);
      await expect(page.locator(`.phase12-case--${slug}`)).toBeVisible();
      await expect(page.locator(".case12-nav a")).toHaveCount(4);
      await expect(page.locator("#system h2")).toBeVisible();
      await expect(page.locator(".evidence-frame figcaption")).toBeVisible();
      await expect(page.locator(".case12-related a")).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    }
  }
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`all Phase 1.2 case-study routes avoid horizontal overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    for (const route of [
      "/en/work/freight-operations",
      "/vi/work/freight-operations",
      "/en/work/hospitality-platform",
      "/vi/work/hospitality-platform",
      "/en/work/logistics-client-portal",
      "/vi/work/logistics-client-portal",
    ]) {
      await page.goto(route);
      await expectNoOverflow(page);
    }
  });
}

test("all Phase 1.2 case studies remain usable at 200% browser zoom", async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 900 });
  for (const route of [
    "/en/work/freight-operations",
    "/vi/work/freight-operations",
    "/en/work/hospitality-platform",
    "/vi/work/hospitality-platform",
    "/en/work/logistics-client-portal",
    "/vi/work/logistics-client-portal",
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".case12-interaction")).toBeVisible();
    await expectNoOverflow(page);
  }
});

test("new project states have no serious automated accessibility findings", async ({
  page,
}) => {
  await page.goto("/en/work/freight-operations");
  for (const lens of ["Experience", "System", "Evidence"]) {
    await page.getByRole("radio", { name: lens }).check();
    await expectNoSeriousAxeViolations(page, `cross-section ${lens}`);
  }

  for (const route of [
    "/vi/work/freight-operations",
    "/en/work/hospitality-platform",
    "/vi/work/hospitality-platform",
    "/en/work/logistics-client-portal",
    "/vi/work/logistics-client-portal",
  ]) {
    await page.goto(route);
    const sequence = page.locator(".decision-sequence");
    if (await sequence.count()) {
      await sequence.getByRole("button").last().click();
    }
    await expectNoSeriousAxeViolations(page, route);
  }
});

test("essential project narratives and evidence boundaries remain with JavaScript disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const route of [
    "/en/work/freight-operations",
    "/en/work/hospitality-platform",
    "/en/work/logistics-client-portal",
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".case12-spread--context")).toBeVisible();
    await expect(page.locator(".case12-publication-note")).toBeVisible();
    await expect(page.locator(".evidence-frame figcaption")).toBeVisible();
  }
  await context.close();
});
