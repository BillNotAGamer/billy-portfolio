import { expect, test } from "@playwright/test";

for (const asset of ["c1a", "c1b"]) {
  test(`${asset} loads only its composition and remains stationary`, async ({
    page,
  }) => {
    const assets: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/prototype-assets/"))
        assets.push(new URL(request.url()).pathname);
    });
    await page.goto(`/prototype/arrival/en?asset=${asset}&light=b`);
    await expect(page.locator('[data-arrival-render="ready"]')).toBeVisible();
    const host = page.locator("[data-metrics]");
    const metadata = JSON.parse(
      (await host.getAttribute("data-blender-metrics"))!,
    );
    const before = JSON.parse((await host.getAttribute("data-metrics"))!);
    expect(before.geometries).toBe(metadata.meshes + 1);
    expect(assets).toEqual([
      `/prototype-assets/arrival-c1/${asset === "c1a" ? "a" : "b"}.glb`,
    ]);
    await page.waitForTimeout(500);
    expect(JSON.parse((await host.getAttribute("data-metrics"))!).renders).toBe(
      before.renders,
    );
    await page
      .locator("canvas")
      .evaluate((c) =>
        c.dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
      );
    await expect(
      page.locator('[data-arrival-render="fallback"]'),
    ).toBeVisible();
  });
}

test("failed C1 load retains semantic fallback without fetching a baseline", async ({
  page,
}) => {
  await page.route("**/prototype-assets/arrival-c1/a.glb", (route) =>
    route.abort(),
  );
  await page.goto("/prototype/arrival/vi?asset=c1a");
  await expect(page.locator('[data-arrival-render="fallback"]')).toBeVisible();
  await expect(
    page.locator('[data-blender-status="error-semantic-fallback"]'),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Billy Tran",
  );
});
