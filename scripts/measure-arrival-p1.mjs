import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const samples = [];
const stage = process.argv[2] ?? "initial";
if (!/^[a-z0-9-]+$/.test(stage))
  throw new Error("Fixed evidence stage required");
for (const asset of ["c1a", "p1", "p1", "p1", "p1"]) {
  // Fresh Chrome process per sample; driver/OS caches are explicitly not reset.
  const mobile = samples.length === 4;
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    deviceScaleFactor: mobile ? 2 : 1,
  });
  await page.addInitScript(() => {
    window.__tasks = [];
    new PerformanceObserver((l) =>
      window.__tasks.push(
        ...l
          .getEntries()
          .map((e) => ({ start: e.startTime, duration: e.duration })),
      ),
    ).observe({ type: "longtask", buffered: true });
  });
  await page.goto(
    `http://127.0.0.1:3210/prototype/arrival/en?asset=${asset}&light=b`,
  );
  await page.waitForSelector('[data-blender-status="ready"]');
  samples.push(
    await page.evaluate(() => ({
      scene: JSON.parse(
        document.querySelector("[data-metrics]").dataset.metrics,
      ),
      asset: JSON.parse(
        document.querySelector("[data-blender-metrics]").dataset.blenderMetrics,
      ),
      longTasks: window.__tasks,
      resources: performance.getEntriesByType("resource").map((r) => ({
        path: new URL(r.name).pathname,
        transfer: r.transferSize,
        encoded: r.encodedBodySize,
        duration: r.duration,
      })),
    })),
  );
  await browser.close();
}
await writeFile(
  `docs/phase-2a-s0-p1/PERFORMANCE_${stage}.json`,
  JSON.stringify(
    {
      conditions:
        "Sequential fresh Chrome processes; local production, driver/OS caches not reset. Desktop DPR1, final mobile requestedDPR2 capped1.25. No parallel tests/captures.",
      samples,
    },
    null,
    2,
  ),
  { flag: "wx" },
);
console.log(
  samples.map((s) => ({
    asset: s.asset.asset,
    ready: s.asset.readyTotalMs,
    prepare: s.asset.prepareMs,
    submission: s.asset.readySubmissionMs,
    dpr: s.scene.dpr,
    calls: s.scene.drawCalls,
    triangles: s.scene.triangles,
    textures: s.scene.textures,
  })),
);
