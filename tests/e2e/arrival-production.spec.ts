import { expect, test } from "@playwright/test";

test("P1 loads one hero, keeps physical glass and stays stationary", async ({
  page,
}) => {
  const assets: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/prototype-assets/"))
      assets.push(new URL(r.url()).pathname);
  });
  await page.goto("/prototype/arrival/en?asset=p1");
  await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
  const host = page.locator("[data-metrics]");
  const asset = JSON.parse((await host.getAttribute("data-blender-metrics"))!);
  const scene = JSON.parse((await host.getAttribute("data-metrics"))!);
  expect(assets).toEqual(["/prototype-assets/arrival-p1/hero-optimized.glb"]);
  // One shadow receiver plus Three's own full-screen background plane.
  expect(scene.geometries).toBe(asset.meshes + 2);
  expect(
    asset.materials.find(
      (m: { name: string }) => m.name === "P1_clear_architectural_glass",
    ),
  ).toMatchObject({
    transmission: 1,
    opacity: 1,
    transparent: false,
    metalness: 0,
  });
  expect(scene.materials.backdrop).toContain("physical transmission");
  await page.waitForTimeout(600);
  expect(JSON.parse((await host.getAttribute("data-metrics"))!).renders).toBe(
    scene.renders,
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Billy Tran",
  );
});

test("P1 asset failure uses semantic fallback without historical models", async ({
  page,
}) => {
  const assets: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/prototype-assets/"))
      assets.push(new URL(r.url()).pathname);
  });
  await page.route("**/prototype-assets/arrival-p1/hero-optimized.glb", (r) =>
    r.abort(),
  );
  await page.goto("/prototype/arrival/vi?asset=p1");
  await expect(page.locator('[data-arrival-render="fallback"]')).toBeVisible();
  expect(assets).toEqual(["/prototype-assets/arrival-p1/hero-optimized.glb"]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Billy Tran",
  );
});

test("P1 pending asset can be abandoned safely on navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/prototype-assets/arrival-p1/hero-optimized.glb",
    async (r) => {
      await gate;
      await r.continue().catch(() => {});
    },
  );
  await page.goto("/prototype/arrival/en?asset=p1");
  await expect(page.locator('[data-blender-status="loading"]')).toBeAttached();
  await page.goto("/en/work");
  release();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
  expect(await page.locator("canvas").count()).toBe(0);
});
