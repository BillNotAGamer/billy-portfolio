import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Fixture credentials come from the isolated runner process. Never load the
// developer's .env files or fall back to the normal application variables.
const pgOnly = process.env.BILLY_IT_PG_ONLY === "1";

const requiredFields = pgOnly
  ? {
      SUPABASE_DATABASE_URL: "DATABASE_URL",
      BETTER_AUTH_SECRET: "AUTH_SECRET",
    }
  : {
      SUPABASE_DATABASE_URL: "DATABASE_URL",
      IMAGEKIT_PUBLIC_KEY: "IMAGEKIT_PUBLIC_KEY",
      IMAGEKIT_PRIVATE_KEY: "IMAGEKIT_PRIVATE_KEY",
      IMAGEKIT_URL_ENDPOINT: "IMAGEKIT_URL_ENDPOINT",
      BETTER_AUTH_SECRET: "AUTH_SECRET",
    };

const env = { ...process.env };
const missing = [];
for (const [applicationName, fixtureName] of Object.entries(requiredFields)) {
  const name = `BILLY_IT_${fixtureName}`;
  const value = process.env[name];
  if (!value) missing.push(name);
  else if (value === process.env[applicationName]) {
    console.error(`${name} matches the ambient application configuration.`);
    process.exit(1);
  }
  env[applicationName] = value;
}

if (process.env.BILLY_IT_DIRECT_URL) {
  if (process.env.BILLY_IT_DIRECT_URL === process.env.SUPABASE_DIRECT_URL) {
    console.error(
      "BILLY_IT_DIRECT_URL matches the ambient application configuration.",
    );
    process.exit(1);
  }
  env.SUPABASE_DIRECT_URL = process.env.BILLY_IT_DIRECT_URL;
} else {
  delete env.SUPABASE_DIRECT_URL;
}

if (pgOnly) {
  // Never contact real ImageKit during PostgreSQL-only runs.
  env.IMAGEKIT_PUBLIC_KEY = "pg_only_mock_public_key";
  env.IMAGEKIT_PRIVATE_KEY = "pg_only_mock_private_key";
  env.IMAGEKIT_URL_ENDPOINT = "https://ik.example.invalid/pg-only";
}

if (process.env.BILLY_IT_NON_PRODUCTION !== "1" || missing.length) {
  console.error(
    [
      "Integration tests require dedicated non-production fixtures.",
      "Set BILLY_IT_NON_PRODUCTION=1 after verifying the database and ImageKit account.",
      ...(missing.length
        ? [`Missing fixture variables: ${missing.join(", ")}.`]
        : []),
    ].join("\n"),
  );
  process.exit(1);
}

for (const name of ["BILLY_DB_SCHEMA", "BILLY_DB_ROLE", "BILLY_IT_FOLDER"]) {
  delete env[name];
}

const extraArgs = process.argv.slice(2);
const pgOnlyTargets =
  pgOnly && extraArgs.length === 0
    ? [
        "tests/integration/cms.test.ts",
        "tests/integration/db-runtime-stabilization.test.ts",
        "tests/integration/hotfix-01b2-cms.test.ts",
        "tests/integration/runtime-role.test.ts",
        "tests/integration/studio-operational.test.ts",
      ]
    : extraArgs;

const manifest = import.meta.resolve("vitest/package.json");
const cli = fileURLToPath(new URL("./vitest.mjs", manifest));
const result = spawnSync(
  process.execPath,
  [cli, "run", "--config", "vitest.integration.config.ts", ...pgOnlyTargets],
  { env, stdio: "inherit" },
);
if (result.error) console.error("Could not start the integration test runner.");
process.exitCode = result.status ?? 1;
