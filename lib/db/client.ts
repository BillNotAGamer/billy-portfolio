import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { serverEnv } from "../env";
import {
  classifyDatabaseUrl,
  classifyMaintenanceUrl,
  connectionOptions,
  describeDatabaseError,
  isServerlessRuntime,
  maintenanceDatabaseUrl,
  requireDirectOrSessionUrl,
  resolveMaintenanceConnection,
  sanitizeDatabaseUrl,
  type DatabaseConnectionMode,
  type DatabaseEndpointClass,
  type DatabaseUrlClassification,
  type SanitizedDatabaseDiagnostics,
} from "./connection-config";
import { RUNTIME_ROLE } from "./runtime-role";
import * as schema from "./schema";

/**
 * One connection pool per server process (Next.js dev reloads modules, so it lives on globalThis),
 * to Supabase PostgreSQL over TLS.
 *
 * Runtime vs. maintenance connection boundaries:
 * - Serverless runtime (Netlify Functions, IPv4-only): connects through Supabase's Transaction
 *   Pooler (Supavisor, port 6543) with `prepare: false`, `fetch_types: false`, and a bounded
 *   per-instance pool (default `max: 1`, `idle_timeout: 5s`, `max_lifetime: 300s`). Multi-query
 *   admin reads run inside read-only transactions so each operation needs at most one connection
 *   and avoids top-level pipelining conflicts behind Supavisor Transaction Mode.
 * - Maintenance operations (migrations, logical backups, restore rehearsals, seed/CLI scripts):
 *   resolve `SUPABASE_DIRECT_URL` first (Direct or Session Pooler, port 5432), falling back to
 *   `SUPABASE_DATABASE_URL` only when it satisfies direct/session semantics, completely
 *   independent of runtime `BILLY_DB_POOL_MODE` overrides.
 */
export type Database = PostgresJsDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
export type {
  DatabaseConnectionMode,
  DatabaseEndpointClass,
  DatabaseUrlClassification,
  SanitizedDatabaseDiagnostics,
};

export {
  classifyDatabaseUrl,
  classifyMaintenanceUrl,
  connectionOptions,
  describeDatabaseError,
  isServerlessRuntime,
  maintenanceDatabaseUrl,
  requireDirectOrSessionUrl,
  resolveMaintenanceConnection,
  sanitizeDatabaseUrl,
};

type Holder = {
  sql: postgres.Sql;
  db: Database;
  diagnostics: SanitizedDatabaseDiagnostics;
};

const g = globalThis as unknown as {
  __billyDatabase?: Holder;
  __billyMaintenanceDatabase?: Holder;
};

function buildDiagnostics(
  url: string,
  envVar: "SUPABASE_DATABASE_URL" | "SUPABASE_DIRECT_URL",
  opts: ReturnType<typeof connectionOptions>,
  env: Record<string, string | undefined>,
  initialized: boolean,
): SanitizedDatabaseDiagnostics {
  const info = classifyDatabaseUrl(url, env);
  return {
    initialized,
    envVar,
    mode: info.mode,
    endpointClass: info.endpointClass,
    port: info.port,
    prepare: opts.prepare,
    fetchTypes: opts.fetch_types,
    serverless: isServerlessRuntime(env),
    max: opts.max,
    idleTimeout: opts.idle_timeout,
    maxLifetime: opts.max_lifetime,
    connectTimeout: opts.connect_timeout,
  };
}

export function database(): Database {
  if (!g.__billyDatabase) {
    const url = serverEnv().SUPABASE_DATABASE_URL;
    const info = classifyDatabaseUrl(url, process.env);
    // Verification only (tests/integration, BILLY_IT_RUNTIME_ROLE=1): act as a disposable runtime
    // role (lib/db/runtime-role.ts) on a direct/session connection. Production logs in as its role.
    const role = process.env.BILLY_DB_ROLE?.trim();
    if (role && !RUNTIME_ROLE.test(role))
      throw new Error("BILLY_DB_ROLE must name a billy_* runtime role");
    if (role && info.mode === "transaction")
      throw new Error(
        "BILLY_DB_ROLE cannot be used with transaction pooling; use a direct or session connection",
      );
    const opts = connectionOptions(url, process.env);
    const sql = postgres(sanitizeDatabaseUrl(url), {
      ...opts,
      ssl: "require",
      onnotice: () => {},
      connection: {
        application_name: "billy-museum",
        ...(role ? { options: `-c role=${role}` } : {}),
      },
    });
    g.__billyDatabase = {
      sql,
      db: drizzle(sql, { schema }),
      diagnostics: buildDiagnostics(
        url,
        "SUPABASE_DATABASE_URL",
        opts,
        process.env,
        true,
      ),
    };
  }
  return g.__billyDatabase.db;
}

