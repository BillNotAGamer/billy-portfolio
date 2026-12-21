import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";
import { resolveMaintenanceConnection } from "./lib/db/connection-config";

// Credentials come from the ignored .env / .env.local; they are never written to the repository.
for (const file of [".env.local", ".env"])
  if (existsSync(file)) process.loadEnvFile(file);

const hasConfiguredUrl = Boolean(
  process.env.SUPABASE_DIRECT_URL?.trim() ||
  process.env.SUPABASE_DATABASE_URL?.trim(),
);
const dbUrl = hasConfiguredUrl
  ? resolveMaintenanceConnection("drizzle-kit", process.env).sanitizedUrl
  : "";

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["billy"],
  dbCredentials: {
    url: dbUrl,
  },
  migrations: { schema: "billy", table: "__drizzle_migrations" },
  strict: true,
  verbose: true,
});
