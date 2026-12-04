import { expect, test, type Page } from "@playwright/test";

/**
 * Representative Phase 06 captures for the report (only with CAPTURE_DIR): desktop and phone, both
 * languages, every chapter once the words have settled, project details and the archive's Maker
 * section. Run through `npm run test:e2e:cms`, whose disposable database carries the brand copy.
 */
const dir = process.env.CAPTURE_DIR;
const VIEWS = [
  ["desktop", { width: 1440, height: 900 }],
  ["phone", { width: 390, height: 844 }],
] as const;
const CHAPTERS = [
  ["01-court", 0],
  ["02-threshold", 1],
  ["03-hall", 2],
  ["04-exhibit-a", 3],
  ["05-gallery", 6],
  ["06-maker", 7],
] as const;

async function arrive(page: Page, beat: number) {
  await page.evaluate((beat) => {
    const r = document.querySelector<HTMLElement>("[data-astra]")!;
    const p = [0, 0.0929, 0.2143, 0.2857, 0.3571, 0.4286, 0.55, 1][beat];
    scrollTo({
      top: r.offsetTop + p * (r.offsetHeight - innerHeight),
      behavior: "instant",
    });
  }, beat);
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-beat",
    String(beat),
  );
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-arrived",
    "",
    { timeout: 30000 },
  );
  await page.waitForTimeout(1600);
}

for (const [name, viewport] of VIEWS)
  for (const locale of ["en", "vi"] as const)
    test(`captures the museum: ${name} ${locale}`, async ({ browser }) => {
      test.skip(!dir, "only when CAPTURE_DIR is set");
      test.setTimeout(300_000);
      const context = await browser.newContext({
        viewport,
        deviceScaleFactor: name === "phone" ? 2 : 1,
        isMobile: name === "phone",
        hasTouch: name === "phone",
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`/${locale}`);
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: `${dir}/${name}-${locale}-00-awakening.jpg`,
        type: "jpeg",
        quality: 85,
      });
      await expect(page.locator("[data-astra]")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 90000 },
      );
      await expect(page.locator("[data-awakening]")).toHaveCount(0, {
        timeout: 30000,
      });
      for (const [label, beat] of CHAPTERS) {
        await arrive(page, beat);
        await page.screenshot({
          path: `${dir}/${name}-${locale}-${label}.jpg`,
          type: "jpeg",
          quality: 85,
        });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBeLessThanOrEqual(1);
      }
      // Project details in the Gallery Wing (the story in six parts).
      await arrive(page, 6);
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const s =
                document.querySelector<HTMLElement>("[data-scene]")!.dataset
                  .prints;
              return !!s && s.split("/")[0] === s.split("/")[1];
            }),
          { timeout: 30000 },
        )
        .toBe(true);
      await page.locator('button[data-bay="bay-01"]').click();
      await expect(page.locator('[data-exhibit="bay-01"]')).toBeVisible();
      await page.waitForTimeout(2500);
      await page.locator("[data-exhibit] button[aria-expanded]").click();
      await page.waitForTimeout(2500);
      await page.screenshot({
        path: `${dir}/${name}-${locale}-07-details.jpg`,
        type: "jpeg",
        quality: 85,
      });
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-exhibit]")).toHaveCount(0);
      // The readable archive: the Maker, without WebGL.
      await page.locator("#about-title").scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await page.screenshot({
        path: `${dir}/${name}-${locale}-08-archive-maker.jpg`,
        type: "jpeg",
        quality: 85,
      });
      expect(errors).toEqual([]);
      await context.close();
    });
