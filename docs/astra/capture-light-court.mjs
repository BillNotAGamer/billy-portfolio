// Real Chrome captures of the Light Court exterior.
// Usage: node docs/astra/capture-light-court.mjs <baseUrl> <outDir> [shot ...]
// Shots: hero, mid, approach, entrance, diag, diag-rear, clean, mobile, mobile-vi (default: hero)
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";

const [
  base = "http://127.0.0.1:3291",
  out = "docs/astra/evidence/light-court",
  ...asked
] = process.argv.slice(2);
const court = JSON.parse(
  readFileSync("assets-source/astra/light-court.json", "utf8"),
);
const tq = court.diagnostic.threeQuarter;
const SHOTS = {
  hero: { p: 0 },
  mid: { p: 0.065 },
  approach: { p: 0.13 },
  entrance: { p: 0.2 },
  clean: { p: 0, hideUi: true },
  diag: { p: 0, view: [...tq.position, ...tq.target], hideUi: true },
  "diag-rear": { p: 0, view: [62, 30, 70, 4, 9, 4], hideUi: true },
  "diag-low": { p: 0, view: [-2, 1.7, 46, 9, 12, 14], hideUi: true },
  mobile: { p: 0, mobile: true },
  "mobile-vi": { p: 0, mobile: true, locale: "vi" },
  "mobile-clean": { p: 0, mobile: true, hideUi: true },
  "mobile-mid": { p: 0.065, mobile: true },
  "mobile-approach": { p: 0.13, mobile: true },
  "mobile-entrance": { p: 0.2, mobile: true },
  "mobile-eclipse": { p: 0.36, mobile: true },
  "mobile-gallery": { p: 0.47, mobile: true },
  "mobile-360": { p: 0, mobile: [360, 800] },
  "mobile-360-vi": { p: 0, mobile: [360, 800], locale: "vi" },
  eclipse: { p: 0.36 },
  gallery: { p: 0.47 },
  freight: { p: 0.6 },
  maker: { p: 1 },
};
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const report = { browser: browser.version(), shots: [], errors: [] };
for (const name of asked.length ? asked : ["hero"]) {
  const shot = SHOTS[name];
  if (!shot) throw Error("Unknown shot " + name);
  const context = await browser.newContext(
    shot.mobile
      ? {
          viewport: Array.isArray(shot.mobile)
            ? { width: shot.mobile[0], height: shot.mobile[1] }
            : { width: 390, height: 844 },
          deviceScaleFactor: 2,
          isMobile: true,
          hasTouch: true,
        }
      : { viewport: { width: 1440, height: 900 } },
  );
  const page = await context.newPage();
  page.on("pageerror", (e) => report.errors.push(name + ": " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push(name + ": " + m.text());
  });
  const view = process.env.LC_VIEW?.split(",").map(Number) ?? shot.view;
  const query = view
    ? "?lcview=" +
      view.join(",") +
      (process.env.LC_FOV ? "&lcfov=" + process.env.LC_FOV : "")
    : "";
  await page.goto(base + "/" + (shot.locale ?? "en") + "/museum" + query);
  await page.waitForSelector('[data-state="ready"]', { timeout: 90000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  if (shot.hideUi)
    await page.addStyleTag({
      content:
        "[data-astra] header,[data-astra] nav,[data-astra] [class*=editorial],[data-astra] [class*=bottom],[data-astra] [class*=shade]{display:none!important}",
    });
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
      ) < 0.002,
    shot.p,
    { timeout: 30000 },
  );
  await page.waitForTimeout(700);
  await page.screenshot({ path: out + "/" + name + ".png" });
  const metrics = JSON.parse(
    await page.locator("[data-scene]").getAttribute("data-metrics"),
  );
  delete metrics.intervals;
  report.shots.push({ name, ...metrics });
  await context.close();
}
await writeFile(out + "/capture.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
await browser.close();
