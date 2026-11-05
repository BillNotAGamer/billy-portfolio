import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

const performanceRoot = path.resolve(
  process.cwd(),
  process.env.PHASE13_FINAL_CAPTURE === "1"
    ? "docs/phase-1-3/evidence-final/performance"
    : "test-results/phase-1-3-final-performance",
);

type ResourceRow = {
  name: string;
  initiatorType: string;
  category: "document" | "javascript" | "css" | "font" | "image" | "other";
  transferSizeBytes: number;
  encodedBodySizeBytes: number;
  decodedBodySizeBytes: number;
  delivery: "network" | "cache-or-local";
};

async function disableCache(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
}

function summarize(rows: ResourceRow[]) {
  const categories = [
    "document",
    "javascript",
    "css",
    "font",
    "image",
    "other",
  ] as const;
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

async function measureRoute(browser: Browser, route: string) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await disableCache(page);
  await page.goto(route, { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  const result = await page.evaluate((measuredRoute) => {
    const classify = (
      name: string,
      initiatorType: string,
    ): ResourceRow["category"] => {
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
        delivery: navigation.transferSize > 0 ? "network" : "cache-or-local",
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
        delivery:
          resource.transferSize > 0
            ? ("network" as const)
            : ("cache-or-local" as const),
      })),
    ];
    return {
      route: measuredRoute,
      navigation: {
        ttfbMs: Math.round(navigation.responseStart),
        loadEventEndMs: Math.round(navigation.loadEventEnd),
      },
      rows,
    };
  }, route);
  const observation = {
    route,
    navigation: result.navigation,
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
  await disableCache(page);
  await page.addInitScript(() => {
    const shifts: Array<{
      value: number;
      startTime: number;
      fontStatus: FontFaceSetLoadStatus;
      sources: string[];
    }> = [];
    Object.assign(window, { __finalClosureShifts: shifts });
    new PerformanceObserver((list) => {
      for (const rawEntry of list.getEntries()) {
        const entry = rawEntry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
          sources?: Array<{ node?: Node }>;
        };
        if (entry.hadRecentInput) continue;
        shifts.push({
          value: entry.value,
          startTime: entry.startTime,
          fontStatus: document.fonts.status,
          sources: (entry.sources ?? []).map((source) => {
            const element =
              source.node instanceof Element ? source.node : undefined;
            return element
              ? `${element.tagName.toLowerCase()}${
                  element.id ? `#${element.id}` : ""
                }${
                  element.classList.length
                    ? `.${Array.from(element.classList).join(".")}`
                    : ""
                }`
              : "unknown";
          }),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/en/work/freight-operations", {
    waitUntil: "networkidle",
  });
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(750);
  const shifts = await page.evaluate(
    () =>
      (
        window as typeof window & {
          __finalClosureShifts: Array<{
            value: number;
            startTime: number;
            fontStatus: FontFaceSetLoadStatus;
            sources: string[];
          }>;
        }
      ).__finalClosureShifts,
  );
  const cls = Number(
    shifts.reduce((total, shift) => total + shift.value, 0).toFixed(6),
  );
  await context.close();
  return { run, cls, shiftCount: shifts.length, shifts };
}

test("reconcile transfer accounting and repeat cold-load Freight CLS", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  await mkdir(performanceRoot, { recursive: true });
  const browserVersion = browser.version();
  const routes = [
    await measureRoute(browser, "/en"),
    await measureRoute(browser, "/en/work/freight-operations"),
  ];

  for (const route of routes) {
    const categoryTransfer = Object.values(route.byCategory).reduce(
      (total, category) => total + category.transferSizeBytes,
      0,
    );
    expect(categoryTransfer).toBe(route.totals.transferSizeBytes);
    expect(route.resources.filter((row) => row.category === "css")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: expect.stringMatching(/\.css(?:\?|$)/),
        }),
      ]),
    );
    expect(
      route.resources.filter((row) => row.category === "font").length,
    ).toBeGreaterThan(0);
  }

  await writeFile(
    path.join(performanceRoot, "resource-transfer-corrected.json"),
    `${JSON.stringify(
      {
        measuredAt: "2026-11-05",
        units: {
          byte: "exact browser-reported bytes",
          KiB: "bytes divided by 1024",
        },
        semantics: {
          transferSize:
            "HTTP transfer bytes including response headers, from PerformanceNavigationTiming and PerformanceResourceTiming; zero indicates cache/local delivery or unavailable timing data.",
          encodedBodySize:
            "Compressed response-body bytes, excluding response headers.",
          decodedBodySize: "Decoded response-body bytes.",
          total:
            "Document plus each resource exactly once. Categories are mutually exclusive and use transferSize only for transfer totals.",
        },
        conditions: {
          browser: `Chrome ${browserVersion}`,
          server: "next start production build on 127.0.0.1:3100",
          viewport: "1440x1000 CSS px",
          navigation: "direct route navigation in a new browser context",
          cache: "CDP Network.setCacheDisabled(true) before navigation",
          network: "unthrottled localhost",
          fonts: "document.fonts.ready awaited before collection",
        },
        previousFileFinding:
          "The prior CSS bucket used initiatorType === 'link', which also included font preload links; fonts were therefore counted inside CSS and again in the font bucket. Its resource total was a separate all-resource aggregation, so the displayed category values were not additive. It also used transferSize || encodedBodySize, mixing transfer and body-size semantics, and excluded the navigation document.",
        routes,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  const clsRuns = [];
  for (let run = 1; run <= 5; run += 1) {
    clsRuns.push(await measureFreightCls(browser, run));
  }
  const values = clsRuns.map((item) => item.cls).sort((a, b) => a - b);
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
        runs: clsRuns,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});
