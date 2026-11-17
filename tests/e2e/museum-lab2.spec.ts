import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const url = "/museum-lab/living-museum/en";
async function seek(page: Page, p: number) {
  await page.evaluate((value) => {
    const e = document.querySelector("[data-living-status]>div")!;
    const r = e.getBoundingClientRect();
    scrollTo(0, r.top + scrollY + (r.height - innerHeight) * value);
  }, p);
  await expect
    .poll(async () =>
      Number(
        await page
          .locator("[data-living-progress]")
          .getAttribute("data-living-progress"),
      ),
    )
    .toBeCloseTo(p, 2);
}
test("LAB2 four chapters, real scrolling, reversible Gallery and idle rendering", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await expect(page.locator("[data-living-status]")).toHaveAttribute(
    "data-living-status",
    "ready",
  );
  await expect(page.locator("main section")).toHaveCount(4);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page
    .getByRole("navigation", { name: "Museum chapters" })
    .getByRole("link", { name: /04/ })
    .focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(async () =>
      Number(
        await page
          .locator("[data-living-progress]")
          .getAttribute("data-living-progress"),
      ),
    )
    .toBeGreaterThan(0.9);
  await seek(page, 1);
  await expect(page.locator("[data-living-status]")).toHaveAttribute(
    "data-phase",
    "gallery",
  );
  for (const name of ["Freight Operations", "Hospitality", "Client Portal"])
    await expect(
      page.getByRole("link", { name: new RegExp(name) }),
    ).toBeVisible();
  await seek(page, 0);
  await page.waitForTimeout(400);
  const n = JSON.parse(
    (await page
      .locator("[data-living-metrics]")
      .getAttribute("data-living-metrics"))!,
  ).renders;
  await page.waitForTimeout(250);
  expect(
    JSON.parse(
      (await page
        .locator("[data-living-metrics]")
        .getAttribute("data-living-metrics"))!,
    ).renders,
  ).toBe(n);
  expect(errors).toEqual([]);
});
test("LAB2 EN/VI mobile exterior and Gallery are accessible and do not overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["en", "vi"]) {
    await page.goto("/museum-lab/living-museum/" + locale);
    await expect(page.locator("[data-living-status]")).toHaveAttribute(
      "data-living-status",
      "ready",
    );
    await expect(page.locator("main")).toHaveAttribute("lang", locale);
    for (const p of [0, 1]) {
      await seek(page, p);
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
  }
});
test("LAB2 reduced motion is discrete and context loss disposes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("[data-living-status]")).toHaveAttribute(
    "data-living-status",
    "ready",
  );
  await page.evaluate(() => scrollTo(0, innerHeight * 2));
  await page.waitForTimeout(200);
  expect([0, 0.3, 0.57, 1]).toContain(
    Number(
      await page
        .locator("[data-living-progress]")
        .getAttribute("data-living-progress"),
    ),
  );
  await page
    .locator("canvas")
    .evaluate((c) =>
      c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await expect(page.locator("[data-living-status]")).toHaveAttribute(
    "data-living-status",
    "fallback",
  );
  await expect(page.locator("[data-living-disposed]")).toHaveAttribute(
    "data-living-disposed",
    "true",
  );
  await expect(
    page.getByRole("link", { name: "Professional Archive" }),
  ).toBeVisible();
});
test("LAB2 path failure never exposes a partial scene", async ({ page }) => {
  await page.route("**/prototype-assets/museum-lab2/journey-polish.json", (r) =>
    r.abort(),
  );
  await page.goto(url);
  await expect(page.locator("[data-living-status]")).toHaveAttribute(
    "data-living-status",
    "fallback",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("main section")).toHaveCount(4);
});
test("LAB2 no-WebGL and no-JavaScript preserve the Archive and narrative", async ({
  browser,
}) => {
  for (const noJs of [false, true]) {
    const c = await browser.newContext({ javaScriptEnabled: !noJs });
    if (!noJs)
      await c.addInitScript(() => {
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
    const page = await c.newPage();
    await page.goto("http://127.0.0.1:3212" + url);
    if (!noJs)
      await expect(page.locator("[data-living-status]")).toHaveAttribute(
        "data-living-status",
        "fallback",
      );
    await expect(page.locator("main section")).toHaveCount(4);
    await expect(
      page.getByRole("link", { name: "Professional Archive" }),
    ).toHaveAttribute("href", "/en/work");
    await c.close();
  }
});
