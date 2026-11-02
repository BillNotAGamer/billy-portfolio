import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";

const evidenceDir = path.resolve(
  process.cwd(),
  "docs/phase-1/evidence-r1-final",
);

const modes = ["Experience", "System", "Evidence"] as const;
const sampleTimes = [0, 100, 500, 1000] as const;

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

async function waitForFontsAndFrames(page: Page) {
  await page.evaluate(async () => document.fonts.ready);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

async function inspectPaintState(page: Page, mode: string) {
  return page.evaluate((selectedMode) => {
    const parseRgb = (value: string) =>
      value
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
    const luminance = (rgb: number[]) => {
      const linear = rgb.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    };
    const contrast = (foreground: string, background: string) => {
      const first = luminance(parseRgb(foreground));
      const second = luminance(parseRgb(background));
      const lighter = Math.max(first, second);
      const darker = Math.min(first, second);
      return (lighter + 0.05) / (darker + 0.05);
    };
    const resolvedBackground = (element: Element) => {
      let current: Element | null = element;
      while (current) {
        const background = getComputedStyle(current).backgroundColor;
        if (background !== "rgba(0, 0, 0, 0)") return background;
        current = current.parentElement;
      }
      return "rgb(255, 255, 255)";
    };

    const active = document.querySelector<HTMLElement>(
      '.mode-argument[data-active="true"]',
    )!;
    const heading = active.querySelector<HTMLElement>("h3")!;
    const body = active.querySelector<HTMLElement>("p:last-child")!;
    const activeStyle = getComputedStyle(active);
    const headingStyle = getComputedStyle(heading);
    const bodyStyle = getComputedStyle(body);
    const box = active.getBoundingClientRect();
    const inactiveLabels = [...document.querySelectorAll(".proof-mode-option")]
      .filter(
        (label) => !(label.querySelector("input") as HTMLInputElement).checked,
      )
      .map((label) => {
        const style = getComputedStyle(label);
        const background = resolvedBackground(label);
        return {
          text: label.textContent?.trim(),
          color: style.color,
          background,
          contrast: contrast(style.color, background),
          visibility: style.visibility,
          opacity: style.opacity,
        };
      });
    const animations = active.getAnimations({ subtree: true }).map((item) => {
      const timing = item.effect?.getComputedTiming();
      return {
        playState: item.playState,
        currentTime: item.currentTime,
        duration: timing?.duration,
        progress: timing?.progress,
      };
    });

    return {
      selectedMode,
      dataMode: document
        .querySelector(".proof-experience")
        ?.getAttribute("data-mode"),
      text: active.textContent?.replace(/\s+/g, " ").trim(),
      headingText: heading.textContent?.trim(),
      bodyText: body.textContent?.trim(),
      active: {
        display: activeStyle.display,
        opacity: activeStyle.opacity,
        visibility: activeStyle.visibility,
        color: activeStyle.color,
        background: activeStyle.backgroundColor,
        clipPath: activeStyle.clipPath,
        overflow: activeStyle.overflow,
        transform: activeStyle.transform,
        width: box.width,
        height: box.height,
        contrast: contrast(headingStyle.color, activeStyle.backgroundColor),
      },
      heading: {
        opacity: headingStyle.opacity,
        visibility: headingStyle.visibility,
        color: headingStyle.color,
      },
      body: {
        opacity: bodyStyle.opacity,
        visibility: bodyStyle.visibility,
        color: bodyStyle.color,
      },
      inactiveLabels,
      animations,
    };
  }, mode);
}

async function expectReadablePaint(
  state: Awaited<ReturnType<typeof inspectPaintState>>,
) {
  expect(state.text?.length).toBeGreaterThan(40);
  expect(state.headingText?.length).toBeGreaterThan(10);
  expect(state.bodyText?.length).toBeGreaterThan(20);
  expect(state.active.display).not.toBe("none");
  expect(state.active.opacity).toBe("1");
  expect(state.active.visibility).toBe("visible");
  expect(state.active.clipPath).toBe("none");
  expect(state.active.transform).toBe("none");
  expect(state.active.width).toBeGreaterThan(300);
  expect(state.active.height).toBeGreaterThan(150);
  expect(state.active.contrast).toBeGreaterThanOrEqual(4.5);
  expect(state.heading.opacity).toBe("1");
  expect(state.heading.visibility).toBe("visible");
  expect(state.body.opacity).toBe("1");
  expect(state.body.visibility).toBe("visible");
  for (const label of state.inactiveLabels) {
    expect(label.opacity).toBe("1");
    expect(label.visibility).toBe("visible");
    expect(label.contrast).toBeGreaterThanOrEqual(4.5);
  }
}

async function saveValidatedScreenshotVideo(browser: Browser) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
    recordVideo: {
      dir: path.resolve(process.cwd(), "test-results/evidence-r1-final-video"),
      size: { width: 1280, height: 720 },
    },
  });
  const page = await context.newPage();
  const video = page.video();
  await page.setContent(`
    <style>
      html, body { margin: 0; width: 100%; height: 100%; background: #151411; overflow: hidden; }
      img { display: block; width: 100%; height: 100%; object-fit: cover; }
    </style>
    <img id="evidence-frame" alt="" />
  `);

  const frameNames = [
    "01-experience-0ms.png",
    "02-experience-100ms.png",
    "03-experience-500ms.png",
    "04-experience-1000ms.png",
    "05-system-0ms.png",
    "06-system-100ms.png",
    "07-system-500ms.png",
    "08-system-1000ms.png",
    "09-evidence-0ms.png",
    "10-evidence-100ms.png",
    "11-evidence-500ms.png",
    "12-evidence-1000ms.png",
  ];

  for (const [index, frameName] of frameNames.entries()) {
    const data = await readFile(path.join(evidenceDir, frameName));
    const source = `data:image/png;base64,${data.toString("base64")}`;
    await page.evaluate(async (src) => {
      const frame =
        document.querySelector<HTMLImageElement>("#evidence-frame")!;
      await new Promise<void>((resolve, reject) => {
        frame.onload = () => resolve();
        frame.onerror = () =>
          reject(new Error("Evidence frame failed to load"));
        frame.src = src;
      });
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
    }, source);
    await page.waitForTimeout(
      index === 0 || index === frameNames.length - 1 ? 500 : 250,
    );
  }

  await page.close();
  await video?.saveAs(
    path.join(evidenceDir, "14-proof-reduced-motion-faithful.webm"),
  );
  await context.close();
}

