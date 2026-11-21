// P2B-R1 asynchronous asset lifecycle audit in real Chrome (flag-on server).
// Usage: node docs/shadow-gallery/lifecycle-r1.mjs <baseUrl> <out.json>
// Each scenario delays, fails or abandons Gallery asset requests with Playwright routing and
// records what the browser actually did: every WebGL context created (and whether it was lost
// / released), GPU textures created vs deleted, museum images that finished loading after the
// mount was abandoned, unhandled promise rejections, page errors, the host's data-disposed flag,
// and how long after navigating away the abandoned mount was released.
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const [base, out] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const result = { browser: browser.version(), base, scenarios: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MISMATCH = await readFile("public/museum/eclipse/a/eclipse.glb");

const INSTRUMENT = () => {
  const W = window;
  W.__lc = { gl: [], unhandled: [], img: [], tex: { created: 0, deleted: 0 } };
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) {
    const c = gc.call(this, type, ...a);
    if (c && /webgl/.test(type) && !W.__lc.gl.some((g) => g.c === c))
      W.__lc.gl.push({ c, at: performance.now() });
    return c;
  };
  const P = WebGL2RenderingContext.prototype,
    ct = P.createTexture,
    dt = P.deleteTexture;
  P.createTexture = function () {
    W.__lc.tex.created++;
    return ct.call(this);
  };
  P.deleteTexture = function (t) {
    if (t) W.__lc.tex.deleted++;
    return dt.call(this, t);
  };
  addEventListener("unhandledrejection", (e) =>
    W.__lc.unhandled.push(String(e.reason?.message ?? e.reason)),
  );
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    configurable: true,
    get() {
      return d.get.call(this);
    },
    set(v) {
      if (/\/museum\//.test(String(v))) {
        const r = {
          src: String(v).split("/museum/")[1],
          at: performance.now(),
        };
        W.__lc.img.push(r);
        this.addEventListener("load", () => (r.load = performance.now()));
        this.addEventListener("error", () => (r.error = performance.now()));
      }
      d.set.call(this, v);
    },
  });
};

async function fresh() {
  const c = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  await c.addInitScript(INSTRUMENT);
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  return { c, p, errors };
}
/** A route that holds matching requests until released (then continues or fulfils). */
function hold(p, glob, fulfil) {
  let release;
  const gate = new Promise((r) => (release = r));
  const routed = p.route(glob, async (route) => {
    await gate;
    try {
      await (fulfil ? route.fulfill(fulfil) : route.continue());
    } catch {
      /* request already aborted by the page */
    }
  });
  return { routed, release: () => release() };
}
async function leave(p) {
  // Client-side navigation away from the museum: the component unmounts and aborts the mount.
  await p.evaluate(() => {
    window.__host = document.querySelector("[data-scene]");
    window.__left = performance.now();
    document.querySelector('a[href$="/work"]').click();
  });
  await p.waitForURL("**/en/work");
}
async function state(p) {
  return p.evaluate(() => {
    const L = window.__lc;
    const host = window.__host ?? document.querySelector("[data-scene]");
    return {
      contexts: L.gl.length,
      contextsLost: L.gl.filter((g) => g.c.isContextLost()).length,
      gpuTextures: L.tex,
      unhandled: L.unhandled,
      disposed: host?.dataset.disposed ?? null,
      state: document.querySelector("[data-state]")?.dataset.state ?? null,
      canvasesInHost: host ? host.querySelectorAll("canvas").length : null,
      lateImages: window.__left
        ? L.img.filter((i) => i.load > window.__left).map((i) => i.src)
        : [],
      images: L.img.map((i) => ({
        src: i.src,
        ms: i.load ? Math.round(i.load - i.at) : i.error ? "error" : "pending",
      })),
    };
  });
}
/** Wait (bounded) for the abandoned host to report disposal; returns ms after leaving. */
async function disposedAfterLeaving(p, limit = 8000) {
  try {
    await p.waitForFunction(
      () => window.__host?.dataset.disposed === "true",
      null,
      {
        timeout: limit,
      },
    );
    return p.evaluate(() => Math.round(performance.now() - window.__left));
  } catch {
    return null;
  }
}
async function scenario(name, expect, fn) {
  const { c, p, errors } = await fresh();
  let row;
  try {
    const detail = await fn(p);
    await sleep(600);
    const s = { ...(await state(p)), ...detail, pageErrors: errors };
    const failures = expect(s);
    row = { name, pass: failures.length === 0, failures, ...s };
  } catch (e) {
    row = { name, pass: false, failures: [String(e)], pageErrors: errors };
  }
  result.scenarios.push(row);
  console.log((row.pass ? "PASS " : "FAIL ") + name, row.failures.join("; "));
  await c.close();
}
// Common expectations: nothing unhandled, every abandoned context released.
const clean = (s, live = 0) =>
  [
    s.unhandled?.length ? "unhandled rejection: " + s.unhandled.join(",") : "",
    s.pageErrors?.length ? "page error: " + s.pageErrors.join(",") : "",
    s.contexts - s.contextsLost !== live
      ? `live WebGL contexts ${s.contexts - s.contextsLost} (expected ${live})`
      : "",
  ].filter(Boolean);
