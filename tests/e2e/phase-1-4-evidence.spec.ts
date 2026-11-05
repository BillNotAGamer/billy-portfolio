import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test, type Browser, type Page } from "@playwright/test";

const evidenceRoot = path.resolve(process.cwd(), "docs/phase-1-4/evidence");

test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);

async function settle(page: Page) {
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(250);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

async function captureElement(
  page: Page,
  directory: string,
  fileName: string,
  selector: string,
) {
  await settle(page);
  await page.locator(selector).screenshot({
    path: path.join(evidenceRoot, directory, fileName),
  });
}

async function recordInteraction(
  browser: Browser,
  fileName: string,
  run: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: path.resolve(process.cwd(), "test-results/phase-1-4-video"),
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

test("capture the curated Phase 1.4 local showcase evidence", async ({
  page,
  browser,
}) => {
  for (const directory of [
    "desktop",
    "mobile",
    "interactions",
    "case-studies",
    "motion",
    "motion/decoded",
    "browser-matrix",
  ]) {
    await mkdir(path.join(evidenceRoot, directory), { recursive: true });
  }

  const screenshotInventory: string[] = [];
  await page.setViewportSize({ width: 1440, height: 1000 });

  await page.goto("/en");
  await captureElement(page, "desktop", "01-home-en-hero.png", ".hero");
  screenshotInventory.push("desktop/01-home-en-hero.png");

  await page.goto("/vi");
  await captureElement(page, "desktop", "02-home-vi-hero.png", ".hero");
  screenshotInventory.push("desktop/02-home-vi-hero.png");

  await page.goto("/en");
  await captureElement(
    page,
    "desktop",
    "03-selected-work.png",
    ".selected-work",
  );
  screenshotInventory.push("desktop/03-selected-work.png");

  await captureElement(
    page,
    "interactions",
    "04-system-folio-experience.png",
    ".proof-experience",
  );
  screenshotInventory.push("interactions/04-system-folio-experience.png");

  await page.getByRole("radio", { name: "System" }).check();
  await captureElement(
    page,
    "interactions",
    "05-system-folio-system.png",
    ".proof-experience",
  );
  screenshotInventory.push("interactions/05-system-folio-system.png");

  await page.getByRole("radio", { name: "Evidence" }).check();
  await captureElement(
    page,
    "interactions",
    "06-system-folio-evidence.png",
    ".proof-experience",
  );
  screenshotInventory.push("interactions/06-system-folio-evidence.png");

  await page.goto("/en/work/freight-operations");
  await captureElement(
    page,
    "case-studies",
    "07-freight-cover.png",
    ".case12-cover",
  );
  screenshotInventory.push("case-studies/07-freight-cover.png");

  await page.getByRole("radio", { name: "System" }).check();
  await captureElement(
    page,
    "interactions",
    "08-freight-cross-section.png",
    ".cross-section",
  );
  screenshotInventory.push("interactions/08-freight-cross-section.png");

  await page.locator(".workflow-trace .trace-step").last().click();
  await captureElement(
    page,
    "interactions",
    "09-freight-workflow-trace.png",
    ".workflow-trace",
  );
  screenshotInventory.push("interactions/09-freight-workflow-trace.png");

  await page.goto("/en/work/hospitality-platform");
  await captureElement(
    page,
    "case-studies",
    "10-hospitality-cover.png",
    ".case12-cover",
  );
  screenshotInventory.push("case-studies/10-hospitality-cover.png");
  await page.locator(".decision-sequence__controls button").last().click();
  await captureElement(
    page,
    "interactions",
    "11-hospitality-interaction.png",
    ".decision-sequence",
  );
  screenshotInventory.push("interactions/11-hospitality-interaction.png");

  await page.goto("/en/work/logistics-client-portal");
  await captureElement(
    page,
    "case-studies",
    "12-client-portal-cover.png",
    ".case12-cover",
  );
  screenshotInventory.push("case-studies/12-client-portal-cover.png");
  await page.locator(".decision-sequence__controls button").last().click();
  await captureElement(
    page,
    "interactions",
    "13-client-portal-interaction.png",
    ".decision-sequence",
  );
  screenshotInventory.push("interactions/13-client-portal-interaction.png");

  await page.goto("/en#contact");
  await captureElement(page, "desktop", "14-contact.png", ".contact-section");
  screenshotInventory.push("desktop/14-contact.png");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.getByRole("radio", { name: "Evidence" }).check();
  await captureElement(
    page,
    "motion",
    "15-reduced-motion-system-folio.png",
    ".proof-experience",
  );
  screenshotInventory.push("motion/15-reduced-motion-system-folio.png");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  await page.locator(".proof-mode-option").nth(1).focus();
  await captureElement(
    page,
    "interactions",
    "16-keyboard-focus.png",
    ".proof-modes",
  );
  screenshotInventory.push("interactions/16-keyboard-focus.png");

  await page.goto("/en/work/freight-operations");
  const chapter = page.locator('.case12-nav a[href="#experience"]');
  await chapter.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#experience$/);
  await expect
    .poll(
      async () => (await page.locator("#experience").boundingBox())?.y ?? 9999,
    )
    .toBeLessThan(96);
  await settle(page);
  await page.screenshot({
    path: path.join(
      evidenceRoot,
      "interactions",
      "17-chapter-navigation-settled.png",
    ),
  });
  screenshotInventory.push("interactions/17-chapter-navigation-settled.png");

  await page.setViewportSize({ width: 375, height: 812 });
  for (const item of [
    {
      route: "/en",
      selector: ".hero",
      fileName: "18-home-en-hero.png",
    },
    {
      route: "/vi",
      selector: ".hero",
      fileName: "19-home-vi-hero.png",
    },
    {
      route: "/en/work/freight-operations",
      selector: ".cross-section",
      fileName: "20-freight-interaction.png",
    },
    {
      route: "/vi/work/hospitality-platform",
      selector: ".decision-sequence",
      fileName: "21-hospitality-interaction.png",
    },
    {
      route: "/vi/work/logistics-client-portal",
      selector: ".decision-sequence",
      fileName: "22-client-portal-interaction.png",
    },
  ]) {
    await page.goto(item.route);
    await captureElement(page, "mobile", item.fileName, item.selector);
    screenshotInventory.push(`mobile/${item.fileName}`);
  }

  await recordInteraction(
    browser,
    "01-system-folio-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en");
      await videoPage.locator(".proof-experience").scrollIntoViewIfNeeded();
      await settle(videoPage);
      for (const mode of ["System", "Evidence", "Experience"]) {
        await videoPage.getByRole("radio", { name: mode }).check();
        await videoPage.waitForTimeout(700);
      }
    },
  );

  await recordInteraction(
    browser,
    "02-freight-journey-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en/work/freight-operations");
      await videoPage.locator(".cross-section").scrollIntoViewIfNeeded();
      await settle(videoPage);
      for (const mode of ["System", "Evidence", "Experience"]) {
        await videoPage.getByRole("radio", { name: mode }).check();
        await videoPage.waitForTimeout(650);
      }
      await videoPage.locator(".workflow-trace").scrollIntoViewIfNeeded();
      await videoPage.waitForTimeout(600);
      await videoPage.locator(".workflow-trace .trace-step").last().click();
      await videoPage.waitForTimeout(800);
    },
  );

  await recordInteraction(
    browser,
    "03-showcase-walkthrough-live.webm",
    async (videoPage) => {
      await videoPage.goto("/en");
      await settle(videoPage);
      await videoPage.waitForTimeout(600);
      await videoPage.locator(".selected-work").scrollIntoViewIfNeeded();
      await videoPage.waitForTimeout(650);
      await videoPage
        .locator('.selected-work a[href="/en/work/freight-operations"]')
        .click();
      await videoPage.waitForTimeout(700);
      await videoPage.locator(".cross-section").scrollIntoViewIfNeeded();
      await videoPage.getByRole("radio", { name: "System" }).check();
      await videoPage.waitForTimeout(700);
      await videoPage.goto("/en/work/hospitality-platform#experience");
      await videoPage.waitForTimeout(700);
      await videoPage
        .locator(".decision-sequence__controls button")
        .last()
        .click();
      await videoPage.waitForTimeout(700);
      await videoPage.goto("/en/work/logistics-client-portal#experience");
      await videoPage.waitForTimeout(700);
      await videoPage
        .locator(".decision-sequence__controls button")
        .last()
        .click();
      await videoPage.waitForTimeout(700);
      await videoPage.goto("/en#contact");
      await videoPage.waitForTimeout(900);
    },
  );

  await writeFile(
    path.join(evidenceRoot, "capture-environment.json"),
    `${JSON.stringify(
      {
        capturedAt: "2026-11-05",
        provenance:
          "Authentic installed Chrome captures of the local Next.js production build",
        browser: `Chrome ${browser.version()}`,
        server: "next start on 127.0.0.1:3100",
        desktopViewport: "1440x1000 CSS px",
        mobileViewport:
          "375x812 CSS px browser emulation; not a physical device",
        screenshotCount: screenshotInventory.length,
        screenshots: screenshotInventory,
        videos: [
          "motion/01-system-folio-live.webm",
          "motion/02-freight-journey-live.webm",
          "motion/03-showcase-walkthrough-live.webm",
        ],
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});

test("decode and inspect representative frames from every Phase 1.4 recording", async ({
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

  for (const [recordingIndex, fileName] of [
    "01-system-folio-live.webm",
    "02-freight-journey-live.webm",
    "03-showcase-walkthrough-live.webm",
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

    const samples = [0.2, 0.5, 0.8].map((ratio) =>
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
          `${String(recordingIndex + 1).padStart(2, "0")}-${String(
            sampleIndex + 1,
          ).padStart(2, "0")}.png`,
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
    path.join(motionRoot, "decoded-frame-inspection.json"),
    `${JSON.stringify(
      {
        decoder: "Installed Chrome HTMLVideoElement through Playwright",
        everyRecordingDecoded: true,
        reconstructedMaterial: false,
        inventory,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
});
