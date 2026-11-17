import { expect, test } from "@playwright/test";
test("M0 loads only its fixed neutral model and remains stationary/context-loss safe", async ({
  page,
}) => {
  const assets: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/prototype-assets/"))
      assets.push(new URL(r.url()).pathname);
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/prototype/arrival/en?asset=m0");
  await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
  const host = page.locator("[data-metrics]");
  const asset = JSON.parse((await host.getAttribute("data-blender-metrics"))!);
  const before = JSON.parse((await host.getAttribute("data-metrics"))!);
  expect(assets).toEqual(["/prototype-assets/arrival-m0/maquette-final.glb"]);
  // Eighteen Blender solids export twenty-two material-group primitives after CSG.
  expect(asset.meshes).toBe(22);
  expect(asset.textures).toEqual([]);
  expect(before.geometries).toBe(23);
  await page.waitForTimeout(600);
  expect(JSON.parse((await host.getAttribute("data-metrics"))!).renders).toBe(
    before.renders,
  );
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page
    .locator("canvas")
    .evaluate((c) =>
      c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
  await expect(page.locator('[data-arrival-render="fallback"]')).toBeVisible();
  expect(errors).toEqual([]);
});
test("M0 failed asset keeps semantic content with no historical asset fallback", async ({
  page,
}) => {
  await page.route("**/prototype-assets/arrival-m0/maquette-final.glb", (r) =>
    r.abort(),
  );
  await page.goto("/prototype/arrival/vi?asset=m0");
  await expect(page.locator('[data-arrival-render="fallback"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Billy Tran",
  );
});
test("M0 fixed void views do not accept arbitrary camera objects", async ({
  page,
}) => {
  await page.goto("/prototype/arrival/en?asset=m0&view=__proto__");
  await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
  const scene = JSON.parse(
    (await page.locator("[data-metrics]").getAttribute("data-metrics"))!,
  );
  expect(scene.camera.position).toEqual([-12.5, 8, 17]);
});
