import { expect, test, type Page } from "@playwright/test";

// Focused lifecycle coverage for the active Museum renderer (components/astra/scene.ts).
// The page's own three.js runtime announces each WebGLRenderer through the standard
// __THREE_DEVTOOLS__ hook, so the tests can inspect real GPU resource accounting.
async function observeRenderers(page: Page) {
  await page.addInitScript(() => {
    const hook = new EventTarget();
    const seen: unknown[] = [];
    (window as unknown as { __renderers: unknown[] }).__renderers = seen;
    hook.addEventListener("observe", (e) => {
      const o = (e as CustomEvent).detail;
      if (o?.isWebGLRenderer) seen.push(o);
    });
    (
      window as unknown as { __THREE_DEVTOOLS__: EventTarget }
    ).__THREE_DEVTOOLS__ = hook;
  });
}

type RendererState = {
  geometries: number;
  textures: number;
  connected: boolean;
  contextLost: boolean;
};
function renderers(page: Page) {
  return page.evaluate(() =>
    (
      window as unknown as {
        __renderers: {
          info: { memory: { geometries: number; textures: number } };
          domElement: HTMLCanvasElement;
          getContext: () => WebGL2RenderingContext;
        }[];
      }
    ).__renderers.map((r): RendererState => ({
      geometries: r.info.memory.geometries,
      textures: r.info.memory.textures,
      connected: r.domElement.isConnected,
      contextLost: r.getContext().isContextLost(),
    })),
  );
}
const released = (r: RendererState) =>
  r.geometries === 0 && r.textures === 0 && !r.connected && r.contextLost;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

test("leaving and re-entering the Museum releases every GPU resource of the previous mount", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await observeRenderers(page);
  await page.goto("/en");
  const museum = page.locator("[data-astra]");
  await expect(museum).toHaveAttribute("data-state", "ready", {
    timeout: 60000,
  });
  const [live] = await renderers(page);
  expect(live.geometries).toBeGreaterThan(0);
  // Client-side navigation to a case study unmounts the Museum.
  await page
    .locator('#collection a[href="/en/work/freight-operations"]')
    .click();
  await expect(page).toHaveURL(/\/en\/work\/freight-operations$/);
  await expect
    .poll(async () => (await renderers(page)).every(released))
    .toBe(true);
  // ...and coming back mounts a fresh one.
  await page.locator(".case-back").click();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(museum).toHaveAttribute("data-state", "ready", {
    timeout: 60000,
  });
  const all = await renderers(page);
  expect(all.length).toBeGreaterThanOrEqual(2);
  expect(all.slice(0, -1).every(released)).toBe(true);
  expect(all.at(-1)!.connected).toBe(true);
  await expect(page.locator("[data-scene] canvas")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("leaving while the architecture is still loading cancels the mount cleanly", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await observeRenderers(page);
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/museum/architecture/museum.glb*", async (route) => {
    await held;
    await route.continue().catch(() => undefined);
  });
  await page.goto("/en");
  await expect.poll(async () => (await renderers(page)).length).toBe(1);
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "loading",
  );
  await page
    .locator('#collection a[href="/en/work/hospitality-platform"]')
    .click();
  await expect(page).toHaveURL(/\/en\/work\/hospitality-platform$/);
  release();
  await expect
    .poll(async () => (await renderers(page)).every(released))
    .toBe(true);
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a lost WebGL context is recovered once, then falls back to the readable Museum", async ({
  page,
}) => {
  await observeRenderers(page);
  await page.goto("/vi");
  const museum = page.locator("[data-astra]");
  await expect(museum).toHaveAttribute("data-state", "ready", {
    timeout: 60000,
  });
  const lose = () =>
    page.evaluate(() => {
      const canvas = document.querySelector(
        "[data-scene] canvas",
      ) as HTMLCanvasElement;
      canvas
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext();
    });
  // Phase 06 (D51): the first loss is recovered with a fresh renderer at the same place.
  await lose();
  await expect.poll(async () => (await renderers(page)).length).toBe(2);
  await expect(museum).toHaveAttribute("data-state", "ready", {
    timeout: 60000,
  });
  const [first, second] = await renderers(page);
  expect(released(first)).toBe(true);
  expect(second.connected).toBe(true);
  await expect(page.locator("[data-scene] canvas")).toHaveCount(1);
  // A second loss in the same visit keeps the readable museum and offers to try again.
  await lose();
  await expect(museum).toHaveAttribute("data-state", "fallback");
  await expect(
    page.getByRole("button", { name: "Mở lại bảo tàng 3D" }),
  ).toBeVisible();
  await expect(page.locator("[data-scene]")).toHaveAttribute(
    "data-disposed",
    "true",
  );
  await expect(page.locator("[data-scene] canvas")).toHaveCount(0);
  expect((await renderers(page)).every(released)).toBe(true);
  await expect(page.locator("#collection article")).toHaveCount(3);
});

test("a missing architecture asset fails safe without leaking a context", async ({
  page,
}) => {
  await observeRenderers(page);
  await page.route("**/museum/architecture/museum.glb*", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await page.goto("/en");
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "fallback",
    {
      timeout: 60000,
    },
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  expect((await renderers(page)).every(released)).toBe(true);
  await expect(page.locator('#collection a[href^="mailto:"]')).toBeVisible();
});
