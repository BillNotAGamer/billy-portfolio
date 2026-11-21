// P2B Shadow Gallery lifecycle checks in real Chrome (flag-on server).
// Usage: node docs/shadow-gallery/lifecycle.mjs <baseUrl> <out.json>
//  - gallery GLB / lightmap failure -> semantic fallback, scene disposed, Archive content intact
//  - repeated museum <-> Archive navigation: each mount disposes, GPU resource counts stay stable
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const [base, out] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const result = { browser: browser.version(), base, checks: [], errors: [] };
async function check(name, fn) {
  try {
    const detail = await fn();
    result.checks.push({ name, pass: true, ...(detail ? { detail } : {}) });
  } catch (e) {
    result.checks.push({ name, pass: false, error: String(e) });
  }
}
async function fresh() {
  const c = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const p = await c.newPage();
  p.on("pageerror", (e) => result.errors.push(e.message));
  return { c, p };
}
for (const asset of [
  "gallery.glb",
  "gallery-daylight.jpg",
  "gallery-light.jpg",
]) {
  const { c, p } = await fresh();
  await p.route("**/museum/shadow-gallery/" + asset, (r) =>
    r.fulfill({ status: 503, body: "unavailable" }),
  );
  await check("gallery-asset-failure-fallback:" + asset, async () => {
    await p.goto(base + "/en/museum");
    await p.waitForSelector('[data-state="fallback"]', { timeout: 60000 });
    const disposed = await p
      .locator("[data-scene]")
      .getAttribute("data-disposed");
    const articles = await p.locator("#collection article").count();
    if (disposed !== "true") throw Error("scene not disposed: " + disposed);
    if (articles !== 3) throw Error("collection articles " + articles);
    return { disposed, articles };
  });
  await c.close();
}
{
  const { c, p } = await fresh();
  await check("repeated-mount-dispose-stable", async () => {
    const counts = [];
    for (let i = 0; i < 3; i++) {
      await p.goto(base + "/en/museum");
      await p.waitForSelector('[data-state="ready"]', { timeout: 90000 });
      await p.evaluate(() =>
        scrollTo({
          top:
            0.6 *
            (document.querySelector("[data-astra]").offsetHeight - innerHeight),
          behavior: "instant",
        }),
      );
      await p.waitForFunction(
        () =>
          Math.abs(
            Number(document.querySelector("[data-scene]").dataset.progress) -
              0.6,
          ) < 0.001,
        null,
        { timeout: 30000 },
      );
      const m = JSON.parse(
        await p.locator("[data-scene]").getAttribute("data-metrics"),
      );
      counts.push({
        geometries: m.geometries,
        textures: m.textures,
        drawCalls: m.drawCalls,
      });
      await p.evaluate(
        () => (window.__host = document.querySelector("[data-scene]")),
      );
      await p.getByRole("link", { name: "Archive", exact: false }).click();
      await p.waitForURL("**/en/work");
      await p.waitForFunction(() => window.__host?.dataset.disposed === "true");
    }
    const same = counts.every(
      (x) => JSON.stringify(x) === JSON.stringify(counts[0]),
    );
    if (!same) throw Error("resource counts drift " + JSON.stringify(counts));
    return counts;
  });
  await c.close();
}
await writeFile(out, JSON.stringify(result, null, 2));
console.log(
  result.checks.map((x) => (x.pass ? "PASS " : "FAIL ") + x.name).join("\n"),
  result.errors,
);
await browser.close();
