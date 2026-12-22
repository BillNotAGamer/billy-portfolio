import { expect, test, type Browser, type Page } from "@playwright/test";
import postgres from "postgres";
import { testPng } from "../../lib/media/test-image";
import { freshTotp } from "./support/totp";

/**
 * The Museum Management Platform end to end (Phase 05). Runs only through `npm run test:e2e:cms`:
 * a disposable schema, a test owner with random credentials, an isolated production build.
 * The suite changes content and restores what visitors saw before.
 */
const EMAIL = process.env.E2E_OWNER_EMAIL!;
const PASSWORD = process.env.E2E_OWNER_PASSWORD!;
const RUN = Math.random().toString(36).slice(2, 8);
const SLUG = `e2e-project-${RUN}`;
const TITLE = { en: `E2E Exhibit ${RUN}`, vi: `Tác phẩm kiểm thử ${RUN}` };

test.describe.configure({ mode: "serial" });
test.skip(
  !EMAIL || !PASSWORD,
  "needs the disposable environment of npm run test:e2e:cms",
);

let page: Page;
let secret = "";
let projectUrl = "";

const toast = (p: Page) => p.locator(".a-toast");
/** Answers the step-up dialog when the server asks for a fresh second factor. */
async function confirmIfAsked(p: Page) {
  const dialog = p.getByRole("dialog", { name: "Authenticator code" });
  try {
    await dialog.waitFor({ state: "visible", timeout: 4000 });
  } catch {
    return;
  }
  await dialog.getByLabel("Six-digit code").fill(await freshTotp(secret));
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(dialog).toBeHidden();
}
async function fillPair(
  scope: Page | ReturnType<Page["locator"]>,
  label: string,
  en: string,
  vi: string,
) {
  await scope.getByLabel(`EN ${label}`, { exact: true }).fill(en);
  await scope.getByLabel(`VI ${label}`, { exact: true }).fill(vi);
}
async function publicHtml(path: string) {
  const r = await fetch(new URL(path, process.env.E2E_BASE_URL).toString(), {
    redirect: "manual",
  });
  return { status: r.status, text: await r.text() };
}

async function newOwnerPage(browser: Browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });
  return context.newPage();
}

test.beforeAll(async ({ browser }) => {
  page = await newOwnerPage(browser);
  page.on("dialog", (d) => d.accept());
});
test.afterAll(async () => {
  await page.context().close();
});

test("refuses every private surface without a session", async ({ browser }) => {
  const anon = await (await browser.newContext()).newPage();
  for (const path of [
    "/admin",
    "/admin/projects",
    "/admin/media",
    "/admin/gallery",
    "/admin/preview/en",
  ]) {
    await anon.goto(path);
    await expect(anon).toHaveURL(/\/admin\/login$/);
  }
  const base = process.env.E2E_BASE_URL!;
  const upload = await anon.request.post(`${base}/admin/api/media`, {
    headers: { Origin: base },
    multipart: {
      file: {
        name: "x.png",
        mimeType: "image/png",
        buffer: Buffer.from(testPng()),
      },
    },
  });
  expect(upload.status()).toBe(401);
  const foreign = await anon.request.post(`${base}/admin/api/media`, {
    headers: { Origin: "https://evil.example" },
  });
  expect(foreign.status()).toBe(403);
  expect(
    (
      await anon.request.get(
        `${base}/admin/media/preview/00000000-0000-4000-8000-000000000000/320.webp`,
      )
    ).status(),
  ).toBe(401);
  const signUp = await anon.request.post(`${base}/api/auth/sign-up/email`, {
    headers: { Origin: base },
    data: {
      email: "x@example.invalid",
      password: "long-enough-password",
      name: "X",
    },
  });
  expect(signUp.ok()).toBe(false);
  expect(
    (
      await anon.request.get(`${base}/media/p/AAAAAAAAAAAAAAAAAAAAAA/320.webp`)
    ).status(),
  ).toBe(404);
  const admin = await anon.request.get(`${base}/admin/login`);
  expect(admin.headers()["x-robots-tag"]).toContain("noindex");
  expect(admin.headers()["cache-control"]).toContain("no-store");
  await anon.context().close();
});

