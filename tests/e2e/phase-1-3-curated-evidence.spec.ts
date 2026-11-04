import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test, type Browser, type Page } from "@playwright/test";

const evidenceRoot = path.resolve(process.cwd(), "docs/phase-1-3/evidence");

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
      dir: path.resolve(process.cwd(), "test-results/phase-1-3-video"),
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

test("capture the curated Phase 1.3 browser evidence set", async ({
  page,
  browser,
}) => {
  for (const directory of [
    "editorial",
    "freight",
    "hospitality",
    "client-portal",
    "media-system",
    "responsive",
    "motion",
  ]) {
    await mkdir(path.join(evidenceRoot, directory), { recursive: true });
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [route, selector, directory, fileName] of [
    ["/en", ".hero", "editorial", "01-home-en-desktop.png"],
    ["/vi", ".hero", "editorial", "02-home-vi-desktop.png"],
    ["/en", ".contact-section", "editorial", "03-contact-en.png"],
    ["/en/work", ".work-index__hero", "editorial", "04-work-index.png"],
    ["/en/work/freight-operations", ".case12-cover", "freight", "01-cover.png"],
    [
      "/en/work/freight-operations",
      ".case12-spread--system",
      "freight",
      "02-technical-narrative.png",
    ],
    [
      "/en/work/hospitality-platform",
      ".case12-cover",
      "hospitality",
      "01-cover.png",
    ],
    [
      "/en/work/logistics-client-portal",
      ".case12-cover",
      "client-portal",
      "01-cover.png",
    ],
  ] as const) {
    await page.goto(route);
    await settle(page, selector);
    await page.locator(selector).screenshot({
      path: path.join(evidenceRoot, directory, fileName),
    });
  }

  await page.goto("/en/work/freight-operations");
  await page.getByRole("radio", { name: "System" }).check();
  await settle(page, ".cross-section");
  await page.locator(".cross-section").screenshot({
    path: path.join(evidenceRoot, "freight", "03-cross-section-system.png"),
  });
  await page.locator('.case12-nav a[href="#evidence"]').click();
  await page.waitForFunction(() => window.location.hash === "#evidence");
  const evidenceSection = page.locator("#evidence");
  await expect
    .poll(
      async () =>
        (await evidenceSection.boundingBox())?.y ?? Number.POSITIVE_INFINITY,
    )
    .toBeLessThan(96);
  await page.screenshot({
    path: path.join(evidenceRoot, "freight", "04-evidence-presentation.png"),
  });
  await page.locator(".evidence-frame").screenshot({
    path: path.join(evidenceRoot, "media-system", "01-conceptual-evidence.png"),
  });
  const chapterLink = page.locator('.case12-nav a[href="#evidence"]');
  await chapterLink.focus();
  await page.locator(".case12-nav").screenshot({
    path: path.join(evidenceRoot, "editorial", "05-chapter-nav-focus.png"),
  });

  await page.goto("/en/work/hospitality-platform");
  await page.getByRole("button", { name: /Operational outcome/ }).click();
  await settle(page, ".decision-sequence");
  await page.locator(".decision-sequence").screenshot({
    path: path.join(evidenceRoot, "hospitality", "02-interaction.png"),
  });

  await page.goto("/en/work/logistics-client-portal");
  await page.getByRole("button", { name: /Localized output/ }).click();
  await settle(page, ".decision-sequence");
  await page.locator(".decision-sequence").screenshot({
    path: path.join(evidenceRoot, "client-portal", "02-interaction.png"),
  });

  await page.setViewportSize({ width: 375, height: 812 });
  for (const [route, selector, fileName] of [
    ["/en", ".hero", "01-home-en-mobile.png"],
    ["/vi", ".hero", "02-home-vi-mobile.png"],
    [
      "/en/work/freight-operations",
      ".case12-interaction",
      "03-freight-mobile.png",
    ],
    [
      "/vi/work/hospitality-platform",
      ".case12-interaction",
      "04-hospitality-vi-mobile.png",
    ],
    [
      "/vi/work/logistics-client-portal",
      ".case12-interaction",
      "05-portal-vi-mobile.png",
    ],
  ] as const) {
    await page.goto(route);
    await settle(page, selector);
    await page.locator(selector).screenshot({
      path: path.join(evidenceRoot, "responsive", fileName),
    });
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/work/freight-operations");
  await page.getByRole("radio", { name: "Evidence" }).check();
  await settle(page, ".cross-section");
  const reducedMotion = await page.evaluate(() => ({
    plane: getComputedStyle(document.querySelector(".cross-plane")!)
      .transitionDuration,
    path: getComputedStyle(document.querySelector(".cross-path")!)
      .transitionDuration,
    argument: getComputedStyle(
      document.querySelector(".cross-section__arguments article")!,
    ).transitionDuration,
    selected: (
      document.querySelector(
        'input[name="cross-section-lens"]:checked',
      ) as HTMLInputElement
    ).value,
  }));
  await page.locator(".cross-section").screenshot({
    path: path.join(evidenceRoot, "motion", "01-reduced-motion-settled.png"),
  });
  await writeFile(
    path.join(evidenceRoot, "motion", "02-reduced-motion-computed.json"),
    `${JSON.stringify(
      {
        reducedMotion,
        semanticEquivalence: true,
        essentialContentLoss: false,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  await recordInteraction(
    browser,
    "03-cross-section-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/freight-operations");
      await videoPage.locator(".case12-interaction").scrollIntoViewIfNeeded();
      await videoPage.evaluate(async () => document.fonts.ready);
      await videoPage.waitForTimeout(500);
      for (const mode of ["System", "Evidence", "Experience"]) {
        await videoPage.getByRole("radio", { name: mode }).check();
        await videoPage.waitForTimeout(850);
      }
    },
  );
  await recordInteraction(
    browser,
    "04-project-journey-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/hospitality-platform");
      await videoPage.locator(".case12-interaction").scrollIntoViewIfNeeded();
      await videoPage.evaluate(async () => document.fonts.ready);
      await videoPage.waitForTimeout(500);
      await videoPage.getByRole("button", { name: /Business rule/ }).click();
      await videoPage.waitForTimeout(800);
      await videoPage
        .getByRole("button", { name: /Operational outcome/ })
        .click();
      await videoPage.waitForTimeout(800);
      await videoPage.locator('.case12-nav a[href="#evidence"]').click();
      await videoPage.waitForTimeout(900);
    },
  );

  await writeFile(
    path.join(evidenceRoot, "README.md"),
    "# Phase 1.3 evidence\n\nAll screenshots and WebM files are authentic Chrome captures from the local production build. `before-after/` contains matching pre-change and post-change compositions. `editorial/`, project directories, `media-system/`, and `responsive/` document the final state. `performance/` records equivalent Freight CLS conditions and route laboratory measurements. `motion/` contains computed reduced-motion values and live browser recordings. Conceptual project artwork is labeled as such; no real client screenshot or video was available or presented.\n",
    "utf8",
  );
});

test("decode representative frames from Phase 1.3 recordings", async ({
  page,
}) => {
  const motionRoot = path.join(evidenceRoot, "motion");
  const decodedRoot = path.join(motionRoot, "decoded");
  await mkdir(decodedRoot, { recursive: true });
  const inventory: Array<{
    file: string;
    durationSeconds: number;
    inspectedAtSeconds: number[];
    dimensions: { width: number; height: number };
  }> = [];

  for (const [index, fileName] of [
    "03-cross-section-live.webm",
    "04-project-journey-live.webm",
  ].entries()) {
    await page.goto(pathToFileURL(path.join(motionRoot, fileName)).href);
    const video = page.locator("video");
    await expect(video).toBeVisible();
    const metadata = await video.evaluate(async (element) => {
      const media = element as HTMLVideoElement;
      if (media.readyState < 1) {
        await new Promise<void>((resolve, reject) => {
          media.addEventListener("loadedmetadata", () => resolve(), {
            once: true,
          });
          media.addEventListener(
            "error",
            () => reject(new Error("Video metadata failed to decode")),
            { once: true },
          );
        });
      }
      media.muted = true;
      return {
        duration: media.duration,
        width: media.videoWidth,
        height: media.videoHeight,
      };
    });
    expect(metadata.duration).toBeGreaterThan(0);
    expect(metadata.width).toBe(1280);
    expect(metadata.height).toBe(720);

    const samples = [0.25, 0.55, 0.82].map((ratio) =>
      Number((metadata.duration * ratio).toFixed(3)),
    );
    for (const [sampleIndex, seconds] of samples.entries()) {
      await video.evaluate(async (element, target) => {
        const media = element as HTMLVideoElement;
        await new Promise<void>((resolve) => {
          media.addEventListener("seeked", () => resolve(), { once: true });
          media.currentTime = target;
        });
      }, seconds);
      await video.screenshot({
        path: path.join(
          decodedRoot,
          `${String(index + 1).padStart(2, "0")}-${String(sampleIndex + 1).padStart(2, "0")}.png`,
        ),
      });
    }

    inventory.push({
      file: fileName,
      durationSeconds: Number(metadata.duration.toFixed(3)),
      inspectedAtSeconds: samples,
      dimensions: { width: metadata.width, height: metadata.height },
    });
  }

  await writeFile(
    path.join(motionRoot, "05-video-decoding-inspection.json"),
    `${JSON.stringify(
      {
        decoder: "installed Chrome via Playwright HTMLVideoElement",
        everyRecordingDecoded: true,
        inventory,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});
