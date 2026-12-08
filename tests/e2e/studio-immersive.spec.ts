import { expect, test, type Page } from "@playwright/test";

const studio = "[data-immersive-studio]";
const ids = [
  "the-arrival",
  "the-creation-table",
  "the-evidence-wall",
  "the-craft",
  "the-conversation",
];

async function start(page: Page, target = "/en/studio") {
  await page.goto(target);
  await expect(page.locator(studio)).toHaveAttribute(
    "data-phase",
    /portal|focused|overview|fallback/,
    { timeout: 24000 },
  );
  return page.locator(studio).getAttribute("data-phase");
}

async function enter(page: Page) {
  await page.getByRole("button", { name: "Enter Studio" }).press("Enter");
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "overview");
}

async function select(page: Page, id: string) {
  await page.getByRole("button", { name: "Studio destinations" }).click();
  await page.locator(`[data-destination="${id}"]`).click();
  await expect(page.locator(`[data-panel="${id}"]`)).toBeVisible();
}

for (const locale of ["en", "vi"]) {
  test(`Threshold waits for a valid portal frame in ${locale}`, async ({
    page,
  }) => {
    const geometry = "**/studio/immersive/*/studio.glb";
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const requested = page.waitForRequest(geometry);
    await page.route(geometry, async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto(`/${locale}/studio`, { waitUntil: "domcontentloaded" });
    const threshold = page.locator('[data-studio-threshold="preparing"]');
    try {
      await requested;
      await expect(threshold.locator("svg")).toBeVisible();
      await expect(
        page.getByRole("link", {
          name: locale === "en" ? "Editorial View" : "Phiên bản bài viết",
        }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => performance.getEntriesByName("studio:portal-ready").length,
        ),
      ).toBe(0);
    } finally {
      release();
    }
    await expect(page.locator(studio)).toHaveAttribute("data-phase", "portal", {
      timeout: 20000,
    });
    const enterButton = page.getByRole("button", {
      name: locale === "en" ? "Enter Studio" : "Vào Studio",
    });
    await expect(enterButton).toBeEnabled();
    await expect(page.locator("[data-studio-threshold]")).toBeHidden();
    const marks = await page.evaluate(() =>
      ["first-frame", "portal-ready", "reveal-complete"].map(
        (phase) =>
          performance.getEntriesByName(`studio:${phase}`).at(-1)?.startTime ??
          -1,
      ),
    );
    expect(marks[0]).toBeGreaterThan(0);
    expect(marks[1]).toBeGreaterThanOrEqual(marks[0]);
    expect(marks[2]).toBeGreaterThanOrEqual(marks[1]);
  });
}

test("Editorial escape during loading disposes the pending WebGL context", async ({
  page,
}) => {
  const geometry = "**/studio/immersive/*/studio.glb";
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = page.waitForRequest(geometry);
  await page.route(geometry, async (route) => {
    await gate;
    await route.continue().catch(() => {});
  });
  await page.goto("/en/studio", { waitUntil: "domcontentloaded" });
  try {
    await requested;
    await page.getByRole("link", { name: "Editorial View" }).click();
    await expect(page).toHaveURL(/\/en\/work-with-me$/);
    await expect(page.locator("canvas, [data-studio-threshold]")).toHaveCount(
      0,
    );
  } finally {
    release();
  }
  await page.goBack();
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "portal", {
    timeout: 20000,
  });
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("Craft uses one reading column and independent native stage disclosures", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page, "/en/studio#the-craft");
  const panel = page.locator('[data-panel="the-craft"]');
  const stages = panel.locator("[data-studio-method-stage]");
  await expect(stages).toHaveCount(5);
  await expect(panel.locator("[data-studio-engagement]")).toHaveCount(3);
  const headings = await stages.locator("h3").evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y, bottom } = element.getBoundingClientRect();
      return { x, y, bottom };
    }),
  );
  for (let i = 1; i < headings.length; i++) {
    expect(headings[i].x).toBeCloseTo(headings[0].x);
    expect(headings[i].y).toBeGreaterThan(headings[i - 1].bottom);
  }
  const summaries = stages.locator("summary");
  await summaries.nth(0).press("Enter");
  await summaries.nth(1).click();
  await expect(stages.locator("details[open]")).toHaveCount(2);
  for (const i of [0, 1]) {
    await expect(
      stages.nth(i).getByText("Key output", { exact: true }),
    ).toBeVisible();
    await expect(
      stages.nth(i).getByText("Why this stage matters", { exact: true }),
    ).toBeVisible();
  }
  const rootScroll = await page.evaluate(() => scrollY);
  if (!isMobile) {
    await panel.focus();
    const previous = await panel.evaluate((element) => element.scrollTop);
    await page.keyboard.press("PageDown");
    await expect
      .poll(() => panel.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(previous);
  }
  expect(await page.evaluate(() => scrollY)).toBe(rootScroll);
  await expect(page.locator(studio)).toHaveAttribute("data-view", "the-craft");
});

