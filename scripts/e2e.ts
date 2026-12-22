/**
 * End-to-end verification against a disposable database (npm run test:e2e:cms):
 *
 *  1. create a test schema (billy_it_<random>) with the repository's migrations;
 *  2. import the verified content and a synthetic portrait into an ImageKit test folder;
 *  3. provision a test owner with random credentials (never printed);
 *  4. build an isolated production copy (sibling folder; node_modules junction; no .env file in it);
 *  5. start it on http://localhost:3221 and run the Playwright suites;
 *  6. stop it and remove the schema, the test folder and the copy (unless KEEP_E2E=1).
 *
 * Nothing touches the real "billy" schema or the application's ImageKit folder.
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, openSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  createTestSchema,
  dropTestSchema,
  newTestSchemaName,
  removeTestFolder,
} from "../lib/db/testing";
import { resolveMaintenanceConnection } from "../lib/db/connection-config";
import { TEST_SCHEMA } from "../lib/db/name";

const REPO = process.cwd();
const COPY = path.resolve(REPO, "..", "_billy_phase05_e2e");
const PORT = Number(process.env.E2E_PORT ?? 3221);
const BASE = `http://localhost:${PORT}`;
const keep = process.env.KEEP_E2E === "1";
const reuse = process.env.E2E_REUSE_BUILD === "1";

function sh(
  cmd: string,
  args: string[],
  o: { cwd?: string; env?: NodeJS.ProcessEnv } = {},
) {
  const r = spawnSync(cmd, args, {
    cwd: o.cwd ?? REPO,
    env: o.env ?? process.env,
    stdio: "inherit",
    shell: true,
  });
  return r.status ?? 1;
}

function prepareCopy() {
  if (existsSync(COPY)) cleanCopy();
  spawnSync(
    "robocopy",
    [
      REPO,
      COPY,
      "/E",
      "/XD",
      ".git",
      "node_modules",
      ".next",
      "docs",
      "test-results",
      "playwright-report",
      ".claude",
      "/XF",
      "*.blend",
      "*.blend1",
      "*.zip",
      ".env",
      ".env.*",
      "/NFL",
      "/NDL",
      "/NJH",
      "/NJS",
      "/NP",
    ],
    { stdio: "ignore" },
  );
  spawnSync(
    "cmd",
    [
      "/c",
      "mklink",
      "/J",
      path.join(COPY, "node_modules"),
      path.join(REPO, "node_modules"),
    ],
    { stdio: "ignore" },
  );
  // The copy's own config: the repository's, with Turbopack rooted at the parent (junction).
  const config = readFileSync(path.join(REPO, "next.config.ts"), "utf8");
  writeFileSync(
    path.join(COPY, "next.config.ts"),
    (config.includes(`import path from "node:path";`)
      ? ""
      : `import path from "node:path";\n`) +
      config.replace(
        "reactStrictMode: true,",
        `reactStrictMode: true,\n  turbopack: { root: path.resolve("..") },`,
      ),
  );
  if (
    existsSync(path.join(COPY, ".env")) ||
    existsSync(path.join(COPY, ".env.local"))
  )
    throw new Error("credentials file in the copy");
}

function cleanCopy() {
  spawnSync("cmd", ["/c", "rmdir", path.join(COPY, "node_modules")], {
    stdio: "ignore",
  });
  spawnSync("cmd", ["/c", "rd", "/s", "/q", `\\\\?\\${COPY}`], {
    stdio: "ignore",
  });
}

async function waitFor(url: string, seconds = 90) {
  for (let i = 0; i < seconds; i++) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server did not answer at ${url}`);
}

async function main() {
  const { url: maintenanceUrl } = resolveMaintenanceConnection("test:e2e:cms");
  const schema = process.env.E2E_SCHEMA ?? newTestSchemaName();
  if (!TEST_SCHEMA.test(schema))
    throw new Error("CMS end-to-end tests require a disposable test schema");
  process.env.BILLY_DB_SCHEMA = schema;
  if (!process.env.E2E_SCHEMA)
    await createTestSchema(maintenanceUrl, REPO, schema);
  const folder = `/billy-it/${schema}`;
  console.log(`e2e schema: ${schema}`);
  let server: ChildProcess | null = null;
  let status = 1;
  try {
    // Imported lazily: the schema name is read when the database modules load.
    const { closeDatabase, closeMaintenanceDatabase, maintenanceDatabase } =
      await import("../lib/db/client");
    const { importPortrait, importRepositoryContent } =
      await import("../lib/cms/import");
    const { provisionOwner } = await import("../lib/auth/provision");
    const { imagekit } = await import("../lib/media/imagekit");
    const db = maintenanceDatabase({ requireDirectOrSession: "test:e2e:cms" });
    const system = { kind: "system" as const };
    // Random per run; a debugging session may preset its own disposable test credentials.
    const owner = {
      email:
        process.env.E2E_OWNER_EMAIL ??
        `e2e-${randomBytes(4).toString("hex")}@example.invalid`,
      password:
        process.env.E2E_OWNER_PASSWORD ?? randomBytes(18).toString("base64url"),
    };
    if (!process.env.E2E_SCHEMA) {
      await importRepositoryContent(db, system);
      await importPortrait(db, imagekit, system, {
        file: path.resolve("tests/fixtures/maker-portrait.webp"),
        source: "Synthetic portrait for end-to-end tests",
        folder,
      });
      // The disposable museum shows the Phase 06 brand copy, published (test schema only).
      const { proposeBrand } = await import("../lib/cms/brand");
      await proposeBrand(db, system, { apply: true, publish: true });
      process.env.BETTER_AUTH_URL = BASE;
      await provisionOwner(db, {
        email: owner.email,
        name: "E2E Owner",
        password: owner.password,
      });
    }
    await closeMaintenanceDatabase();
    await closeDatabase();

    const env = {
      ...process.env,
      BILLY_DB_SCHEMA: schema,
      BETTER_AUTH_URL: BASE,
      // Uploads made through the workspace during the tests stay inside the test folder.
      BILLY_MEDIA_FOLDER: folder,
      E2E_BASE_URL: BASE,
      E2E_OWNER_EMAIL: process.env.E2E_OWNER_EMAIL ?? owner.email,
      E2E_OWNER_PASSWORD: process.env.E2E_OWNER_PASSWORD ?? owner.password,
      NEXT_TELEMETRY_DISABLED: "1",
    };
    if (!reuse) {
      prepareCopy();
      if (sh("npx", ["next", "build"], { cwd: COPY, env }) !== 0)
        throw new Error("build failed");
    }
    // The server's own output stays with the disposable copy (kept with KEEP_E2E=1; never secrets).
    const log = openSync(path.join(COPY, "server.log"), "w");
    server = spawn("npx", ["next", "start", "-p", String(PORT)], {
      cwd: COPY,
      env,
      shell: true,
      stdio: ["ignore", log, log],
    });
    await waitFor(`${BASE}/en`);
    console.log(`serving ${BASE}`);
    const suites = process.argv.slice(2);
    status = sh(
      "npx",
      ["playwright", "test", "--config", "playwright.cms.config.ts", ...suites],
      { env },
    );
  } finally {
    if (server?.pid)
      spawnSync("taskkill", ["/pid", String(server.pid), "/t", "/f"], {
        stdio: "ignore",
      });
    if (!keep) {
      console.log(
        `drop ${schema}:`,
        await dropTestSchema(maintenanceUrl, schema).catch(
          (e) => `failed: ${e.message}`,
        ),
      );
      console.log(
        "test folder:",
        await removeTestFolder(process.env.IMAGEKIT_PRIVATE_KEY!, folder).catch(
          (e) => `failed: ${e.message}`,
        ),
      );
      if (!reuse) cleanCopy();
    } else
      console.log(`kept: schema ${schema}, folder ${folder}, copy ${COPY}`);
  }
  process.exitCode = status;
}

main().catch((e) => {
  console.error("e2e failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
