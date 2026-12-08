import postgres from "postgres";
import { runtimeGrants } from "../../lib/db/runtime-role";
import {
  createTestSchema,
  dropTestSchema,
  removeTestFolder,
} from "../../lib/db/testing";

/**
 * One disposable schema and one ImageKit test folder per run; both removed at the end.
 * With BILLY_IT_RUNTIME_ROLE=1 the whole suite also runs as a disposable least-privilege runtime
 * role (lib/db/runtime-role.ts), created for the run and dropped afterwards (Phase 06, D51).
 */
export default async function setup() {
  const url = process.env.SUPABASE_DATABASE_URL;
  if (
    process.env.BILLY_IT_NON_PRODUCTION !== "1" ||
    !url ||
    url !== process.env.BILLY_IT_DATABASE_URL ||
    !process.env.IMAGEKIT_PRIVATE_KEY ||
    process.env.IMAGEKIT_PRIVATE_KEY !==
      process.env.BILLY_IT_IMAGEKIT_PRIVATE_KEY
  ) {
    throw new Error(
      "Use npm run test:integration with dedicated non-production fixtures.",
    );
  }
  const name = await createTestSchema(url);
  process.env.BILLY_DB_SCHEMA = name;
  process.env.BILLY_IT_FOLDER = `/billy-it/${name}`;
  console.log(`integration schema: ${name}`);
  let role: string | null = null;
  if (process.env.BILLY_IT_RUNTIME_ROLE === "1") {
    role = `billy_it_rt_${name.slice("billy_it_".length)}`;
    const sql = postgres(url, { max: 1, ssl: "require", onnotice: () => {} });
    try {
      const [{ v }] = await sql<
        { v: string }[]
      >`select current_setting('server_version_num')::int as v`;
      await sql.begin(async (tx) => {
        await tx.unsafe(`CREATE ROLE "${role}" NOLOGIN NOINHERIT`);
        await tx.unsafe(
          Number(v) >= 160000
            ? `GRANT "${role}" TO CURRENT_USER WITH SET TRUE, INHERIT TRUE`
            : `GRANT "${role}" TO CURRENT_USER`,
        );
        for (const statement of runtimeGrants(name, role!))
          await tx.unsafe(statement);
      });
    } finally {
      await sql.end({ timeout: 5 });
    }
    process.env.BILLY_DB_ROLE = role;
    console.log(`runtime role for this run: ${role}`);
  }
  return async () => {
    console.log(`drop ${name}:`, await dropTestSchema(url, name));
    if (role) {
      const sql = postgres(url, { max: 1, ssl: "require", onnotice: () => {} });
      try {
        // Its grants and policies went with the schema; nothing else was ever granted to it.
        await sql.unsafe(`DROP OWNED BY "${role}"`).catch(() => undefined);
        await sql.unsafe(`DROP ROLE "${role}"`);
        const left = await sql`select 1 from pg_roles where rolname = ${role}`;
        console.log(
          `drop role ${role}:`,
          left.length ? "STILL PRESENT" : "dropped",
        );
      } finally {
        await sql.end({ timeout: 5 });
      }
    }
    if (process.env.IMAGEKIT_PRIVATE_KEY)
      console.log(
        "test folder:",
        await removeTestFolder(
          process.env.IMAGEKIT_PRIVATE_KEY,
          `/billy-it/${name}`,
        ),
      );
  };
}