test("verify reduced-motion visual continuity and capture final evidence", async ({
  page,
  browser,
}) => {
  await mkdir(evidenceDir, { recursive: true });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await waitForFontsAndFrames(page);
  await page.locator(".proof-modes").scrollIntoViewIfNeeded();
  await waitForFontsAndFrames(page);

  const samples: Array<{
    mode: string;
    targetMs: number;
    actualMs: number;
    paint: Awaited<ReturnType<typeof inspectPaintState>>;
  }> = [];
  let screenshotNumber = 1;

  for (const mode of modes) {
    for (const targetMs of sampleTimes) {
      const resetMode = mode === "Experience" ? "Evidence" : "Experience";
      await page.getByRole("radio", { name: resetMode }).check();
      const control = page.getByRole("radio", { name: mode });
      const started = Date.now();
      await control.check();
      await expect(control).toBeChecked();
      const remaining = targetMs - (Date.now() - started);
      if (remaining > 0) await page.waitForTimeout(remaining);
      const paint = await inspectPaintState(page, mode);
      await expectReadablePaint(paint);
      const actualMs = Date.now() - started;
      samples.push({ mode, targetMs, actualMs, paint });
      await page.screenshot({
        path: path.join(
          evidenceDir,
          `${String(screenshotNumber).padStart(2, "0")}-${mode.toLowerCase()}-${targetMs}ms.png`,
        ),
      });
      screenshotNumber += 1;
    }

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      axe.violations.filter(
        ({ impact }) => impact === "critical" || impact === "serious",
      ),
      `${mode}: ${axe.violations.map(({ id }) => id).join(", ")}`,
    ).toEqual([]);
  }

  const experience = page.getByRole("radio", { name: "Experience" });
  await experience.check();
  await experience.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Evidence" })).toBeChecked();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("radio", { name: "System" })).toBeChecked();

  await writeFile(
    path.join(evidenceDir, "13-time-sampled-computed-paint.json"),
    `${JSON.stringify(samples, null, 2)}\n`,
    "utf8",
  );

  await saveValidatedScreenshotVideo(browser);
});