test("direct entry renders a real portal, scroll reverses, and keyboard enters Overview", async ({
  page,
  isMobile,
}) => {
  const museumRequests: string[] = [];
  page.on("request", (req) => {
    if (/\/museum\/architecture\//.test(req.url()))
      museumRequests.push(req.url());
  });
  const phase = await start(page);
  test.skip(
    phase === "fallback",
    "WebGL2 renderer unavailable on this browser installation",
  );
  expect(phase).toBe("portal");
  await expect(page.locator(`${studio} canvas`)).toHaveCount(1);
  await expect(page.locator("[data-astra]")).toHaveCount(0);
  expect(museumRequests).toEqual([]);
  if (isMobile) await page.evaluate(() => window.scrollTo(0, 185));
  else {
    await page.mouse.move(700, 380);
    await page.mouse.wheel(0, 230);
  }
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "entering");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "portal");
  await enter(page);
  if (!isMobile)
    await expect(page.locator("[data-spatial-anchor]")).toHaveCount(5);
});

test("five immersive destinations expose complete shared sections and isolate reading scroll", async ({
  page,
}) => {
  const phase = await start(page);
  test.skip(
    phase === "fallback",
    "WebGL2 renderer unavailable on this browser installation",
  );
  await enter(page);
  await select(page, "the-arrival");
  await expect(
    page.getByRole("heading", {
      name: "Every built world begins with a conversation.",
    }),
  ).toBeVisible();
  await select(page, "the-creation-table");
  const panel = page.locator("[data-panel]");
  await expect(panel.locator("[data-studio-solution]")).toHaveCount(5);
  const scroll = await page.evaluate(() => scrollY);
  await panel.evaluate((element) => {
    element.scrollTop = 160;
  });
  expect(await panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(
    0,
  );
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
  await panel
    .locator(
      'details[data-solution-details="business-operations-automation"] summary',
    )
    .click();
  await panel
    .locator('[data-solution-inquiry="business-operations-automation"]')
    .click();
  await expect(page.locator('[data-panel="the-conversation"]')).toBeVisible();
  await expect(page.locator("[data-studio-prefill-note]")).toContainText(
    "Business Operations",
  );
  await expect(page.locator("[data-studio-mailto]")).toHaveAttribute(
    "href",
    /mailto:.*Business%20Operations/,
  );
  await select(page, "the-evidence-wall");
  await expect(panel.locator("[data-studio-evidence-state]")).toHaveAttribute(
    "data-studio-evidence-state",
    "ready",
  );
  await select(page, "the-craft");
  await expect(panel.locator("[data-studio-method-stage]")).toHaveCount(5);
  await expect(panel.locator("[data-studio-engagement]")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "overview");
  await expect(
    page.getByRole("button", { name: "Studio destinations" }),
  ).toBeFocused();
});

test("all authored pairwise camera connections settle and a pending destination safely supersedes a move", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Graph traversal covered on desktop engine projects");
  const phase = await start(page, "/en/studio#overview");
  test.skip(
    phase === "fallback",
    "WebGL2 renderer unavailable on this browser installation",
  );
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "overview");
  // An Euler trail of the complete six-node graph plus three repeat edges.
  const trail = [
    "overview",
    ids[0],
    ids[1],
    ids[2],
    ids[3],
    ids[4],
    "overview",
    ids[1],
    ids[3],
    ids[0],
    ids[2],
    ids[4],
    ids[1],
    "overview",
    ids[2],
    ids[3],
    "overview",
    ids[4],
    ids[0],
  ];
  const visited = new Set<string>();
  for (let i = 1; i < trail.length; i++) {
    const id = trail[i];
    if (id === "overview") {
      await page
        .locator("#studio-controls")
        .getByRole("button", { name: "Back to Overview" })
        .click();
      await expect(page.locator(studio)).toHaveAttribute(
        "data-phase",
        "overview",
      );
    } else await select(page, id);
    visited.add([id, trail[i - 1]].sort().join("/"));
  }
  expect(visited.size).toBe(15);
  const control = page.locator("#studio-controls");
  await control.getByRole("button", { name: "Back to Overview" }).click();
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "moving");
  await control.getByRole("button", { name: "Discuss a project" }).click();
  await expect(page.locator('[data-panel="the-conversation"]')).toBeVisible();
});

