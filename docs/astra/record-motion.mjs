import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile, rename } from "node:fs/promises";
const out = "docs/astra/evidence/motion";
await mkdir(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome" }),
  c = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: out, size: { width: 1440, height: 900 } },
  }),
  p = await c.newPage(),
  samples = [],
  errors = [];
p.on("pageerror", (e) => errors.push(e.message));
await p.goto("http://127.0.0.1:3271/en/museum");
await p.waitForSelector('[data-state="ready"]');
await p.waitForTimeout(1200);
await p.mouse.move(1080, 760);
for (let i = 0; i < 100; i++) {
  await p.mouse.wheel(0, 70);
  await p.waitForTimeout(180);
  if (i % 5 === 0)
    samples.push({
      time: Date.now(),
      scroll: await p.evaluate(() => scrollY),
      progress: Number(
        await p.locator("[data-scene]").getAttribute("data-progress"),
      ),
    });
}
await p.waitForTimeout(1800);
const metrics = JSON.parse(
  await p.locator("[data-scene]").getAttribute("data-metrics"),
);
const resource = await p.evaluate(() =>
  performance
    .getEntriesByType("resource")
    .map((r) => ({
      url: new URL(r.name).pathname,
      origin: new URL(r.name).origin,
      transferSize: r.transferSize,
      encodedBodySize: r.encodedBodySize,
      duration: r.duration,
    })),
);
const flag = await p.request.get("http://127.0.0.1:3272/en/museum");
expect(flag.status()).toBe(404);
const archive = await p.request.get("http://127.0.0.1:3272/en/work");
expect(archive.status()).toBe(200);
const video = p.video();
await c.close();
await rename(await video.path(), out + "/continuous-wheel-journey.webm");
const sorted = metrics.intervals.filter((x) => x < 1000).sort((a, b) => a - b);
await writeFile(
  out + "/recording.json",
  JSON.stringify(
    {
      browser: b.version(),
      input:
        "Automated native Chrome wheel events, 100 x 70px, 180ms cadence. Continuous unedited recording; not manual human scrolling and not deterministic progress seeks.",
      samples,
      metrics,
      frameIntervals: {
        p50: sorted[Math.floor(sorted.length * 0.5)],
        p95: sorted[Math.floor(sorted.length * 0.95)],
        max: Math.max(...sorted),
        note: "Observed requestAnimationFrame intervals, includes scheduling and recording overhead; not GPU timings or physical-mobile acceptance.",
      },
      resources: resource,
      flagOffStatus: flag.status(),
      archiveStatus: archive.status(),
      errors,
    },
    null,
    2,
  ),
);
await b.close();
console.log("Motion recording and flag isolation complete");
