/**
 * Branded Open Graph artwork (Phase 06, D51): the real Light Court at golden hour, as the museum
 * renders it at arrival, with the BILLY mark and the published tagline in the site's own fonts.
 *
 *   node scripts/og-artwork.mjs http://localhost:3292
 *
 * Needs a running production build of the museum (any port). Writes public/og/billy-en.jpg and
 * public/og/billy-vi.jpg (1200 × 630) and the clean render they are made from,
 * assets-source/og/light-court-arrival.jpg. Re-run after a change to the court or to the tagline.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const base = process.argv[2] ?? "http://localhost:3000";
const root = process.cwd();
const font = (file) =>
  readFileSync(path.join(root, "node_modules/@fontsource", file)).toString(
    "base64",
  );

const TEXT = {
  en: {
    tagline: "Worlds, built with purpose.",
    identity: "Independent Developer & Technical Consultant",
    museum: "The Museum of Built Worlds",
  },
  vi: {
    tagline: "Những thế giới được kiến tạo có chủ đích.",
    identity: "Lập trình viên độc lập & Tư vấn kỹ thuật",
    museum: "Bảo tàng của những thế giới được kiến tạo",
  },
};

const browser = await chromium.launch({ channel: "chrome" });
try {
  // 1. The court, rendered by the museum itself, without its interface.
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });
  await page.goto(base + "/en");
  await page.waitForFunction(
    () =>
      document.querySelector("[data-astra]")?.getAttribute("data-state") ===
        "ready" && !document.querySelector("[data-awakening]"),
    null,
    { timeout: 90000 },
  );
  await page.addStyleTag({
    content:
      "[data-astra] header, [data-astra] nav, [data-astra] h1 ~ div, [data-astra] div[class*=shade], a[href='#collection'] { visibility: hidden !important; }",
  });
  await page.waitForTimeout(1500);
  const render = await page.locator("[data-scene] canvas").screenshot({
    type: "jpeg",
    quality: 92,
  });
  mkdirSync(path.join(root, "assets-source/og"), { recursive: true });
  writeFileSync(
    path.join(root, "assets-source/og/light-court-arrival.jpg"),
    render,
  );
  await page.close();

  // 2. The artwork, one per language.
  const faces = `
    @font-face { font-family: N; src: url(data:font/woff2;base64,${font("newsreader/files/newsreader-latin-400-normal.woff2")}) format("woff2"); }
    @font-face { font-family: N; src: url(data:font/woff2;base64,${font("newsreader/files/newsreader-vietnamese-400-normal.woff2")}) format("woff2"); unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }
    @font-face { font-family: S; src: url(data:font/woff2;base64,${font("be-vietnam-pro/files/be-vietnam-pro-latin-400-normal.woff2")}) format("woff2"); }
    @font-face { font-family: S; src: url(data:font/woff2;base64,${font("be-vietnam-pro/files/be-vietnam-pro-vietnamese-400-normal.woff2")}) format("woff2"); unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }`;
  const background = "data:image/jpeg;base64," + render.toString("base64");
  mkdirSync(path.join(root, "public/og"), { recursive: true });
  for (const [locale, t] of Object.entries(TEXT)) {
    const card = await browser.newPage({
      viewport: { width: 1200, height: 630 },
    });
    await card.setContent(`<!doctype html><html lang="${locale}"><head><style>${faces}
      html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
      body { background: #0d0a08 url(${background}) center / cover no-repeat; color: #f5eddc; position: relative; }
      .veil { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(13,10,8,.86) 0%, rgba(13,10,8,.62) 34%, rgba(13,10,8,.1) 62%, transparent 75%), linear-gradient(0deg, rgba(13,10,8,.55), transparent 30%); }
      .text { position: absolute; left: 72px; top: 96px; width: 520px; }
      .museum { font: 400 13px/1.4 S; letter-spacing: .3em; text-transform: uppercase; opacity: .8; }
      .billy { font: 400 128px/.9 N; letter-spacing: -.06em; margin: 24px 0 26px -4px; }
      .tagline { font: italic 400 34px/1.2 N; letter-spacing: -.01em; margin: 0 0 18px; text-wrap: balance; }
      .identity { font: 400 15px/1.5 S; letter-spacing: .06em; opacity: .86; }
      .rule { width: 46px; height: 1px; background: #c48d55; margin: 0 0 18px; }
    </style></head><body><div class="veil"></div><div class="text">
      <div class="museum">${t.museum}</div><div class="billy">BILLY</div>
      <div class="rule"></div><p class="tagline">${t.tagline}</p><div class="identity">${t.identity}</div>
    </div></body></html>`);
    await card.evaluate(() => document.fonts.ready);
    await card.screenshot({
      path: path.join(root, `public/og/billy-${locale}.jpg`),
      type: "jpeg",
      quality: 86,
    });
    await card.close();
  }
  console.log(
    "written: public/og/billy-en.jpg, public/og/billy-vi.jpg, assets-source/og/light-court-arrival.jpg",
  );
} finally {
  await browser.close();
}
