import { describe, expect, it } from "vitest";
import {
  classifyDatabaseUrl,
  classifyMaintenanceUrl,
  connectionOptions,
  databaseDiagnostics,
  describeDatabaseError,
  isServerlessRuntime,
  maintenanceDatabaseUrl,
  requireDirectOrSessionUrl,
  resolveMaintenanceConnection,
  sanitizeDatabaseUrl,
} from "../../lib/db/client";

describe("database connection mode, override safety, diagnostics, and maintenance boundary (HOTFIX-01B1 / R1)", () => {
  const txPooler =
    "postgresql://postgres.projref:secretPass123@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres";
  const sessionPooler =
    "postgresql://postgres.projref:secretPass123@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres";
  const directDb =
    "postgresql://postgres:secretPass123@db.projref.supabase.co:5432/postgres";
  const localDb = "postgres://tester:secretPass123@127.0.0.1:5432/postgres";
  const localPgBouncer =
    "postgres://tester:secretPass123@127.0.0.1:6432/postgres";
  const externalDb =
    "postgresql://app:secretPass123@pg.example.internal:5432/app";

  describe("M-01 table-driven endpoint classification and override validation", () => {
    it.each([
      {
        label: "Supabase transaction pooler (:6543), auto",
        url: txPooler,
        env: {},
        expected: {
          mode: "transaction",
          endpointClass: "supabase-pooler",
          port: 6543,
          hasPgBouncerParam: false,
          prepare: false,
        },
      },
      {
        label:
          "Supabase transaction pooler (:6543?pgbouncer=true), matching override",
        url: `${txPooler}?pgbouncer=true`,
        env: { BILLY_DB_POOL_MODE: "transaction" },
        expected: {
          mode: "transaction",
          endpointClass: "supabase-pooler",
          port: 6543,
          hasPgBouncerParam: true,
          prepare: false,
        },
      },
      {
        label: "Supabase session pooler (:5432), auto",
        url: sessionPooler,
        env: {},
        expected: {
          mode: "session",
          endpointClass: "supabase-pooler",
          port: 5432,
          hasPgBouncerParam: false,
          prepare: true,
        },
      },
      {
        label: "Supabase session pooler (:5432), matching override",
        url: sessionPooler,
        env: { BILLY_DB_POOL_MODE: "session" },
        expected: {
          mode: "session",
          endpointClass: "supabase-pooler",
          port: 5432,
          hasPgBouncerParam: false,
          prepare: true,
        },
      },
      {
        label: "Supabase direct (:5432), auto",
        url: directDb,
        env: {},
        expected: {
          mode: "direct",
          endpointClass: "supabase-direct",
          port: 5432,
          hasPgBouncerParam: false,
          prepare: true,
        },
      },
      {
        label:
          "Supabase direct (:5432), matching override + prepare=false allowed",
        url: directDb,
        env: { BILLY_DB_POOL_MODE: "direct", BILLY_DB_PREPARE: "false" },
        expected: {
          mode: "direct",
          endpointClass: "supabase-direct",
          port: 5432,
          hasPgBouncerParam: false,
          prepare: false,
        },
      },
      {
        label: "Local direct (:5432), auto",
        url: localDb,
        env: {},
        expected: {
          mode: "direct",
          endpointClass: "local",
          port: 5432,
          hasPgBouncerParam: false,
          prepare: true,
        },
      },
      {
        label:
          "Local PgBouncer custom port (:6432), explicit transaction override",
        url: localPgBouncer,
        env: { BILLY_DB_POOL_MODE: "transaction" },
        expected: {
          mode: "transaction",
          endpointClass: "local",
          port: 6432,
          hasPgBouncerParam: false,
          prepare: false,
        },
      },
      {
        label:
          "Local PgBouncer custom port (:6432?pgbouncer=true), auto transaction",
        url: `${localPgBouncer}?pgbouncer=true`,
        env: {},
        expected: {
          mode: "transaction",
          endpointClass: "local",
          port: 6432,
          hasPgBouncerParam: true,
          prepare: false,
        },
      },
      {
        label:
          "External non-Supabase endpoint (:5432), explicit session override",
        url: externalDb,
        env: { BILLY_DB_POOL_MODE: "session" },
        expected: {
          mode: "session",
          endpointClass: "external",
          port: 5432,
          hasPgBouncerParam: false,
          prepare: true,
        },
      },
    ])("accepts valid configuration: $label", ({ url, env, expected }) => {
      const info = classifyDatabaseUrl(url, env);
      const opts = connectionOptions(url, env);
      expect(info).toEqual({
        mode: expected.mode,
        endpointClass: expected.endpointClass,
        port: expected.port,
        hasPgBouncerParam: expected.hasPgBouncerParam,
      });
      expect(opts.prepare).toBe(expected.prepare);
    });

    it.each([
      {
        label:
          "Supabase transaction pooler (:6543) + BILLY_DB_POOL_MODE=session",
        url: txPooler,
        env: { BILLY_DB_POOL_MODE: "session" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=session/,
      },
      {
        label:
          "Supabase transaction pooler (:6543) + BILLY_DB_POOL_MODE=direct",
        url: txPooler,
        env: { BILLY_DB_POOL_MODE: "direct" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=direct/,
      },
      {
        label: "Supabase transaction pooler (:6543) + ?pgbouncer=false",
        url: `${txPooler}?pgbouncer=false`,
        env: {},
        pattern: /cannot set pgbouncer=false/,
      },
      {
        label: "Supabase transaction pooler (:6543) + BILLY_DB_PREPARE=true",
        url: txPooler,
        env: { BILLY_DB_PREPARE: "true" },
        pattern: /Contradictory BILLY_DB_PREPARE=true/,
      },
      {
        label:
          "Supabase session pooler (:5432) + BILLY_DB_POOL_MODE=transaction",
        url: sessionPooler,
        env: { BILLY_DB_POOL_MODE: "transaction" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=transaction/,
      },
      {
        label: "Supabase session pooler (:5432) + BILLY_DB_POOL_MODE=direct",
        url: sessionPooler,
        env: { BILLY_DB_POOL_MODE: "direct" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=direct/,
      },
      {
        label: "Supabase session pooler (:5432) + ?pgbouncer=true",
        url: `${sessionPooler}?pgbouncer=true`,
        env: {},
        pattern: /cannot set pgbouncer=true/,
      },
      {
        label: "Supabase pooler unsupported port (:6432)",
        url: sessionPooler.replace(":5432", ":6432"),
        env: {},
        pattern: /Unsupported supabase-pooler port 6432/,
      },
      {
        label: "Supabase direct (:5432) + BILLY_DB_POOL_MODE=transaction",
        url: directDb,
        env: { BILLY_DB_POOL_MODE: "transaction" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=transaction/,
      },
      {
        label: "Supabase direct (:5432) + BILLY_DB_POOL_MODE=session",
        url: directDb,
        env: { BILLY_DB_POOL_MODE: "session" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=session/,
      },
      {
        label: "Supabase direct (:5432) + ?pgbouncer=true",
        url: `${directDb}?pgbouncer=true`,
        env: {},
        pattern: /do not support pgbouncer=true/,
      },
      {
        label: "Supabase direct on wrong port (:6543)",
        url: directDb.replace(":5432", ":6543"),
        env: {},
        pattern: /Unsupported supabase-direct port 6543/,
      },
      {
        label:
          "Local endpoint with ?pgbouncer=true + BILLY_DB_POOL_MODE=session",
        url: `${localPgBouncer}?pgbouncer=true`,
        env: { BILLY_DB_POOL_MODE: "session" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=session/,
      },
      {
        label: "Local endpoint on :6543 + BILLY_DB_POOL_MODE=direct",
        url: localDb.replace(":5432", ":6543"),
        env: { BILLY_DB_POOL_MODE: "direct" },
        pattern: /Contradictory BILLY_DB_POOL_MODE=direct/,
      },
      {
        label: "Invalid pgbouncer param value",
        url: `${localDb}?pgbouncer=maybe`,
        env: {},
        pattern: /Invalid pgbouncer query parameter/,
      },
      {
        label: "Invalid BILLY_DB_POOL_MODE value",
        url: txPooler,
        env: { BILLY_DB_POOL_MODE: "invalid" },
        pattern: /BILLY_DB_POOL_MODE/,
      },
      {
        label: "Invalid BILLY_DB_PREPARE value",
        url: sessionPooler,
        env: { BILLY_DB_PREPARE: "yes" },
        pattern: /BILLY_DB_PREPARE/,
      },
      {
        label: "Malformed URL",
        url: "not-a-url",
        env: {},
        pattern: /Invalid PostgreSQL connection URL/,
      },
      {
        label: "Non-postgres protocol",
        url: "https://example.com/postgres",
        env: {},
        pattern: /postgres:\/\//,
      },
    ])(
      "fails closed without leaking secrets: $label",
      ({ url, env, pattern }) => {
        let thrown: Error | null = null;
        try {
          connectionOptions(url, env);
        } catch (e) {
          thrown = e as Error;
        }
        expect(thrown).toBeInstanceOf(Error);
        expect(thrown!.message).toMatch(pattern);
        expect(thrown!.message).not.toContain("secretPass123");
        expect(thrown!.message).not.toContain("projref");
        expect(thrown!.message).not.toContain("aws-0-ap-southeast-1");
      },
    );
  });

  it("strips non-PostgreSQL pooler hint params before passing URL to postgres.js", () => {
    const raw =
      "postgresql://postgres.ref:pw@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require";
    const sanitized = sanitizeDatabaseUrl(raw);
    const parsed = new URL(sanitized);
    expect(parsed.searchParams.has("pgbouncer")).toBe(false);
    expect(parsed.searchParams.has("connection_limit")).toBe(false);
    expect(parsed.searchParams.get("sslmode")).toBe("require");
  });

  it("applies exact candidate serverless defaults (max 1, idle 5s, lifetime 300s, connect 10s, fetch_types false)", () => {
    expect(isServerlessRuntime({})).toBe(false);
    expect(isServerlessRuntime({ NETLIFY: "true" })).toBe(true);
    expect(
      isServerlessRuntime({
        AWS_LAMBDA_FUNCTION_NAME: "___netlify-server-handler",
      }),
    ).toBe(true);

    expect(connectionOptions(txPooler, { NETLIFY: "true" })).toEqual({
      max: 1,
      idle_timeout: 5,
      connect_timeout: 10,
      max_lifetime: 300,
      prepare: false,
      fetch_types: false,
    });

    // Respects explicit bounded overrides while capping serverless max at 10.
    expect(
      connectionOptions(txPooler, {
        NETLIFY: "true",
        BILLY_DB_POOL: "2",
        BILLY_DB_IDLE_SECONDS: "8",
      }),
    ).toMatchObject({ max: 2, idle_timeout: 8, prepare: false });
    expect(
      connectionOptions(txPooler, {
        NETLIFY: "true",
        BILLY_DB_POOL: "15",
      }),
    ).toMatchObject({ max: 1 });
  });

  it("emits sanitized diagnostics and error strings without leaking URLs or credentials", () => {
    const diag = databaseDiagnostics({
      SUPABASE_DATABASE_URL: txPooler,
      NETLIFY: "true",
    });
    expect(diag).toEqual({
      initialized: false,
      envVar: "SUPABASE_DATABASE_URL",
      mode: "transaction",
      endpointClass: "supabase-pooler",
      port: 6543,
      prepare: false,
      fetchTypes: false,
      serverless: true,
      max: 1,
      idleTimeout: 5,
      maxLifetime: 300,
      connectTimeout: 10,
    });
    const serialized = JSON.stringify(diag);
    expect(serialized).not.toContain("secretPass123");
    expect(serialized).not.toContain("projref");
    expect(serialized).not.toContain("aws-0-ap-southeast-1");

    const redacted = describeDatabaseError({
      code: "XX000",
      message: `connect failed for ${txPooler} and postgres.projref:secretPass123@aws-0-ap-southeast-1.pooler.supabase.com`,
    });
    expect(redacted).toContain("XX000");
    expect(redacted).toContain("<database-url>");
    expect(redacted).toContain("<redacted-credentials>");
    expect(redacted).not.toContain("secretPass123");
    expect(redacted).not.toContain("projref");
  });

  describe("M-02 maintenance connection boundary and runtime-override independence", () => {
    it("prefers SUPABASE_DIRECT_URL, falls back safely to direct/session SUPABASE_DATABASE_URL, and ignores BILLY_DB_POOL_MODE", () => {
      expect(
        maintenanceDatabaseUrl({
          SUPABASE_DATABASE_URL: txPooler,
          SUPABASE_DIRECT_URL: sessionPooler,
        }),
      ).toEqual({ url: sessionPooler, envVar: "SUPABASE_DIRECT_URL" });

      expect(
        maintenanceDatabaseUrl({
          SUPABASE_DATABASE_URL: sessionPooler,
        }),
      ).toEqual({ url: sessionPooler, envVar: "SUPABASE_DATABASE_URL" });

      expect(() => maintenanceDatabaseUrl({})).toThrow(
        /SUPABASE_DIRECT_URL or SUPABASE_DATABASE_URL/,
      );

      // Runtime BILLY_DB_POOL_MODE=transaction MUST NOT block valid direct/session maintenance URLs.
      const resolvedWithTxRuntime = resolveMaintenanceConnection("db:migrate", {
        SUPABASE_DATABASE_URL: txPooler,
        SUPABASE_DIRECT_URL: sessionPooler,
        BILLY_DB_POOL_MODE: "transaction",
      });
      expect(resolvedWithTxRuntime.envVar).toBe("SUPABASE_DIRECT_URL");
      expect(resolvedWithTxRuntime.info.mode).toBe("session");

      const resolvedLocalWithTxRuntime = resolveMaintenanceConnection(
        "drizzle-kit",
        {
          SUPABASE_DATABASE_URL: localDb,
          BILLY_DB_POOL_MODE: "transaction",
        },
      );
      expect(resolvedLocalWithTxRuntime.info.mode).toBe("direct");

      // classifyMaintenanceUrl ignores runtime env overrides completely.
      expect(classifyMaintenanceUrl(sessionPooler).mode).toBe("session");
      expect(classifyMaintenanceUrl(directDb).mode).toBe("direct");
      expect(classifyMaintenanceUrl(txPooler).mode).toBe("transaction");
    });

    it("never falls back silently to a Transaction Pooler URL and cannot be bypassed via BILLY_DB_POOL_MODE=session", () => {
      for (const op of [
        "drizzle-kit",
        "db:migrate",
        "db:backup",
        "content:import",
        "owner:setup",
      ]) {
        expect(() =>
          resolveMaintenanceConnection(op, {
            SUPABASE_DATABASE_URL: txPooler,
            BILLY_DB_POOL_MODE: "session",
          }),
        ).toThrow(/direct or session PostgreSQL connection/i);

        expect(() =>
          resolveMaintenanceConnection(op, {
            SUPABASE_DATABASE_URL: `${localPgBouncer}?pgbouncer=true`,
            BILLY_DB_POOL_MODE: "direct",
          }),
        ).toThrow(/direct or session PostgreSQL connection/i);
      }

      expect(requireDirectOrSessionUrl(sessionPooler, "db:migrate").mode).toBe(
        "session",
      );
      expect(requireDirectOrSessionUrl(directDb, "db:migrate").mode).toBe(
        "direct",
      );
    });
  });
});
