// P2B continuous Chrome recording: Eclipse -> Shadow Gallery -> first exhibit approach -> Gallery
// -> Eclipse, in one unedited take with native wheel input after one initial seek.
// Usage: node docs/shadow-gallery/record.mjs <baseUrl> <outDir> [width height locale from to]
import { chromium } from "@playwright/test";
import { mkdir, writeFile, rename } from "node:fs/promises";

const [
  base,
  out,
  w = "1440",
  h = "900",
  locale = "en",
  from = "0.30",
  to = "0.64",
] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const size = { width: Number(w), height: Number(h) };
const mobile = size.width < 800;
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: size,
  deviceScaleFactor: 1,
  isMobile: mobile,
  hasTouch: mobile,
  recordVideo: { dir: out, size },
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(base + "/" + locale + "/museum");
await page.waitForSelector('[data-state="ready"]', { timeout: 90000 });
await page.evaluate(
  (p) =>
    scrollTo(
      0,
      p * (document.querySelector("[data-astra]").offsetHeight - innerHeight),
    ),
  Number(from),
);
await page.waitForTimeout(1500);
await page.mouse.move(size.width * 0.7, size.height * 0.75);
const samples = [];
const sample = async (phase) =>
  samples.push({
    phase,
    t: Date.now(),
    p: Number(await page.locator("[data-scene]").getAttribute("data-progress")),
  });
const delta = mobile ? 20 : 32;
for (const [phase, sign, until] of [
  ["forward", 1, Number(to)],
  ["reverse", -1, Number(from)],
]) {
  for (let i = 0; i < 600; i++) {
    await page.mouse.wheel(0, sign * delta);
    await page.waitForTimeout(110);
    await sample(phase);
    const p = samples.at(-1).p;
    if (sign > 0 ? p >= until : p <= until) break;
  }
  await page.waitForTimeout(1600);
}
const metrics = JSON.parse(
  await page.locator("[data-scene]").getAttribute("data-metrics"),
);
const video = page.video();
await context.close();
const name = `${out}/gallery-${w}x${h}-${locale}-forward-reverse.webm`;
await rename(await video.path(), name);
const iv = metrics.intervals.filter((x) => x < 1000).sort((a, b) => a - b);
const pct = (q) => iv[Math.min(iv.length - 1, Math.floor(q * iv.length))];
await writeFile(
  name.replace(".webm", ".json"),
  JSON.stringify(
    {
      browser: browser.version(),
      input: `Native automated wheel events (${delta}px, 110 ms cadence) forward to p>=${to} then reverse to p<=${from}; one initial seek to p=${from}. Continuous unedited recording, not manual human scrolling.`,
      range: [
        Math.min(...samples.map((s) => s.p)),
        Math.max(...samples.map((s) => s.p)),
      ],
      frameIntervalsMs: {
        count: iv.length,
        p50: pct(0.5),
        p95: pct(0.95),
        max: iv.at(-1),
      },
      drawCalls: metrics.drawCalls,
      triangles: metrics.triangles,
      errors,
      samples,
    },
    null,
    1,
  ),
);
console.log(name, errors.length ? errors : "no page errors");
await browser.close();
