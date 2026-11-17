import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const stage = process.argv[2] ?? "shared";
const winner = process.argv[3] ?? "c1a";
if (!/^[a-z0-9-]+$/.test(stage) || !["c1a", "c1b"].includes(winner))
  throw new Error("New named stage and fixed candidate required");
const dir = `docs/phase-2a-s0-c1/evidence/${stage}`;
await mkdir(dir);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = {
  browser: browser.version(),
  head: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  comparison:
    "shared R1 camera, R2 Candidate B lighting; no art-directed camera override",
  cases: [],
};
for (const [name, w, h, locale, asset] of [
  ["a2", 1586, 992, "en", "a2"],
  ["a-desktop", 1440, 900, "en", "c1a"],
  ["a-native", 1586, 992, "en", "c1a"],
  ["b-desktop", 1440, 900, "en", "c1b"],
  ["b-native", 1586, 992, "en", "c1b"],
  ["a-clay", 1440, 900, "en", "c1a-clay"],
  ["b-clay", 1440, 900, "en", "c1b-clay"],
  ["mobile", 390, 844, "en", winner],
  ["vietnamese-mobile", 390, 844, "vi", winner],
  ["reduced-motion", 1440, 900, "en", winner],
  ["no-webgl", 1440, 900, "en", winner],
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
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...args) {
        return String(t).includes("webgl") ? null : orig.call(this, t, ...args);
      };
    });
  const response = await page.goto(
    `http://127.0.0.1:3210/prototype/arrival/${locale}?asset=${asset}&light=b`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector(
    name === "no-webgl"
      ? '[data-arrival-render="fallback"]'
      : '[data-blender-status="ready"]',
  );
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  if (
    name.endsWith("desktop") ||
    name === "mobile" ||
    name === "vietnamese-mobile"
  )
    await page.screenshot({
      path: `${dir}/${name}-viewport.png`,
      fullPage: false,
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
    (v) => ({ id: v.id, impact: v.impact }),
  );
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
    "a-b",
    [
      ["A — Monumental Interlock", "a-native"],
      ["B — Open Folio Architecture", "b-native"],
    ],
  ],
  [
    "reference-a-b",
    [
      ["Approved concept (art direction only)", "reference"],
      ["Actual Chrome A", "a-native"],
      ["Actual Chrome B", "b-native"],
    ],
  ],
  [
    "a2-a-b",
    [
      ["Actual Chrome A2", "a2"],
      ["Actual Chrome A", "a-native"],
      ["Actual Chrome B", "b-native"],
    ],
  ],
]) {
  const images = await Promise.all(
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
    `<body style="margin:0;background:#eee5d6;font-family:Arial"><h2>C1 — ${name} / shared camera and lighting</h2><div style="display:flex">${images.map((i) => `<section style="width:${100 / images.length}%"><p>${i.label}</p><img style="width:100%" src="data:image/png;base64,${i.data}"></section>`).join("")}</div>`,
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
      status: c.status,
      errors: c.errors,
      warnings: c.warnings,
      axe: c.axe,
      overflow: c.metrics.overflow,
      cls: c.metrics.cls,
      scene: c.metrics.scene,
      asset: c.metrics.asset,
    })),
    null,
    2,
  ),
);