test("signs in, enrols an authenticator, and signs in again with a code", async () => {
  await page.goto("/admin/login");
  await page.getByLabel("E-mail address").fill(EMAIL);
  await page.getByLabel("Password").fill("not-the-password-123");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "not correct",
  );
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/security-setup/);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create the key" }).click();
  secret = (await page.getByTestId("totp-secret").innerText()).replace(
    /\s/g,
    "",
  );
  expect(secret).toMatch(/^[A-Z2-7]{16,}$/);
  await expect(page.getByTestId("backup-codes").locator("span")).toHaveCount(
    10,
  );
  await page.getByLabel(/I have stored the recovery codes/).check();
  await page.getByLabel("Code from the app").fill(await freshTotp(secret));
  await page
    .getByRole("button", { name: "Turn on two-factor sign-in" })
    .click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Good to see you",
  );

  await page.getByRole("button", { name: "Sign out" }).last().click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("E-mail address").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Six-digit code").fill("000000");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "not valid",
  );
  await page.getByLabel("Six-digit code").fill(await freshTotp(secret));
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
});

test("creates a bilingual project; the draft stays private until published", async () => {
  await page.goto("/admin/projects");
  await page.getByRole("button", { name: "New project" }).click();
  const dialog = page.getByRole("dialog", { name: "Create a project" });
  await dialog.getByLabel("EN Title").fill(TITLE.en);
  await dialog.getByLabel("VI Title").fill(TITLE.vi);
  await dialog.getByLabel("Address").fill("Not A Slug!");
  await dialog.getByRole("button", { name: "Create draft" }).click();
  await expect(dialog).toBeVisible(); // the browser refuses the pattern before anything is sent
  await dialog.getByLabel("Address").fill(SLUG);
  await dialog.getByRole("button", { name: "Create draft" }).click();
  await expect(page).toHaveURL(/\/admin\/projects\/[0-9a-f-]{36}$/);
  projectUrl = page.url();

  await fillPair(page, "Category", "Test exhibit", "Tác phẩm kiểm thử");
  await fillPair(
    page,
    "Summary",
    "A temporary project created by the end-to-end suite.",
    "Một dự án tạm thời do bộ kiểm thử tạo ra.",
  );
  await page.getByRole("button", { name: "+ Add capability" }).click();
  await fillPair(
    page,
    "Capabilities 1",
    "Bilingual publishing",
    "Xuất bản song ngữ",
  );
  await page.getByRole("button", { name: "+ Add technology" }).click();
  await page.getByLabel("Technologies 1", { exact: true }).fill("TypeScript");
  await page.getByRole("tab", { name: "Exhibit details" }).click();
  await fillPair(
    page,
    "Business context",
    "Created to verify drafts and publication.",
    "Tạo ra để kiểm tra bản nháp và xuất bản.",
  );
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");

  expect((await publicHtml(`/en/work/${SLUG}`)).status).toBe(404);
  expect((await publicHtml("/en")).text).not.toContain(TITLE.en);

  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
  const work = await publicHtml(`/en/work/${SLUG}`);
  expect(work.status).toBe(200);
  expect(work.text).toContain(TITLE.en);
  expect((await publicHtml(`/vi/work/${SLUG}`)).text).toContain(TITLE.vi);
  expect((await publicHtml("/en")).text).toContain(TITLE.en);
});

test("curates the Gallery Wing atomically and publishes it", async () => {
  await page.goto("/admin/gallery");
  const bay8 = page.locator('[data-bay="bay-08"]');
  await bay8
    .getByRole("combobox", { name: "Assign a work to Bay 08" })
    .selectOption({ label: TITLE.en });
  // Swapping keeps one bay per project: move the first project to bay 02 and back.
  const bay1 = page.locator('[data-bay="bay-01"]');
  await bay1
    .getByRole("combobox", { name: "Move the work in Bay 01" })
    .selectOption({ label: "Bay 02" });
  await expect(page.locator('[data-bay="bay-02"]')).toContainText(
    "Freight Operations Platform",
  );
  await page
    .locator('[data-bay="bay-02"]')
    .getByRole("combobox", { name: "Move the work in Bay 02" })
    .selectOption({ label: "Bay 01" });
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");
  expect((await publicHtml("/en")).text).not.toMatch(
    new RegExp(`${TITLE.en}[\\s\\S]{0,4000}bay 08`),
  );
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
  const html = (await publicHtml("/en")).text;
  const article = html.slice(html.indexOf(`id="project-${SLUG}"`));
  expect(article.slice(0, 3000)).toContain("On view in the Gallery Wing, bay");
  expect(article.slice(0, 3000)).toContain("08");
});

