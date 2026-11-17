import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const dir = "docs/phase-2a-s0-a2/evidence/final";
await mkdir(dir);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = { browser: browser.version(), cases: [] };
for (const [name, w, h, locale, variant] of [
  ["baseline", 1440, 900, "en", "r2"],
  ["authored", 1440, 900, "en", "a2"],
  ["reference-native", 1586, 992, "en", "a2"],
  ["mobile", 390, 844, "en", "a2"],
  ["vietnamese-mobile", 390, 844, "vi", "a2"],
  ["reduced-motion", 1440, 900, "en", "a2"],
  ["no-webgl", 1440, 900, "en", "a2"],
]) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    reducedMotion: name === "reduced-motion" ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  if (name === "no-webgl")
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...args) {
        return String(t).includes("webgl")
          ? null
          : original.call(this, t, ...args);
      };
    });
  await page.goto(
    `http://127.0.0.1:3210/prototype/arrival/${locale}?light=b&asset=${variant}`,
  );
  await page.evaluate(() => document.fonts.ready);
  if (name === "no-webgl")
    await page.waitForSelector('[data-arrival-render="fallback"]');
  else {
    await page.waitForSelector('[data-arrival-render="ready"]');
    if (variant === "a2")
      await page.waitForSelector('[data-blender-status="ready"]');
  }
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  if (["baseline", "authored"].includes(name))
    await page.screenshot({
      path: `${dir}/${name}-detail.png`,
      clip: { x: 870, y: 180, width: 550, height: 540 },
    });
  const metrics = await page.evaluate(() => ({
    scene: document.querySelector("[data-metrics]")?.dataset.metrics,
    asset: document.querySelector("[data-blender-metrics]")?.dataset
      .blenderMetrics,
    overflow: document.documentElement.scrollWidth - innerWidth,
    cls: window.__cls,
    resources: performance.getEntriesByType("resource").map((r) => ({
      name: new URL(r.name).pathname,
      transferSize: r.transferSize,
      encodedBodySize: r.encodedBodySize,
    })),
  }));
  const axe = (await new AxeBuilder({ page }).analyze()).violations.map(
    (v) => v.id,
  );
  results.cases.push({
    name,
    viewport: [w, h],
    dpr: 1,
    locale,
    variant,
    errors,
    axe,
    metrics,
  });
  await context.close();
}
for (const [name, left, right] of [
  ["comparison", "baseline", "authored"],
  ["detail-comparison", "baseline-detail", "authored-detail"],
  ["concept-comparison", "concept", "reference-native"],
]) {
  const paths = [left, right].map((n) =>
    n === "concept"
      ? "docs/museum-foundation/references/visual-v1/concepts/01_arrival_editorial_sculptural.png"
      : `${dir}/${n}.png`,
  );
  const imgs = await Promise.all(
    paths.map(async (p) => (await readFile(p)).toString("base64")),
  );
  const page = await browser.newPage({
    viewport: { width: 1586, height: 700 },
  });
  await page.setContent(
    `<body style="margin:0;background:#eee5d5;font-family:Arial"><h2>A2 controlled comparison — ${name}</h2><div style="display:flex">${imgs.map((s, i) => `<section style="width:50%"><p>${i === 0 ? left : right} — ${left === "concept" && i === 0 ? "approved art direction" : "actual production Chrome"}</p><img style="width:100%" src="data:image/png;base64,${s}"></section>`).join("")}</div>`,
  );
  await page.evaluate(() =>
    Promise.all(Array.from(document.images, (i) => i.decode())),
  );
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  await page.close();
}
await browser.close();
await writeFile(`${dir}/results.json`, JSON.stringify(results, null, 2));
console.log(
  JSON.stringify(
    results.cases.map((c) => ({
      name: c.name,
      errors: c.errors,
      axe: c.axe,
      metrics: c.metrics,
    })),
    null,
    2,
  ),
);
