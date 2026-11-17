import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const stage = process.argv[2];
if (!stage || !/^[a-z0-9-]+$/.test(stage))
  throw new Error("New named evidence stage required");
const dir = `docs/phase-2a-s0-p1/evidence/${stage}`;
await mkdir(dir);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = {
  browser: browser.version(),
  head: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  cases: [],
};
for (const [name, w, h, locale, asset] of [
  ["c1-a", 1586, 992, "en", "c1a"],
  ["desktop", 1440, 900, "en", "p1"],
  ["native", 1586, 992, "en", "p1"],
  ["mobile", 390, 844, "en", "p1"],
  ["vietnamese-mobile", 390, 844, "vi", "p1"],
  ["reduced-motion", 1440, 900, "en", "p1"],
  ["no-webgl", 1440, 900, "en", "p1"],
  ["no-javascript", 1440, 900, "en", "p1"],
  ["g1-depth", 1586, 992, "en", "p1-g1"],
]) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    reducedMotion: name === "reduced-motion" ? "reduce" : "no-preference",
    javaScriptEnabled: name !== "no-javascript",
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
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...args) {
        return String(t).includes("webgl") ? null : orig.call(this, t, ...args);
      };
    });
  const response = await page.goto(
    `http://127.0.0.1:3210/prototype/arrival/${locale}?asset=${asset}&light=b${name === "g1-depth" ? "&view=depth" : ""}`,
  );
  if (name !== "no-javascript") {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector(
      name === "no-webgl"
        ? '[data-arrival-render="fallback"]'
        : '[data-blender-status="ready"]',
    );
  } else await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  if (["mobile", "vietnamese-mobile", "desktop"].includes(name))
    await page.screenshot({ path: `${dir}/${name}-viewport.png` });
  if (name === "native")
    await page.screenshot({
      path: `${dir}/material-closeup.png`,
      clip: { x: 945, y: 170, width: 605, height: 650 },
    });
  const metrics = await page.evaluate(() => ({
    scene: document.querySelector("[data-metrics]")?.dataset.metrics,
    asset: document.querySelector("[data-blender-metrics]")?.dataset
      .blenderMetrics,
    overflow: document.documentElement.scrollWidth - innerWidth,
    cls: window.__cls ?? null,
    gpu: (() => {
      const g = document.querySelector("canvas")?.getContext("webgl2");
      if (!g) return null;
      const ext = g.getExtension("WEBGL_debug_renderer_info");
      return {
        vendor: g.getParameter(ext ? ext.UNMASKED_VENDOR_WEBGL : g.VENDOR),
        renderer: g.getParameter(
          ext ? ext.UNMASKED_RENDERER_WEBGL : g.RENDERER,
        ),
      };
    })(),
    headline: document.querySelector("h1")?.getBoundingClientRect().toJSON(),
    actions: Array.from(document.querySelectorAll("main a"), (a) => ({
      text: a.textContent,
      rect: a.getBoundingClientRect().toJSON(),
    })),
    resources: performance.getEntriesByType("resource").map((r) => ({
      name: new URL(r.name).pathname,
      transferSize: r.transferSize,
      encodedBodySize: r.encodedBodySize,
      duration: r.duration,
    })),
  }));
  const axe =
    name === "no-javascript"
      ? null
      : (await new AxeBuilder({ page }).analyze()).violations.map((v) => ({
          id: v.id,
          impact: v.impact,
        }));
  results.cases.push({
    name,
    viewport: [w, h],
    dpr: 1,
    locale,
    asset,
    status: response.status(),
    errors,
    warnings,
    axe,
    metrics,
  });
  await context.close();
}
for (const [name, panels] of [
  [
    "concept-final",
    [
      ["Approved concept (art direction)", "reference"],
      ["P1 actual Chrome / physical glass", "native"],
    ],
  ],
  [
    "c1-final",
    [
      ["C1 A actual Chrome baseline", "c1-a"],
      ["P1 actual Chrome / physical glass", "native"],
    ],
  ],
]) {
  const imgs = await Promise.all(
    panels.map(async ([label, file]) => ({
      label,
      data: (
        await readFile(
          file === "reference"
            ? "docs/museum-foundation/references/visual-v1/concepts/01_arrival_editorial_sculptural.png"
            : `${dir}/${file}.png`,
        )
      ).toString("base64"),
    })),
  );
  const page = await browser.newPage({
    viewport: { width: 1800, height: 700 },
  });
  await page.setContent(
    `<body style="margin:0;background:#eee5d6;font-family:Arial"><h2>P1 ${name} / actual unretouched captures</h2><div style="display:flex">${imgs.map((i) => `<section style="width:50%"><p>${i.label}</p><img style="width:100%" src="data:image/png;base64,${i.data}"></section>`).join("")}</div>`,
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
      warnings: c.warnings,
      axe: c.axe,
      overflow: c.metrics.overflow,
      cls: c.metrics.cls,
    })),
    null,
    2,
  ),
);
