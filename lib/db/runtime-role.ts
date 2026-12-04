/**
 * Least-privilege runtime access (Phase 06, D51), separate from the migration role.
 *
 * Migrations, imports and recovery keep using the schema's owner (Supabase's `postgres`). The
 * deployed application can instead log in as a runtime role that may only read and write rows:
 *
 * - USAGE on the schema; no CREATE, so no DDL of any kind;
 * - SELECT, INSERT, UPDATE, DELETE on the working tables;
 * - SELECT, INSERT only on the append-only history (releases, their relations and media, the
 *   audit trail, operation receipts) — the database triggers refuse changes there for everyone;
 * - no TRUNCATE, REFERENCES or TRIGGER;
 * - one row-level-security policy per table for this role only. Row-level security stays on with
 *   no policy for anyone else, so Supabase's Data API roles (anon, authenticated, service_role)
 *   still see nothing.
 *
 * The statements are idempotent: run them again after every migration that adds a table.
 * `npm run db:runtime-role` prints them for the live schema; the integration suite can run as a
 * disposable role with exactly these privileges (BILLY_IT_RUNTIME_ROLE=1).
 */
export const APPEND_ONLY = [
  "content_release",
  "release_relation",
  "release_media",
  "audit_event",
  "operation_receipt",
] as const;

export const RUNTIME_ROLE = /^billy_[a-z0-9_]{1,50}$/;
const ident = (name: string) => {
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(name))
    throw new Error(`invalid identifier: ${name}`);
  return `"${name}"`;
};

/** Grants and policies giving `role` runtime access to every table of `schema`. */
export function runtimeGrants(schema: string, role: string): string[] {
  if (!RUNTIME_ROLE.test(role)) throw new Error("invalid runtime role name");
  const s = ident(schema),
    r = ident(role);
  const appendOnly = APPEND_ONLY.map((t) => `'${t}'`).join(", ");
  return [
    `GRANT USAGE ON SCHEMA ${s} TO ${r}`,
    `REVOKE CREATE ON SCHEMA ${s} FROM ${r}`,
    `REVOKE ALL ON ALL TABLES IN SCHEMA ${s} FROM ${r}`,
    `DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = '${schema}' LOOP
    IF t.tablename IN (${appendOnly}) THEN
      EXECUTE format('GRANT SELECT, INSERT ON %I.%I TO %I', '${schema}', t.tablename, '${role}');
    ELSE
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I.%I TO %I', '${schema}', t.tablename, '${role}');
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = '${schema}' AND tablename = t.tablename AND policyname = 'runtime_access'
    ) THEN
      EXECUTE format(
        'CREATE POLICY runtime_access ON %I.%I FOR ALL TO %I USING (true) WITH CHECK (true)',
        '${schema}', t.tablename, '${role}');
    END IF;
  END LOOP;
END $$`,
  ];
}

/**
 * The whole procedure for the live schema, for the owner to run in Supabase's SQL editor (or with
 * psql) as the schema owner. The password is chosen by the owner and never written here.
 */
export function runtimeRolePlan(schema = "billy", role = "billy_runtime") {
  return [
    `-- 1. The login role (choose a long random password; store it only in the host's settings).`,
    `CREATE ROLE ${ident(role)} LOGIN PASSWORD '<choose a password>' NOINHERIT NOCREATEDB NOCREATEROLE NOREPLICATION;`,
    `-- 2. Its access (idempotent; run again after every migration that adds a table).`,
    ...runtimeGrants(schema, role).map((s) => s + ";"),
    `-- 3. Connect the application with it: SUPABASE_DATABASE_URL = the session pooler address with`,
    `--    user ${role}.<project-ref> and that password (docs/operations/DEPLOYMENT_NETLIFY.md).`,
    `--    Migrations, imports and recovery keep using the postgres role from your own machine.`,
  ].join("\n");
}
