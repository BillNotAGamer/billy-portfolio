import { chromium } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1800, height: 1200 } });
const names = (await readdir("docs/phase-2a-s0-ad1/sheets"))
  .filter((n) => n.endsWith(".svg"))
  .sort();
const panels = [];
for (const name of names) {
  const data = await readFile("docs/phase-2a-s0-ad1/sheets/" + name);
  panels.push(
    `<section style="width:50%"><p>${name} / AD1 schematic input</p><img style="width:100%" src="data:image/svg+xml;base64,${data.toString("base64")}"></section>`,
  );
}
await p.setContent(
  `<body style="margin:0;background:#f0e8dc;font:16px Arial"><h1>M0 direct review of all ten AD1 SVG inputs</h1><div style="display:flex;flex-wrap:wrap">${panels.join("")}</div>`,
);
await p.evaluate(() =>
  Promise.all(Array.from(document.images, (i) => i.decode())),
);
await p.screenshot({
  path: "docs/phase-2a-s0-m0/evidence/ad1-all-sheets.png",
  fullPage: true,
});
await b.close();
