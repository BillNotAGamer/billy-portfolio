import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("both camera fixtures progress, settle, remain accessible, and dispose", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  for (const profile of ["lab1", "lab2"]) {
    await page.goto(`/en/museum-engineering?profile=${profile}`);
    const host = page.locator("[data-camera-preview]");
    await expect(host).toHaveAttribute("data-state", "ready");
    const read = async () =>
      JSON.parse((await host.getAttribute("data-metrics"))!);
    await page.mouse.wheel(0, 800);
    await expect.poll(async () => (await read()).progress).toBeGreaterThan(0.1);
    await page.getByRole("link", { name: "End", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect
      .poll(async () => (await read()).progress)
      .toBeGreaterThan(0.95);
    await expect
      .poll(async () => {
        const a = await read();
        return Math.abs(a.progress - a.target);
      })
      .toBeLessThan(0.0001);
    const renders = (await read()).renders;
    await page.waitForTimeout(300);
    expect((await read()).renders).toBe(renders);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter(
        (x) => x.impact === "serious" || x.impact === "critical",
      ),
    ).toEqual([]);
    await page.getByRole("button", { name: "Stop renderer" }).click();
    await expect(host).toHaveAttribute("data-disposed", "true");
    await expect(host.locator("canvas")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
test("mobile Vietnamese reduced motion uses discrete camera samples", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/vi/museum-engineering?profile=lab2");
  const host = page.locator("[data-camera-preview]");
  await expect(host).toHaveAttribute("data-state", "ready");
  await page.getByRole("link", { name: "K?t th?c", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect
    .poll(
      async () =>
        JSON.parse((await host.getAttribute("data-metrics"))!).progress,
    )
    .toBe(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});
test("path load failure leaves semantic content available", async ({
  page,
}) => {
  await page.route("**/museum/camera/lab2-reference.json", (route) =>
    route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.goto("/en/museum-engineering");
  await expect(page.locator("[data-camera-preview]")).toHaveAttribute(
    "data-state",
    "fallback",
  );
  await expect(
    page.getByRole("link", { name: "Professional Archive" }),
  ).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("unsupported WebGL retains HTML checkpoints", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...args: unknown[]
    ) {
      if (kind.includes("webgl")) return null;
      return Reflect.apply(original, this, [kind, ...args]);
    } as typeof original;
  });
  await page.goto("/en/museum-engineering");
  await expect(page.locator("[data-camera-preview]")).toHaveAttribute(
    "data-state",
    "fallback",
  );
  await expect(
    page.getByRole("heading", { name: "Camera engineering check" }),
  ).toBeVisible();
});
test("context loss disposes resources and exposes safe fallback", async ({
  page,
}) => {
  await page.goto("/en/museum-engineering");
  const host = page.locator("[data-camera-preview]");
  await expect(host).toHaveAttribute("data-state", "ready");
  await host
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) =>
      canvas
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext(),
    );
  await expect(host).toHaveAttribute("data-state", "fallback");
  await expect(host).toHaveAttribute("data-disposed", "true");
  await expect(host.locator("canvas")).toHaveCount(0);
});
test("no JavaScript preserves Archive and semantic checkpoints", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3221/en/museum-engineering");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(4);
  await expect(
    page.getByRole("link", { name: "Professional Archive" }),
  ).toBeVisible();
  await expect(page.locator("noscript")).toBeVisible();
  await context.close();
});
