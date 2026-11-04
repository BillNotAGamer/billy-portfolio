import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const captureMode = process.env.PHASE13_CAPTURE_MODE;
const evidenceRoot = path.resolve(process.cwd(), "docs/phase-1-3/evidence");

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

async function captureElement(
  page: Page,
  route: string,
  selector: string,
  fileName: string,
) {
  await page.goto(route);
  await settle(page, selector);
  await page.locator(selector).screenshot({
    path: path.join(evidenceRoot, "before-after", fileName),
  });
}

test("capture matching Phase 1.3 before or after compositions", async ({
  page,
}) => {
  test.skip(
    captureMode !== "before" && captureMode !== "after",
    "Set PHASE13_CAPTURE_MODE to before or after",
  );

  await mkdir(path.join(evidenceRoot, "before-after"), { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });

  await captureElement(
    page,
    "/en",
    ".hero",
    `${captureMode}-01-home-en-hero.png`,
  );
  await captureElement(
    page,
    "/vi",
    ".hero",
    `${captureMode}-02-home-vi-hero.png`,
  );
  await captureElement(
    page,
    "/en",
    ".contact-section",
    `${captureMode}-03-contact-en.png`,
  );
  await captureElement(
    page,
    "/en/work/freight-operations",
    ".case12-cover",
    `${captureMode}-04-freight-cover.png`,
  );
  await captureElement(
    page,
    "/en/work/freight-operations",
    ".case12-responsibility",
    `${captureMode}-05-freight-contribution.png`,
  );
  await captureElement(
    page,
    "/en/work/freight-operations",
    ".case12-evidence",
    `${captureMode}-06-freight-evidence.png`,
  );
  await captureElement(
    page,
    "/en/work/hospitality-platform",
    ".case12-interaction",
    `${captureMode}-07-hospitality-interaction.png`,
  );
  await captureElement(
    page,
    "/en/work/logistics-client-portal",
    ".case12-interaction",
    `${captureMode}-08-portal-interaction.png`,
  );

  await page.setViewportSize({ width: 375, height: 812 });
  await captureElement(
    page,
    "/vi/work/freight-operations",
    ".case12-cover",
    `${captureMode}-09-freight-vi-mobile.png`,
  );
});

test("record source-attributed Freight layout shifts", async ({ page }) => {
  test.skip(
    captureMode !== "before" && captureMode !== "after",
    "Set PHASE13_CAPTURE_MODE to before or after",
  );

  await mkdir(path.join(evidenceRoot, "performance"), { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.addInitScript(() => {
    type ShiftRecord = {
      value: number;
      startTime: number;
      hadRecentInput: boolean;
      fontStatus: FontFaceSetLoadStatus;
      sources: Array<{
        node: string;
        previousRect: { x: number; y: number; width: number; height: number };
        currentRect: { x: number; y: number; width: number; height: number };
      }>;
    };
    const records: ShiftRecord[] = [];
    Object.assign(window, { __phase13Shifts: records });
    new PerformanceObserver((list) => {
      for (const rawEntry of list.getEntries()) {
        const entry = rawEntry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
          sources?: Array<{
            node?: Node;
            previousRect: DOMRectReadOnly;
            currentRect: DOMRectReadOnly;
          }>;
        };
        records.push({
          value: entry.value,
          startTime: entry.startTime,
          hadRecentInput: entry.hadRecentInput,
          fontStatus: document.fonts.status,
          sources: (entry.sources ?? []).map((source) => {
            const element =
              source.node instanceof Element ? source.node : undefined;
            return {
              node: element
                ? `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${
                    element.classList.length
                      ? `.${Array.from(element.classList).join(".")}`
                      : ""
                  }`
                : "unknown",
              previousRect: {
                x: source.previousRect.x,
                y: source.previousRect.y,
                width: source.previousRect.width,
                height: source.previousRect.height,
              },
              currentRect: {
                x: source.currentRect.x,
                y: source.currentRect.y,
                width: source.currentRect.width,
                height: source.currentRect.height,
              },
            };
          }),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto("/en/work/freight-operations", { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(750);
  const result = await page.evaluate((mode) => {
    const shifts = (
      window as typeof window & {
        __phase13Shifts: Array<{
          value: number;
          startTime: number;
          hadRecentInput: boolean;
          fontStatus: FontFaceSetLoadStatus;
          sources: unknown[];
        }>;
      }
    ).__phase13Shifts;
    return {
      mode,
      conditions: {
        browser: navigator.userAgent,
        viewport: `${innerWidth}x${innerHeight}`,
        cache: "new Playwright page in the production-browser suite",
        network: "unthrottled localhost",
        cpu: "unthrottled",
        navigation: "direct route navigation",
        fontsAtMeasurement: document.fonts.status,
      },
      cls: Number(
        shifts
          .filter((entry) => !entry.hadRecentInput)
          .reduce((total, entry) => total + entry.value, 0)
          .toFixed(6),
      ),
      shifts,
    };
  }, captureMode);

  expect(result.cls).toBeLessThan(0.1);
  await writeFile(
    path.join(evidenceRoot, "performance", `${captureMode}-freight-cls.json`),
    `${JSON.stringify(result, null, 2)}\n`,
    "utf8",
  );
});
