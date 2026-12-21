import { randomBytes } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { auth } from "../../lib/auth/auth";
import { provisionOwner } from "../../lib/auth/provision";
import { sessionState } from "../../lib/auth/policy";
import {
  archiveWork,
  changedExhibitionSlotIds,
  CmsError,
  createWork,
  getEditable,
  listItems,
  publishItem,
  saveDraft,
} from "../../lib/cms/service";
import { readBundle } from "../../lib/cms/bundle";
import {
  closeDatabase,
  closeMaintenanceDatabase,
  createMaintenanceSql,
  database,
  databaseDiagnostics,
  requireDirectOrSessionUrl,
} from "../../lib/db/client";
import {
  administrator,
  auditEvent,
  authSession,
  contentRelease,
  publication,
  sessionGuard,
} from "../../lib/db/schema";
import { listAssets } from "../../lib/media/service";
import { drafts, galleryId, op, testOwner, workIdBySlug } from "./support";

const owner = { current: null as Awaited<ReturnType<typeof testOwner>> | null };
const originalPoolMode = process.env.BILLY_DB_POOL_MODE;
const originalDbPool = process.env.BILLY_DB_POOL;
const originalIdle = process.env.BILLY_DB_IDLE_SECONDS;

beforeAll(async () => {
  owner.current = await testOwner();
});

afterAll(async () => {
  if (originalPoolMode === undefined) delete process.env.BILLY_DB_POOL_MODE;
  else process.env.BILLY_DB_POOL_MODE = originalPoolMode;
  if (originalDbPool === undefined) delete process.env.BILLY_DB_POOL;
  else process.env.BILLY_DB_POOL = originalDbPool;
  if (originalIdle === undefined) delete process.env.BILLY_DB_IDLE_SECONDS;
  else process.env.BILLY_DB_IDLE_SECONDS = originalIdle;
  await closeMaintenanceDatabase();
  await closeDatabase();
});

