import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "./support";

/**
 * The least-privilege runtime role (lib/db/runtime-role.ts), verified in isolation: these run when
 * the suite acts as a disposable runtime role (BILLY_IT_RUNTIME_ROLE=1), and the rest of the suite
 * then proves that the application works with exactly these privileges.
 */
const role = process.env.BILLY_DB_ROLE;
const schema = process.env.BILLY_DB_SCHEMA!;
const refused = async (statement: string) => {
  const e = await db()
    .execute(sql.raw(statement))
    .then(() => null)
    .catch((e) => e);
  return String((e as { cause?: { message?: string } })?.cause?.message ?? e);
};

describe.runIf(role)("the runtime role", () => {
  it("acts as the runtime role, not as the schema owner", async () => {
    const [row] = (await db().execute(
      sql`select current_user as who`,
    )) as unknown as { who: string }[];
    expect(row.who).toBe(role);
  });
  it("cannot change the schema", async () => {
    for (const statement of [
      `create table "${schema}".intruder (id int)`,
      `alter table "${schema}".content_item add column intruder int`,
      `drop table "${schema}".work_slug`,
      `truncate "${schema}".content_draft`,
      `create policy intruder on "${schema}".content_item for select using (true)`,
    ])
      expect(await refused(statement)).toMatch(
        /permission denied|must be owner/,
      );
  });
  it("can only add to the history, never change it", async () => {
    for (const table of ["content_release", "audit_event", "operation_receipt"])
      expect(await refused(`delete from "${schema}"."${table}"`)).toMatch(
        /permission denied/,
      );
  });
});
