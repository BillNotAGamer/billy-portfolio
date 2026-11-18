// Continuous, unedited Chrome recording of the exterior approach (Arrival to the threshold).
// Usage: node docs/astra/record-light-court.mjs <baseUrl> <outDir>
import { chromium } from "@playwright/test";
import { mkdir, rename, writeFile } from "node:fs/promises";

const [
  base = "http://127.0.0.1:3281",
  out = "docs/astra/evidence/light-court/motion",
] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: out, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();
const errors = [],
  samples = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(base + "/en/museum");
await page.waitForSelector('[data-state="ready"]', { timeout: 90000 });
await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await page.waitForTimeout(1500);
await page.mouse.move(900, 600);
const progress = async () =>
  Number(await page.locator("[data-scene]").getAttribute("data-progress"));
for (let i = 0; i < 64 && (await progress()) < 0.34; i++) {
  await page.mouse.wheel(0, 40);
  await page.waitForTimeout(140);
  if (i % 4 === 0)
    samples.push({
      step: i,
      scroll: await page.evaluate(() => scrollY),
      p: await progress(),
    });
}
await page.waitForTimeout(1500);
const metrics = JSON.parse(
  await page.locator("[data-scene]").getAttribute("data-metrics"),
);
const sorted = metrics.intervals.filter((x) => x < 1000).sort((a, b) => a - b);
delete metrics.intervals;
const video = page.video();
await context.close();
await rename(await video.path(), out + "/exterior-approach.webm");
await writeFile(
  out + "/recording.json",
  JSON.stringify(
    {
      browser: browser.version(),
      input:
        "Automated native Chrome wheel events (40px, 140ms cadence). Continuous and unedited; no progress seeks.",
      samples,
      metrics,
      frameIntervals: {
        p50: sorted[Math.floor(sorted.length * 0.5)],
        p95: sorted[Math.floor(sorted.length * 0.95)],
        max: sorted[sorted.length - 1],
        note: "requestAnimationFrame intervals while moving; includes recorder overhead.",
      },
      errors,
    },
    null,
    2,
  ),
);
await browser.close();
console.log(
  "recorded",
  out + "/exterior-approach.webm",
  "errors:",
  errors.length,
);
