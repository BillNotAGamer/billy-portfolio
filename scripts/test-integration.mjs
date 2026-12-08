import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Fixture credentials come from the isolated runner process. Never load the
// developer's .env files or fall back to the normal application variables.
const fields = {
  SUPABASE_DATABASE_URL: "DATABASE_URL",
  IMAGEKIT_PUBLIC_KEY: "IMAGEKIT_PUBLIC_KEY",
  IMAGEKIT_PRIVATE_KEY: "IMAGEKIT_PRIVATE_KEY",
  IMAGEKIT_URL_ENDPOINT: "IMAGEKIT_URL_ENDPOINT",
  BETTER_AUTH_SECRET: "AUTH_SECRET",
};

const env = { ...process.env };
const missing = [];
for (const [applicationName, fixtureName] of Object.entries(fields)) {
  const name = `BILLY_IT_${fixtureName}`;
  const value = process.env[name];
  if (!value) missing.push(name);
  else if (value === process.env[applicationName]) {
    console.error(`${name} matches the ambient application configuration.`);
    process.exit(1);
  }
  env[applicationName] = value;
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
const manifest = import.meta.resolve("vitest/package.json");
const cli = fileURLToPath(new URL("./vitest.mjs", manifest));
const result = spawnSync(
  process.execPath,
  [
    cli,
    "run",
    "--config",
    "vitest.integration.config.ts",
    ...process.argv.slice(2),
  ],
  { env, stdio: "inherit" },
);
if (result.error) console.error("Could not start the integration test runner.");
process.exitCode = result.status ?? 1;
