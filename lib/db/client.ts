import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { serverEnv } from "../env";
import { RUNTIME_ROLE } from "./runtime-role";
import * as schema from "./schema";

/**
 * One connection pool per server process (Next.js dev reloads modules, so it lives on globalThis),
 * to Supabase PostgreSQL over TLS. Locally: the direct connection or the session pooler. On
 * serverless hosts (Netlify Functions reach only IPv4): Supabase's session pooler (Supavisor,
 * port 5432), which behaves like a direct connection, with a small pool per instance
 * (BILLY_DB_POOL=2) and a short idle time (BILLY_DB_IDLE_SECONDS) so idle instances give their
 * connections back. Every query names its schema and all session state lives inside transactions,
 * so the transaction pooler (port 6543) also works; prepared statements are then switched off as
 * Supabase requires. docs/operations/DEPLOYMENT_NETLIFY.md.
 */
export type Database = PostgresJsDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];

type Holder = { sql: postgres.Sql; db: Database };
const g = globalThis as unknown as { __billyDatabase?: Holder };

/** Connection settings derived from the URL and the optional pool variables (pure; tested). */
export function connectionOptions(
  url: string,
  env: Record<string, string | undefined> = process.env,
) {
  const port = (() => {
    try {
      return new URL(url).port;
    } catch {
      return "";
    }
  })();
  const whole = (value: string | undefined, fallback: number, max: number) => {
    const n = Number(value?.trim() || fallback);
    return Number.isInteger(n) && n >= 1 && n <= max ? n : fallback;
  };
  return {
    max: whole(env.BILLY_DB_POOL, 5, 20),
    idle_timeout: whole(env.BILLY_DB_IDLE_SECONDS, 20, 600),
    /** Transaction-mode poolers cannot keep prepared statements. */
    prepare: port !== "6543",
  };
}

export function database(): Database {
  if (!g.__billyDatabase) {
    const url = serverEnv().SUPABASE_DATABASE_URL;
    // Verification only (tests/integration, BILLY_IT_RUNTIME_ROLE=1): act as a disposable runtime
    // role (lib/db/runtime-role.ts) on a direct connection. Production logs in as its role instead.
    const role = process.env.BILLY_DB_ROLE?.trim();
    if (role && !RUNTIME_ROLE.test(role))
      throw new Error("BILLY_DB_ROLE must name a billy_* runtime role");
    const sql = postgres(url, {
      ...connectionOptions(url),
      ssl: "require",
      connect_timeout: 10,
      max_lifetime: 60 * 30,
      onnotice: () => {},
      connection: {
        application_name: "billy-museum",
        ...(role ? { options: `-c role=${role}` } : {}),
      },
    });
    g.__billyDatabase = { sql, db: drizzle(sql, { schema }) };
  }
  return g.__billyDatabase.db;
}

/** Closes the pool (scripts and tests). */
export async function closeDatabase() {
  const holder = g.__billyDatabase;
  g.__billyDatabase = undefined;
  await holder?.sql.end({ timeout: 5 });
}

/** A database error without connection details (for logs and reports). */
export function describeDatabaseError(error: unknown): string {
  const e = error as { code?: string; message?: string };
  const text = String(e?.message ?? error).replace(
    /postgres(ql)?:\/\/[^\s]+/g,
    "<database-url>",
  );
  return e?.code ? `${e.code}: ${text}` : text;
}
