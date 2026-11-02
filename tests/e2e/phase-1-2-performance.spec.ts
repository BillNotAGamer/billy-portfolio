import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const outputPath = path.resolve(
  process.cwd(),
  "docs/phase-1-2/evidence/motion/10-performance-freight.json",
);

test("record the Phase 1.2 case-route and interaction performance budget", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0, longTasks: [] as number[] };
    Object.assign(window, { __phase12CaseMetrics: metrics });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (
          !(entry as PerformanceEntry & { hadRecentInput?: boolean })
            .hadRecentInput
        ) {
          metrics.cls += (entry as PerformanceEntry & { value: number }).value;
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        metrics.longTasks.push(entry.duration);
    }).observe({ type: "longtask", buffered: true });
  });

  await page.goto("/en/work/freight-operations", { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(500);

  const interactionStarted = Date.now();
  await page.getByRole("radio", { name: "System" }).check();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const interactionToTwoFramesMs = Date.now() - interactionStarted;
  await page
    .locator(".cross-section")
    .evaluate(async (element) =>
      Promise.all(
        element
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
    );

  const metrics = await page.evaluate(() => {
    const resources = performance.getEntriesByType(
      "resource",
    ) as PerformanceResourceTiming[];
    const navigation = performance.getEntriesByType(
      "navigation",
    )[0] as PerformanceNavigationTiming;
    const transfer = (
      predicate: (resource: PerformanceResourceTiming) => boolean,
    ) =>
      Math.round(
        resources
          .filter(predicate)
          .reduce(
            (total, resource) =>
              total + (resource.transferSize || resource.encodedBodySize),
            0,
          ) / 1024,
      );
    const observed = (
      window as typeof window & {
        __phase12CaseMetrics: {
          lcp: number;
          cls: number;
          longTasks: number[];
        };
      }
    ).__phase12CaseMetrics;

    return {
      route: "/en/work/freight-operations",
      ttfbMs: Math.round(navigation.responseStart),
      loadMs: Math.round(navigation.loadEventEnd),
      lcpMs: Math.round(observed.lcp),
      cls: Number(observed.cls.toFixed(6)),
      longTaskCount: observed.longTasks.length,
      longestTaskMs: Math.round(Math.max(0, ...observed.longTasks)),
      javascriptKB: transfer((resource) => resource.initiatorType === "script"),
      cssKB: transfer((resource) => resource.initiatorType === "link"),
      fontKB: transfer((resource) =>
        /\.(woff2?|ttf)(\?|$)/.test(resource.name),
      ),
      resourceKB: transfer(() => true),
      resourceCount: resources.length,
      runningAnimationsAfterSettle: document
        .getAnimations()
        .filter((animation) => animation.playState === "running").length,
    };
  });

  expect(metrics.cls).toBeLessThan(0.1);
  expect(metrics.runningAnimationsAfterSettle).toBe(0);
  expect(metrics.longestTaskMs).toBeLessThan(200);

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    `${JSON.stringify(
      {
        conditions:
          "Chrome stable, localhost next start, 1440x1000, unthrottled; local lab measurement only",
        fieldMeasurement: false,
        interactionToTwoFramesMs,
        ...metrics,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});
