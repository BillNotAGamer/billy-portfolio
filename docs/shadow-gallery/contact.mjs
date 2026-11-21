// Contact sheet of an unedited recording, decoded by Chrome (frames at even time steps).
// Usage: node docs/shadow-gallery/contact.mjs <video.webm> <out.png> [frames=24] [cols=6]
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import { writeFile, rm } from "node:fs/promises";

const [video, out, frames = "24", cols = "6"] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1800, height: 1200 } });
const src = pathToFileURL(resolve(video)).href;
// Load from a file:// page so the local video is same-origin and canvas-readable.
const html = resolve(tmpdir(), "billy-contact-" + process.pid + ".html");
await writeFile(
  html,
  `<body style="margin:0;background:#15130f"><video id=v muted preload=auto src="${src}"></video><canvas id=c></canvas></body>`,
);
await page.goto(pathToFileURL(html).href);
const n = Number(frames),
  c = Number(cols);
const info = await page.evaluate(
  async ({ n, c }) => {
    const v = document.getElementById("v");
    await new Promise((r) =>
      v.readyState >= 1 ? r() : (v.onloadedmetadata = r),
    );
    // WebM from MediaRecorder may report Infinity duration until seeked to the end.
    if (!Number.isFinite(v.duration)) {
      v.currentTime = 1e9;
      await new Promise((r) => (v.ondurationchange = r));
    }
    const w = 300,
      h = Math.round((w * v.videoHeight) / v.videoWidth);
    const cv = document.getElementById("c");
    cv.width = c * w;
    cv.height = Math.ceil(n / c) * h;
    const g = cv.getContext("2d");
    g.font = "12px sans-serif";
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * v.duration;
      v.currentTime = t;
      await new Promise((r) => (v.onseeked = r));
      g.drawImage(v, (i % c) * w, Math.floor(i / c) * h, w, h);
      g.fillStyle = "#e9dfcc";
      g.fillText(
        t.toFixed(1) + " s",
        (i % c) * w + 6,
        Math.floor(i / c) * h + 16,
      );
    }
    document.getElementById("v").remove();
    return { duration: v.duration, w: cv.width, h: cv.height };
  },
  { n, c },
);
await page.setViewportSize({ width: info.w, height: info.h });
await page.locator("#c").screenshot({ path: out });
console.log(out, info);
await browser.close();
await rm(html);
