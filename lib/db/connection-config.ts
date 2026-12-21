/**
 * Pure, fail-closed PostgreSQL connection classification, validation, and maintenance-boundary
 * resolution (HOTFIX-01B1 / R1). Never logs, echoes, or retains URLs, hostnames, project refs,
 * usernames, or passwords in errors or diagnostics.
 */
export type DatabaseConnectionMode = "transaction" | "session" | "direct";
export type DatabaseEndpointClass =
  "supabase-pooler" | "supabase-direct" | "local" | "external";

export type DatabaseUrlClassification = {
  mode: DatabaseConnectionMode;
  endpointClass: DatabaseEndpointClass;
  port: number;
  hasPgBouncerParam: boolean;
};

export type SanitizedDatabaseDiagnostics = {
  initialized: boolean;
  envVar: "SUPABASE_DATABASE_URL" | "SUPABASE_DIRECT_URL";
  mode: DatabaseConnectionMode;
  endpointClass: DatabaseEndpointClass;
  port: number;
  prepare: boolean;
  fetchTypes: boolean;
  serverless: boolean;
  max: number;
  idleTimeout: number;
  maxLifetime: number;
  connectTimeout: number;
};

const POOLER_HINT_PARAMS = new Set([
  "pgbouncer",
  "connection_limit",
  "pool_timeout",
  "schema",
]);

const VALID_MODES = new Set<DatabaseConnectionMode>([
  "transaction",
  "session",
  "direct",
]);

export function isServerlessRuntime(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return (
    env.NETLIFY === "true" || Boolean(env.AWS_LAMBDA_FUNCTION_NAME?.trim())
  );
}

export function parseDatabaseUrl(url: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Invalid PostgreSQL connection URL");
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error(
      "PostgreSQL connection URL must use postgres:// or postgresql://",
    );
  }
  if (!parsed.hostname) {
    throw new Error("PostgreSQL connection URL must include a host");
  }
  return parsed;
}

/**
 * Strips non-PostgreSQL client-hint query parameters (such as `pgbouncer=true`) that postgres.js
 * would otherwise forward as startup GUC parameters and fail connection negotiation.
 */
export function sanitizeDatabaseUrl(url: string): string {
  const parsed = parseDatabaseUrl(url);
  let changed = false;
  for (const key of [...parsed.searchParams.keys()]) {
    if (POOLER_HINT_PARAMS.has(key.toLowerCase())) {
      parsed.searchParams.delete(key);
      changed = true;
    }
  }
  return changed ? parsed.toString() : url;
}

function parsePgBouncerParam(parsed: URL): "true" | "false" | null {
  const raw = parsed.searchParams.get("pgbouncer");
  if (raw === null) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return "true";
  if (normalized === "false" || normalized === "0") return "false";
  throw new Error(
    "Invalid pgbouncer query parameter in PostgreSQL URL; expected true or false",
  );
}

function parseExplicitMode(
  env: Record<string, string | undefined>,
): DatabaseConnectionMode | null {
  const raw = env.BILLY_DB_POOL_MODE?.trim().toLowerCase();
  if (!raw) return null;
  if (!VALID_MODES.has(raw as DatabaseConnectionMode)) {
    throw new Error(
      "BILLY_DB_POOL_MODE must be one of: transaction, session, direct",
    );
  }
  return raw as DatabaseConnectionMode;
}

function parseExplicitPrepare(
  env: Record<string, string | undefined>,
): boolean | null {
  const raw = env.BILLY_DB_PREPARE?.trim().toLowerCase();
  if (!raw) return null;
  if (raw === "true") return true;
  if (raw === "false") return false;
  throw new Error("BILLY_DB_PREPARE must be true or false");
}

