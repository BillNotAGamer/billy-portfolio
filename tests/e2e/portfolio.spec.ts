import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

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
    page.getByText("Interfaces with operational depth."),
  ).toBeVisible();

  await page.getByRole("link", { name: "VI" }).first().click();
  await expect(page).toHaveURL(/\/vi$/);
  await expect(
    page.getByText("Giao diện tinh tế. Vận hành có chiều sâu."),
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
    "Products",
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
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations.filter(
        ({ impact }) => impact === "critical" || impact === "serious",
      ),
      `${route}: ${result.violations.map(({ id }) => id).join(", ")}`,
    ).toEqual([]);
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
