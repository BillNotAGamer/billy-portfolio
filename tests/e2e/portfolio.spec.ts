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

test("English and Vietnamese homepages establish identity", async ({
  page,
}) => {
  await page.goto("/en");
  await expect(
    page.getByRole("heading", { level: 1, name: "Billy Tran" }),
  ).toBeVisible();
  await expect(
    page.getByText("Distinctive interfaces. Dependable systems."),
  ).toBeVisible();

  await page.getByRole("link", { name: "VI" }).first().click();
  await expect(page).toHaveURL(/\/vi$/);
  await expect(
    page.getByText("Giao diện có bản sắc. Hệ thống đáng tin cậy."),
  ).toBeVisible();
});

test("mobile navigation opens and reaches the work index", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/en");
  await page.locator(".mobile-nav summary").click();
  const workLink = page.locator(".mobile-nav").getByRole("link", {
    name: "Work",
  });
  await expect(workLink).toBeVisible();
  await workLink.click();
  await expect(page).toHaveURL(/\/en\/work$/);
});

test("primary work navigation and all case-study deep links work", async ({
  page,
  request,
}) => {
  await page.goto("/en");
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Three systems",
  );

  const routes = [
    "/en/work/freight-operations",
    "/en/work/hospitality-platform",
    "/en/work/logistics-client-portal",
    "/vi/work/freight-operations",
    "/vi/work/hospitality-platform",
    "/vi/work/logistics-client-portal",
  ];

  for (const route of routes) {
    const response = await request.get(route);
    expect(response.ok(), route).toBe(true);
  }
});

test("Proof Mode recomposes all three states with keyboard-operable radios", async ({
  page,
}) => {
  await page.goto("/en");
  const proof = page.locator(".proof-experience");
  const experience = page.getByRole("radio", { name: /Experience/ });
  const system = page.getByRole("radio", { name: /System/ });
  const evidence = page.getByRole("radio", { name: /Evidence/ });

  await expect(experience).toBeChecked();
  await system.check();
  await expect(system).toBeChecked();
  await expect(proof).toHaveAttribute("data-mode", "system");

  await system.focus();
  await page.keyboard.press("ArrowRight");
  await expect(evidence).toBeChecked();
  await expect(proof).toHaveAttribute("data-mode", "evidence");
});

test("every settled Proof Mode remains legible, complete, and layout-stable", async ({
  page,
}) => {
  await page.goto("/en");
  const proof = page.locator(".proof-experience");
  const composition = page.locator(".proof-composition");
  const heights: number[] = [];

  for (const mode of ["Experience", "System", "Evidence"]) {
    const control = page.getByRole("radio", { name: mode });
    await control.check();
    await expect(control).toBeChecked();
    await waitForVisualSettle(page, ".proof-experience");
    await expect(proof).toHaveAttribute("data-mode", mode.toLowerCase());
    await expect(
      page.locator('.mode-argument[data-active="true"]'),
    ).toHaveCount(1);
    const headings = page.locator(".mode-argument h3");
    await expect(headings).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) {
      await expect(headings.nth(index)).toBeVisible();
    }
    const box = await composition.boundingBox();
    expect(box).not.toBeNull();
    heights.push(box?.height ?? 0);
    await expectNoSeriousAxeViolations(page, `Proof Mode: ${mode}`);
  }

  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2);
});

test("Spatial Proof Field works without hover", async ({ page }) => {
  await page.goto("/en");
  const proof = page.locator(".proof-experience");
  const data = page.getByRole("button", { name: /Data/ });
  const trust = page.getByRole("button", { name: /Trust/ });

  await data.click();
  await expect(data).toHaveAttribute("aria-pressed", "true");
  await expect(proof).toHaveAttribute("data-layer", "data");
  await expect(page.locator(".layer-detail")).toContainText(
    "Relational records",
  );

  await trust.focus();
  await page.keyboard.press("Enter");
  await expect(proof).toHaveAttribute("data-layer", "trust");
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

test("reduced motion removes authored transition duration", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const duration = await page
    .locator(".field-plane")
    .first()
    .evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).transitionDuration),
    );
  expect(duration).toBeLessThanOrEqual(0.01);
});

test("reduced motion preserves Proof and Workflow state semantics", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const system = page.getByRole("radio", { name: "System" });
  await system.check();
  await expect(system).toBeChecked();
  await expect(page.locator(".proof-experience")).toHaveAttribute(
    "data-mode",
    "system",
  );
  await expect(
    page.locator('.mode-argument[data-active="true"] h3'),
  ).toHaveText("Logic behind every visible state.");

  await page.goto("/en/work/freight-operations");
  const finalStage = page.getByRole("button", { name: /Reporting readiness/ });
  await finalStage.click();
  await expect(finalStage).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".trace-detail h3")).toHaveText(
    "Reporting readiness",
  );
});

test("essential identity, work, and case content remains without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en");
  await expect(
    page.getByRole("heading", { level: 1, name: "Billy Tran" }),
  ).toBeVisible();
  await expect(
    page.getByText("Freight Operations Platform").first(),
  ).toBeVisible();
  await expect(
    page.getByText("One body of work. Three ways to interrogate it."),
  ).toBeVisible();
  await page.goto("/en/work/freight-operations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Freight Operations",
  );
  await expect(
    page.getByText(/representative model connecting record creation/i),
  ).toBeVisible();
  await context.close();
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`homepage has no horizontal overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    await page.goto("/en");
    await expectNoHorizontalOverflow(page);
    await page.goto("/vi");
    await expectNoHorizontalOverflow(page);
  });

  test(`hero diagram caption stays inside and clear at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    for (const locale of ["en", "vi"]) {
      await page.goto(`/${locale}`);
      const geometry = await page.locator(".hero__field").evaluate((field) => {
        const coordinates = (box: DOMRect) => ({
          top: box.top,
          right: box.right,
          bottom: box.bottom,
          left: box.left,
        });
        const rect = (selector: string) => {
          const box = field.querySelector(selector)!.getBoundingClientRect();
          return {
            top: box.top,
            right: box.right,
            bottom: box.bottom,
            left: box.left,
          };
        };
        return {
          field: coordinates(field.getBoundingClientRect()),
          caption: rect(".hero-axis"),
          trust: rect(".hero-node--d"),
        };
      });
      const overlapsTrust = !(
        geometry.caption.right <= geometry.trust.left ||
        geometry.caption.left >= geometry.trust.right ||
        geometry.caption.bottom <= geometry.trust.top ||
        geometry.caption.top >= geometry.trust.bottom
      );
      expect(overlapsTrust, `${locale} caption overlaps Trust`).toBe(false);
      expect(geometry.caption.left).toBeGreaterThanOrEqual(
        geometry.field.left - 1,
      );
      expect(geometry.caption.right).toBeLessThanOrEqual(
        geometry.field.right + 1,
      );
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
