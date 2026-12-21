/**
 * Database operations for the museum schema (structure only; never prints values or credentials):
 *
 *   npm run db:inspect    read-only: what exists in the target database
 *   npm run db:migrate    apply pending migrations from drizzle/ (non-destructive)
 *   npm run db:verify     read-only: isolation from Supabase's Data API roles, RLS, append-only triggers
 *   npm run db:runtime-role        print the least-privilege runtime role's SQL (nothing is executed)
 *   npm run db:backup -- <file>    read-only: logical backup of the schema to a private file
 *   npm run db:restore-rehearsal [-- <file>]
 *                                  restore a backup (or a fresh one) into a disposable schema,
 *                                  verify it, read the published museum from it, drop it
 *
 * Migrations stop when the schema holds objects that the migration history does not explain.
 */
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import {
  closeDatabase,
  closeMaintenanceDatabase,
  database,
  describeDatabaseError,
  maintenanceDatabase,
  resolveMaintenanceConnection,
} from "../lib/db/client";
import { spawnSync } from "node:child_process";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  createBackup,
  readBackup,
  rehearseRestore,
  writeBackup,
} from "../lib/db/backup";
import { TEST_SCHEMA, dbSchemaName } from "../lib/db/name";
import { runtimeRolePlan } from "../lib/db/runtime-role";

type Row = Record<string, unknown>;
const rows = async (query: ReturnType<typeof sql>) =>
  (await maintenanceDatabase().execute(query)) as unknown as Row[];

async function inspect() {
  const schema = dbSchemaName();
  const [who] = await rows(
    sql`select current_user as role, current_setting('server_version') as version, (select ssl from pg_stat_ssl where pid = pg_backend_pid()) as tls`,
  );
  console.log(
    `connected: role ${who.role}, PostgreSQL ${who.version}, TLS ${who.tls}`,
  );
  const tables = await rows(
    sql`select tablename from pg_tables where schemaname = ${schema} order by 1`,
  );
  const applied = tables.some((t) => t.tablename === "__drizzle_migrations")
    ? await rows(
        sql.raw(
          `select id, hash, created_at from "${schema}"."__drizzle_migrations" order by id`,
        ),
      )
    : [];
  console.log(
    `schema "${schema}": ${tables.length} tables; ${applied.length} migrations applied`,
  );
  if (tables.length)
    console.log("  " + tables.map((t) => t.tablename).join(", "));
  return {
    tables: tables.map((t) => String(t.tablename)),
    applied: applied.length,
  };
}

async function verify() {
  const schema = dbSchemaName();
  const result = await rows(sql`
    select c.relname as name, c.relrowsecurity as rls,
      coalesce(has_schema_privilege('anon', n.oid, 'USAGE'), false) as anon_usage,
      coalesce(has_schema_privilege('authenticated', n.oid, 'USAGE'), false) as authenticated_usage,
      coalesce(has_table_privilege('anon', c.oid, 'SELECT'), false) as anon_select,
      coalesce(has_table_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,DELETE'), false) as authenticated_any
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = ${schema} and c.relkind = 'r'`);
  const exposed = result.filter(
    (r) =>
      r.anon_usage ||
      r.authenticated_usage ||
      r.anon_select ||
      r.authenticated_any,
  );
  const withoutRls = result.filter(
    (r) => !r.rls && r.name !== "__drizzle_migrations",
  );
  const triggers = await rows(
    sql`select tgname from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = ${schema} and not t.tgisinternal order by 1`,
  );
  console.log(
    `tables: ${result.length}; exposed to Data API roles: ${exposed.length}; without RLS: ${withoutRls.length}; append-only triggers: ${triggers.length}`,
  );
  if (exposed.length || withoutRls.length) {
    console.log(
      "NOT ISOLATED:",
      [...exposed, ...withoutRls].map((r) => r.name).join(", "),
    );
    process.exitCode = 1;
  }
}

