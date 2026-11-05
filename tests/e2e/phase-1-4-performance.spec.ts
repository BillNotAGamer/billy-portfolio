import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

const performanceRoot = path.resolve(
  process.cwd(),
  "docs/phase-1-4/evidence/performance",
);

type ResourceCategory =
  "document" | "javascript" | "css" | "font" | "image" | "other";

type ResourceRow = {
  name: string;
  initiatorType: string;
  category: ResourceCategory;
  transferSizeBytes: number;
  encodedBodySizeBytes: number;
  decodedBodySizeBytes: number;
};

type Profile = "desktop" | "constrained-mobile";

async function installObservers(page: Page) {
  await page.addInitScript(() => {
    const metrics = {
      lcp: 0,
      cls: 0,
      longTasks: [] as number[],
      shifts: [] as Array<{ value: number; startTime: number }>,
    };
    Object.assign(window, { __phase14Metrics: metrics });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const rawEntry of list.getEntries()) {
        const entry = rawEntry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        };
        if (entry.hadRecentInput) continue;
        metrics.cls += entry.value;
        metrics.shifts.push({
          value: entry.value,
          startTime: entry.startTime,
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        metrics.longTasks.push(entry.duration);
    }).observe({ type: "longtask", buffered: true });
  });
}

async function configureNetwork(page: Page, profile: Profile) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (profile === "constrained-mobile") {
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1_600 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      connectionType: "cellular3g",
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
}

function summarize(rows: ResourceRow[]) {
  const categories: ResourceCategory[] = [
    "document",
    "javascript",
    "css",
    "font",
    "image",
    "other",
  ];
  const byCategory = Object.fromEntries(
    categories.map((category) => {
      const matching = rows.filter((row) => row.category === category);
      return [
        category,
        {
          requestCount: matching.length,
          transferSizeBytes: matching.reduce(
            (total, row) => total + row.transferSizeBytes,
            0,
          ),
          encodedBodySizeBytes: matching.reduce(
            (total, row) => total + row.encodedBodySizeBytes,
            0,
          ),
          decodedBodySizeBytes: matching.reduce(
            (total, row) => total + row.decodedBodySizeBytes,
            0,
          ),
        },
      ];
    }),
  );
  const totals = {
    requestCount: rows.length,
    transferSizeBytes: rows.reduce(
      (total, row) => total + row.transferSizeBytes,
      0,
    ),
    encodedBodySizeBytes: rows.reduce(
      (total, row) => total + row.encodedBodySizeBytes,
      0,
    ),
    decodedBodySizeBytes: rows.reduce(
      (total, row) => total + row.decodedBodySizeBytes,
      0,
    ),
  };
  return {
    byCategory,
    totals: {
      ...totals,
      transferSizeKiB: Number((totals.transferSizeBytes / 1024).toFixed(2)),
      encodedBodySizeKiB: Number(
        (totals.encodedBodySizeBytes / 1024).toFixed(2),
      ),
      decodedBodySizeKiB: Number(
        (totals.decodedBodySizeBytes / 1024).toFixed(2),
      ),
    },
  };
}

