import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The Dynamic Project Gallery (Phase 04). The default build carries the three verified projects; a
// build made with BILLY_GALLERY_SOURCE=sample:<n> carries n records and runs the "collection size"
// tests instead. Coordinates belong to the 1440 x 900 corridor composition.
const SAMPLE = /^sample:(\d+)$/.exec(process.env.BILLY_GALLERY_SOURCE ?? "");
const CORRIDOR = 0.55,
  CORRIDOR_END = 0.9214,
  MIDWAY = 0.66;
const LEFT = { x: 80, y: 400 }, // bay 01
  RIGHT = { x: 1066, y: 440 }; // bay 04

test.use({ viewport: { width: 1440, height: 900 } });

type Scene = {
  p: number;
  view: number[];
  camera: number[];
  focus: string | null;
};
const scene = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(
        document.querySelector<HTMLElement>("[data-scene]")!.dataset.metrics!,
      ) as Scene,
  );
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

async function enter(page: Page, path = "/en") {
  await page.goto(path);
  await expect(page.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );
  // The interface appears as the loading composition reveals the museum (Phase 06).
  await expect(page.locator("[data-astra]")).not.toHaveAttribute(
    "data-veil",
    "awakening",
  );
}
async function stopAt(page: Page, p: number) {
  await page.evaluate((p) => {
    const r = document.querySelector<HTMLElement>("[data-astra]")!;
    scrollTo({
      top: r.offsetTop + p * (r.offsetHeight - innerHeight),
      behavior: "instant",
    });
  }, p);
  await expect
    .poll(async () => Math.abs((await scene(page)).p - p), { timeout: 20000 })
    .toBeLessThan(0.0004);
}
async function hung(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const s =
            document.querySelector<HTMLElement>("[data-scene]")!.dataset.prints;
          return s ? s.split("/")[0] === s.split("/")[1] : false;
        }),
      { timeout: 30000 },
    )
    .toBe(true);
}
async function settled(page: Page) {
  await expect(page.locator("[data-scene]")).toHaveAttribute(
    "data-settled",
    "true",
    { timeout: 15000 },
  );
}
const standing = (page: Page, bay: string) =>
  expect(page.locator(`[data-exhibit="${bay}"]`)).toBeVisible();
const back = (page: Page) =>
  page.getByRole("button", { name: "Back to Gallery" });
const details = (page: Page) =>
  page.getByRole("button", { name: "Project Details" });
async function released(page: Page) {
  await expect(page.locator("[data-exhibit]")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.style.overflow === ""),
    )
    .toBe(true);
}
function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}
async function noSeriousAxe(page: Page, context: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => v.id),
    context,
  ).toEqual([]);
}