/** Reads the published museum (both languages) from the schema this process is bound to. */
async function readCheck() {
  if (!TEST_SCHEMA.test(dbSchemaName()))
    throw new Error("read-check runs against a disposable schema only");
  const { readBundle } = await import("../lib/cms/bundle");
  const { toMuseum, publicMediaUrl } = await import("../lib/cms/view");
  const out: Record<string, unknown> = {};
  for (const locale of ["en", "vi"] as const) {
    const m = toMuseum(
      await readBundle(database(), locale, "published"),
      publicMediaUrl,
    );
    out[locale] = {
      works: m.works.length,
      signature: m.signature.works.length,
      bays: m.gallery.bays.filter((b) => b.slug).length,
      portrait: !!m.portrait,
      maker: m.profile.maker.name,
    };
  }
  console.log(JSON.stringify(out));
}

async function rehearse(file?: string) {
  const { url } = resolveMaintenanceConnection("db:restore-rehearsal");
  let temp: string | null = null;
  if (!file) {
    // A fresh backup of the live schema (read-only), kept only for the rehearsal.
    temp = path.join(tmpdir(), `billy-rehearsal-${Date.now()}.json.gz`);
    await writeBackup(temp, await createBackup(url, dbSchemaName()));
    file = temp;
  }
  try {
    const backup = await readBackup(file);
    const report = await rehearseRestore(url, backup, {
      check: async (schema) => {
        const child = spawnSync(
          process.execPath,
          [...process.execArgv, process.argv[1], "read-check"],
          {
            env: { ...process.env, BILLY_DB_SCHEMA: schema },
            encoding: "utf8",
          },
        );
        if (child.status !== 0)
          throw new Error("published read failed: " + child.stderr.slice(-400));
        return JSON.parse(child.stdout.trim().split("\n").pop()!);
      },
    });
    const bad = report.tables.filter((t) => !t.match);
    console.log(
      JSON.stringify(
        {
          backup: {
            createdAt: backup.createdAt,
            tables: backup.tables.length,
            rows: backup.tables.reduce((n, t) => n + t.count, 0),
            excluded: backup.excluded,
          },
          restoredInto: report.schema,
          tablesMatching: `${report.tables.length - bad.length}/${report.tables.length}`,
          mismatches: bad.map((t) => t.name),
          publishedRead: report.check,
          disposableSchema: report.dropped,
        },
        null,
        2,
      ),
    );
    if (bad.length) process.exitCode = 1;
  } finally {
    if (temp) await rm(temp, { force: true });
  }
}

async function main() {
  const command = process.argv[2];
  if (command === "runtime-role")
    return void console.log(runtimeRolePlan(dbSchemaName()));
  if (command === "backup") {
    const file = process.argv[3];
    if (!file || path.resolve(file).startsWith(path.resolve(".")))
      throw new Error(
        "Give a path outside the repository, e.g. ../_billy_backups/billy-YYYYMMDD.json.gz",
      );
    const { url } = resolveMaintenanceConnection("db:backup");
    const backup = await createBackup(url, dbSchemaName());
    const written = await writeBackup(file, backup);
    return void console.log(
      JSON.stringify({
        file,
        ...written,
        tables: backup.tables.length,
        rows: backup.tables.reduce((n, t) => n + t.count, 0),
        excluded: backup.excluded,
      }),
    );
  }
  if (command === "restore-rehearsal") return rehearse(process.argv[3]);
  if (command === "read-check") return readCheck();
  if (command === "inspect") return void (await inspect());
  if (command === "verify") return verify();
  if (command === "migrate") {
    const db = maintenanceDatabase({ requireDirectOrSession: "db:migrate" });
    const state = await inspect();
    if (state.tables.length && !state.tables.includes("__drizzle_migrations")) {
      console.log(
        "The schema already holds tables that no migration history explains. Stopping without changes.",
      );
      process.exitCode = 1;
      return;
    }
    await migrate(db, {
      migrationsFolder: "drizzle",
      migrationsSchema: dbSchemaName(),
      migrationsTable: "__drizzle_migrations",
    });
    const after = await inspect();
    console.log(`migrations now applied: ${after.applied}`);
    await verify();
    return;
  }
  console.log(
    "Usage: db.ts inspect | migrate | verify | runtime-role | backup <file> | restore-rehearsal [file]",
  );
  process.exitCode = 2;
}

main()
  .catch((e) => {
    console.error("Failed:", describeDatabaseError(e));
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMaintenanceDatabase();
    await closeDatabase();
  });