describe("database runtime stabilization and transaction-mode compatibility (HOTFIX-01B1)", () => {
  it("reuses one runtime client per process and recovers cleanly after closeDatabase()", async () => {
    const first = database();
    const second = database();
    expect(first).toBe(second);
    const diag = databaseDiagnostics();
    expect(diag.initialized).toBe(true);
    expect(diag.fetchTypes).toBe(false);

    await closeDatabase();
    const third = database();
    expect(third).not.toBe(first);
    const rows = (await third.execute(sql`select 1 as ok`)) as unknown as {
      ok: number;
    }[];
    expect(Number(rows[0].ok)).toBe(1);
  });

  it("creates zero named prepared statements under transaction-mode settings (prepare: false)", async () => {
    if (process.env.BILLY_DB_ROLE) return; // BILLY_DB_ROLE requires direct/session mode by design
    await closeDatabase();
    process.env.BILLY_DB_POOL_MODE = "transaction";
    process.env.BILLY_DB_POOL = "1";
    process.env.BILLY_DB_IDLE_SECONDS = "5";

    const txDb = database();
    const diag = databaseDiagnostics();
    expect(diag.mode).toBe("transaction");
    expect(diag.prepare).toBe(false);
    expect(diag.max).toBe(1);

    // Run repeated representative queries across CMS, media, and read snapshots.
    for (let i = 0; i < 3; i++) {
      const items = await listItems(txDb);
      expect(items.length).toBeGreaterThan(0);
      await listAssets(txDb);
      await readBundle(txDb, "en", "published");
    }

    const prepared = (await txDb.execute(
      sql`select count(*)::int as n from pg_prepared_statements`,
    )) as unknown as { n: number }[];
    expect(Number(prepared[0].n)).toBe(0);

    // Restore default pool mode for subsequent tests.
    await closeDatabase();
    (globalThis as { __billyAuth?: unknown }).__billyAuth = undefined;
    if (originalPoolMode === undefined) delete process.env.BILLY_DB_POOL_MODE;
    else process.env.BILLY_DB_POOL_MODE = originalPoolMode;
    if (originalDbPool === undefined) delete process.env.BILLY_DB_POOL;
    else process.env.BILLY_DB_POOL = originalDbPool;
    if (originalIdle === undefined) delete process.env.BILLY_DB_IDLE_SECONDS;
    else process.env.BILLY_DB_IDLE_SECONDS = originalIdle;
  });

  it("preserves Projects Admin active/archived listings and batched exhibition change detection", async () => {
    const db = database();
    const slug = `hotfix-01b1-${randomBytes(4).toString("hex")}`;
    const workId = await createWork(db, owner.current!, {
      slug,
      title: { en: "Hotfix Active Work", vi: "Dự án Hotfix" },
    });

    // Active listing includes the new work; archived listing excludes it.
    const beforeArchive = await listItems(db);
    const activeWork = beforeArchive.find((i) => i.id === workId);
    expect(activeWork).toBeDefined();
    expect(activeWork!.archivedAt).toBeNull();
    expect(activeWork!.status).toBe("draft-only");

    // Archive and verify active vs archived semantics remain exact.
    await archiveWork(db, owner.current!, workId, true);
    const afterArchive = await listItems(db);
    const archivedWork = afterArchive.find((i) => i.id === workId);
    expect(archivedWork?.archivedAt).toBeInstanceOf(Date);

    // Restore so we leave clean state.
    await archiveWork(db, owner.current!, workId, false);

    // Verify batched exhibition slot-change detection matches single-item semantics.
    const gId = await galleryId();
    const freightId = await workIdBySlug("freight-operations");
    const itemsNow = await listItems(db);
    const galleryItem = itemsNow.find((i) => i.id === gId)!;
    expect(galleryItem.status).toBe("published");
    expect((await changedExhibitionSlotIds(db, [galleryItem])).size).toBe(0);

    // Change a gallery draft slot without publishing and confirm batched check flags it.
    const gDrafts = await drafts(gId);
    const originalSlots = Object.fromEntries(
      galleryItem.draftSlots.map((s) => [s.slot, s.target]),
    );
    await saveDraft(db, owner.current!, {
      itemId: gId,
      expected: gDrafts.expected,
      payloads: gDrafts.payloads,
      slots: { "bay-01": freightId },
    });
    const afterSlotEdit = await listItems(db);
    const galleryAfter = afterSlotEdit.find((i) => i.id === gId)!;
    const changedIds = await changedExhibitionSlotIds(db, [galleryAfter]);
    expect(changedIds.has(gId)).toBe(true);

    // Restore gallery draft slots to original state.
    const gDraftsAfter = await drafts(gId);
    await saveDraft(db, owner.current!, {
      itemId: gId,
      expected: gDraftsAfter.expected,
      payloads: gDraftsAfter.payloads,
      slots: originalSlots,
    });
    const afterRestore = await listItems(db);
    const galleryRestored = afterRestore.find((i) => i.id === gId)!;
    expect((await changedExhibitionSlotIds(db, [galleryRestored])).size).toBe(
      0,
    );

    // Missing ID in getEditable inside read-only transaction still maps to CmsError("not_found").
    await expect(
      getEditable(db, "00000000-0000-4000-8000-000000000000"),
    ).rejects.toMatchObject({ name: "CmsError", code: "not_found" });
  });

  it("rolls back atomic bilingual publication completely on failure and guards concurrent writes", async () => {
    const db = database();
    const slug = `hotfix-rollback-${randomBytes(4).toString("hex")}`;
    const workId = await createWork(db, owner.current!, {
      slug,
      title: { en: "Rollback Test", vi: "Kiểm tra Rollback" },
    });
    const initial = await drafts(workId);

    // Incomplete draft fails validation inside publishItem transaction -> zero releases or pointers.
    await expect(
      publishItem(db, owner.current!, {
        itemId: workId,
        expected: initial.expected,
        operationId: op(),
      }),
    ).rejects.toBeInstanceOf(CmsError);

    const releasesAfterFail = await db
      .select()
      .from(contentRelease)
      .where(eq(contentRelease.itemId, workId));
    const pubsAfterFail = await db
      .select()
      .from(publication)
      .where(eq(publication.itemId, workId));
    expect(releasesAfterFail).toHaveLength(0);
    expect(pubsAfterFail).toHaveLength(0);

    // Stale expected version triggers conflict error (concurrent modification protection).
    await expect(
      saveDraft(db, owner.current!, {
        itemId: workId,
        expected: { en: 99, vi: 99 },
        payloads: initial.payloads,
      }),
    ).rejects.toMatchObject({ name: "CmsError", code: "conflict" });

    // Injected mid-transaction failure after an INSERT rolls back completely (atomicity gate).
    const injectedMarker = `injected-rollback-${randomBytes(4).toString("hex")}`;
    await expect(
      db.transaction(async (tx) => {
        await tx.insert(auditEvent).values({
          actorKind: "system",
          action: "content.published",
          itemId: workId,
          operationId: injectedMarker,
          safeDetail: { injected: true },
        });
        throw new Error("INJECTED_MID_TRANSACTION_FAILURE");
      }),
    ).rejects.toThrow("INJECTED_MID_TRANSACTION_FAILURE");
    const leakedAudit = await db
      .select()
      .from(auditEvent)
      .where(eq(auditEvent.operationId, injectedMarker));
    expect(leakedAudit).toHaveLength(0);
  });

  it("supports Better Auth sign-in, session resolution, session_guard policy, and TOTP under prepare: false", async () => {
    if (process.env.BILLY_DB_ROLE) return;
    await closeDatabase();
    (globalThis as { __billyAuth?: unknown }).__billyAuth = undefined;
    process.env.BILLY_DB_POOL_MODE = "transaction";
    process.env.BILLY_DB_POOL = "1";
    const db = database();

    // Remove synthetic integration owner row (no auth_account) only if no credential account exists,
    // or verify with existing provisioned Better Auth account.
    const existingAdmins = await db.select().from(administrator);
    const email = `owner-${randomBytes(4).toString("hex")}@example.invalid`;
    const password = `Str0ng!Pass-${randomBytes(6).toString("hex")}`;

    // Provision a real Better Auth owner when testOwner() created a bare row without credentials:
    // keep this strictly isolated by creating a Better Auth user + session directly via internalAdapter
    // when administrator already exists, or full provisionOwner if absent.
    const ctx = await auth().$context;
    let userId: string;
    let loginEmail: string;
    if (existingAdmins.length === 0) {
      await provisionOwner(db, { email, name: "Tx Owner", password });
      const [adm] = await db.select().from(administrator);
      userId = adm.authSubject;
      loginEmail = email;
    } else {
      userId = existingAdmins[0].authSubject;
      const u = await ctx.internalAdapter.findUserById(userId);
      loginEmail = u!.email;
      await ctx.internalAdapter
        .linkAccount({
          userId,
          providerId: "credential",
          accountId: userId,
          password: await ctx.password.hash(password),
        })
        .catch(async () => {
          await ctx.internalAdapter.updatePassword(
            userId,
            await ctx.password.hash(password),
          );
        });
    }

    // 1. Sign in via Better Auth API (runs hooks, rate limit table, session_guard insert).
    const signIn = await auth().api.signInEmail({
      body: { email: loginEmail, password },
      asResponse: true,
    });
    expect(signIn.status).toBe(200);
    const setCookie = signIn.headers.get("set-cookie");
    expect(setCookie).toBeTruthy();

    // 2. Resolve session via Better Auth getSession with cookie header.
    const cookieHeader = setCookie!.split(";")[0];
    const resolved = await auth().api.getSession({
      headers: new Headers({ cookie: cookieHeader }),
    });
    expect(resolved?.user.id).toBe(userId);
    expect(resolved?.session.id).toBeTruthy();

    // 3. Verify session_guard row was created by databaseHooks.session.create.after and policy works.
    const [guard] = await db
      .select()
      .from(sessionGuard)
      .where(eq(sessionGuard.sessionId, resolved!.session.id));
    expect(guard).toBeDefined();
    expect(sessionState(resolved!.session, guard, Date.now())).toBe("active");
    expect(
      sessionState(
        resolved!.session,
        { ...guard, lastSeenAt: new Date(Date.now() - 31 * 60_000) },
        Date.now(),
      ),
    ).toBe("idle");

    // 4. Enable TOTP via Better Auth twoFactor plugin under prepare: false.
    const totp = await auth().api.enableTwoFactor({
      body: { password },
      headers: new Headers({ cookie: cookieHeader }),
    });
    expect("totpURI" in totp).toBe(true);
    if ("totpURI" in totp) {
      expect(totp.totpURI).toContain("otpauth://totp/");
      expect(totp.backupCodes.length).toBeGreaterThanOrEqual(10);
    }

    // 5. Verify step-up freshness update (sessionGuard.steppedUpAt) works under prepare: false.
    const stepUpAt = new Date();
    await db
      .update(sessionGuard)
      .set({ steppedUpAt: stepUpAt })
      .where(eq(sessionGuard.sessionId, resolved!.session.id));
    const [updatedGuard] = await db
      .select()
      .from(sessionGuard)
      .where(eq(sessionGuard.sessionId, resolved!.session.id));
    expect(updatedGuard.steppedUpAt).toBeInstanceOf(Date);

    // 6. Verify audit events recorded and clean up test session/TOTP.
    const audits = await db.select().from(auditEvent);
    expect(audits.some((a) => a.action === "auth.totp_enabled")).toBe(true);
    await db
      .delete(authSession)
      .where(eq(authSession.id, resolved!.session.id));

    await closeDatabase();
    (globalThis as { __billyAuth?: unknown }).__billyAuth = undefined;
    if (originalPoolMode === undefined) delete process.env.BILLY_DB_POOL_MODE;
    else process.env.BILLY_DB_POOL_MODE = originalPoolMode;
    if (originalDbPool === undefined) delete process.env.BILLY_DB_POOL;
    else process.env.BILLY_DB_POOL = originalDbPool;
  });

  it("enforces maintenance connection separation (max 1, blocks transaction-mode DDL)", async () => {
    const maintUrl =
      process.env.SUPABASE_DIRECT_URL || process.env.SUPABASE_DATABASE_URL!;
    const maint = createMaintenanceSql(maintUrl, {
      applicationName: "billy-it-maint-check",
      requireDirectOrSession: "integration-maintenance-check",
    });
    try {
      const [{ ok }] = await maint<{ ok: number }[]>`select 1 as ok`;
      expect(Number(ok)).toBe(1);
    } finally {
      await maint.end({ timeout: 5 });
    }
    const txSimulated = maintUrl.replace(/:(\d+)\//, ":6543/");
    expect(() => requireDirectOrSessionUrl(txSimulated, "db:migrate")).toThrow(
      /direct or session PostgreSQL connection/i,
    );
  });
});