test("reviews uploaded media before it can be published, and protects media in use", async () => {
  await page.goto("/admin/media");
  const upload = page.getByRole("form", { name: "Upload an image" });
  await upload.getByLabel("Image file").setInputFiles({
    name: "e2e.png",
    mimeType: "image/png",
    buffer: Buffer.from(testPng(640, 400)),
  });
  await upload.getByLabel("Label (private)").fill(`E2E screenshot ${RUN}`);
  await upload.getByLabel("What is it?").selectOption("real-project-media");
  await upload
    .getByLabel("Source and rights (private)")
    .fill("Generated by the test suite");
  await upload.getByRole("button", { name: "Upload privately" }).click();
  await expect(toast(page).last()).toContainText("Uploaded");
  await expect(
    page.getByRole("complementary", { name: "Selected image" }),
  ).toContainText(`E2E screenshot ${RUN}`);
  // A file that only pretends to be an image is refused by its bytes.
  await upload.getByLabel("Image file").setInputFiles({
    name: "fake.png",
    mimeType: "image/png",
    buffer: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"),
  });
  await upload.getByLabel("Label (private)").fill("Fake");
  await upload.getByLabel("What is it?").selectOption("real-project-media");
  await upload.getByLabel("Source and rights (private)").fill("Test");
  await upload.getByRole("button", { name: "Upload privately" }).click();
  await expect(upload.getByRole("alert")).toContainText(
    "Only JPEG, PNG and WebP",
  );

  await page.goto(projectUrl);
  await page.getByRole("tab", { name: "Representative image" }).click();
  await page.getByLabel("Library image", { exact: true }).check();
  const uploaded = page.getByRole("option", {
    name: new RegExp(`E2E screenshot ${RUN}`),
  });
  await expect(uploaded).toHaveAttribute("aria-selected", "false");
  await uploaded.click();
  await expect(uploaded).toHaveAttribute("aria-selected", "true");
  await fillPair(page, "Label", "Screenshot", "Ảnh chụp màn hình");
  await fillPair(page, "Title", "Test screen", "Màn hình kiểm thử");
  await fillPair(
    page,
    "Alternative text",
    "A checkerboard test image.",
    "Ảnh kiểm thử ô bàn cờ.",
  );
  await fillPair(
    page,
    "Caption",
    "Generated for the test.",
    "Tạo ra cho kiểm thử.",
  );
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(page.locator(".a-issues, .a-toast.error").first()).toContainText(
    /not been approved|not ready/,
  );

  await page.goto("/admin/media");
  await page
    .getByRole("button", { name: new RegExp(`E2E screenshot ${RUN}`) })
    .click();
  const panel = page.getByRole("complementary", { name: "Selected image" });
  await panel.getByLabel("Redaction").selectOption("not-required");
  await panel.getByRole("button", { name: "Approve" }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Approved");

  await page.goto(projectUrl);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
  const html = (await publicHtml(`/en/work/${SLUG}`)).text;
  const src = /src="(\/media\/p\/[A-Za-z0-9_-]+\/\d+\.webp)"/.exec(html)?.[1];
  expect(src).toBeTruthy();
  const image = await fetch(new URL(src!, process.env.E2E_BASE_URL).toString());
  expect(image.status).toBe(200);
  expect(image.headers.get("content-type")).toBe("image/webp");
  expect(image.headers.get("cache-control")).toBe("public, max-age=300");
  expect(html).not.toContain("imagekit");

  await page.goto("/admin/media");
  await page
    .getByRole("button", { name: new RegExp(`E2E screenshot ${RUN}`) })
    .click();
  await expect(
    page.getByRole("button", { name: "Delete image" }),
  ).toBeDisabled();
});

test("edits museum content with draft isolation, preview and publication", async () => {
  const original = "Worlds, built with purpose.";
  await page.goto("/admin/museum?room=light-court");
  await page
    .getByLabel("EN Title", { exact: true })
    .fill(`Worlds, rebuilt ${RUN}.`);
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");
  expect((await publicHtml("/en")).text).toContain(original);
  const preview = await page.context().newPage();
  await preview.goto("/admin/preview/en");
  await expect(preview.getByText(`Worlds, rebuilt ${RUN}.`)).toBeVisible();
  await preview.close();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
  expect((await publicHtml("/en")).text).toContain(`Worlds, rebuilt ${RUN}.`);
  // Restore what visitors saw.
  await page.getByLabel("EN Title", { exact: true }).fill(original);
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
  expect((await publicHtml("/en")).text).toContain(original);
});

test("renders the owner's portrait on the Maker's canvas and recovers when it is missing", async ({
  browser,
}) => {
  const visitor = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 } })
  ).newPage();
  const errors: string[] = [];
  visitor.on("pageerror", (e) => errors.push(e.message));
  await visitor.goto("/en");
  await expect(visitor.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );
  // Fetched on the way to the Maker, not at start-up.
  await expect(visitor.locator("[data-scene]")).toHaveAttribute(
    "data-portrait",
    "waiting",
  );
  await visitor.getByRole("button", { name: "05 The Maker" }).click();
  await expect(visitor.locator("[data-scene]")).toHaveAttribute(
    "data-portrait",
    "ready",
    { timeout: 30000 },
  );
  await expect(visitor.getByText("Portrait in preparation")).toHaveCount(0);
  await visitor.route("**/media/p/**", (r) =>
    r.fulfill({ status: 404, body: "" }),
  );
  // A fresh visit (a reload would restore a scroll position below the museum before it is ready).
  await visitor.goto("/en");
  await expect(visitor.locator("[data-astra]")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 60000 },
  );
  await visitor.getByRole("button", { name: "05 The Maker" }).click();
  await expect(visitor.locator("[data-scene]")).toHaveAttribute(
    "data-portrait",
    "missing",
    { timeout: 30000 },
  );
  expect(errors).toEqual([]);
  await visitor.context().close();
});

