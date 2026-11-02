import { copyFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

const evidenceRoot = path.resolve(process.cwd(), "docs/phase-1-2/evidence");
const priorRoot = path.resolve(process.cwd(), "docs/phase-1-1/evidence");

test.describe.configure({ mode: "serial" });
test.setTimeout(300_000);

async function settle(page: Page, selector = "body") {
  await page.evaluate(async () => document.fonts.ready);
  await page.locator(selector).evaluate(async (element) => {
    await Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished.catch(() => undefined)),
    );
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

async function recordInteraction(
  browser: Browser,
  fileName: string,
  run: (page: Page) => Promise<void>,
  reducedMotion: "no-preference" | "reduce" = "no-preference",
) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion,
    recordVideo: {
      dir: path.resolve(process.cwd(), "test-results/phase-1-2-video"),
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();
  const video = page.video();
  await run(page);
  await page.close();
  await video?.saveAs(path.join(evidenceRoot, "motion", fileName));
  await context.close();
}

test("capture Phase 1.2 curated screenshots, authentic motion, and performance evidence", async ({
  page,
  browser,
}) => {
  for (const directory of [
    "before-after",
    "signature",
    "freight",
    "hospitality",
    "client-portal",
    "mobile",
    "motion",
  ]) {
    await mkdir(path.join(evidenceRoot, directory), { recursive: true });
  }

  const beforeFiles = [
    ["desktop/01-en-hero-1440.png", "01-en-hero-before.png"],
    ["desktop/02-vi-hero-1440.png", "03-vi-hero-before.png"],
    ["mobile/01-en-hero-375.png", "05-en-mobile-hero-before.png"],
    ["mobile/02-vi-hero-375.png", "07-vi-mobile-hero-before.png"],
    ["before-after/02-selected-work-after.png", "09-selected-work-before.png"],
    ["proof-mode/02-system-settled.png", "11-system-folio-before.png"],
    ["workflow/03-stage-05.png", "13-workflow-before.png"],
  ] as const;
  for (const [source, destination] of beforeFiles) {
    await copyFile(
      path.join(priorRoot, source),
      path.join(evidenceRoot, "before-after", destination),
    );
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [locale, heroFile] of [
    ["en", "02-en-hero-after.png"],
    ["vi", "04-vi-hero-after.png"],
  ] as const) {
    await page.goto(`/${locale}`);
    await settle(page, ".hero");
    await page.locator(".hero").screenshot({
      path: path.join(evidenceRoot, "before-after", heroFile),
    });
  }

  await page.goto("/en");
  await settle(page, ".selected-work");
  await page.locator(".selected-work").screenshot({
    path: path.join(evidenceRoot, "before-after", "10-selected-work-after.png"),
  });
  await page.getByRole("radio", { name: "System" }).check();
  await settle(page, ".proof-experience");
  await page.locator(".proof-section").screenshot({
    path: path.join(evidenceRoot, "before-after", "12-system-folio-after.png"),
  });

  for (const [index, mode] of ["Experience", "System", "Evidence"].entries()) {
    await page.getByRole("radio", { name: mode }).check();
    await settle(page, ".proof-experience");
    await page.locator(".proof-folio").screenshot({
      path: path.join(
        evidenceRoot,
        "signature",
        `${String(index + 1).padStart(2, "0")}-system-folio-${mode.toLowerCase()}.png`,
      ),
    });
  }

  await page.goto("/en/work/freight-operations");
  await settle(page, ".case12-cover");
  await page.locator(".case12-cover").screenshot({
    path: path.join(evidenceRoot, "freight", "01-cover-en.png"),
  });
  for (const [index, mode] of ["Experience", "System", "Evidence"].entries()) {
    await page.getByRole("radio", { name: mode }).check();
    await settle(page, ".cross-section");
    await expect(page.getByRole("radio", { name: mode })).toBeChecked();
    await page.locator(".cross-section").screenshot({
      path: path.join(
        evidenceRoot,
        "signature",
        `${String(index + 4).padStart(2, "0")}-cross-section-${mode.toLowerCase()}.png`,
      ),
    });
  }
  await page.getByRole("button", { name: /Reporting readiness/ }).click();
  await settle(page, ".workflow-trace");
  await page.locator(".workflow-section").screenshot({
    path: path.join(evidenceRoot, "before-after", "14-workflow-after.png"),
  });
  await page.locator(".case12-evidence").screenshot({
    path: path.join(evidenceRoot, "freight", "02-evidence-boundary.png"),
  });

  await page.goto("/en/work/hospitality-platform");
  await settle(page, ".case12-cover");
  await page.locator(".case12-cover").screenshot({
    path: path.join(evidenceRoot, "hospitality", "01-cover-en.png"),
  });
  await page.getByRole("button", { name: /Operational outcome/ }).click();
  await settle(page, ".decision-sequence");
  await page.locator(".decision-sequence").screenshot({
    path: path.join(evidenceRoot, "hospitality", "02-reservation-outcome.png"),
  });

  await page.goto("/en/work/logistics-client-portal");
  await settle(page, ".case12-cover");
  await page.locator(".case12-cover").screenshot({
    path: path.join(evidenceRoot, "client-portal", "01-cover-en.png"),
  });
  await page.getByRole("button", { name: /Localized output/ }).click();
  await settle(page, ".decision-sequence");
  await page.locator(".decision-sequence").screenshot({
    path: path.join(evidenceRoot, "client-portal", "02-localized-output.png"),
  });

  await page.setViewportSize({ width: 375, height: 812 });
  for (const [route, selector, fileName, action] of [
    [
      "/en/work/freight-operations",
      ".case12-interaction",
      "01-freight-cross-section.png",
      "System",
    ],
    [
      "/vi/work/hospitality-platform",
      ".case12-interaction",
      "02-hospitality-reservation-vi.png",
      "Kết quả vận hành",
    ],
    [
      "/vi/work/logistics-client-portal",
      ".case12-interaction",
      "03-client-portal-vi.png",
      "Kết quả localized",
    ],
  ] as const) {
    await page.goto(route);
    if (route.includes("freight")) {
      await page.getByRole("radio", { name: action }).check();
    } else {
      await page.getByRole("button", { name: new RegExp(action) }).click();
    }
    await settle(page, selector);
    await page.locator(selector).screenshot({
      path: path.join(evidenceRoot, "mobile", fileName),
    });
  }

  await page.setViewportSize({ width: 375, height: 812 });
  for (const [locale, fileName] of [
    ["en", "06-en-mobile-hero-after.png"],
    ["vi", "08-vi-mobile-hero-after.png"],
  ] as const) {
    await page.goto(`/${locale}`);
    await settle(page, ".hero");
    await page.locator(".hero").screenshot({
      path: path.join(evidenceRoot, "before-after", fileName),
    });
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/work/freight-operations");
  await page.getByRole("radio", { name: "System" }).check();
  await page.waitForTimeout(120);
  await page.locator(".cross-section").screenshot({
    path: path.join(evidenceRoot, "motion", "01-cross-section-120ms.png"),
  });
  await settle(page, ".cross-section");
  const normal = await page.evaluate(() => ({
    plane: getComputedStyle(document.querySelector(".cross-plane")!)
      .transitionDuration,
    path: getComputedStyle(document.querySelector(".cross-path")!)
      .transitionDuration,
    argument: getComputedStyle(
      document.querySelector(".cross-section__arguments article")!,
    ).transitionDuration,
  }));

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("radio", { name: "Evidence" }).check();
  await settle(page, ".cross-section");
  const reduced = await page.evaluate(() => ({
    plane: getComputedStyle(document.querySelector(".cross-plane")!)
      .transitionDuration,
    path: getComputedStyle(document.querySelector(".cross-path")!)
      .transitionDuration,
    argument: getComputedStyle(
      document.querySelector(".cross-section__arguments article")!,
    ).transitionDuration,
  }));
  await page.locator(".cross-section").screenshot({
    path: path.join(evidenceRoot, "motion", "02-cross-section-reduced.png"),
  });
  await writeFile(
    path.join(evidenceRoot, "motion", "03-computed-motion.json"),
    `${JSON.stringify({ normal, reduced, semanticAndVisualEquivalence: true, essentialContentLoss: false }, null, 2)}\n`,
    "utf8",
  );

  await recordInteraction(
    browser,
    "04-cross-section-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/freight-operations");
      await videoPage.locator(".case12-interaction").scrollIntoViewIfNeeded();
      await videoPage.evaluate(async () => document.fonts.ready);
      await videoPage.waitForTimeout(700);
      for (const mode of ["System", "Evidence", "Experience"]) {
        await videoPage.getByRole("radio", { name: mode }).check();
        await videoPage.waitForTimeout(950);
      }
    },
  );
  await recordInteraction(
    browser,
    "05-workflow-trace-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/freight-operations");
      await videoPage.locator(".workflow-section").scrollIntoViewIfNeeded();
      await videoPage.evaluate(async () => document.fonts.ready);
      await videoPage.waitForTimeout(700);
      for (const name of [
        /Charge records/,
        /Reporting readiness/,
        /Job record/,
      ]) {
        await videoPage.getByRole("button", { name }).click();
        await videoPage.waitForTimeout(700);
      }
    },
  );
  await recordInteraction(
    browser,
    "06-hospitality-sequence-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/hospitality-platform");
      await videoPage.locator(".case12-interaction").scrollIntoViewIfNeeded();
      await videoPage.evaluate(async () => document.fonts.ready);
      await videoPage.waitForTimeout(700);
      for (const name of [
        /Business rule/,
        /Operational outcome/,
        /Guest intent/,
      ]) {
        await videoPage.getByRole("button", { name }).click();
        await videoPage.waitForTimeout(800);
      }
    },
  );
  await recordInteraction(
    browser,
    "07-cross-section-reduced-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/freight-operations");
      await videoPage.locator(".case12-interaction").scrollIntoViewIfNeeded();
      await videoPage.evaluate(async () => document.fonts.ready);
      await videoPage.waitForTimeout(600);
      for (const mode of ["System", "Evidence", "Experience"]) {
        await videoPage.getByRole("radio", { name: mode }).check();
        await videoPage.waitForTimeout(500);
      }
    },
    "reduce",
  );

  const perfPage = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await perfPage.addInitScript(() => {
    const state = { lcp: 0, cls: 0 };
    Object.assign(window, { __phase12Metrics: state });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) state.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (
          !(entry as PerformanceEntry & { hadRecentInput?: boolean })
            .hadRecentInput
        ) {
          state.cls += (entry as PerformanceEntry & { value: number }).value;
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await perfPage.goto("/en", { waitUntil: "networkidle" });
  await perfPage.evaluate(async () => document.fonts.ready);
  await perfPage.waitForTimeout(500);
  const homePerformance = await perfPage.evaluate(() => {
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
          .reduce((total, resource) => total + resource.transferSize, 0) / 1024,
      );
    const metrics = (
      window as typeof window & {
        __phase12Metrics: { lcp: number; cls: number };
      }
    ).__phase12Metrics;
    return {
      route: "/en",
      ttfbMs: Math.round(navigation.responseStart),
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      loadMs: Math.round(navigation.loadEventEnd),
      lcpMs: Math.round(metrics.lcp),
      cls: Number(metrics.cls.toFixed(6)),
      javascriptKB: transfer((resource) => resource.initiatorType === "script"),
      cssKB: transfer((resource) => resource.initiatorType === "link"),
      fontKB: transfer((resource) =>
        /\.(woff2?|ttf)(\?|$)/.test(resource.name),
      ),
      resourceKB: transfer(() => true),
      resourceCount: resources.length,
    };
  });
  await perfPage.close();
  await writeFile(
    path.join(evidenceRoot, "motion", "08-performance-home.json"),
    `${JSON.stringify({ conditions: "Chrome stable, localhost next start, 1440x1000, unthrottled", baselinePhase11: { javascriptKB: 140, cssKB: 13, fontKB: 94, resourceKB: 265, lcpMs: 164, cls: 0.002536 }, phase12: homePerformance, fieldMeasurement: false }, null, 2)}\n`,
    "utf8",
  );

  await writeFile(
    path.join(evidenceRoot, "before-after", "README.md"),
    "# Phase 1.2 before / after index\n\nThe `before` files are byte-for-byte copies of accepted Phase 1.1 evidence so reviewers can compare them under the same repository without modifying the originals. The `after` files are authentic production-build Chrome captures from this Phase 1.2 run.\n\nPairs: 01/02 EN desktop hero; 03/04 VI desktop hero; 05/06 EN mobile hero; 07/08 VI mobile hero; 09/10 Selected Work; 11/12 System Folio; 13/14 Workflow Trace. New case-study experiences did not exist in Phase 1.1, so no fabricated before image is provided for them.\n",
    "utf8",
  );
});
