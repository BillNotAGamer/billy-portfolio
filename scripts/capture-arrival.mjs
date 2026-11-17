import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const dir = process.argv[2] ?? "docs/phase-2a-s0/evidence";
const baseUrl = process.argv[3] ?? "http://127.0.0.1:3210";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = {
  head: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  browser: browser.version(),
  cases: [],
};
for (const item of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "reference-native", width: 1586, height: 992 },
  { name: "mobile", width: 390, height: 844 },
  { name: "reduced-motion", width: 1440, height: 900, reducedMotion: "reduce" },
  { name: "semantic", width: 1440, height: 900, semantic: true },
  { name: "vietnamese-mobile", width: 390, height: 844, locale: "vi" },
  { name: "no-javascript", width: 390, height: 844, javaScriptEnabled: false },
]) {
  const context = await browser.newContext({
    viewport: { width: item.width, height: item.height },
    deviceScaleFactor: 1,
    reducedMotion: item.reducedMotion ?? "no-preference",
    javaScriptEnabled: item.javaScriptEnabled ?? true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(() => {
    window.__arrivalCLS = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.__arrivalCLS += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const response = await page.goto(
    `${baseUrl}/prototype/arrival/${item.locale ?? "en"}${item.semantic ? "?semantic=1" : ""}`,
  );
  await page.evaluate(() => document.fonts.ready);
  if (!item.semantic && item.javaScriptEnabled !== false)
    await page.waitForSelector('[data-arrival-render="ready"]', {
      timeout: 30000,
    });
  await page.screenshot({ path: `${dir}/${item.name}.png`, fullPage: true });
  const metrics = await page.evaluate(() => ({
    heading: document.querySelector("h1")?.textContent,
    lang: document.documentElement.lang,
    overflow: document.documentElement.scrollWidth - innerWidth,
    cls: window.__arrivalCLS ?? null,
    canvas: document.querySelector("canvas") !== null,
    scene: document
      .querySelector("[data-metrics]")
      ?.getAttribute("data-metrics"),
    resources: performance.getEntriesByType("resource").map((e) => ({
      name: new URL(e.name).pathname,
      transferSize: e.transferSize,
      encodedBodySize: e.encodedBodySize,
      duration: e.duration,
    })),
  }));
  await page.keyboard.press("Tab");
  const focused = await page.locator(":focus").textContent();
  const axe =
    item.javaScriptEnabled === false
      ? null
      : (await new AxeBuilder({ page }).analyze()).violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target),
        }));
  results.cases.push({
    ...item,
    dpr: 1,
    status: response.status(),
    metrics,
    errors,
    axe,
    firstFocus: focused,
  });
  await context.close();
}
const compare = await browser.newPage({
  viewport: { width: 1586, height: 640 },
});
const ref = (
  await readFile(
    "docs/museum-foundation/references/visual-v1/concepts/01_arrival_editorial_sculptural.png",
  )
).toString("base64");
const actual = (await readFile(`${dir}/reference-native.png`)).toString(
  "base64",
);
await compare.setContent(
  `<html><body style="margin:0;background:#f4eee4;font-family:Arial"><h1 style="font-size:20px;padding:16px">ARRIVAL — approved concept / actual browser render</h1><div style="display:flex"><div style="width:50%"><p>Approved artistic target — not application output</p><img style="width:100%" src="data:image/png;base64,${ref}"></div><div style="width:50%"><p>Actual Chrome render — procedural geometry + DOM type</p><img style="width:100%" src="data:image/png;base64,${actual}"></div></div></body></html>`,
);
await compare.evaluate(() =>
  Promise.all(Array.from(document.images, (img) => img.decode())),
);
await compare.screenshot({ path: `${dir}/comparison.png`, fullPage: true });
await browser.close();
await writeFile(
  `${dir}/browser-results.json`,
  JSON.stringify(results, null, 2),
);
console.log(
  JSON.stringify(
    results.cases.map((x) => ({
      name: x.name,
      status: x.status,
      canvas: x.metrics.canvas,
      overflow: x.metrics.overflow,
      cls: x.metrics.cls,
      errors: x.errors,
      axe: x.axe,
    })),
    null,
    2,
  ),
);
