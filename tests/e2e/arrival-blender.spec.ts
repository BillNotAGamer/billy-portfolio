import { test, expect } from "@playwright/test";
test("Blender GLB is ready, stationary, and context-loss safe", async ({
  page,
}) => {
  await page.goto("/prototype/arrival/en?light=b&asset=a2");
  await expect(page.locator('[data-blender-status="ready"]')).toBeVisible();
  const host = page.locator("[data-metrics]");
  const count = JSON.parse((await host.getAttribute("data-metrics"))!).renders;
  await page.waitForTimeout(500);
  expect(JSON.parse((await host.getAttribute("data-metrics"))!).renders).toBe(
    count,
  );
  await page
    .locator("canvas")
    .evaluate((c) =>
      c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await expect(page.locator('[data-arrival-render="fallback"]')).toBeVisible();
});
test("missing GLB preserves baseline and public navigation", async ({
  page,
}) => {
  await page.route("**/prototype-assets/arrival-a2/assembly.glb", (r) =>
    r.abort(),
  );
  await page.goto("/prototype/arrival/en?light=b&asset=a2");
  await expect(
    page.locator('[data-blender-status="error-baseline-retained"]'),
  ).toBeVisible();
  await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Billy Tran",
  );
});
