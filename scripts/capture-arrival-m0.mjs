import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const stage = process.argv[2];
if (!stage || !/^[a-z0-9-]+$/.test(stage)) throw Error("New stage required");
const dir = `docs/phase-2a-s0-m0/evidence/${stage}`;
await mkdir(dir);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = { browser: browser.version(), cases: [] };
for (const [name, w, h, locale, asset] of [
  ["p1", 1586, 992, "en", "p1"],
  ["desktop", 1440, 900, "en", "m0"],
  ["native", 1586, 992, "en", "m0"],
  ["silhouette", 1586, 992, "en", "m0-silhouette"],
  ["mobile", 390, 844, "en", "m0"],
  ["mobile-vi", 390, 844, "vi", "m0"],
  ["reduced-motion", 1440, 900, "en", "m0"],
  ["no-webgl", 1440, 900, "en", "m0"],
  ["v1", 1440, 900, "en", "m0"],
  ["v2", 1440, 900, "en", "m0"],
  ["v3", 1440, 900, "en", "m0"],
]) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    reducedMotion: name === "reduced-motion" ? "reduce" : "no-preference",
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
  if (name === "no-webgl")
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        return String(t).includes("webgl")
          ? null
          : original.call(this, t, ...a);
      };
    });
  const response = await page.goto(
    `http://127.0.0.1:3211/prototype/arrival/${locale}?asset=${asset}${/^v[123]$/.test(name) ? "&view=" + name : ""}`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector(
    name === "no-webgl"
      ? '[data-arrival-render="fallback"]'
      : '[data-blender-status="ready"]',
  );
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  if (name.startsWith("mobile"))
    await page.screenshot({ path: `${dir}/${name}-viewport.png` });
  const metrics = await page.evaluate(() => ({
    scene: document.querySelector("[data-metrics]")?.dataset.metrics,
    asset: document.querySelector("[data-blender-metrics]")?.dataset
      .blenderMetrics,
    bounds: document.querySelector("[data-m0-bounds]")?.dataset.m0Bounds,
    headline: document.querySelector("h1").getBoundingClientRect().toJSON(),
    textLineRects: Array.from(
      document.querySelectorAll("h1,main section p"),
    ).flatMap((element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const rectangles = [];
      while (walker.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        for (const rect of range.getClientRects())
          if (rect.width && rect.height)
            rectangles.push({
              text: walker.currentNode.textContent,
              rect: rect.toJSON(),
            });
      }
      return rectangles;
    }),
    text: Array.from(
      document.querySelectorAll("main section p,main a"),
      (a) => ({
        text: a.textContent,
        rect: a.getBoundingClientRect().toJSON(),
      }),
    ),
    overflow: document.documentElement.scrollWidth - innerWidth,
    cls: window.__cls,
    resources: performance.getEntriesByType("resource").map((r) => ({
      path: new URL(r.name).pathname,
      transfer: r.transferSize,
      encoded: r.encodedBodySize,
      duration: r.duration,
    })),
  }));
  const axe = (await new AxeBuilder({ page }).analyze()).violations.map(
    (v) => ({ id: v.id, impact: v.impact }),
  );
  results.cases.push({
    name,
    viewport: [w, h],
    dpr: 1,
    locale,
    status: response.status(),
    errors,
    warnings,
    axe,
    metrics,
  });
  await context.close();
}
for (const [name, left, leftLabel] of [
  ["p1-m0", "p1", "P1 production / controlled camera"],
  ["concept-m0", "reference", "Approved concept / artistic reference"],
]) {
  const panels = [];
  for (const [file, label] of [
    [left, leftLabel],
    ["native", "M0 neutral clay / controlled camera"],
  ]) {
    const path =
      file === "reference"
        ? "docs/museum-foundation/references/visual-v1/concepts/01_arrival_editorial_sculptural.png"
        : `${dir}/${file}.png`;
    panels.push({ label, data: (await readFile(path)).toString("base64") });
  }
  const page = await browser.newPage({
    viewport: { width: 1800, height: 730 },
  });
  await page.setContent(
    `<body style="font:18px Arial;background:#eee4d3;margin:0"><h2>${name}: unretouched actual sources</h2><div style="display:flex">${panels.map((p) => `<section style="width:50%"><p>${p.label}</p><img style="width:100%" src="data:image/png;base64,${p.data}"></section>`).join("")}</div>`,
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
  results.cases.map((c) => ({
    name: c.name,
    errors: c.errors,
    warnings: c.warnings,
    axe: c.axe,
    overflow: c.metrics.overflow,
    cls: c.metrics.cls,
  })),
);
