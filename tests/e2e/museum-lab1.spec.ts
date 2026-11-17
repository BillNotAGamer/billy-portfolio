import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const route = "/museum-lab/journey-01/en";
test("LAB1 native scrolling, keyboard navigation and the layer interaction", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(route);
  await expect(page.locator("[data-lab-status]")).toHaveAttribute(
    "data-lab-status",
    "ready",
  );
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page
    .getByRole("navigation", { name: "Journey beats" })
    .getByRole("link", { name: /03/ })
    .focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(async () =>
      Number(
        await page
          .locator("[data-lab-progress]")
          .getAttribute("data-lab-progress"),
      ),
    )
    .toBeGreaterThan(0.85);
  const open = page.locator("button[aria-controls=lab-layer-notes]");
  await open.click();
  await expect(open).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("heading", { name: "Read the relationships" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Read the case study" }),
  ).toHaveAttribute("href", "/en/work/freight-operations");
  await page.waitForTimeout(1000);
  const count = JSON.parse(
    (await page
      .locator("[data-lab-metrics]")
      .getAttribute("data-lab-metrics"))!,
  ).renders;
  await page.waitForTimeout(350);
  expect(
    JSON.parse(
      (await page
        .locator("[data-lab-metrics]")
        .getAttribute("data-lab-metrics"))!,
    ).renders,
  ).toBe(count);
  expect(errors).toEqual([]);
});
test("LAB1 both mobile locales remain accessible without overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["en", "vi"]) {
    await page.goto("/museum-lab/journey-01/" + locale);
    await expect(page.locator("[data-lab-status]")).toHaveAttribute(
      "data-lab-status",
      "ready",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});
test("LAB1 reduced motion uses discrete views and context loss disposes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
  await expect(page.locator("[data-lab-status]")).toHaveAttribute(
    "data-lab-status",
    "ready",
  );
  await page.evaluate(() => scrollTo(0, innerHeight));
  await page.waitForTimeout(100);
  expect([0, 0.5, 1]).toContain(
    Number(
      await page
        .locator("[data-lab-progress]")
        .getAttribute("data-lab-progress"),
    ),
  );
  await page
    .locator("canvas")
    .evaluate((c) =>
      c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await expect(page.locator("[data-lab-status]")).toHaveAttribute(
    "data-lab-status",
    "fallback",
  );
  await expect(page.locator("[data-lab-disposed]")).toHaveAttribute(
    "data-lab-disposed",
    "true",
  );
});
test("LAB1 missing path fails to semantic content", async ({ page }) => {
  await page.route("**/prototype-assets/museum-lab1/camera-path.json", (r) =>
    r.abort(),
  );
  await page.goto(route);
  await expect(page.locator("[data-lab-status]")).toHaveAttribute(
    "data-lab-status",
    "fallback",
  );
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Journey beats" }),
  ).toBeVisible();
});
test("LAB1 no-WebGL and no-JavaScript keep all three editorial beats", async ({
  browser,
  baseURL,
}) => {
  for (const noJs of [false, true]) {
    const context = await browser.newContext({ javaScriptEnabled: !noJs });
    if (!noJs)
      await context.addInitScript(() => {
        const old = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          type: string,
          ...args: unknown[]
        ) {
          if (type.startsWith("webgl")) return null;
          return old.apply(this, [type, ...args] as Parameters<typeof old>);
        } as typeof old;
      });
    const page = await context.newPage();
    await page.goto((baseURL ?? "http://127.0.0.1:3210") + route);
    if (!noJs)
      await expect(page.locator("[data-lab-status]")).toHaveAttribute(
        "data-lab-status",
        "fallback",
      );
    await expect(page.locator("main section")).toHaveCount(3);
    await expect(
      page.getByRole("heading", { name: /Order within/ }),
    ).toBeAttached();
    await context.close();
  }
});