test.describe("Gallery Walk and exhibit focus", () => {
  test.skip(Boolean(SAMPLE), "runs on the default records");

  test("the corridor is straight and faces the Maker from end to end", async ({
    page,
  }) => {
    await enter(page);
    let last = Infinity;
    for (const p of [CORRIDOR, 0.64, 0.73, 0.82, CORRIDOR_END]) {
      await stopAt(page, p);
      const s = await scene(page);
      expect(s.camera[0]).toBe(9);
      // No turn in any direction: the camera's axes are the building's.
      [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1].forEach((v, i) =>
        expect(Math.abs(s.view[i] - v)).toBeLessThan(1e-5),
      );
      expect(s.camera[2]).toBeLessThan(last);
      last = s.camera[2];
      await expect(page.locator("[data-astra]")).toHaveAttribute(
        "data-chapter",
        "3",
      );
    }
  });

  test("frames answer to hover and click on the left and the right, and the return is exact", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    await expect.poll(async () => (await scene(page)).p).toBe(CORRIDOR);
    const world = page.locator("[data-scene]");
    for (const [at, bay, side] of [
      [LEFT, "bay-01", -1],
      [RIGHT, "bay-04", 1],
    ] as const) {
      const before = { scene: await scene(page), y: await scrollY(page) };
      await page.mouse.move(at.x, at.y);
      await expect(world).toHaveAttribute("data-hover", bay);
      await expect(
        page.locator(`button[data-bay="${bay}"][data-hover]`),
      ).toHaveCount(1);
      expect(await world.evaluate((e) => e.style.cursor)).toBe("pointer");
      await page.mouse.click(at.x, at.y);
      await standing(page, bay);
      await settled(page);
      const there = await scene(page);
      expect(there.focus).toBe(bay);
      // Squarely in front of the wall: the view direction is the wall's normal.
      expect(there.view[8]).toBeCloseTo(-side, 4);
      expect(Math.abs(there.view[10])).toBeLessThan(1e-4);
      await back(page).click();
      await released(page);
      await settled(page);
      const after = await scene(page);
      expect(after.view).toEqual(before.scene.view);
      expect(after.p).toBe(before.scene.p);
      expect(await scrollY(page)).toBe(before.y);
    }
    // Bare wall and empty bays do not answer.
    await page.mouse.move(720, 420);
    await expect(world).toHaveAttribute("data-hover", "");
    await page.mouse.move(1320, 440); // bay 02: reserved
    await expect(world).toHaveAttribute("data-hover", "");
    expect(errors).toEqual([]);
  });

  test("scrolling waits while the visitor stands before a work", async ({
    page,
  }) => {
    await enter(page);
    await stopAt(page, MIDWAY);
    await hung(page);
    const y = await scrollY(page),
      p = (await scene(page)).p;
    await page.locator('button[data-bay="bay-04"]').click();
    await settled(page);
    const there = await scene(page);
    await page.mouse.move(720, 400);
    await page.mouse.wheel(0, 1400);
    await page.keyboard.press("PageDown");
    await page.keyboard.press("End");
    await page.evaluate(() => scrollBy({ top: 900, behavior: "instant" }));
    await page.waitForTimeout(400);
    expect(await scrollY(page)).toBe(y);
    expect((await scene(page)).view).toEqual(there.view);
    await back(page).click();
    await settled(page);
    expect((await scene(page)).p).toBe(p);
    // ...and works again afterwards.
    await page.mouse.move(720, 400);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(y);
  });

  test("project details keep the artwork and close in steps, also with Escape", async ({
    page,
  }) => {
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    await page.locator('button[data-bay="bay-01"]').click();
    await settled(page);
    const art = await scene(page);
    await details(page).click();
    const panel = page.locator("#project-details");
    // The story in six parts (Phase 06, D50): Context, Challenge, Solution | Engineering,
    // Outcome, Evidence — only what the published record states.
    for (const text of [
      "Context",
      "Challenge",
      "Solution",
      "Delivered capabilities",
      "Engineering",
      "Technology stack",
      "System architecture",
      "Infrastructure and optimization",
      "Outcome",
      "Evidence",
      "Drizzle ORM",
      "production metrics are not available",
    ])
      await expect(panel).toContainText(text);
    // Nothing is claimed that is not published: no address, no year.
    await expect(panel).not.toContainText("Public website");
    await expect(
      panel.getByRole("link", { name: /Read the case study/ }),
    ).toHaveAttribute("href", "/en/work/freight-operations");
    await settled(page);
    const framed = await scene(page);
    expect(framed.focus).toBe("bay-01");
    expect(framed.camera[2]).toBe(art.camera[2]);
    await expect(page.locator("[data-scene] canvas")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await standing(page, "bay-01");
    await expect(details(page)).toBeFocused();
    await settled(page);
    expect((await scene(page)).view).toEqual(art.view);
    await details(page).click();
    await back(page).click(); // straight back from the details
    await released(page);
  });

  test("keyboard: step up, read, and return to the same control", async ({
    page,
  }) => {
    await enter(page, "/vi");
    await stopAt(page, MIDWAY);
    await hung(page);
    const control = page.locator('button[data-bay="bay-05"]');
    await expect(control).toContainText("Cổng Khách hàng Logistics Song ngữ");
    await control.focus();
    await page.keyboard.press("Enter");
    await standing(page, "bay-05");
    await expect(page.locator("#exhibit-title")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Chi tiết dự án" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#exhibit-title")).toBeFocused();
    await expect(page.locator("#project-details")).toContainText("Bối cảnh");
    await expect(page.locator("#project-details")).toContainText("Bằng chứng");
    // The collection below cannot be reached by mistake.
    expect(
      await page
        .locator("#collection")
        .evaluate((e) => (e as HTMLElement).inert),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await released(page);
    await expect(control).toBeFocused();
  });

  test("rapid and interrupted interactions leave a consistent museum", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    const before = { scene: await scene(page), y: await scrollY(page) };
    // Native clicks: Playwright's own would scroll the page to look for a steadier target.
    const press = (selector: string) =>
      page.evaluate(
        (s) => document.querySelector<HTMLElement>(s)?.click(),
        selector,
      );
    const toggle = "[data-exhibit] button[aria-expanded]";
    for (let i = 0; i < 3; i++) {
      await page.mouse.click(LEFT.x, LEFT.y);
      await page.waitForTimeout(120 * i);
      await page.keyboard.press("Escape");
      // Interrupted on the way back: straight to another work.
      await press('button[data-bay="bay-05"]');
      await page.waitForTimeout(150);
      await press(toggle);
      await page.keyboard.press("Escape");
      await press(toggle);
      await press(`${toggle} + button`);
      await press('button[data-bay="bay-04"]');
      await press('button[data-bay="bay-04"]');
      await page.waitForTimeout(60);
      expect(await scrollY(page)).toBe(before.y);
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await released(page);
    }
    await settled(page);
    const after = await scene(page);
    expect(after.view).toEqual(before.scene.view);
    expect(after.focus).toBeNull();
    expect(await scrollY(page)).toBe(before.y);
    expect(errors).toEqual([]);
  });

  test("chapter navigation and the archive link work from before a work", async ({
    page,
  }) => {
    await enter(page);
    const museum = page.locator("[data-astra]");
    for (const [name, beat] of [
      ["03 The Grand Hall", "2"],
      ["05 The Maker", "7"],
    ]) {
      await stopAt(page, MIDWAY);
      await hung(page);
      await page.locator('button[data-bay="bay-04"]').click();
      await page.waitForTimeout(300);
      await page.getByRole("button", { name }).click();
      await released(page);
      await expect(museum).toHaveAttribute("data-beat", beat, {
        timeout: 15000,
      });
    }
    await stopAt(page, MIDWAY);
    await page.locator('button[data-bay="bay-04"]').click();
    await settled(page);
    await page.getByRole("link", { name: /^Archive/ }).click();
    await released(page);
    await expect(page).toHaveURL(/#collection$/);
    await expect(page.locator("#collection-title")).toBeInViewport();
  });

  test("reduced motion: every step is immediate and the return is exact", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enter(page);
    // Anywhere along the corridor reduced motion rests on its authored composition.
    await page.evaluate(() => {
      const r = document.querySelector<HTMLElement>("[data-astra]")!;
      scrollTo({
        top: r.offsetTop + 0.7 * (r.offsetHeight - innerHeight),
        behavior: "instant",
      });
    });
    await expect.poll(async () => (await scene(page)).p).toBe(CORRIDOR);
    await hung(page);
    const before = await scene(page),
      y = await scrollY(page);
    await page.locator('button[data-bay="bay-01"]').click();
    await standing(page, "bay-01");
    await expect.poll(async () => (await scene(page)).focus).toBe("bay-01");
    await page.waitForTimeout(120);
    const first = await scene(page);
    await page.waitForTimeout(400);
    expect((await scene(page)).view).toEqual(first.view);
    await back(page).click();
    await released(page);
    await page.waitForTimeout(150);
    expect((await scene(page)).view).toEqual(before.view);
    expect(await scrollY(page)).toBe(y);
  });

  test("a resized window keeps the work in front and the place in the corridor", async ({
    page,
  }) => {
    await enter(page);
    await stopAt(page, MIDWAY);
    await hung(page);
    const p = (await scene(page)).p;
    await page.locator('button[data-bay="bay-05"]').click();
    await settled(page);
    await page.setViewportSize({ width: 900, height: 1100 });
    await page.waitForTimeout(200);
    await settled(page);
    expect((await scene(page)).focus).toBe("bay-05");
    await back(page).click();
    await released(page);
    await settled(page);
    await expect
      .poll(async () => Math.abs((await scene(page)).p - p))
      .toBeLessThan(0.001);
  });

  test("empty bays are explained, and the archive repeats every print as text", async ({
    page,
  }) => {
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    await expect(page.locator("button[data-bay]")).toHaveCount(3);
    await expect(page.locator("[data-astra]")).toContainText(
      "5 of 8 bays are reserved for future work.",
    );
    await page.keyboard.press("End");
    const article = page.locator("#project-hospitality-platform");
    await article.getByText("Project Details").click();
    for (const text of [
      "On view in the Gallery Wing, bay 04.",
      "Customer journey · reservation logic · content operations",
      "Conceptual hospitality diagram linking guest booking intent",
      "Cloudinary media handling",
    ])
      await expect(article).toContainText(text);
    // The Maker's words above are still fading in: measure once they stand.
    await page.waitForTimeout(2500);
    await noSeriousAxe(page, "archive with an open record");
  });

  test("accessibility: corridor, artwork and details have no serious violations", async ({
    page,
  }) => {
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    await page.locator('button[data-bay="bay-04"]').click();
    await settled(page);
    await page.waitForTimeout(1000);
    await noSeriousAxe(page, "artwork");
    await details(page).click();
    await settled(page);
    await page.waitForTimeout(1000);
    await noSeriousAxe(page, "details");
    await back(page).click();
    await released(page);
    await settled(page);
    await page.waitForTimeout(1000);
    await noSeriousAxe(page, "corridor");
  });

  test("leaving from before a work cancels its picture and frees every GPU resource", async ({
    page,
  }) => {
    test.slow();
    const errors = collectErrors(page);
    await page.addInitScript(() => {
      const hook = new EventTarget();
      const seen: unknown[] = [];
      Object.assign(window, { __renderers: seen, __THREE_DEVTOOLS__: hook });
      hook.addEventListener("observe", (e) => {
        const o = (e as CustomEvent).detail;
        if (o?.isWebGLRenderer) seen.push(o);
      });
    });
    const memory = () =>
      page.evaluate(() =>
        (
          window as unknown as {
            __renderers: {
              info: { memory: { geometries: number; textures: number } };
            }[];
          }
        ).__renderers.map((r) => ({ ...r.info.memory })),
      );
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    const rest = (await memory())[0];
    // Reading copies are released on stepping back: repeated visits do not accumulate.
    for (const id of ["bay-01", "bay-04", "bay-05", "bay-01"]) {
      await page.locator(`button[data-bay="${id}"]`).click();
      await settled(page);
      await page.waitForTimeout(500);
      await back(page).click();
      await released(page);
      await settled(page);
    }
    await page.mouse.move(720, 420);
    await page.waitForTimeout(300);
    const now = (await memory())[0];
    expect(now.textures).toBeLessThanOrEqual(rest.textures + 1);
    expect(now.geometries).toBeLessThanOrEqual(rest.geometries + 1);
    await page.locator('button[data-bay="bay-05"]').click();
    await details(page).click();
    await page
      .locator("#project-details")
      .getByRole("link", { name: /Read the case study/ })
      .click();
    await expect(page).toHaveURL(/\/en\/work\/logistics-client-portal$/);
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe("");
    await expect
      .poll(async () =>
        (await memory()).every((m) => m.geometries === 0 && m.textures === 0),
      )
      .toBe(true);
    expect(errors).toEqual([]);
  });
});

