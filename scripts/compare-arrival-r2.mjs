import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";

const root = "docs/phase-2a-s0-r2";
const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const [name, title, panels] of [
  [
    "before-after",
    "Arrival — actual R1 / R2 production browser renders",
    [
      [
        "R1 — accepted structural baseline",
        `${root}/before/reference-native.png`,
      ],
      [
        "R2 — selected grazing-light study",
        `${root}/evidence/reference-native.png`,
      ],
    ],
  ],
  [
    "candidate-comparison",
    "Arrival — controlled A / B lighting studies",
    [
      [
        "A — warm editorial daylight",
        `${root}/candidates/final-ab/a-reference-native.png`,
      ],
      [
        "B — architectural grazing light (selected)",
        `${root}/candidates/final-ab/b-reference-native.png`,
      ],
    ],
  ],
]) {
  const page = await browser.newPage({
    viewport: { width: 1586, height: 640 },
  });
  const images = await Promise.all(
    panels.map(async ([label, path]) => ({
      label,
      data: (await readFile(path)).toString("base64"),
    })),
  );
  await page.setContent(
    `<html><body style="margin:0;background:#f4eee4;font-family:Arial"><h1 style="font-size:20px;padding:16px">${title}</h1><div style="display:flex">${images.map((p) => `<div style="width:50%"><p>${p.label}</p><img style="width:100%" src="data:image/png;base64,${p.data}"></div>`).join("")}</div></body></html>`,
  );
  await page.evaluate(() =>
    Promise.all(Array.from(document.images, (image) => image.decode())),
  );
  await page.screenshot({
    path: `${root}/evidence/${name}.png`,
    fullPage: true,
  });
  await page.close();
}
const records = [];
for (const [width, height, requestedDpr] of [
  [375, 844, 1],
  [720, 450, 2],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: requestedDpr,
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3210/prototype/arrival/vi");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('[data-arrival-render="ready"]');
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    scene: JSON.parse(document.querySelector("[data-metrics]").dataset.metrics),
  }));
  await page.screenshot({
    path: `${root}/evidence/reflow-${width}.png`,
    fullPage: true,
  });
  records.push({ width, height, requestedDpr, ...metrics });
  await context.close();
}
await browser.close();
await writeFile(
  `${root}/evidence/reflow-results.json`,
  JSON.stringify(
    {
      note: "720 CSS px/DPR2 approximates reflow space, not actual browser 200% zoom testing",
      cases: records,
    },
    null,
    2,
  ),
);
if (records.some((r) => r.overflow !== 0))
  throw new Error("Horizontal overflow");
console.log(
  "Before/after and A/B comparisons captured with all images decoded; reflow probes passed",
);
