// Dense progress sweep for pop detection: one settled Chrome frame every `step` of journey progress.
// Usage: node docs/eclipse-r1/sweep.mjs <baseUrl> <outDir> <from> <to> <step> [width height locale]
// Then: python docs/eclipse-r1/sweep_diff.py <outDir>  (frame-to-frame differences; pops are spikes)
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [base, out, from, to, step, w = "1440", h = "900", locale = "en"] =
  process.argv.slice(2);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: 1,
});
await page.goto(base + "/" + locale + "/museum");
await page.waitForSelector('[data-state="ready"]', { timeout: 90000 });
await page.addStyleTag({
  content:
    "nextjs-portal{display:none!important}[data-astra] header,[data-astra] nav,[data-astra] [class*=editorial],[data-astra] [class*=bottom],[data-astra] [class*=shade]{display:none!important}",
});
const n = Math.round((Number(to) - Number(from)) / Number(step));
for (let i = 0; i <= n; i++) {
  const p = Number((Number(from) + i * Number(step)).toFixed(4));
  await page.evaluate(
    (p) =>
      scrollTo({
        top:
          p *
          (document.querySelector("[data-astra]").offsetHeight - innerHeight),
        behavior: "instant",
      }),
    p,
  );
  await page.waitForFunction(
    (p) =>
      Math.abs(
        Number(document.querySelector("[data-scene]").dataset.progress) - p,
      ) < 0.0002,
    p,
    { timeout: 30000 },
  );
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${out}/p${p.toFixed(4)}.png` });
}
await browser.close();
console.log("frames", n + 1);