function classifyIntrinsicEndpoint(url: string): {
  endpointClass: DatabaseEndpointClass;
  port: number;
  pgbouncerParam: "true" | "false" | null;
  lockedMode: DatabaseConnectionMode | null;
  defaultMode: DatabaseConnectionMode;
} {
  const parsed = parseDatabaseUrl(url);
  const host = parsed.hostname.toLowerCase();
  const port = parsed.port ? Number(parsed.port) : 5432;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PostgreSQL connection URL has an invalid port");
  }

  const endpointClass: DatabaseEndpointClass = host.endsWith(
    ".pooler.supabase.com",
  )
    ? "supabase-pooler"
    : host.startsWith("db.") && host.endsWith(".supabase.co")
      ? "supabase-direct"
      : host === "localhost" || host === "127.0.0.1" || host === "::1"
        ? "local"
        : "external";

  const pgbouncerParam = parsePgBouncerParam(parsed);

  if (endpointClass === "supabase-pooler") {
    if (port === 6543) {
      if (pgbouncerParam === "false") {
        throw new Error(
          "Contradictory PostgreSQL configuration: supabase-pooler on port 6543 operates in transaction mode and cannot set pgbouncer=false",
        );
      }
      return {
        endpointClass,
        port,
        pgbouncerParam,
        lockedMode: "transaction",
        defaultMode: "transaction",
      };
    }
    if (port === 5432) {
      if (pgbouncerParam === "true") {
        throw new Error(
          "Contradictory PostgreSQL configuration: supabase-pooler on port 5432 operates in session mode and cannot set pgbouncer=true; use port 6543 for transaction mode",
        );
      }
      return {
        endpointClass,
        port,
        pgbouncerParam,
        lockedMode: "session",
        defaultMode: "session",
      };
    }
    throw new Error(
      `Unsupported supabase-pooler port ${port}; expected 6543 (transaction mode) or 5432 (session mode)`,
    );
  }

  if (endpointClass === "supabase-direct") {
    if (port !== 5432) {
      throw new Error(
        `Unsupported supabase-direct port ${port}; direct Supabase endpoints require port 5432`,
      );
    }
    if (pgbouncerParam === "true") {
      throw new Error(
        "Contradictory PostgreSQL configuration: supabase-direct endpoints do not support pgbouncer=true",
      );
    }
    return {
      endpointClass,
      port,
      pgbouncerParam,
      lockedMode: "direct",
      defaultMode: "direct",
    };
  }

  // Non-Supabase endpoints (local or external): preserve transaction safety whenever port 6543
  // or pgbouncer=true is specified, while permitting explicit mode selection on custom ports.
  if (port === 6543 && pgbouncerParam === "false") {
    throw new Error(
      "Contradictory PostgreSQL configuration: port 6543 cannot set pgbouncer=false",
    );
  }
  if (port === 6543 || pgbouncerParam === "true") {
    return {
      endpointClass,
      port,
      pgbouncerParam,
      lockedMode: "transaction",
      defaultMode: "transaction",
    };
  }
  return {
    endpointClass,
    port,
    pgbouncerParam,
    lockedMode: null,
    defaultMode: "direct",
  };
}

/**
 * Classifies a runtime PostgreSQL URL with fail-closed validation against contradictory
 * BILLY_DB_POOL_MODE overrides. Never exposes URLs, hosts, refs, or credentials.
 */
export function classifyDatabaseUrl(
  url: string,
  env: Record<string, string | undefined> = process.env,
): DatabaseUrlClassification {
  const intrinsic = classifyIntrinsicEndpoint(url);
  const explicitMode = parseExplicitMode(env);

  if (
    explicitMode &&
    intrinsic.lockedMode &&
    explicitMode !== intrinsic.lockedMode
  ) {
    throw new Error(
      `Contradictory BILLY_DB_POOL_MODE=${explicitMode} for ${intrinsic.endpointClass} endpoint on port ${intrinsic.port}; endpoint requires ${intrinsic.lockedMode} mode`,
    );
  }

  const mode = explicitMode ?? intrinsic.defaultMode;
  return {
    mode,
    endpointClass: intrinsic.endpointClass,
    port: intrinsic.port,
    hasPgBouncerParam: intrinsic.pgbouncerParam === "true",
  };
}

/**
 * Classifies a maintenance PostgreSQL URL purely from the URL itself, completely independent
 * of runtime overrides (BILLY_DB_POOL_MODE, BILLY_DB_PREPARE).
 */
export function classifyMaintenanceUrl(url: string): DatabaseUrlClassification {
  const intrinsic = classifyIntrinsicEndpoint(url);
  return {
    mode: intrinsic.defaultMode,
    endpointClass: intrinsic.endpointClass,
    port: intrinsic.port,
    hasPgBouncerParam: intrinsic.pgbouncerParam === "true",
  };
}

