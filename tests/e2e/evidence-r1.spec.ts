import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

const evidenceDir = path.resolve(process.cwd(), "docs/phase-1/evidence-r1");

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
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

async function recordInteraction(
  browser: Browser,
  fileName: string,
  reducedMotion: "reduce" | "no-preference",
  interaction: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion,
    recordVideo: {
      dir: path.resolve(process.cwd(), "test-results/evidence-r1-video"),
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();
  const video = page.video();
  await interaction(page);
  await page.close();
  await video?.saveAs(path.join(evidenceDir, fileName));
  await context.close();
}

async function readMotion(page: Page) {
  return page.evaluate(() => {
    const style = (selector: string, pseudo?: string) =>
      getComputedStyle(document.querySelector(selector)!, pseudo);
    return {
      proofModeAccent: style(".proof-mode-option", "::after")
        .transitionDuration,
      proofPanel: style(".mode-argument").transitionDuration,
      proofFieldPlane: style(".field-plane").transitionDuration,
    };
  });
}

test("capture Phase 1.0-R1 curated visual and motion evidence", async ({
  page,
  browser,
}) => {
  await mkdir(evidenceDir, { recursive: true });

  const heroWidths = [320, 375, 768, 1024, 1440, 1920];
  for (const [index, width] of heroWidths.entries()) {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    await page.goto("/en");
    await settle(page, ".hero");
    await page.locator(".hero").screenshot({
      path: path.join(
        evidenceDir,
        `${String(index + 1).padStart(2, "0")}-en-hero-${width}.png`,
      ),
    });
  }

  for (const [number, width] of [
    [7, 375],
    [8, 1440],
  ] as const) {
    await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
    await page.goto("/vi");
    await settle(page, ".hero");
    await page.locator(".hero").screenshot({
      path: path.join(evidenceDir, `0${number}-vi-hero-${width}.png`),
    });
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  await page.locator(".selected-work").screenshot({
    path: path.join(evidenceDir, "09-selected-work-desktop.png"),
  });

  const proof = page.locator(".proof-section");
  for (const [number, mode] of [
    [10, "Experience"],
    [11, "System"],
    [12, "Evidence"],
  ] as const) {
    await page.getByRole("radio", { name: mode }).check();
    await settle(page, ".proof-experience");
    await expect(page.getByRole("radio", { name: mode })).toBeChecked();
    await proof.screenshot({
      path: path.join(
        evidenceDir,
        `${number}-proof-${mode.toLowerCase()}-settled.png`,
      ),
    });
  }

  await page.goto("/en/work/freight-operations");
  const workflow = page.locator(".workflow-section");
  for (const [number, stage] of [
    [13, /Job record/],
    [14, /Charge records/],
    [15, /Reporting readiness/],
  ] as const) {
    await page.getByRole("button", { name: stage }).click();
    await settle(page, ".workflow-trace");
    await workflow.screenshot({
      path: path.join(evidenceDir, `${number}-workflow-stage-settled.png`),
    });
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: /Reporting readiness/ }).click();
  await settle(page, ".workflow-trace");
  await workflow.screenshot({
    path: path.join(evidenceDir, "16-workflow-mobile-stage-05.png"),
  });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const normalMotion = await readMotion(page);
  await page.locator(".proof-section").screenshot({
    path: path.join(evidenceDir, "17-proof-normal-motion-settled.png"),
  });

  await page.goto("/en/work/freight-operations");
  const normalWorkflowMotion = await page.evaluate(() => ({
    rail: getComputedStyle(document.querySelector(".trace-rail")!, "::after")
      .transitionDuration,
    detail: getComputedStyle(document.querySelector(".trace-detail")!)
      .animationDuration,
  }));

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const reducedMotion = await readMotion(page);
  await page.getByRole("radio", { name: "System" }).check();
  await settle(page, ".proof-experience");
  await page.locator(".proof-section").screenshot({
    path: path.join(evidenceDir, "18-proof-reduced-motion-settled.png"),
  });

  await page.goto("/en/work/freight-operations");
  const workflowMotion = await page.evaluate(() => ({
    rail: getComputedStyle(document.querySelector(".trace-rail")!, "::after")
      .transitionDuration,
    detail: getComputedStyle(document.querySelector(".trace-detail")!)
      .animationDuration,
  }));
  await writeFile(
    path.join(evidenceDir, "19-motion-computed-values.json"),
    `${JSON.stringify(
      {
        normal: normalMotion,
        normalWorkflow: normalWorkflowMotion,
        reduced: reducedMotion,
        reducedWorkflow: workflowMotion,
        semanticEquivalence:
          "The same selected controls, headings, details, and diagrams remain present.",
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  await recordInteraction(
    browser,
    "20-proof-mode-interaction.webm",
    "no-preference",
    async (videoPage) => {
      await videoPage.goto("/en");
      await videoPage.locator(".proof-section").scrollIntoViewIfNeeded();
      await videoPage.getByRole("radio", { name: "System" }).check();
      await settle(videoPage, ".proof-experience");
      await videoPage.getByRole("radio", { name: "Evidence" }).check();
      await settle(videoPage, ".proof-experience");
    },
  );
  await recordInteraction(
    browser,
    "21-proof-mode-reduced-motion.webm",
    "reduce",
    async (videoPage) => {
      await videoPage.goto("/en");
      await videoPage.locator(".proof-section").scrollIntoViewIfNeeded();
      await videoPage.getByRole("radio", { name: "System" }).check();
      await settle(videoPage, ".proof-experience");
      await videoPage.getByRole("radio", { name: "Evidence" }).check();
      await settle(videoPage, ".proof-experience");
    },
  );
  await recordInteraction(
    browser,
    "22-workflow-trace-interaction.webm",
    "no-preference",
    async (videoPage) => {
      await videoPage.goto("/en/work/freight-operations");
      await videoPage.locator(".workflow-section").scrollIntoViewIfNeeded();
      for (const name of [
        /Shipping details/,
        /Charge records/,
        /Role visibility/,
        /Reporting readiness/,
      ]) {
        await videoPage.getByRole("button", { name }).click();
        await settle(videoPage, ".workflow-trace");
      }
    },
  );
});
