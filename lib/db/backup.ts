import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { gunzipSync, gzipSync } from "node:zlib";
import type postgres from "postgres";
import { createMaintenanceSql } from "./client";
import { TEST_SCHEMA } from "./name";
import { createTestSchema, dropTestSchema } from "./testing";

/**
 * Logical backup of the museum schema and an isolated restore rehearsal (Phase 06, D51).
 *
 * A backup holds every row of every table, serialized by PostgreSQL itself (row_to_json), so the
 * restore (json_populate_recordset) is exact for every column type. Short-lived rows are left out
 * by default — sessions, their guards, verification tokens and rate-limit counters — so a restored
 * database starts with nobody signed in. What remains is still sensitive (password hash, encrypted
 * authenticator secret, private notes): keep backups private, never in the repository.
 *
 * A rehearsal restores a backup into a disposable schema (billy_it_<random>), compares row counts
 * and digests with the backup, reads the published museum from it, and drops it. It never writes to
 * the live schema; restoring over owner data is not something this module can do.
 */
export const EPHEMERAL = [
  "auth_session",
  "session_guard",
  "auth_verification",
  "auth_rate_limit",
  "rate_limit_bucket",
] as const;
const FORMAT = "billy-backup-v1";

/** `digest`: PostgreSQL's md5 of the table's rows as row_to_json text, in a fixed order. */
type Table = { name: string; count: number; digest: string; rows: unknown[] };
export type Backup = {
  format: typeof FORMAT;
  schema: string;
  createdAt: string;
  serverVersion: string;
  migrations: number;
  excluded: string[];
  tables: Table[];
};

const open = (url: string, operation?: string) =>
  createMaintenanceSql(url, {
    applicationName: "billy-backup",
    requireDirectOrSession: operation,
  });
const q = (name: string) => {
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(name)) throw new Error("bad identifier");
  return `"${name}"`;
};

/** Tables of a schema, parents before children (foreign keys). */
async function tablesInOrder(sql: postgres.Sql, schema: string) {
  const tables = (
    await sql<{ name: string }[]>`
      select tablename as name from pg_tables
      where schemaname = ${schema} and tablename <> '__drizzle_migrations' order by 1`
  ).map((r) => r.name);
  const edges = await sql<{ child: string; parent: string }[]>`
    select c.relname as child, p.relname as parent
    from pg_constraint k
    join pg_class c on c.oid = k.conrelid
    join pg_class p on p.oid = k.confrelid
    join pg_namespace n on n.oid = c.relnamespace
    where k.contype = 'f' and n.nspname = ${schema} and c.relname <> p.relname`;
  const order: string[] = [];
  const left = new Set(tables);
  while (left.size) {
    const ready = [...left].filter(
      (t) => !edges.some((e) => e.child === t && left.has(e.parent)),
    );
    if (!ready.length) throw new Error("circular foreign keys");
    for (const t of ready.sort()) {
      order.push(t);
      left.delete(t);
    }
  }
  return order;
}

/** A table's content digest, computed by PostgreSQL the same way for the source and a restore. */
async function digestOf(sql: postgres.Sql, schema: string, table: string) {
  const [row] = await sql.unsafe<{ n: string; d: string }[]>(
    `select count(*)::text as n, md5(coalesce(string_agg(r, E'\\n' order by r), '')) as d
     from (select row_to_json(t)::text as r from ${q(schema)}.${q(table)} t) x`,
  );
  return { count: Number(row.n), digest: row.d };
}

export async function createBackup(
  url: string,
  schema = "billy",
  o: { includeEphemeral?: boolean } = {},
): Promise<Backup> {
  const sql = open(url, "db:backup");
  try {
    return await sql.begin(
      "isolation level repeatable read read only",
      async (tx) => {
        const [{ v }] = await tx<
          { v: string }[]
        >`select current_setting('server_version') as v`;
        const order = await tablesInOrder(
          tx as unknown as postgres.Sql,
          schema,
        );
        const migrations = Number(
          (
            await tx
              .unsafe<{ n: string }[]>(
                `select count(*)::text as n from ${q(schema)}."__drizzle_migrations"`,
              )
              .catch(() => [{ n: "0" }])
          )[0].n,
        );
        const excluded: string[] = o.includeEphemeral ? [] : [...EPHEMERAL];
        const tables: Table[] = [];
        for (const name of order) {
          if (excluded.includes(name)) continue;
          const [{ rows }] = await tx.unsafe<{ rows: unknown[] }[]>(
            `select coalesce(json_agg(row_to_json(t)), '[]'::json) as rows from ${q(schema)}.${q(name)} t`,
          );
          const d = await digestOf(tx as unknown as postgres.Sql, schema, name);
          tables.push({ name, rows, ...d });
        }
        return {
          format: FORMAT,
          schema,
          createdAt: new Date().toISOString(),
          serverVersion: v,
          migrations,
          excluded,
          tables,
        };
      },
    );
  } finally {
    await sql.end({ timeout: 5 });
  }
}

export async function writeBackup(file: string, backup: Backup) {
  const bytes = gzipSync(Buffer.from(JSON.stringify(backup)), { level: 9 });
  await writeFile(file, bytes, { mode: 0o600 });
  return {
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
}
export async function readBackup(file: string): Promise<Backup> {
  const backup = JSON.parse(gunzipSync(await readFile(file)).toString("utf8"));
  if (backup.format !== FORMAT) throw new Error("not a museum backup");
  return backup;
}

/** Restores into a NEW disposable schema only, verifies it, and drops it (unless `keep`). */
export async function rehearseRestore(
  url: string,
  backup: Backup,
  o: { keep?: boolean; check?: (schema: string) => Promise<unknown> } = {},
) {
  const schema = await createTestSchema(url);
  if (!TEST_SCHEMA.test(schema)) throw new Error("not a disposable schema");
  const sql = open(url, "db:restore-rehearsal");
  const report: {
    schema: string;
    tables: { name: string; rows: number; match: boolean }[];
    check?: unknown;
    dropped?: unknown;
  } = { schema, tables: [] };
  try {
    await sql.begin(async (tx) => {
      for (const t of backup.tables)
        if (t.rows.length)
          await tx.unsafe(
            `insert into ${q(schema)}.${q(t.name)} select * from json_populate_recordset(null::${q(schema)}.${q(t.name)}, $1::text::json)`,
            [JSON.stringify(t.rows)],
          );
    });
    for (const t of backup.tables) {
      const d = await digestOf(sql, schema, t.name);
      report.tables.push({
        name: t.name,
        rows: d.count,
        match: d.count === t.count && d.digest === t.digest,
      });
    }
    if (o.check) report.check = await o.check(schema);
  } finally {
    await sql.end({ timeout: 5 });
    if (!o.keep) report.dropped = await dropTestSchema(url, schema);
  }
  return report;
}