/** Connection settings derived from the URL and the optional pool variables (pure; tested). */
export function connectionOptions(
  url: string,
  env: Record<string, string | undefined> = process.env,
) {
  const serverless = isServerlessRuntime(env);
  const { mode } = classifyDatabaseUrl(url, env);
  const explicitPrepare = parseExplicitPrepare(env);
  if (mode === "transaction" && explicitPrepare === true) {
    throw new Error(
      "Contradictory BILLY_DB_PREPARE=true in transaction mode; prepared statements must be disabled for transaction pooling",
    );
  }
  const whole = (value: string | undefined, fallback: number, max: number) => {
    const raw = value?.trim();
    if (!raw) return fallback;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 && n <= max ? n : fallback;
  };
  const maxDefault = serverless ? 1 : 5;
  const maxCap = serverless ? 10 : 20;
  const idleDefault = serverless ? 5 : 20;
  const lifetimeDefault = serverless ? 60 * 5 : 60 * 30;
  const prepare = mode === "transaction" ? false : (explicitPrepare ?? true);

  return {
    max: whole(env.BILLY_DB_POOL, maxDefault, maxCap),
    idle_timeout: whole(env.BILLY_DB_IDLE_SECONDS, idleDefault, 600),
    connect_timeout: 10,
    max_lifetime: lifetimeDefault,
    /** Transaction-mode poolers cannot keep named prepared statements across backends. */
    prepare,
    /** Schema uses scalar/jsonb columns only; skip pg_type catalog round trip on connect. */
    fetch_types: false,
  };
}

/**
 * Resolves the database URI for maintenance operations (migrations, backups, restores, CLI tools).
 * Prefers SUPABASE_DIRECT_URL when configured, falling back to SUPABASE_DATABASE_URL.
 */
export function maintenanceDatabaseUrl(
  env: Record<string, string | undefined> = process.env,
): { url: string; envVar: "SUPABASE_DIRECT_URL" | "SUPABASE_DATABASE_URL" } {
  const direct = env.SUPABASE_DIRECT_URL?.trim();
  if (direct) {
    parseDatabaseUrl(direct);
    return { url: direct, envVar: "SUPABASE_DIRECT_URL" };
  }
  const runtime = env.SUPABASE_DATABASE_URL?.trim();
  if (runtime) {
    parseDatabaseUrl(runtime);
    return { url: runtime, envVar: "SUPABASE_DATABASE_URL" };
  }
  throw new Error(
    "Missing database configuration: set SUPABASE_DIRECT_URL or SUPABASE_DATABASE_URL",
  );
}

/**
 * Rejects transaction-mode endpoints for maintenance operations that require direct or session
 * semantics. Classification is strictly independent of runtime BILLY_DB_POOL_MODE overrides.
 */
export function requireDirectOrSessionUrl(
  url: string,
  operation: string,
): DatabaseUrlClassification {
  const info = classifyMaintenanceUrl(url);
  if (info.mode === "transaction") {
    throw new Error(
      `${operation} requires a direct or session PostgreSQL connection (port 5432), not transaction pooling (${info.endpointClass} on port ${info.port}). Set SUPABASE_DIRECT_URL to the Direct or Session Pooler URI.`,
    );
  }
  return info;
}

/**
 * Shared validated maintenance connection contract used by Drizzle Kit and all maintenance/seed
 * CLI entry points. Prefers SUPABASE_DIRECT_URL, falls back to SUPABASE_DATABASE_URL only if it
 * satisfies direct/session semantics, and ignores runtime BILLY_DB_POOL_MODE overrides.
 */
export function resolveMaintenanceConnection(
  operation: string,
  env: Record<string, string | undefined> = process.env,
): {
  url: string;
  sanitizedUrl: string;
  envVar: "SUPABASE_DIRECT_URL" | "SUPABASE_DATABASE_URL";
  info: DatabaseUrlClassification;
} {
  const { url, envVar } = maintenanceDatabaseUrl(env);
  const info = requireDirectOrSessionUrl(url, operation);
  return {
    url,
    sanitizedUrl: sanitizeDatabaseUrl(url),
    envVar,
    info,
  };
}

/** A database error without connection details (for logs and reports). */
export function describeDatabaseError(error: unknown): string {
  const e = error as { code?: string; message?: string };
  const text = String(e?.message ?? error)
    .replace(/postgres(ql)?:\/\/[^\s]+/gi, "<database-url>")
    .replace(/\b[^\s:@/]+:[^\s@/]+@[^\s/]+/g, "<redacted-credentials>");
  return e?.code ? `${e.code}: ${text}` : text;
}
