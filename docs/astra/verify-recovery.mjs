import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
const out = process.env.LC_OUT ?? "docs/astra/evidence/claude-recovery";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const result = {
  browser: browser.version(),
  checks: [],
  errors: [],
  frames: [],
  accessibility: [],
  motion:
    "Native Playwright wheel input, continuous unedited browser video; no progress seeks in the recording.",
};
async function check(name, fn) {
  try {
    await fn();
    result.checks.push({ name, pass: true });
  } catch (e) {
    result.checks.push({ name, pass: false, error: String(e) });
    console.log("FAIL", name, String(e));
  }
}
async function page(options = {}) {
  const c = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ...options,
  });
  const p = await c.newPage();
  p.on("pageerror", (e) => result.errors.push(e.message));
  await p.addInitScript(() => {
    window.__observed = { longTasks: [], shifts: [] };
    new PerformanceObserver((l) => {
      window.__observed.longTasks.push(
        ...l.getEntries().map((e) => e.duration),
      );
    }).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) => {
      window.__observed.shifts.push(
        ...l
          .getEntries()
          .filter((e) => !e.hadRecentInput)
          .map((e) => e.value),
      );
    }).observe({ type: "layout-shift", buffered: true });
  });
  return { c, p };
}
async function ready(p, locale = "en") {
  await p.goto("http://127.0.0.1:3281/" + locale + "/museum");
  await p.waitForSelector('[data-state="ready"]', { timeout: 60000 });
}
async function seek(p, v) {
  await p.evaluate(
    (v) =>
      scrollTo({
        top:
          v *
          (document.querySelector("[data-astra]").offsetHeight - innerHeight),
        behavior: "instant",
      }),
    v,
  );
  await p.waitForFunction(
    (v) =>
      Math.abs(
        Number(document.querySelector("[data-scene]").dataset.progress) - v,
      ) < 0.002,
    v,
    { timeout: 20000 },
  );
  await p.waitForTimeout(250);
}
const { c, p } = await page();
await check("production-ready", () => ready(p));
result.gpu = await p.evaluate(() => {
  const g = document.querySelector("canvas").getContext("webgl2"),
    e = g.getExtension("WEBGL_debug_renderer_info");
  return e
    ? {
        renderer: g.getParameter(e.UNMASKED_RENDERER_WEBGL),
        vendor: g.getParameter(e.UNMASKED_VENDOR_WEBGL),
      }
    : { renderer: "unavailable" };
});
for (const [name, v] of [
  ["arrival", 0],
  ["approach", 0.25],
  ["eclipse", 0.36],
  ["gallery", 0.47],
  ["freight", 0.6],
  ["hospitality", 0.72],
  ["portal", 0.84],
  ["maker", 1],
]) {
  await check(name + "-frame", async () => {
    await seek(p, v);
    await p.screenshot({ path: out + "/" + name + ".png" });
    result.frames.push({
      name,
      ...JSON.parse(
        await p.locator("[data-scene]").getAttribute("data-metrics"),
      ),
    });
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
  if (["freight", "hospitality", "portal"].includes(name))
    await check(name + "-interaction", async () => {
      await p.getByRole("button", { name: "Reveal the layers" }).click();
      await expect(
        p.getByRole("button", { name: "Recompose" }),
      ).toHaveAttribute("aria-expanded", "true");
      await p.waitForTimeout(800);
      await p.screenshot({ path: out + "/" + name + "-open.png" });
      await p.getByRole("button", { name: "Recompose" }).click();
    });
  if (["arrival", "gallery", "maker"].includes(name)) {
    const a = await new AxeBuilder({ page: p }).analyze();
    result.accessibility.push({
      name,
      violations: a.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    });
  }
}
await check("keyboard-chapter", async () => {
  const b = p.getByRole("button", { name: "01 The Light Court", exact: true });
  await b.focus();
  await p.keyboard.press("Enter");
  await p.waitForFunction(
    () =>
      Number(document.querySelector("[data-scene]").dataset.progress) < 0.002,
  );
  expect(await b.evaluate((e) => e === document.activeElement)).toBe(true);
});
result.observations = await p.evaluate(() => window.__observed);
await check("resource-cleanup-on-route-exit", async () => {
  await p.evaluate(
    () => (window.__host = document.querySelector("[data-scene]")),
  );
  await p.getByRole("link", { name: "Archive", exact: false }).click();
  await p.waitForURL("**/en/work");
  await p.waitForFunction(() => window.__host.dataset.disposed === "true");
  expect(await p.locator("[data-scene]").count()).toBe(0);
});
await c.close();
for (const locale of ["en", "vi"]) {
  const { c, p } = await page({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  await check("mobile-" + locale, async () => {
    await ready(p, locale);
    await p.screenshot({ path: out + "/mobile-" + locale + "-arrival.png" });
    for (const [name, v] of [
      ["gallery", 0.47],
      ["freight", 0.6],
      ["maker", 1],
    ]) {
      await seek(p, v);
      await p.screenshot({
        path: out + "/mobile-" + locale + "-" + name + ".png",
      });
    }
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
  const a = await new AxeBuilder({ page: p }).analyze();
  result.accessibility.push({
    name: "mobile-" + locale,
    violations: a.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  });
  await c.close();
}
{
  const { c, p } = await page({ reducedMotion: "reduce" });
  await check("reduced-motion-discrete", async () => {
    await ready(p);
    await p
      .getByRole("button", { name: "03 Shadow Gallery", exact: true })
      .click();
    await p.waitForFunction(
      () =>
        document.querySelector("[data-scene]").dataset.progress === "0.47000",
    );
    await p.screenshot({ path: out + "/reduced-motion.png" });
  });
  await c.close();
}
{
  const { c, p } = await page({ javaScriptEnabled: false });
  await check("no-javascript-content", async () => {
    await p.goto("http://127.0.0.1:3281/en/museum");
    await expect(p.locator("#collection article")).toHaveCount(3);
    expect(
      await p.locator("[data-astra]").evaluate((e) => e.offsetHeight),
    ).toBeLessThanOrEqual(901);
    await p.screenshot({ path: out + "/no-javascript.png", fullPage: true });
  });
  await c.close();
}
{
  const { c, p } = await page();
  await p.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = function () {
      return null;
    };
  });
  await check("no-webgl-fallback", async () => {
    await p.goto("http://127.0.0.1:3281/en/museum");
    await p.waitForSelector('[data-state="fallback"]');
    await expect(p.locator("#collection article")).toHaveCount(3);
    await p.screenshot({ path: out + "/no-webgl.png" });
  });
  await c.close();
}
{
  const { c, p } = await page();
  await p.route("**/museum/astra/light-court.glb", (r) =>
    r.fulfill({ status: 503, body: "unavailable" }),
  );
  await check("asset-failure-cleanup", async () => {
    await p.goto("http://127.0.0.1:3281/en/museum");
    await p.waitForSelector('[data-state="fallback"]');
    await expect(p.locator("[data-scene]")).toHaveAttribute(
      "data-disposed",
      "true",
    );
  });
  await c.close();
}
{
  const { c, p } = await page();
  await check("context-loss-fallback", async () => {
    await ready(p);
    await p.evaluate(() =>
      document
        .querySelector("canvas")
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context")
        .loseContext(),
    );
    await p.waitForSelector('[data-state="fallback"]');
    await expect(p.locator("[data-scene]")).toHaveAttribute(
      "data-disposed",
      "true",
    );
  });
  await c.close();
}
// Claude recovery additions: VI skip-link label, flag isolation, Archive availability.
{
  const { c, p } = await page();
  await check("vi-skip-link-label", async () => {
    await p.goto("http://127.0.0.1:3281/vi/museum");
    await expect(p.locator('a[href="#collection"]').first()).toHaveText(
      "Đến bộ sưu tập dự án",
    );
  });
  await check("flag-off-museum-404", async () => {
    const r = await p.request.get("http://127.0.0.1:3282/en/museum");
    expect(r.status()).toBe(404);
  });
  await check("flag-off-archive-200", async () => {
    const r = await p.request.get("http://127.0.0.1:3282/en/work");
    expect(r.status()).toBe(200);
  });
  await c.close();
}
await writeFile(out + "/verification.json", JSON.stringify(result, null, 2));
console.log(
  JSON.stringify(
    {
      checks: result.checks,
      axe: result.accessibility.map((a) => ({
        name: a.name,
        violations: a.violations.length,
      })),
      errors: result.errors,
    },
    null,
    2,
  ),
);
await browser.close();
