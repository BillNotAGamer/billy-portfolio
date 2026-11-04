import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

const outputPath = path.resolve(
  process.cwd(),
  "docs/phase-1-3/evidence/performance/route-performance-after.json",
);

async function installObservers(page: Page) {
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0, longTasks: [] as number[] };
    Object.assign(window, { __phase13Metrics: metrics });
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
}

async function readMetrics(page: Page, route: string) {
  return page.evaluate((measuredRoute) => {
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
        __phase13Metrics: {
          lcp: number;
          cls: number;
          longTasks: number[];
        };
      }
    ).__phase13Metrics;
    return {
      route: measuredRoute,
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
      projectMediaKB: transfer((resource) =>
        resource.name.includes("/media/projects/"),
      ),
      resourceKB: transfer(() => true),
      resourceCount: resources.length,
    };
  }, route);
}

async function measureRoute(
  browser: Browser,
  route: string,
  mode: "desktop" | "constrained-mobile",
) {
  const context = await browser.newContext(
    mode === "desktop"
      ? { viewport: { width: 1440, height: 1000 } }
      : {
          viewport: { width: 375, height: 812 },
          isMobile: true,
          hasTouch: true,
          deviceScaleFactor: 1,
        },
  );
  const page = await context.newPage();
  await installObservers(page);

  if (mode === "constrained-mobile") {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1_600 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      connectionType: "cellular3g",
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }

  await page.goto(route, { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(500);
  const metrics = await readMetrics(page, route);

  let interactionToTwoFramesMs: number | undefined;
  if (route.includes("freight-operations")) {
    const started = Date.now();
    await page.getByRole("radio", { name: "System" }).check();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    interactionToTwoFramesMs = Date.now() - started;
  }

  await context.close();
  return { mode, ...metrics, interactionToTwoFramesMs };
}

test("record Phase 1.3 desktop and constrained-mobile performance", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const observations = [
    await measureRoute(browser, "/en", "desktop"),
    await measureRoute(browser, "/en/work/freight-operations", "desktop"),
    await measureRoute(
      browser,
      "/en/work/freight-operations",
      "constrained-mobile",
    ),
  ];

  for (const observation of observations) {
    expect(observation.lcpMs).toBeLessThanOrEqual(2500);
    expect(observation.cls).toBeLessThanOrEqual(0.1);
    expect(observation.longestTaskMs).toBeLessThan(200);
    expect(observation.projectMediaKB).toBe(0);
  }

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    `${JSON.stringify(
      {
        measuredAt: "2026-11-04",
        fieldMeasurement: false,
        interactionTimingIsInp: false,
        conditions: {
          desktop:
            "Chrome stable, localhost next start, 1440x1000, unthrottled",
          constrainedMobile:
            "Chrome mobile emulation, 375x812, 4x CPU, 150ms RTT, 1.6Mbps down / 750Kbps up",
        },
        observations,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});