test("replaces the portrait through the admin and restores it", async () => {
  await page.goto("/admin/museum?room=the-maker");
  const before = await page.locator(".a-card").first().innerText();
  expect(before).toContain("The Maker — owner portrait");
  await page.getByRole("button", { name: "Replace portrait…" }).click();
  await page.getByText("Upload a new portrait").click();
  const upload = page.getByRole("form", { name: "Upload an image" });
  await upload.getByLabel("Image file").setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: Buffer.from(testPng(400, 560)),
  });
  await upload.getByLabel("Label (private)").fill(`E2E portrait ${RUN}`);
  await upload
    .getByLabel("Source and rights (private)")
    .fill("Generated by the test suite");
  await upload.getByRole("button", { name: "Upload privately" }).click();
  await expect(toast(page).last()).toContainText("Uploaded");
  await page.goto("/admin/media");
  await page
    .getByRole("button", { name: new RegExp(`E2E portrait ${RUN}`) })
    .click();
  const panel = page.getByRole("complementary", { name: "Selected image" });
  await panel.getByLabel("Redaction").selectOption("not-required");
  await panel.getByRole("button", { name: "Approve" }).click();
  await confirmIfAsked(page);
  await page.goto("/admin/museum?room=the-maker");
  await page.getByRole("button", { name: "Replace portrait…" }).click();
  await page
    .getByRole("option", { name: new RegExp(`E2E portrait ${RUN}`) })
    .click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");
  const live = (await publicHtml("/en")).text;
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
  const after = (await publicHtml("/en")).text;
  // The published media references change with the portrait (the old ones stop being served).
  const refs = (html: string) =>
    [...new Set(html.match(/\/media\/p\/[A-Za-z0-9_-]+\//g) ?? [])]
      .sort()
      .join();
  expect(refs(after)).not.toBe(refs(live));
  // Back to the owner's portrait.
  await page.getByRole("button", { name: "Replace portrait…" }).click();
  await page
    .getByRole("option", { name: /The Maker — owner portrait/ })
    .click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(toast(page).last()).toContainText("Draft saved");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Published");
});

test("unpublishes a project and its gallery position consistently", async () => {
  await page.goto(projectUrl);
  await page.getByRole("tab", { name: "Publication" }).click();
  await page.getByRole("button", { name: "Unpublish" }).click();
  await confirmIfAsked(page);
  await expect(toast(page).last()).toContainText("Unpublished");
  expect((await publicHtml(`/en/work/${SLUG}`)).status).toBe(404);
  expect((await publicHtml("/en")).text).not.toContain(TITLE.en);
  await page.goto("/admin/gallery");
  await expect(page.locator('[data-bay="bay-08"]')).toContainText(
    "Reserved for a future work",
  );
  await page.goto(projectUrl);
  await page.getByRole("tab", { name: "Publication" }).click();
  await page.getByRole("button", { name: "Archive" }).click();
  await expect(toast(page).last()).toContainText("Archived");
});

test("manages sessions and recovery codes", async () => {
  await page.goto("/admin/account");
  await expect(page.getByText("This session", { exact: true })).toBeVisible();
  await page.getByPlaceholder("Current password").fill(PASSWORD);
  await page.getByRole("button", { name: "Generate new codes" }).click();
  await expect(
    page.getByTestId("new-backup-codes").locator("span"),
  ).toHaveCount(10);
});

test("enforces the session limits and factor freshness (controlled timestamps)", async ({
  browser,
}) => {
  const schema = process.env.BILLY_DB_SCHEMA!;
  expect(schema).toMatch(/^billy_it_/); // only ever the disposable test schema
  const sql = postgres(process.env.SUPABASE_DATABASE_URL!, {
    max: 1,
    ssl: "require",
    onnotice: () => {},
  });
  const base = process.env.E2E_BASE_URL!;
  const table = (name: string) => `"${schema}".${name}`;
  async function signIn() {
    const context = await browser.newContext();
    const p = await context.newPage();
    p.on("dialog", (d) => d.accept());
    await p.goto("/admin/login");
    await p.getByLabel("E-mail address").fill(EMAIL);
    await p.getByLabel("Password").fill(PASSWORD);
    await p.getByRole("button", { name: "Continue" }).click();
    await p.getByLabel("Six-digit code").fill(await freshTotp(secret));
    await p.getByRole("button", { name: "Sign in" }).click();
    await expect(p).toHaveURL(/\/admin$/);
    const cookie = (await context.cookies()).find((c) =>
      c.name.endsWith("session_token"),
    )!;
    const token = decodeURIComponent(cookie.value).split(".")[0];
    const [row] = await sql.unsafe(
      `select id, created_at, expires_at from ${table("auth_session")} where token = $1`,
      [token],
    );
    return { context, p, id: row.id as string, row };
  }
  const surfaces = {
    page: async (p: Page) => {
      await p.goto("/admin/projects");
      return /\/admin\/login$/.test(p.url()) ? "refused" : "allowed";
    },
    media: async (p: Page) =>
      (
        await p.request.get(
          `${base}/admin/media/preview/00000000-0000-4000-8000-000000000000/320.webp`,
        )
      ).status() === 401
        ? "refused"
        : "allowed",
    mutation: async (p: Page) =>
      (
        await p.request.post(`${base}/admin/api/media`, {
          headers: { Origin: base },
        })
      ).status() === 401
        ? "refused"
        : "allowed",
  };
  try {
    // A stored session lasts at most 12 hours (Better Auth alone would give one day).
    const first = await signIn();
    const lifetime =
      new Date(first.row.expires_at).getTime() -
      new Date(first.row.created_at).getTime();
    expect(lifetime).toBeLessThanOrEqual(12 * 3600_000 + 5000);
    for (const check of Object.values(surfaces))
      expect(await check(first.p)).toBe("allowed");
    await first.context.close();

    // 12 h 01 after authentication every surface refuses, even with a later stored expiry.
    for (const [name, check] of Object.entries(surfaces)) {
      const s = await signIn();
      await sql.unsafe(
        `update ${table("auth_session")} set created_at = now() - interval '12 hours 1 minute', expires_at = now() + interval '12 hours' where id = $1`,
        [s.id],
      );
      expect([name, await check(s.p)]).toEqual([name, "refused"]);
      await s.context.close();
    }

    // 29 idle minutes are fine; 31 end the session on every surface.
    for (const [name, check] of Object.entries(surfaces)) {
      const s = await signIn();
      await sql.unsafe(
        `update ${table("session_guard")} set last_seen_at = now() - interval '29 minutes' where session_id = $1`,
        [s.id],
      );
      expect([name, await check(s.p)]).toEqual([name, "allowed"]);
      await sql.unsafe(
        `update ${table("session_guard")} set last_seen_at = now() - interval '31 minutes' where session_id = $1`,
        [s.id],
      );
      expect([name, await check(s.p)]).toEqual([name, "refused"]);
      await s.context.close();
    }

    // Sensitive operations: a factor confirmed 4 minutes ago suffices; 6 minutes ago does not.
    const s = await signIn();
    const dialog = s.p.getByRole("dialog", { name: "Authenticator code" });
    await s.p.goto("/admin/museum?room=threshold");
    await s.p.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(dialog).toBeVisible(); // never confirmed in this session
    await dialog.getByLabel("Six-digit code").fill(await freshTotp(secret));
    await dialog.getByRole("button", { name: "Confirm" }).click();
    await expect(s.p.locator(".a-toast").last()).toContainText("Published");
    await sql.unsafe(
      `update ${table("session_guard")} set stepped_up_at = now() - interval '4 minutes' where session_id = $1`,
      [s.id],
    );
    await s.p.reload();
    await s.p.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(s.p.locator(".a-toast").last()).toContainText("Published");
    await expect(dialog).toBeHidden();
    await sql.unsafe(
      `update ${table("session_guard")} set stepped_up_at = now() - interval '6 minutes' where session_id = $1`,
      [s.id],
    );
    await s.p.reload();
    await s.p.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await s.context.close();
  } finally {
    await sql.end();
  }
});
test("captures the workspace for the report", async ({ browser }) => {
  const dir = process.env.CAPTURE_DIR;
  test.skip(!dir, "only when CAPTURE_DIR is set");
  const shot = async (p: Page, name: string) => {
    await p.waitForLoadState("networkidle");
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${dir}/${name}.png`, fullPage: false });
  };
  const freight = (
    await (await page.request.get("/admin/projects")).text()
  ).match(
    /\/admin\/projects\/([0-9a-f-]{36})[^"]*"[^>]*>Freight Operations Platform/,
  )?.[1];
  for (const [name, path] of [
    ["admin-01-dashboard", "/admin"],
    ["admin-02-projects", "/admin/projects"],
    ["admin-04-gallery-curator", "/admin/gallery"],
    ["admin-06-museum-maker", "/admin/museum?room=the-maker"],
    ["admin-07-museum-grand-hall", "/admin/museum?room=grand-hall"],
    ["admin-08-publishing", "/admin/publishing"],
    ["admin-09-account", "/admin/account"],
  ] as const) {
    await page.goto(path);
    await shot(page, name);
  }
  if (freight) {
    await page.goto(`/admin/projects/${freight}`);
    await shot(page, "admin-03a-project-overview");
    await page.getByRole("tab", { name: "Exhibit details" }).click();
    await shot(page, "admin-03b-project-details");
    await page.getByRole("tab", { name: "Case study" }).click();
    await shot(page, "admin-03c-project-case-study");
  }
  await page.goto("/admin/media");
  await page
    .getByRole("button", { name: /The Maker — owner portrait/ })
    .click();
  await shot(page, "admin-05-media-library");
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    storageState: await page.context().storageState(),
  });
  const mobile = await phone.newPage();
  for (const [name, path] of [
    ["admin-10-mobile-dashboard", "/admin"],
    ["admin-11-mobile-gallery-curator", "/admin/gallery"],
    [
      "admin-12-mobile-project",
      freight ? `/admin/projects/${freight}` : "/admin/projects",
    ],
  ] as const) {
    await mobile.goto(path);
    await shot(mobile, name);
    // Nothing may widen the page on a phone.
    expect(
      await mobile.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBe(0);
  }
  await phone.close();
  const anon = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const login = await anon.newPage();
  await login.goto("/admin/login");
  await shot(login, "admin-00-sign-in");
  await anon.close();
});
