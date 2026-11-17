import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const pass = process.argv[2];
if (!/^[a-z0-9-]+$/.test(pass ?? "")) throw new Error("Named pass required");
const dir = `docs/phase-2a-s0-r1/passes/${pass}`;
await mkdir(dir);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const records = [];
for (const [name, width, height, locale] of [
  ["desktop", 1440, 900, "en"],
  ["reference-native", 1586, 992, "en"],
  ["mobile", 390, 844, "en"],
  ["vietnamese-mobile", 390, 844, "vi"],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:3212/prototype/arrival/${locale}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('[data-arrival-render="ready"]');
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  records.push({
    name,
    width,
    height,
    locale,
    errors,
    metrics: await page.locator("[data-metrics]").getAttribute("data-metrics"),
  });
  await page.close();
}
await browser.close();
await writeFile(`${dir}/results.json`, JSON.stringify(records, null, 2));
console.log(JSON.stringify(records, null, 2));
