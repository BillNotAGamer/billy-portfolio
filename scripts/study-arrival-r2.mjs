import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const stage = process.argv[2];
if (!/^[a-z0-9-]+$/.test(stage ?? ""))
  throw new Error("New named study required");
const dir = `docs/phase-2a-s0-r2/candidates/${stage}`;
await mkdir(dir);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = {
  browser: browser.version(),
  head: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  sourceHashes: {},
  cases: [],
};
for (const file of [
  "components/museum-prototype/folio-scene.ts",
  "components/museum-prototype/folio-surfaces.ts",
])
  results.sourceHashes[file] = createHash("sha256")
    .update(await readFile(file))
    .digest("hex");
for (const candidate of ["a", "b"])
  for (const [name, width, height] of [
    ["desktop", 1440, 900],
    ["reference-native", 1586, 992],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const errors = [],
      warnings = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
      if (m.type() === "warning") warnings.push(m.text());
    });
    const response = await page.goto(
      `http://127.0.0.1:3210/prototype/arrival/en?light=${candidate}`,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector('[data-arrival-render="ready"]');
    await page.screenshot({
      path: `${dir}/${candidate}-${name}.png`,
      fullPage: true,
    });
    if (name === "desktop")
      await page.screenshot({
        path: `${dir}/${candidate}-surface-detail.png`,
        clip: { x: 870, y: 180, width: 550, height: 540 },
      });
    results.cases.push({
      candidate,
      name,
      width,
      height,
      dpr: 1,
      status: response.status(),
      errors,
      warnings,
      scene: JSON.parse(
        await page.locator("[data-metrics]").getAttribute("data-metrics"),
      ),
    });
    await page.close();
  }
await browser.close();
await writeFile(`${dir}/results.json`, JSON.stringify(results, null, 2));
console.log(
  JSON.stringify(
    results.cases.map((c) => ({
      candidate: c.candidate,
      name: c.name,
      errors: c.errors,
      warnings: c.warnings,
      metrics: c.scene,
    })),
    null,
    2,
  ),
);
