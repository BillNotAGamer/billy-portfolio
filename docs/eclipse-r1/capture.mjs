// P2A-R1 Chrome captures at arbitrary journey progress values.
// Usage: node docs/eclipse-r1/capture.mjs <baseUrl> <outDir> <shot ...>
// A shot is name:p[:width:height[:locale[:clean]]], e.g. d-0.36:0.36 or m390-vi-0.3:0.3:390:844:vi
// Desktop shots use 1440x900 at DPR 1; widths under 800 use mobile emulation at DPR 2,
// matching docs/astra/capture-light-court.mjs so protected frames compare like for like.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const [base, out, ...specs] = process.argv.slice(2);
if (!base || !out || !specs.length) throw Error("usage: base out shot...");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const report = { browser: browser.version(), base, shots: [], errors: [] };
const groups = new Map();
for (const spec of specs) {
  const [name, p, w = "1440", h = "900", locale = "en", clean = ""] =
    spec.split(":");
  const key = [w, h, locale, clean].join(":");
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push({ name, p: Number(p) });
}
for (const [key, shots] of groups) {
  const [w, h, locale, clean] = key.split(":");
  const mobile = Number(w) < 800;
  const context = await browser.newContext({
    viewport: { width: Number(w), height: Number(h) },
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile,
    hasTouch: mobile,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => report.errors.push(key + ": " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push(key + ": " + m.text());
  });
  await page.goto(base + "/" + locale + "/museum");
  await page.waitForSelector('[data-state="ready"]', { timeout: 90000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  if (clean)
    await page.addStyleTag({
      content:
        "[data-astra] header,[data-astra] nav,[data-astra] [class*=editorial],[data-astra] [class*=bottom],[data-astra] [class*=shade]{display:none!important}",
    });
  for (const shot of shots) {
    await page.evaluate(
      (p) =>
        scrollTo({
          top:
            p *
            (document.querySelector("[data-astra]").offsetHeight - innerHeight),
          behavior: "instant",
        }),
      shot.p,
    );
    await page.waitForFunction(
      (p) =>
        Math.abs(
          Number(document.querySelector("[data-scene]").dataset.progress) - p,
        ) < 0.0005,
      shot.p,
      { timeout: 30000 },
    );
    await page.waitForTimeout(900);
    await page.screenshot({ path: out + "/" + shot.name + ".png" });
    const metrics = JSON.parse(
      await page.locator("[data-scene]").getAttribute("data-metrics"),
    );
    delete metrics.intervals;
    report.shots.push({ name: shot.name, viewport: key, ...metrics });
  }
  await context.close();
}
await writeFile(out + "/capture.json", JSON.stringify(report, null, 2));
console.log(
  report.shots.map((s) => s.name + " calls=" + s.drawCalls).join("\n"),
  report.errors,
);
await browser.close();
