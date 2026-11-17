import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const root = "docs/phase-2a-s0-r1";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1586, height: 640 } });
const panels = await Promise.all(
  [
    [
      "S0 — actual browser render before refinement",
      `${root}/before/reference-native.png`,
    ],
    [
      "R1 — actual production browser render after refinement",
      `${root}/evidence/reference-native.png`,
    ],
  ].map(async ([label, path]) => ({
    label,
    image: (await readFile(path)).toString("base64"),
  })),
);
await page.setContent(
  `<html><body style="margin:0;background:#f4eee4;font-family:Arial"><h1 style="font-size:20px;padding:16px">Arrival — actual browser before / after</h1><div style="display:flex">${panels.map((p) => `<div style="width:50%"><p>${p.label}</p><img style="width:100%" src="data:image/png;base64,${p.image}"></div>`).join("")}</div></body></html>`,
);
await page.screenshot({
  path: `${root}/evidence/before-after.png`,
  fullPage: true,
});
const reflow = [];
for (const [width, height, dpr] of [
  [375, 844, 1],
  [720, 450, 2],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
  });
  const sample = await context.newPage();
  await sample.goto("http://127.0.0.1:3210/prototype/arrival/vi");
  await sample.evaluate(() => document.fonts.ready);
  await sample.waitForSelector('[data-arrival-render="ready"]');
  const result = await sample.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    scene: JSON.parse(document.querySelector("[data-metrics]").dataset.metrics),
    headingVisible:
      document.querySelector("h1").getBoundingClientRect().width > 0,
  }));
  await sample.screenshot({
    path: `${root}/evidence/reflow-${width}.png`,
    fullPage: true,
  });
  reflow.push({ width, height, requestedDpr: dpr, ...result });
  await context.close();
}
await browser.close();
await writeFile(
  `${root}/evidence/reflow-results.json`,
  JSON.stringify(
    {
      note: "720 CSS px/DPR2 approximates reflow space, not a claim of actual browser 200% zoom testing",
      cases: reflow,
    },
    null,
    2,
  ),
);
if (reflow.some((r) => r.overflow !== 0))
  throw new Error("Horizontal overflow");
console.log(JSON.stringify(reflow, null, 2));
