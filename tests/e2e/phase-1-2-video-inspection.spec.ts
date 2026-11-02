import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";

const motionRoot = path.resolve(
  process.cwd(),
  "docs/phase-1-2/evidence/motion",
);

test("decode representative frames from every Phase 1.2 recording", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const decodedRoot = path.join(motionRoot, "decoded");
  await mkdir(decodedRoot, { recursive: true });
  const inventory: Array<{
    file: string;
    durationSeconds: number;
    inspectedAtSeconds: number[];
    dimensions: { width: number; height: number };
  }> = [];

  for (const [index, fileName] of [
    "04-cross-section-live.webm",
    "05-workflow-trace-live.webm",
    "06-hospitality-sequence-live.webm",
    "07-cross-section-reduced-live.webm",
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
    path.join(motionRoot, "09-video-decoding-inspection.json"),
    `${JSON.stringify({ decoder: "installed Chrome via Playwright HTMLVideoElement", everyRecordingDecoded: true, inventory }, null, 2)}\n`,
    "utf8",
  );
});