/** Returns sanitized runtime connection diagnostics (never exposes URLs or credentials). */
export function databaseDiagnostics(
  env: Record<string, string | undefined> = process.env,
): SanitizedDatabaseDiagnostics {
  if (g.__billyDatabase && env === process.env) {
    return { ...g.__billyDatabase.diagnostics };
  }
  const url = env.SUPABASE_DATABASE_URL;
  if (!url) {
    throw new Error("SUPABASE_DATABASE_URL is not configured");
  }
  const opts = connectionOptions(url, env);
  return buildDiagnostics(url, "SUPABASE_DATABASE_URL", opts, env, false);
}

/**
 * Creates a bounded single-connection postgres.js client for maintenance and test harness scripts.
 * Endpoint classification is strictly independent of runtime BILLY_DB_POOL_MODE overrides.
 */
export function createMaintenanceSql(
  url: string,
  options: {
    applicationName?: string;
    requireDirectOrSession?: string;
  } = {},
): postgres.Sql {
  const info = options.requireDirectOrSession
    ? requireDirectOrSessionUrl(url, options.requireDirectOrSession)
    : classifyMaintenanceUrl(url);
  return postgres(sanitizeDatabaseUrl(url), {
    max: 1,
    idle_timeout: 5,
    connect_timeout: 10,
    max_lifetime: 60 * 5,
    prepare: info.mode !== "transaction",
    fetch_types: false,
    ssl: "require",
    onnotice: () => {},
    connection: {
      application_name: options.applicationName ?? "billy-maintenance",
    },
  });
}

/** Dedicated single-connection Drizzle instance for CLI maintenance commands. */
export function maintenanceDatabase(
  options: {
    requireDirectOrSession?: string;
  } = {},
): Database {
  const resolved = options.requireDirectOrSession
    ? resolveMaintenanceConnection(options.requireDirectOrSession, process.env)
    : (() => {
        const { url, envVar } = maintenanceDatabaseUrl(process.env);
        const info = classifyMaintenanceUrl(url);
        return {
          url,
          sanitizedUrl: sanitizeDatabaseUrl(url),
          envVar,
          info,
        };
      })();
  if (!g.__billyMaintenanceDatabase) {
    const sql = createMaintenanceSql(resolved.url, {
      applicationName: "billy-maintenance",
      requireDirectOrSession: options.requireDirectOrSession,
    });
    g.__billyMaintenanceDatabase = {
      sql,
      db: drizzle(sql, { schema }),
      diagnostics: {
        initialized: true,
        envVar: resolved.envVar,
        mode: resolved.info.mode,
        endpointClass: resolved.info.endpointClass,
        port: resolved.info.port,
        prepare: resolved.info.mode !== "transaction",
        fetchTypes: false,
        serverless: isServerlessRuntime(process.env),
        max: 1,
        idleTimeout: 5,
        maxLifetime: 60 * 5,
        connectTimeout: 10,
      },
    };
  }
  return g.__billyMaintenanceDatabase.db;
}

/** Closes the runtime pool (scripts and tests). */
export async function closeDatabase() {
  const holder = g.__billyDatabase;
  g.__billyDatabase = undefined;
  await holder?.sql.end({ timeout: 5 });
}

/** Closes the dedicated maintenance pool (CLI scripts and tests). */
export async function closeMaintenanceDatabase() {
  const holder = g.__billyMaintenanceDatabase;
  g.__billyMaintenanceDatabase = undefined;
  await holder?.sql.end({ timeout: 5 });
}
