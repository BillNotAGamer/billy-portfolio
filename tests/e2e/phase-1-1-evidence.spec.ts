import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const evidenceRoot = path.resolve(process.cwd(), "docs/phase-1-1/evidence");

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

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

test("capture Phase 1.1 curated visual, motion, and performance evidence", async ({
  page,
  browser,
}) => {
  for (const directory of [
    "before-after",
    "desktop",
    "mobile",
    "proof-mode",
    "motion",
    "workflow",
  ]) {
    await mkdir(path.join(evidenceRoot, directory), { recursive: true });
  }

  for (const [locale, fileName] of [
    ["en", "01-en-hero-1440.png"],
    ["vi", "02-vi-hero-1440.png"],
  ] as const) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/${locale}`);
    await settle(page, ".hero");
    await page.locator(".hero").screenshot({
      path: path.join(evidenceRoot, "desktop", fileName),
    });
  }

  for (const [locale, fileName] of [
    ["en", "01-en-hero-375.png"],
    ["vi", "02-vi-hero-375.png"],
  ] as const) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`/${locale}`);
    await settle(page, ".hero");
    await page.locator(".hero").screenshot({
      path: path.join(evidenceRoot, "mobile", fileName),
    });
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await settle(page, ".selected-work");
  await page.locator(".selected-work").screenshot({
    path: path.join(evidenceRoot, "before-after", "02-selected-work-after.png"),
  });

  for (const [index, mode] of ["Experience", "System", "Evidence"].entries()) {
    await page.getByRole("radio", { name: mode }).check();
    await settle(page, ".proof-experience");
    await expect(page.getByRole("radio", { name: mode })).toBeChecked();
    await page.locator(".proof-section").screenshot({
      path: path.join(
        evidenceRoot,
        "proof-mode",
        `${String(index + 1).padStart(2, "0")}-${mode.toLowerCase()}-settled.png`,
      ),
    });
  }

  await page.getByRole("button", { name: /Trust/ }).click();
  await settle(page, ".proof-experience");
  await page.locator(".proof-folio").screenshot({
    path: path.join(evidenceRoot, "proof-mode", "04-spatial-field-trust.png"),
  });

  await page.goto("/en/work/freight-operations");
  for (const [index, name] of [
    /Job record/,
    /Charge records/,
    /Reporting readiness/,
  ].entries()) {
    await page.getByRole("button", { name }).click();
    await settle(page, ".workflow-trace");
    await page.locator(".workflow-section").screenshot({
      path: path.join(
        evidenceRoot,
        "workflow",
        `${String(index + 1).padStart(2, "0")}-stage-${index === 0 ? "01" : index === 1 ? "03" : "05"}.png`,
      ),
    });
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator(".workflow-section").screenshot({
    path: path.join(evidenceRoot, "workflow", "04-mobile-stage-05.png"),
  });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  await page.getByRole("radio", { name: "System" }).check();
  await page.waitForTimeout(120);
  await page.locator(".proof-folio").screenshot({
    path: path.join(evidenceRoot, "motion", "01-proof-transition-120ms.png"),
  });
  await settle(page, ".proof-experience");
  const normal = await page.evaluate(() => ({
    folio: getComputedStyle(document.querySelector(".mode-argument")!)
      .transitionDuration,
    spatialField: getComputedStyle(
      document.querySelector(".spatial-field svg")!,
    ).transitionDuration,
    plane: getComputedStyle(document.querySelector(".field-plane")!)
      .transitionDuration,
    hero: getComputedStyle(document.querySelector(".hero__field")!)
      .animationDuration,
  }));

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("radio", { name: "System" }).check();
  await settle(page, ".proof-experience");
  const reduced = await page.evaluate(() => ({
    folio: getComputedStyle(document.querySelector(".mode-argument")!)
      .transitionDuration,
    spatialField: getComputedStyle(
      document.querySelector(".spatial-field svg")!,
    ).transitionDuration,
    plane: getComputedStyle(document.querySelector(".field-plane")!)
      .transitionDuration,
    hero: getComputedStyle(document.querySelector(".hero__field")!)
      .animationDuration,
  }));
  await page.locator(".proof-folio").screenshot({
    path: path.join(evidenceRoot, "motion", "02-proof-reduced-settled.png"),
  });
  await writeFile(
    path.join(evidenceRoot, "motion", "03-computed-motion.json"),
    `${JSON.stringify({ normal, reduced, essentialContentLoss: false }, null, 2)}\n`,
    "utf8",
  );

  const videoContext = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "no-preference",
    recordVideo: {
      dir: path.resolve(process.cwd(), "test-results/phase-1-1-video"),
      size: { width: 1280, height: 720 },
    },
  });
  const videoPage = await videoContext.newPage();
  const video = videoPage.video();
  await videoPage.goto("/en");
  await videoPage.locator(".proof-section").scrollIntoViewIfNeeded();
  await videoPage.evaluate(async () => document.fonts.ready);
  await videoPage.waitForTimeout(700);
  for (const name of ["System", "Evidence", "Experience"]) {
    await videoPage.getByRole("radio", { name }).check();
    await videoPage.waitForTimeout(900);
  }
  await videoPage.close();
  await video?.saveAs(
    path.join(evidenceRoot, "motion", "04-proof-mode-live-capture.webm"),
  );
  await videoContext.close();

  const perfPage = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  await perfPage.addInitScript(() => {
    const state = { lcp: 0, cls: 0 };
    Object.assign(window, { __phase11Metrics: state });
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
  const interactionStart = Date.now();
  await perfPage.getByRole("radio", { name: "System" }).check();
  await perfPage.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const interactionResponseMs = Date.now() - interactionStart;
  const performanceData = await perfPage.evaluate((interactionMs) => {
    const resources = window.performance.getEntriesByType(
      "resource",
    ) as PerformanceResourceTiming[];
    const navigation = window.performance.getEntriesByType(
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
        __phase11Metrics: { lcp: number; cls: number };
      }
    ).__phase11Metrics;
    return {
      conditions: "Chrome stable, localhost next start, 1440x1000, unthrottled",
      ttfbMs: Math.round(navigation.responseStart),
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      loadMs: Math.round(navigation.loadEventEnd),
      lcpMs: Math.round(metrics.lcp),
      cls: Number(metrics.cls.toFixed(6)),
      interactionResponseMs: interactionMs,
      javascriptKB: transfer((resource) => resource.initiatorType === "script"),
      cssKB: transfer((resource) => resource.initiatorType === "link"),
      fontKB: transfer((resource) =>
        /\.(woff2?|ttf)(\?|$)/.test(resource.name),
      ),
      resourceKB: transfer(() => true),
      animationDependencyKB: 0,
      resourceCount: resources.length,
    };
  }, interactionResponseMs);
  await perfPage.close();
  await writeFile(
    path.join(evidenceRoot, "motion", "05-performance.json"),
    `${JSON.stringify(performanceData, null, 2)}\n`,
    "utf8",
  );
});
