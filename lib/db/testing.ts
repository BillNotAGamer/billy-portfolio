import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { TEST_SCHEMA } from "./name";

/**
 * Disposable integration-test schemas. A schema is created under a unique name (billy_it_<random>),
 * migrated with the repository's own migration files, marked with a comment, and later dropped —
 * only if its name and its marker prove that a test created it. Nothing else is ever dropped.
 */
const MARKER = "billy integration test";

export function newTestSchemaName() {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = randomBytes(12);
  return `billy_it_${[...bytes].map((b) => alphabet[b % alphabet.length]).join("")}`;
}

async function migrationSql(root: string, schema: string) {
  const journal = JSON.parse(
    await readFile(path.join(root, "drizzle/meta/_journal.json"), "utf8"),
  ) as {
    entries: { tag: string }[];
  };
  const statements: string[] = [];
  for (const { tag } of journal.entries) {
    const text = await readFile(
      path.join(root, "drizzle", `${tag}.sql`),
      "utf8",
    );
    const renamed = text.replace(/(["'])billy\1/g, `$1${schema}$1`);
    statements.push(
      ...renamed
        .split("--> statement-breakpoint")
        .map((s) => s.trim())
        .filter(Boolean),
    );
  }
  return statements;
}

export async function createTestSchema(
  url: string,
  root = process.cwd(),
  name = newTestSchemaName(),
) {
  if (!TEST_SCHEMA.test(name))
    throw new Error("Refusing to create a schema that is not a test schema");
  const { createMaintenanceSql } = await import("./client");
  const sql = createMaintenanceSql(url, {
    applicationName: "billy-test-fixture",
    requireDirectOrSession: "createTestSchema",
  });
  try {
    const statements = await migrationSql(root, name);
    await sql.begin(async (tx) => {
      for (const statement of statements) await tx.unsafe(statement);
      await tx.unsafe(
        `COMMENT ON SCHEMA "${name}" IS '${MARKER} ${new Date().toISOString()}'`,
      );
    });
  } finally {
    await sql.end({ timeout: 5 });
  }
  return name;
}

export async function dropTestSchema(url: string, name: string) {
  if (!TEST_SCHEMA.test(name))
    throw new Error("Refusing to drop a schema that is not a test schema");
  const { createMaintenanceSql } = await import("./client");
  const sql = createMaintenanceSql(url, {
    applicationName: "billy-test-fixture",
    requireDirectOrSession: "dropTestSchema",
  });
  try {
    const [row] =
      await sql`select obj_description(oid, 'pg_namespace') as comment from pg_namespace where nspname = ${name}`;
    if (!row) return "missing";
    if (typeof row.comment !== "string" || !row.comment.startsWith(MARKER))
      throw new Error(
        "Refusing to drop a schema without the integration-test marker",
      );
    await sql.unsafe(`DROP SCHEMA "${name}" CASCADE`);
    return "dropped";
  } finally {
    await sql.end({ timeout: 5 });
  }
}

/** Removes a test folder in ImageKit (files tagged billy-it, then the folder). */
export async function removeTestFolder(privateKey: string, folder: string) {
  if (!/^\/billy-it\/[a-z0-9_-]+$/.test(folder))
    throw new Error("Refusing to remove a non-test folder");
  const auth = "Basic " + Buffer.from(`${privateKey}:`).toString("base64");
  const list = await fetch(
    `https://api.imagekit.io/v1/files?path=${encodeURIComponent(folder)}&limit=1000`,
    { headers: { Authorization: auth } },
  );
  const files = list.ok
    ? ((await list.json()) as { fileId: string; tags: string[] | null }[])
    : [];
  let removed = 0;
  for (const f of files)
    if (f.tags?.includes("billy-it")) {
      await fetch(`https://api.imagekit.io/v1/files/${f.fileId}`, {
        method: "DELETE",
        headers: { Authorization: auth },
      });
      removed++;
    }
  const folderResponse = await fetch("https://api.imagekit.io/v1/folder", {
    method: "DELETE",
    headers: { Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify({ folderPath: folder }),
  });
  return { removed, folder: folderResponse.status };
}
