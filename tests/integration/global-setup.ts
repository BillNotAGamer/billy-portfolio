import { createMaintenanceSql } from "../../lib/db/client";
import { runtimeGrants } from "../../lib/db/runtime-role";
import {
  createTestSchema,
  dropTestSchema,
  removeTestFolder,
} from "../../lib/db/testing";

export type FixtureSetupHooks = {
  /** Optional test-only hook invoked after schema creation and role creation to verify S-05 rollback. */
  afterRoleGrant?: (ctx: {
    schema: string;
    role: string | null;
  }) => Promise<void>;
};

/**
 * Provision one disposable schema (and optional least-privilege runtime role) with
 * exception-safe cleanup (S-05): if any post-schema initialization step fails, only the
 * resources created by this fixture run are dropped, residual cleanup errors are logged,
 * and the original error is rethrown.
 */
export async function provisionTestFixture(
  url: string,
  options: { runtimeRole: boolean; hooks?: FixtureSetupHooks },
) {
  const name = await createTestSchema(url);
  let role: string | null = null;
  try {
    if (options.runtimeRole) {
      role = `billy_it_rt_${name.slice("billy_it_".length)}`;
      const sql = createMaintenanceSql(url, {
        applicationName: "billy-it-role-setup",
        requireDirectOrSession: "integration-role-setup",
      });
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
    }
    if (options.hooks?.afterRoleGrant) {
      await options.hooks.afterRoleGrant({ schema: name, role });
    }
    return { schema: name, role };
  } catch (err) {
    const residual: string[] = [];
    if (role) {
      const sql = createMaintenanceSql(url, {
        applicationName: "billy-it-role-cleanup",
        requireDirectOrSession: "integration-role-cleanup",
      });
      try {
        await sql.unsafe(`DROP OWNED BY "${role}"`).catch(() => undefined);
        await sql.unsafe(`DROP ROLE IF EXISTS "${role}"`);
      } catch (cleanupErr) {
        residual.push(
          `role ${role}: ${cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr)}`,
        );
      } finally {
        await sql.end({ timeout: 5 }).catch(() => undefined);
      }
    }
    try {
      await dropTestSchema(url, name);
    } catch (cleanupErr) {
      residual.push(
        `schema ${name}: ${cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr)}`,
      );
    }
    if (residual.length) {
      console.error(
        `[S-05 cleanup residual] failed to clean fixture resources: ${residual.join("; ")}`,
      );
    }
    throw err;
  }
}

/**
 * One disposable schema and one ImageKit test folder per run; both removed at the end.
 * With BILLY_IT_RUNTIME_ROLE=1 the whole suite also runs as a disposable least-privilege runtime
 * role (lib/db/runtime-role.ts), created for the run and dropped afterwards (Phase 06, D51).
 */
export default async function setup() {
  const url = process.env.SUPABASE_DATABASE_URL;
  const maintenanceUrl = process.env.SUPABASE_DIRECT_URL || url;
  const pgOnly = process.env.BILLY_IT_PG_ONLY === "1";
  const imageKitValid =
    pgOnly ||
    (Boolean(process.env.IMAGEKIT_PRIVATE_KEY) &&
      process.env.IMAGEKIT_PRIVATE_KEY ===
        process.env.BILLY_IT_IMAGEKIT_PRIVATE_KEY);
  if (
    process.env.BILLY_IT_NON_PRODUCTION !== "1" ||
    !url ||
    !maintenanceUrl ||
    url !== process.env.BILLY_IT_DATABASE_URL ||
    !imageKitValid
  ) {
    throw new Error(
      "Use npm run test:integration with dedicated non-production fixtures.",
    );
  }
  const { schema: name, role } = await provisionTestFixture(maintenanceUrl, {
    runtimeRole: process.env.BILLY_IT_RUNTIME_ROLE === "1",
  });
  process.env.BILLY_DB_SCHEMA = name;
  process.env.BILLY_IT_FOLDER = `/billy-it/${name}`;
  console.log(`integration schema: ${name}`);
  if (role) {
    process.env.BILLY_DB_ROLE = role;
    console.log(`runtime role for this run: ${role}`);
  }
  return async () => {
    console.log(`drop ${name}:`, await dropTestSchema(maintenanceUrl, name));
    if (role) {
      const sql = createMaintenanceSql(maintenanceUrl, {
        applicationName: "billy-it-role-teardown",
        requireDirectOrSession: "integration-role-teardown",
      });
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
    if (!pgOnly && process.env.IMAGEKIT_PRIVATE_KEY)
      console.log(
        "test folder:",
        await removeTestFolder(
          process.env.IMAGEKIT_PRIVATE_KEY,
          `/billy-it/${name}`,
        ),
      );
  };
}