const released = (s) =>
  [
    ...clean(s),
    s.disposed !== "true" ? "abandoned host not disposed: " + s.disposed : "",
  ].filter(Boolean);

const MUSEUM = "/en/museum";
const imgDone = (p, file) =>
  p.waitForFunction(
    (f) => window.__lc.img.some((i) => i.src.endsWith(f) && i.load),
    file,
    { timeout: 60000 },
  );

// 1. Abort while the Gallery GLB is still downloading.
await scenario("abort-during-gallery-glb", released, async (p) => {
  const h = hold(p, "**/museum/shadow-gallery/gallery.glb");
  await h.routed;
  await p.goto(base + MUSEUM);
  await imgDone(p, "gallery-light.jpg");
  await imgDone(p, "gallery-daylight.jpg");
  await leave(p);
  const ms = await disposedAfterLeaving(p);
  h.release();
  return { releasedMsAfterLeaving: ms };
});
// 2. Abort while both Gallery lightmaps are pending (the GLB has arrived).
await scenario(
  "abort-while-lightmaps-pending",
  (s) =>
    [
      ...released(s),
      s.releasedMsAfterLeaving === null || s.releasedMsAfterLeaving > 1000
        ? "abandoned mount held until the lightmaps arrived: " +
          s.releasedMsAfterLeaving
        : "",
    ].filter(Boolean),
  async (p) => {
    const h = hold(p, "**/museum/shadow-gallery/gallery-*.jpg");
    await h.routed;
    const glb = p.waitForEvent("requestfinished", {
      predicate: (r) => r.url().endsWith("/gallery.glb"),
      timeout: 60000,
    });
    await p.goto(base + MUSEUM);
    await glb;
    await sleep(300);
    await leave(p);
    const ms = await disposedAfterLeaving(p, 2500);
    h.release();
    await sleep(800);
    return {
      releasedMsAfterLeaving: ms ?? (await disposedAfterLeaving(p, 8000)),
      lightmapsHeldMs: 2500,
    };
  },
);
// 3. The GLB fails (HTTP 503) while the lightmaps are still loading.
await scenario(
  "glb-503-while-lightmaps-loading",
  (s) =>
    [
      ...clean(s),
      s.state !== "fallback" ? "state " + s.state : "",
      s.disposed !== "true" ? "not disposed" : "",
    ].filter(Boolean),
  async (p) => {
    await p.route("**/museum/shadow-gallery/gallery.glb", (r) =>
      r.fulfill({ status: 503, body: "unavailable" }),
    );
    await p.route("**/museum/shadow-gallery/gallery-*.jpg", async (r) => {
      await sleep(1500);
      await r.continue();
    });
    await p.goto(base + MUSEUM);
    await p.waitForSelector('[data-state="fallback"]', { timeout: 60000 });
  },
);
// 4. One lightmap fails while the other is still loading (it succeeds later).
await scenario(
  "one-lightmap-fails-other-late",
  (s) =>
    [
      ...clean(s),
      s.state !== "fallback" ? "state " + s.state : "",
      s.disposed !== "true" ? "not disposed" : "",
    ].filter(Boolean),
  async (p) => {
    await p.route("**/museum/shadow-gallery/gallery-daylight.jpg", (r) =>
      r.fulfill({ status: 503, body: "unavailable" }),
    );
    await p.route("**/museum/shadow-gallery/gallery-light.jpg", async (r) => {
      await sleep(2000);
      await r.continue();
    });
    await p.goto(base + MUSEUM);
    await p.waitForSelector('[data-state="fallback"]', { timeout: 60000 });
    const fellBackAt = await p.evaluate(() => performance.now());
    await imgDone(p, "gallery-light.jpg");
    const late = await p.evaluate(
      (t) => window.__lc.img.filter((i) => i.load > t).map((i) => i.src),
      fellBackAt,
    );
    return { arrivedAfterFallback: late };
  },
);
// 5. Abort the moment the Gallery GLB download completes (during read / GLTF parse).
await scenario("abort-at-gallery-parse", released, async (p) => {
  await p.route("**/museum/shadow-gallery/gallery.glb", async (r) => {
    await sleep(1200); // let everything else finish first
    await r.continue();
  });
  await p.goto(base + MUSEUM);
  await p.waitForEvent("requestfinished", {
    predicate: (r) => r.url().endsWith("/gallery.glb"),
    timeout: 60000,
  });
  await leave(p);
  return { releasedMsAfterLeaving: await disposedAfterLeaving(p) };
});
// 6. Asset-contract failure: a stale/mismatched GLB (wrong materials) served as the Gallery.
await scenario(
  "mismatched-gallery-glb",
  (s) =>
    [
      ...clean(s),
      s.state !== "fallback" ? "state " + s.state : "",
      s.disposed !== "true" ? "host not disposed: " + s.disposed : "",
    ].filter(Boolean),
  async (p) => {
    await p.route("**/museum/shadow-gallery/gallery.glb", (r) =>
      r.fulfill({
        status: 200,
        body: MISMATCH,
        contentType: "model/gltf-binary",
      }),
    );
    await p.goto(base + MUSEUM);
    await p.waitForSelector('[data-state="fallback"]', { timeout: 60000 });
  },
);
// 7. A failed mount followed by a successful one in the same page (client navigation).
await scenario(
  "failed-then-successful-remount",
  (s) =>
    [
      ...clean(s, 1),
      s.state !== "ready" ? "second mount " + s.state : "",
    ].filter(Boolean),
  async (p) => {
    await p.route("**/museum/shadow-gallery/gallery.glb", (r) =>
      r.fulfill({ status: 503, body: "unavailable" }),
    );
    await p.goto(base + MUSEUM);
    await p.waitForSelector('[data-state="fallback"]', { timeout: 60000 });
    await p.unroute("**/museum/shadow-gallery/gallery.glb");
    await leave(p);
    await p.goBack();
    await p.waitForURL("**" + MUSEUM);
    await p.waitForSelector('[data-state="ready"]', { timeout: 90000 });
    await p.evaluate(() => (window.__host = null));
  },
);
// 8. Repeated navigation and remount (success, abandon mid-load, success ...).
await scenario(
  "repeated-remount-with-abandoned-loads",
  (s) =>
    [
      ...clean(s, 1),
      s.state !== "ready" ? "final mount " + s.state : "",
    ].filter(Boolean),
  async (p) => {
    const counts = [];
    await p.goto(base + MUSEUM);
    for (let i = 0; i < 3; i++) {
      await p.waitForSelector('[data-state="ready"]', { timeout: 90000 });
      const m = JSON.parse(
        await p.locator("[data-scene]").getAttribute("data-metrics"),
      );
      counts.push({ geometries: m.geometries, textures: m.textures });
      await leave(p);
      await disposedAfterLeaving(p);
      // Come back, and abandon this mount immediately while it is still loading ...
      await p.goBack();
      await p.waitForURL("**" + MUSEUM);
      await leave(p);
      await disposedAfterLeaving(p);
      // ... then mount again for the next round.
      await p.goBack();
      await p.waitForURL("**" + MUSEUM);
    }
    await p.waitForSelector('[data-state="ready"]', { timeout: 90000 });
    await p.evaluate(() => (window.__host = null));
    const created = await p.evaluate(() => window.__lc.tex.created);
    const live = JSON.parse(
      await p.locator("[data-scene]").getAttribute("data-metrics"),
    ).textures;
    const same = counts.every(
      (x) => JSON.stringify(x) === JSON.stringify(counts[0]),
    );
    if (!same) throw Error("resource counts drift " + JSON.stringify(counts));
    // Earlier mounts' contexts must all be lost (checked by clean()); counts must not drift.
    return {
      perMountCounts: counts,
      gpuTexturesCreatedTotal: created,
      liveInFinalMount: live,
    };
  },
);
result.pass = result.scenarios.every((s) => s.pass);
await writeFile(out, JSON.stringify(result, null, 2));
console.log(result.pass ? "ALL PASS" : "FAILURES PRESENT");
await browser.close();
