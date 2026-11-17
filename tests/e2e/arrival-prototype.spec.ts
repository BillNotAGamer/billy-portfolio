import { expect, test } from "@playwright/test";

test("Arrival renders on demand and retains semantic navigation", async ({
  page,
}) => {
  await page.goto("/prototype/arrival/en");
  await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Billy Tran",
  );
  const host = page.locator("[data-metrics]");
  const count = JSON.parse((await host.getAttribute("data-metrics"))!).renders;
  await page.waitForTimeout(500);
  expect(JSON.parse((await host.getAttribute("data-metrics"))!).renders).toBe(
    count,
  );
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await expect(
    page.getByRole("link", { name: /VIEW SELECTED WORKS/ }),
  ).toHaveAttribute("href", "/en/work");
  await page.getByRole("link", { name: /VIEW SELECTED WORKS/ }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
});

test("context loss yields semantic fallback", async ({ page }) => {
  await page.goto("/prototype/arrival/en");
  await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
  await page
    .locator("canvas")
    .evaluate((canvas) =>
      canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await expect(page.locator('[data-arrival-render="fallback"]')).toBeVisible();
  await expect(
    page.getByRole("img", { name: /Conceptual Folio Core/ }),
  ).toBeVisible();
});

test("semantic and no-JavaScript modes preserve essential content", async ({
  browser,
  page,
}) => {
  await page.goto("/prototype/arrival/vi?semantic=1");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  const context = await browser.newContext({ javaScriptEnabled: false });
  const noJs = await context.newPage();
  await noJs.goto("http://127.0.0.1:3210/prototype/arrival/en");
  await expect(noJs.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    noJs.getByRole("link", { name: /VIEW SELECTED WORKS/ }),
  ).toBeVisible();
  await context.close();
});
