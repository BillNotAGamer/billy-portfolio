import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Credentials come from the ignored .env / .env.local; they are never written to the repository.
for (const file of [".env.local", ".env"])
  if (existsSync(file)) process.loadEnvFile(file);

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["billy"],
  dbCredentials: { url: process.env.SUPABASE_DATABASE_URL ?? "" },
  migrations: { schema: "billy", table: "__drizzle_migrations" },
  strict: true,
  verbose: true,
});
