// Builds one comparison sheet: approved art, Astra's browser frame, the new browser frame.
// Usage: node docs/astra/compare-light-court.mjs <newFrame.png> <out.png>
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const [
  fresh = "docs/astra/evidence/light-court/hero.png",
  out = "docs/astra/evidence/light-court/comparison.png",
] = process.argv.slice(2);
const uri = (p) =>
  "data:image/png;base64," + readFileSync(p).toString("base64");
const panels = [
  [
    "APPROVED ART (concept image, not a render of this scene)",
    "docs/astra/references/01_exterior_arrival_APPROVED.png",
  ],
  [
    "ASTRA (real Chrome capture, before)",
    "docs/astra/evidence/browser-delivery/arrival.png",
  ],
  ["LIGHT COURT (real Chrome capture, now)", fresh],
];
const html = `<body style="margin:0;background:#15130f;font:13px/1.4 system-ui;color:#e9dfcc">
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:14px">
${panels
  .map(
    ([label, file]) =>
      `<figure style="margin:0"><img src="${uri(file)}" style="width:100%;aspect-ratio:16/10;object-fit:cover;display:block"><figcaption style="padding:8px 2px;letter-spacing:.08em">${label}</figcaption></figure>`,
  )
  .join("")}
</div></body>`;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 2400, height: 600 } });
await page.setContent(html);
await page.waitForLoadState("networkidle");
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log("wrote", out);