test.describe("Gallery on a phone", () => {
  test.skip(Boolean(SAMPLE), "runs on the default records");
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test("touch: step up, read the sheet, and return", async ({ page }) => {
    await enter(page, "/vi");
    await stopAt(page, CORRIDOR);
    await hung(page);
    const before = await scene(page),
      y = await scrollY(page);
    await page.locator('button[data-bay="bay-04"]').tap();
    await standing(page, "bay-04");
    await settled(page);
    await page.getByRole("button", { name: "Chi tiết dự án" }).tap();
    const sheet = page.locator("#project-details");
    await expect(sheet).toContainText("Hạ tầng và tối ưu");
    // The sheet scrolls inside itself; the artwork and the controls stay.
    await sheet.evaluate((e) => e.scrollTo(0, e.scrollHeight));
    expect(await sheet.evaluate((e) => e.scrollTop)).toBeGreaterThan(100);
    for (const name of ["Đóng chi tiết", "Trở lại hành lang"])
      await expect(page.getByRole("button", { name })).toBeInViewport();
    await expect(page.locator("[data-scene] canvas")).toBeVisible();
    const box = (await sheet.boundingBox())!;
    expect(box.y).toBeGreaterThan(844 * 0.4); // the upper frame is the artwork's
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Trở lại hành lang" }).tap();
    await released(page);
    await settled(page);
    expect((await scene(page)).view).toEqual(before.view);
    expect(await scrollY(page)).toBe(y);
  });

  test("a tap on a frame steps up to it", async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 });
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page);
    // Bay 04 on the right, from the corridor's first composition.
    for (const x of [860, 880, 900, 840]) {
      await page.touchscreen.tap(x, 410);
      if (await page.locator("[data-exhibit]").count()) break;
    }
    await standing(page, "bay-04");
  });
});

