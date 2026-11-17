import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = {
  browser: browser.version(),
  head: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  purpose: "Unmodified P1 production baseline; no LD1 browser experiment.",
  cases: [],
};
for (const [name, w, h] of [
  ["native", 1586, 992],
  ["desktop", 1440, 900],
]) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [],
    warnings = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
    if (m.type() === "warning") warnings.push(m.text());
  });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const response = await page.goto(
    "http://127.0.0.1:3210/prototype/arrival/en?asset=p1",
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('[data-blender-status="ready"]');
  await page.screenshot({
    path: `docs/phase-2a-s0-ld1/evidence/chrome-${name}.png`,
    fullPage: true,
  });
  if (name === "native")
    await page.screenshot({
      path: "docs/phase-2a-s0-ld1/evidence/chrome-closeup.png",
      clip: { x: 945, y: 170, width: 605, height: 650 },
    });
  const metrics = await page.evaluate(() => {
    const canvas = document.querySelector("canvas"),
      gl = canvas.getContext("webgl2"),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    const h = document.querySelector("[data-metrics]");
    return {
      scene: JSON.parse(h.dataset.metrics),
      asset: JSON.parse(h.dataset.blenderMetrics),
      gpu: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      host: canvas.getBoundingClientRect().toJSON(),
      overflow: document.documentElement.scrollWidth - innerWidth,
      cls: window.__cls,
      resources: performance.getEntriesByType("resource").map((r) => ({
        path: new URL(r.name).pathname,
        transfer: r.transferSize,
        encoded: r.encodedBodySize,
        duration: r.duration,
      })),
    };
  });
  const before = metrics.scene.renders;
  await page.waitForTimeout(500);
  const after = await page
    .locator("[data-metrics]")
    .evaluate((h) => JSON.parse(h.dataset.metrics).renders);
  const axe = (await new AxeBuilder({ page }).analyze()).violations.map(
    (v) => ({ id: v.id, impact: v.impact }),
  );
  results.cases.push({
    name,
    viewport: [w, h],
    dpr: 1,
    locale: "en",
    status: response.status(),
    errors,
    warnings,
    axe,
    stationary: before === after,
    metrics,
  });
  await context.close();
}
await browser.close();
await writeFile(
  "docs/phase-2a-s0-ld1/CHROME_BASELINE.json",
  JSON.stringify(results, null, 2),
  { flag: "wx" },
);
console.log(
  results.cases.map((c) => ({
    name: c.name,
    status: c.status,
    errors: c.errors,
    warnings: c.warnings,
    axe: c.axe,
    stationary: c.stationary,
    ready: c.metrics.asset.readyTotalMs,
  })),
);