test("reduced motion, history restoration, locales, direct deep links and dual-mode links", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const phase = await start(page);
  test.skip(
    phase === "fallback",
    "WebGL2 renderer unavailable on this browser installation",
  );
  await enter(page);
  await select(page, "the-creation-table");
  await select(page, "the-craft");
  await page.goBack();
  await expect(page.locator('[data-panel="the-creation-table"]')).toBeVisible();
  await page.goForward();
  await expect(page.locator('[data-panel="the-craft"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-panel="the-craft"]')).toBeVisible({
    timeout: 24000,
  });
  await page.getByRole("link", { name: "Tiếng Việt" }).click();
  await expect(page).toHaveURL(/\/vi\/studio#the-craft$/);
  await expect(page.locator('[data-panel="the-craft"]')).toBeVisible({
    timeout: 24000,
  });
  await page
    .locator(`${studio} header`)
    .getByRole("link", { name: "Phiên bản bài viết" })
    .click();
  await expect(page).toHaveURL(/\/vi\/work-with-me#method$/);
  await expect(page.locator(studio)).toHaveCount(0);
  const immersive = page
    .getByRole("link", { name: "Khám phá Studio 3D" })
    .filter({ visible: true });
  if (!(await immersive.count())) await page.locator("header summary").click();
  await immersive.first().click();
  await expect(page).toHaveURL(/\/vi\/studio$/);
});

test("no JavaScript and unavailable WebGL both expose genuine Editorial Studio links", async ({
  browser,
  page,
  baseURL,
}) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const offline = await ctx.newPage();
  await offline.goto(`${baseURL}/en/studio`);
  await expect(
    offline
      .locator(`${studio} header`)
      .getByRole("link", { name: "Editorial View" }),
  ).toHaveAttribute("href", "/en/work-with-me");
  await ctx.close();
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith("webgl")) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await start(page);
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "fallback");
  await expect(
    page
      .locator(`${studio} header`)
      .getByRole("link", { name: "Editorial View" }),
  ).toBeVisible();
});

test("resource failure falls back, retry succeeds and context loss offers Editorial View", async ({
  page,
}) => {
  const geometry = "**/studio/immersive/*/studio.glb";
  await page.route(geometry, (route) => route.abort());
  await start(page);
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "fallback");
  await page.unroute(geometry);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(studio)).toHaveAttribute(
    "data-phase",
    /portal|fallback/,
    { timeout: 24000 },
  );
  test.skip(
    (await page.locator(studio).getAttribute("data-phase")) === "fallback",
    "WebGL2 renderer unavailable after retry",
  );
  const extension = await page
    .locator(`${studio} canvas`)
    .evaluate((canvas) => {
      const context = (canvas as HTMLCanvasElement).getContext("webgl2");
      const lose = context?.getExtension("WEBGL_lose_context");
      lose?.loseContext();
      return Boolean(lose);
    });
  test.skip(!extension, "Context-loss simulation extension not available");
  await expect(page.locator(studio)).toHaveAttribute("data-phase", "fallback");
});