test.describe("Gallery without WebGL or JavaScript", () => {
  test.skip(Boolean(SAMPLE), "runs on the default records");
  test.use({ javaScriptEnabled: false });
  test("every print and its details remain readable", async ({ page }) => {
    for (const locale of ["en", "vi"]) {
      await page.goto(`/${locale}`);
      const records = page.locator("#collection details");
      await expect(records).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await records.nth(i).locator("summary").click();
        await expect(records.nth(i).locator("dl").first()).toBeVisible();
        expect((await records.nth(i).innerText()).length).toBeGreaterThan(700);
      }
    }
  });
});

test.describe("Collection size", () => {
  test.skip(!SAMPLE, "needs a build with BILLY_GALLERY_SOURCE=sample:<n>");
  const n = Number(SAMPLE?.[1] ?? 0);

  for (const locale of ["en", "vi"])
    test(`${n} records (${locale}): eight bays, no more, and the rest in the archive`, async ({
      page,
    }) => {
      test.slow(); // eight full walks
      const errors = collectErrors(page);
      await enter(page, `/${locale}`);
      await stopAt(page, CORRIDOR);
      await hung(page);
      const shown = Math.min(n, 8);
      const controls = page.locator("button[data-bay]");
      await expect(controls).toHaveCount(shown);
      // The hall's three verified projects always have an archive entry.
      await expect(page.locator("#collection article")).toHaveCount(
        Math.max(3, n),
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
      for (let i = 0; i < shown; i++) {
        await controls.nth(i).click();
        await standing(page, `bay-0${i + 1}`);
        await settled(page);
        expect((await scene(page)).focus).toBe(`bay-0${i + 1}`);
        // Left and right alternate.
        expect((await scene(page)).view[8]).toBeCloseTo(i % 2 ? -1 : 1, 4);
        await page.keyboard.press("Escape");
        await released(page);
      }
      // A picture that cannot be loaded is the one expected failure; the print is composed without it.
      expect(
        errors.filter((e) => !/404 \(Not Found\)/.test(e)),
        errors.join("\n"),
      ).toEqual([]);
    });

  test(`${n} records: missing and unreadable pictures keep their place`, async ({
    page,
  }) => {
    test.skip(n < 6, "the sample without a picture is the fifth and later");
    await enter(page);
    await stopAt(page, CORRIDOR);
    await hung(page); // includes the print whose picture answers 404
    await page.locator('button[data-bay="bay-05"]').click();
    await standing(page, "bay-05");
    await expect(page.locator("#exhibit-title")).toHaveText("Sample record 05");
  });
});
