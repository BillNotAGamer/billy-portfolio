import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const dir = process.argv[2] ?? "docs/phase-2a-s0/evidence";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    if (String(type).includes("webgl")) return null;
    return original.call(this, type, ...args);
  };
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto("http://127.0.0.1:3210/prototype/arrival/en");
await page.waitForSelector('[data-arrival-render="fallback"]');
await page.screenshot({
  path: `${dir}/no-webgl.png`,
  fullPage: true,
});
const noWebglErrors = [...errors];
const denied = await page.goto("http://127.0.0.1:3211/prototype/arrival/en");
const baseline = await page.goto("http://127.0.0.1:3211/en");
const gpuPage = await browser.newPage();
await gpuPage.goto("http://127.0.0.1:3210/prototype/arrival/en");
await gpuPage.waitForSelector('[data-arrival-render="ready"]');
const gpu = await gpuPage.locator("canvas").evaluate((canvas) => {
  const gl = canvas.getContext("webgl2");
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  return {
    vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : "unavailable",
    renderer: ext
      ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      : "unavailable",
  };
});
const captures = JSON.parse(
  await readFile(`${dir}/browser-results.json`, "utf8"),
);
const desktop = captures.cases.find((c) => c.name === "desktop");
const semantic = captures.cases.find((c) => c.name === "semantic");
const baseNames = new Set(semantic.metrics.resources.map((r) => r.name));
const scripts = desktop.metrics.resources.filter((r) => r.name.endsWith(".js"));
const creative = scripts.filter((r) => !baseNames.has(r.name));
const sum = (rows) => rows.reduce((total, r) => total + r.transferSize, 0);
const oldLock = JSON.parse(
  execFileSync("git", ["show", "HEAD:package-lock.json"], { encoding: "utf8" }),
);
const newLock = JSON.parse(await readFile("package-lock.json", "utf8"));
const alteredExisting = Object.keys(oldLock.packages).filter(
  (k) => k && newLock.packages[k]?.version !== oldLock.packages[k].version,
);
const added = Object.keys(newLock.packages)
  .filter((k) => !(k in oldLock.packages))
  .map((k) => ({ name: k, version: newLock.packages[k].version }));
const result = {
  browser: browser.version(),
  featureOffStatus: denied.status(),
  existingHomeStatus: baseline.status(),
  noWebglErrors,
  gpu,
  stationaryScene: JSON.parse(desktop.metrics.scene),
  jsTransferBytes: sum(scripts),
  sharedAndRouteJsTransferBytes: sum(
    scripts.filter((r) => baseNames.has(r.name)),
  ),
  creativeJsTransferBytes: sum(creative),
  creativeResources: creative,
  fontTransferBytes: sum(
    desktop.metrics.resources.filter((r) => r.name.endsWith(".woff2")),
  ),
  externalModelOrImageTransferBytes: sum(
    desktop.metrics.resources.filter((r) =>
      /\.(png|jpg|webp|glb|gltf)$/.test(r.name),
    ),
  ),
  alteredExistingPackages: alteredExisting,
  addedPackages: added,
};
await browser.close();
await writeFile(
  `${dir}/environment-results.json`,
  JSON.stringify(result, null, 2),
);
console.log(JSON.stringify(result, null, 2));
if (
  denied.status() !== 404 ||
  baseline.status() !== 200 ||
  noWebglErrors.length ||
  alteredExisting.length
)
  process.exitCode = 1;