async function measureRoute(browser: Browser, route: string, profile: Profile) {
  const context = await browser.newContext(
    profile === "desktop"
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
  await configureNetwork(page, profile);
  await page.goto(route, { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(750);

  const result = await page.evaluate((measuredRoute) => {
    const classify = (
      name: string,
      initiatorType: string,
    ): ResourceCategory => {
      const pathname = new URL(name).pathname.toLowerCase();
      if (/\.(?:js|mjs)$/.test(pathname) || initiatorType === "script")
        return "javascript";
      if (/\.css$/.test(pathname)) return "css";
      if (/\.(?:woff2?|ttf|otf)$/.test(pathname)) return "font";
      if (
        /\.(?:avif|gif|jpe?g|png|svg|webp)$/.test(pathname) ||
        initiatorType === "img"
      )
        return "image";
      return "other";
    };
    const navigation = performance.getEntriesByType(
      "navigation",
    )[0] as PerformanceNavigationTiming;
    const rows: ResourceRow[] = [
      {
        name: navigation.name,
        initiatorType: "navigation",
        category: "document",
        transferSizeBytes: navigation.transferSize,
        encodedBodySizeBytes: navigation.encodedBodySize,
        decodedBodySizeBytes: navigation.decodedBodySize,
      },
      ...(
        performance.getEntriesByType("resource") as PerformanceResourceTiming[]
      ).map((resource) => ({
        name: resource.name,
        initiatorType: resource.initiatorType,
        category: classify(resource.name, resource.initiatorType),
        transferSizeBytes: resource.transferSize,
        encodedBodySizeBytes: resource.encodedBodySize,
        decodedBodySizeBytes: resource.decodedBodySize,
      })),
    ];
    const observed = (
      window as typeof window & {
        __phase14Metrics: {
          lcp: number;
          cls: number;
          longTasks: number[];
          shifts: Array<{ value: number; startTime: number }>;
        };
      }
    ).__phase14Metrics;
    return {
      route: measuredRoute,
      navigation: {
        ttfbMs: Math.round(navigation.responseStart),
        loadEventEndMs: Math.round(navigation.loadEventEnd),
      },
      experience: {
        lcpMs: Math.round(observed.lcp),
        cls: Number(observed.cls.toFixed(6)),
        layoutShiftCount: observed.shifts.length,
        longTaskCount: observed.longTasks.length,
        longestTaskMs: Math.round(Math.max(0, ...observed.longTasks)),
      },
      rows,
    };
  }, route);

  let interactionToTwoFramesMs: number | null = null;
  if (route.includes("freight-operations")) {
    const started = Date.now();
    await page
      .locator('input[name="cross-section-lens"][value="system"]')
      .check();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    interactionToTwoFramesMs = Date.now() - started;
  }

  const observation = {
    route,
    profile,
    navigation: result.navigation,
    experience: {
      ...result.experience,
      interactionToTwoFramesMs,
    },
    ...summarize(result.rows),
    resources: result.rows,
  };
  await context.close();
  return observation;
}

async function measureFreightCls(browser: Browser, run: number) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await installObservers(page);
  await configureNetwork(page, "desktop");
  await page.goto("/en/work/freight-operations", { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(750);
  const result = await page.evaluate(() => {
    const metrics = (
      window as typeof window & {
        __phase14Metrics: {
          cls: number;
          shifts: Array<{ value: number; startTime: number }>;
        };
      }
    ).__phase14Metrics;
    return {
      cls: Number(metrics.cls.toFixed(6)),
      shiftCount: metrics.shifts.length,
      shifts: metrics.shifts,
    };
  });
  await context.close();
  return { run, ...result };
}

test("measure Phase 1.4 route performance and repeated Freight CLS", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  await mkdir(performanceRoot, { recursive: true });
  const browserVersion = browser.version();
  const observations = [
    await measureRoute(browser, "/en", "desktop"),
    await measureRoute(browser, "/en/work/freight-operations", "desktop"),
    await measureRoute(browser, "/en/work/hospitality-platform", "desktop"),
    await measureRoute(
      browser,
      "/en/work/freight-operations",
      "constrained-mobile",
    ),
  ];

  for (const observation of observations) {
    const categoryTransfer = Object.values(observation.byCategory).reduce(
      (total, category) => total + category.transferSizeBytes,
      0,
    );
    expect(categoryTransfer).toBe(observation.totals.transferSizeBytes);
    expect(observation.experience.cls).toBeLessThanOrEqual(0.1);
    expect(observation.experience.lcpMs).toBeLessThanOrEqual(
      observation.profile === "desktop" ? 2500 : 4000,
    );
    expect(observation.experience.longestTaskMs).toBeLessThanOrEqual(
      observation.profile === "desktop" ? 200 : 500,
    );
  }

  await writeFile(
    path.join(performanceRoot, "route-performance.json"),
    `${JSON.stringify(
      {
        measuredAt: "2026-11-05",
        fieldMeasurement: false,
        interactionTimingIsInp: false,
        baseline: {
          source:
            "Phase 1.3 final corrected Chrome localhost measurements under comparable desktop cache-disabled conditions",
          homepageTransferSizeBytes: 283_911,
          freightTransferSizeBytes: 300_985,
        },
        units: {
          byte: "exact browser-reported bytes",
          KiB: "bytes divided by 1024",
          millisecond: "browser or harness elapsed milliseconds",
        },
        conditions: {
          browser: `Chrome ${browserVersion}`,
          server: "next start production build on 127.0.0.1:3100",
          desktop:
            "1440x1000 CSS px, new browser context, CDP cache disabled, unthrottled localhost",
          constrainedMobile:
            "375x812 CSS px emulation, touch enabled, new context, CDP cache disabled, 4x CPU, 150ms RTT, 1.6Mbps down, 750Kbps up",
          fonts: "document.fonts.ready plus 750ms settle before collection",
        },
        semantics: {
          transferSize:
            "HTTP transfer bytes including response headers; categories are mutually exclusive and include the document once.",
          encodedBodySize:
            "Compressed response-body bytes excluding response headers.",
          decodedBodySize: "Decoded response-body bytes.",
          lcpClsLongTasks:
            "Local lab PerformanceObserver values, not field Core Web Vitals.",
          interactionToTwoFrames:
            "Harness elapsed time from Freight System control activation through two animation frames; not INP.",
        },
        observations,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  const runs = [];
  for (let run = 1; run <= 5; run += 1) {
    runs.push(await measureFreightCls(browser, run));
  }
  const values = runs.map((run) => run.cls).sort((a, b) => a - b);
  const distribution = {
    runCount: values.length,
    min: values[0],
    median: values[Math.floor(values.length / 2)],
    max: values[values.length - 1],
    mean: Number(
      (
        values.reduce((total, value) => total + value, 0) / values.length
      ).toFixed(6),
    ),
  };
  expect(distribution.max).toBeLessThanOrEqual(0.1);
  await writeFile(
    path.join(performanceRoot, "freight-cls-repeated.json"),
    `${JSON.stringify(
      {
        measuredAt: "2026-11-05",
        conditions: {
          browser: `Chrome ${browserVersion}`,
          server: "next start production build on 127.0.0.1:3100",
          viewport: "1440x1000 CSS px",
          navigation: "five direct cold-load route navigations",
          cache: "new browser context and CDP cache disabled for every run",
          network: "unthrottled localhost",
          fonts: "document.fonts.ready plus 750ms settle before collection",
        },
        distribution,
        runs,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});
