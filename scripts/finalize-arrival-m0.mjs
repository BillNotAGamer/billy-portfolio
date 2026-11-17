import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1586, height: 992 } });
await page.goto("http://127.0.0.1:3211/prototype/arrival/en?asset=m0");
await page.waitForSelector('[data-blender-status="ready"]');
const environment = await page.evaluate(() => {
  const gl = document.querySelector("canvas").getContext("webgl2");
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  return {
    renderer: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    vendor: gl.getParameter(ext ? ext.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
    dpr: devicePixelRatio,
  };
});
await writeFile(
  "docs/phase-2a-s0-m0/ENVIRONMENT.json",
  JSON.stringify({ browser: browser.version(), ...environment }, null, 2),
);
const data = JSON.parse(
  await readFile("docs/phase-2a-s0-m0/evidence/final/results.json"),
);
const native = data.cases.find((c) => c.name === "native");
const rectangles = native.metrics.textLineRects.map((t) => ({ ...t.rect }));
for (const t of native.metrics.text.filter(
  (t) =>
    t.text.startsWith("VIEW SELECTED") || t.text.startsWith("THE PROFESSIONAL"),
))
  rectangles.push({ ...t.rect });
const raw = (
  await readFile("docs/phase-2a-s0-m0/evidence/final/native.png")
).toString("base64");
await page.setViewportSize({ width: 1586, height: 1050 });
await page.setContent(
  `<body style="margin:0;background:#eee4d3;font:16px Arial"><p>Measured DOM text/CTA rectangles over actual M0 capture — annotated diagnostic; raw source unchanged.</p><div style="position:relative"><img style="width:1586px" src="data:image/png;base64,${raw}"><svg viewBox="0 0 1586 992" style="position:absolute;inset:0;width:100%;height:100%">${rectangles.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="none" stroke="#2e786d" stroke-width="2"/>`).join("")}</svg></div>`,
);
await page.evaluate(() => document.images[0].decode());
await page.screenshot({
  path: "docs/phase-2a-s0-m0/evidence/final/editorial-bounds.png",
  fullPage: true,
});
await browser.close();
