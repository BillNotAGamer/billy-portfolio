import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import { closeDatabase } from "../../lib/db/client";
import { dbSchemaName } from "../../lib/db/name";
import {
  administrator,
  auditEvent,
  contentRelease,
  draftRelation,
  publication,
} from "../../lib/db/schema";
import { readBundle, repositoryBundle } from "../../lib/cms/bundle";
import { importRepositoryContent } from "../../lib/cms/import";
import {
  LOCALES,
  type WorkPayload,
  type GalleryPayload,
  type StudioPayload,
} from "../../lib/cms/payloads";
import {
  CmsError,
  archiveWork,
  createWork,
  deleteUnpublishedWork,
  listItems,
  publishItem,
  revertDraft,
  saveDraft,
  unpublishWork,
} from "../../lib/cms/service";
import { publicMediaUrl, toMuseum } from "../../lib/cms/view";
import {
  SYSTEM,
  db,
  drafts,
  galleryId,
  op,
  signatureId,
  studioId,
  testOwner,
  workIdBySlug,
} from "./support";
import { projectStudioBundle } from "../../lib/studio/evidence";

const strip = (m: ReturnType<typeof toMuseum>) => ({
  ...m,
  works: m.works.map(({ id, ...w }) => (void id, w)),
});

beforeAll(async () => {
  expect(dbSchemaName()).toMatch(/^billy_it_/);
});
afterAll(async () => {
  await closeDatabase();
});

describe("isolation of the schema from Supabase's Data API roles", () => {
  it("grants nothing to anon, authenticated or service_role and enables RLS everywhere", async () => {
    const schema = dbSchemaName();
    const rows = await db().execute(sql`
      select c.relname as name, c.relrowsecurity as rls,
        has_schema_privilege('anon', n.oid, 'USAGE') as anon_usage,
        has_schema_privilege('authenticated', n.oid, 'USAGE') as auth_usage,
        has_table_privilege('anon', c.oid, 'SELECT') as anon_select,
        has_table_privilege('authenticated', c.oid, 'SELECT,INSERT,UPDATE,DELETE') as auth_any,
        has_table_privilege('service_role', c.oid, 'SELECT') as service_select
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = ${schema} and c.relkind = 'r'`);
    expect(rows.length).toBeGreaterThanOrEqual(21);
    for (const r of rows as unknown as Record<string, unknown>[]) {
      expect([
        r.name,
        r.anon_usage,
        r.auth_usage,
        r.anon_select,
        r.auth_any,
        r.service_select,
      ]).toEqual([r.name, false, false, false, false, false]);
      if (r.name !== "__drizzle_migrations")
        expect([r.name, r.rls]).toEqual([r.name, true]);
    }
  });
});

describe("import and publication", () => {
  it("imports the verified content and publishes it unchanged (database round trip)", async () => {
    const report = await importRepositoryContent(db(), SYSTEM);
    expect(report.created).toHaveLength(7);
    expect(report.published).toHaveLength(7);
    for (const locale of LOCALES) {
      const fromDb = toMuseum(
        await readBundle(db(), locale, "published"),
        publicMediaUrl,
      );
      const fromRepo = toMuseum(repositoryBundle(locale), publicMediaUrl);
      expect(strip(fromDb)).toEqual(strip(fromRepo));
    }
  });

  it("is idempotent: a second import changes nothing", async () => {
    const before = await db()
      .select({ n: sql<number>`count(*)::int` })
      .from(contentRelease);
    const report = await importRepositoryContent(db(), SYSTEM);
    expect(report.created).toEqual([]);
    expect(report.published).toEqual([]);
    const after = await db()
      .select({ n: sql<number>`count(*)::int` })
      .from(contentRelease);
    expect(after[0].n).toBe(before[0].n);
  });

  it("allows one administrator only", async () => {
    await testOwner();
    await expect(
      db().execute(
        sql`insert into ${administrator} (auth_subject) values ('someone-else')`,
      ),
    ).rejects.toThrow();
  });
});

describe("drafts never change what visitors see until published", () => {
  it("isolates a draft, then publishes both languages atomically", async () => {
    const owner = await testOwner();
    const id = await workIdBySlug("hospitality-platform");
    const { payloads, expected } = await drafts(id);
    (payloads.en as WorkPayload).text.title = "Hospitality — draft title";
    (payloads.vi as WorkPayload).text.title = "Nhà hàng — tiêu đề nháp";
    const saved = await saveDraft(db(), owner, {
      itemId: id,
      expected,
      payloads,
    });
    const live = await readBundle(db(), "en", "published");
    expect(live.works.find((w) => w.id === id)?.payload.text.title).toBe(
      "Hospitality Brand & Reservation Platform",
    );
    const preview = await readBundle(db(), "en", "draft");
    expect(preview.works.find((w) => w.id === id)?.payload.text.title).toBe(
      "Hospitality — draft title",
    );
    await publishItem(db(), owner, {
      itemId: id,
      expected: saved.versions,
      operationId: op(),
    });
    for (const [locale, title] of [
      ["en", "Hospitality — draft title"],
      ["vi", "Nhà hàng — tiêu đề nháp"],
    ] as const) {
      const after = await readBundle(db(), locale, "published");
      expect(after.works.find((w) => w.id === id)?.payload.text.title).toBe(
        title,
      );
    }
    // Back to the original wording for the rest of the suite.
    const back = await drafts(id);
    (back.payloads.en as WorkPayload).text.title =
      "Hospitality Brand & Reservation Platform";
    (back.payloads.vi as WorkPayload).text.title =
      "Nền tảng Thương hiệu & Đặt bàn";
    const s = await saveDraft(db(), owner, { itemId: id, ...back });
    await publishItem(db(), owner, {
      itemId: id,
      expected: s.versions,
      operationId: op(),
    });
  });

  it("refuses incomplete bilingual content and leaves the release untouched", async () => {
    const owner = await testOwner();
    const id = await workIdBySlug("logistics-client-portal");
    const { payloads, expected } = await drafts(id);
    (payloads.vi as WorkPayload).text.summary = "   ";
    const saved = await saveDraft(db(), owner, {
      itemId: id,
      expected,
      payloads,
    });
    const error = await publishItem(db(), owner, {
      itemId: id,
      expected: saved.versions,
      operationId: op(),
    }).catch((e) => e);
    expect(error).toBeInstanceOf(CmsError);
    expect(error.code).toBe("validation");
    expect(error.issues).toContainEqual(
      expect.objectContaining({ locale: "vi", path: "text.summary" }),
    );
    const live = await readBundle(db(), "vi", "published");
    expect(live.works.find((w) => w.id === id)?.payload.text.summary).not.toBe(
      "   ",
    );
    await revertDraft(db(), owner, { itemId: id, expected: saved.versions });
    const reverted = await drafts(id);
    expect((reverted.payloads.vi as WorkPayload).text.summary.trim()).not.toBe(
      "",
    );
  });

  it("refuses invalid input and mismatched shared fields", async () => {
    const owner = await testOwner();
    const id = await workIdBySlug("freight-operations");
    const { payloads, expected } = await drafts(id);
    const bad = structuredClone(payloads);
    (bad.en as WorkPayload).shared.websiteUrl = "javascript:alert(1)";
    await expect(
      saveDraft(db(), owner, { itemId: id, expected, payloads: bad }),
    ).rejects.toMatchObject({ code: "validation" });
    const mismatch = structuredClone(payloads);
    (mismatch.vi as WorkPayload).shared.year = "2024";
    await expect(
      saveDraft(db(), owner, { itemId: id, expected, payloads: mismatch }),
    ).rejects.toMatchObject({ code: "validation" });
    const injected = structuredClone(payloads) as unknown as Record<
      string,
      Record<string, unknown>
    >;
    injected.en.extra = "<script>";
    await expect(
      saveDraft(db(), owner, {
        itemId: id,
        expected,
        payloads: injected as never,
      }),
    ).rejects.toMatchObject({ code: "validation" });
  });

  it("detects concurrent edits (optimistic versions) and keeps one winner", async () => {
    const owner = await testOwner();
    const id = await workIdBySlug("freight-operations");
    const a = await drafts(id);
    const b = await drafts(id);
    (a.payloads.en as WorkPayload).text.category = "Internal logistics system";
    (b.payloads.en as WorkPayload).text.category = "Internal logistics system";
    const results = await Promise.allSettled([
      saveDraft(db(), owner, { itemId: id, ...a }),
      saveDraft(db(), owner, { itemId: id, ...b }),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const lost = results.find(
      (r) => r.status === "rejected",
    ) as PromiseRejectedResult;
    expect(lost.reason).toMatchObject({ code: "conflict" });
  });

  it("publishes once per request token, even when sent twice at the same time", async () => {
    const owner = await testOwner();
    const id = await workIdBySlug("freight-operations");
    const { expected } = await drafts(id);
    const token = op();
    const before = await db()
      .select()
      .from(contentRelease)
      .where(eq(contentRelease.itemId, id));
    const results = await Promise.allSettled([
      publishItem(db(), owner, { itemId: id, expected, operationId: token }),
      publishItem(db(), owner, { itemId: id, expected, operationId: token }),
    ]);
    expect(results.some((r) => r.status === "fulfilled")).toBe(true);
    const again = await publishItem(db(), owner, {
      itemId: id,
      expected,
      operationId: token,
    });
    const after = await db()
      .select()
      .from(contentRelease)
      .where(eq(contentRelease.itemId, id));
    expect(after.length - before.length).toBe(2); // one release per language, once
    expect(again.releases.en).toBeTruthy();
  });

  it("keeps release history and the audit trail append-only", async () => {
    const cause = (e: unknown) =>
      String((e as { cause?: { message?: string } }).cause?.message);
    const update = await db()
      .execute(
        sql`update ${contentRelease} set release_number = release_number + 100`,
      )
      .catch((e) => e);
    // The owner role meets the trigger; the runtime role (BILLY_IT_RUNTIME_ROLE) has no privilege.
    expect(cause(update)).toMatch(
      /content_release is append-only|permission denied/,
    );
    const remove = await db()
      .execute(sql`delete from ${auditEvent}`)
      .catch((e) => e);
    expect(cause(remove)).toMatch(
      /audit_event is append-only|permission denied/,
    );
    const truncate = await db()
      .execute(sql`truncate ${contentRelease} cascade`)
      .catch((e) => e);
    expect(cause(truncate)).toMatch(/append-only|permission denied/);
  });
});

describe("the Gallery Curator", () => {
  it("rejects duplicates at both the service and the database", async () => {
    const owner = await testOwner();
    const gallery = await galleryId();
    const freight = await workIdBySlug("freight-operations");
    const { payloads, expected } = await drafts(gallery);
    await expect(
      saveDraft(db(), owner, {
        itemId: gallery,
        expected,
        payloads,
        slots: { "bay-01": freight, "bay-02": freight },
      }),
    ).rejects.toMatchObject({ code: "validation" });
    await expect(
      db().insert(draftRelation).values({
        itemId: gallery,
        role: "exhibition_placement",
        slotKey: "bay-08",
        position: 7,
        targetId: freight,
      }),
    ).rejects.toThrow();
    await expect(
      saveDraft(db(), owner, {
        itemId: gallery,
        expected,
        payloads,
        slots: { "bay-09": freight },
      }),
    ).rejects.toMatchObject({ code: "validation" });
  });

  it("applies a reorder atomically and publishes it", async () => {
    const owner = await testOwner();
    const gallery = await galleryId();
    const [freight, hospitality, portal] = await Promise.all(
      [
        "freight-operations",
        "hospitality-platform",
        "logistics-client-portal",
      ].map(workIdBySlug),
    );
    const { payloads, expected } = await drafts(gallery);
    (payloads.en as GalleryPayload).text.intro =
      "Walk the corridor, or step up to a work.";
    const saved = await saveDraft(db(), owner, {
      itemId: gallery,
      expected,
      payloads,
      slots: { "bay-02": portal, "bay-03": freight, "bay-06": hospitality },
    });
    const live = await readBundle(db(), "en", "published");
    expect(live.gallery?.slots["bay-01"]).toBe(freight); // unchanged until published
    await publishItem(db(), owner, {
      itemId: gallery,
      expected: saved.versions,
      operationId: op(),
    });
    for (const locale of LOCALES) {
      const view = toMuseum(
        await readBundle(db(), locale, "published"),
        publicMediaUrl,
      );
      expect(view.gallery.bays.map((b) => b.slug)).toEqual([
        null,
        "logistics-client-portal",
        "freight-operations",
        null,
        null,
        "hospitality-platform",
        null,
        null,
      ]);
    }
  });

  it("will not publish a placement of an unpublished project", async () => {
    const owner = await testOwner();
    const gallery = await galleryId();
    const fresh = await createWork(db(), owner, {
      slug: "integration-draft-work",
      title: { en: "Draft work", vi: "Dự án nháp" },
    });
    const { payloads, expected } = await drafts(gallery);
    const current = (await readBundle(db(), "en", "draft")).gallery!.slots;
    const saved = await saveDraft(db(), owner, {
      itemId: gallery,
      expected,
      payloads,
      slots: { ...current, "bay-08": fresh },
    });
    await expect(
      publishItem(db(), owner, {
        itemId: gallery,
        expected: saved.versions,
        operationId: op(),
      }),
    ).rejects.toMatchObject({ code: "validation" });
    // A draft placement never reaches visitors.
    const view = toMuseum(
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    expect(view.gallery.bays[7].slug).toBeNull();
    const again = await drafts(gallery);
    await saveDraft(db(), owner, { itemId: gallery, ...again, slots: current });
    await deleteUnpublishedWork(db(), owner, fresh);
  });
});

describe("unpublishing", () => {
  it("withdraws a work and its gallery position consistently, without resurrection on republish", async () => {
    const owner = await testOwner();
    const gallery = await galleryId();
    const portal = await workIdBySlug("logistics-client-portal");
    // The Grand Hall exhibits it, so it must be replaced there first.
    await expect(
      unpublishWork(db(), owner, { itemId: portal, operationId: op() }),
    ).rejects.toMatchObject({ code: "blocked" });
    // A project that is only in the Gallery Wing can be withdrawn.
    const extra = await createWork(db(), owner, {
      slug: "integration-withdrawn",
      title: { en: "Withdrawn", vi: "Rút lại" },
    });
    const work = await drafts(extra);
    for (const locale of LOCALES) {
      const p = work.payloads[locale] as WorkPayload;
      p.text.category = locale === "en" ? "Test" : "Thử nghiệm";
      p.text.summary =
        locale === "en" ? "Integration fixture." : "Dữ liệu kiểm thử.";
      p.text.detail.context = p.text.summary;
      p.text.detail.capabilities = [
        locale === "en" ? "Fixture capability" : "Năng lực kiểm thử",
      ];
      p.shared.technologies = ["TypeScript"];
    }
    const savedWork = await saveDraft(db(), owner, { itemId: extra, ...work });
    await publishItem(db(), owner, {
      itemId: extra,
      expected: savedWork.versions,
      operationId: op(),
    });
    const g = await drafts(gallery);
    const slots = (await readBundle(db(), "en", "draft")).gallery!.slots;
    const savedGallery = await saveDraft(db(), owner, {
      itemId: gallery,
      ...g,
      slots: { ...slots, "bay-07": extra },
    });
    await publishItem(db(), owner, {
      itemId: gallery,
      expected: savedGallery.versions,
      operationId: op(),
    });
    expect(
      toMuseum(await readBundle(db(), "vi", "published"), publicMediaUrl)
        .gallery.bays[6].slug,
    ).toBe("integration-withdrawn");

    const result = await unpublishWork(db(), owner, {
      itemId: extra,
      operationId: op(),
    });
    expect(result).toEqual({ withdrawnFrom: ["en", "vi"] });
    for (const locale of LOCALES) {
      const view = toMuseum(
        await readBundle(db(), locale, "published"),
        publicMediaUrl,
      );
      expect(view.works.map((w) => w.slug)).not.toContain(
        "integration-withdrawn",
      );
      expect(view.gallery.bays[6].slug).toBeNull();
    }
    expect(
      (await readBundle(db(), "en", "draft")).gallery!.slots["bay-07"],
    ).toBeUndefined();
    // Republishing the work does not bring its old position back.
    const again = await drafts(extra);
    await publishItem(db(), owner, {
      itemId: extra,
      expected: again.expected,
      operationId: op(),
    });
    const view = toMuseum(
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    expect(view.works.map((w) => w.slug)).toContain("integration-withdrawn");
    expect(view.gallery.bays[6].slug).toBeNull();
    // Archive requires it to be unpublished; restore; never deleted once published.
    await expect(archiveWork(db(), owner, extra, true)).rejects.toMatchObject({
      code: "blocked",
    });
    await unpublishWork(db(), owner, { itemId: extra, operationId: op() });
    await archiveWork(db(), owner, extra, true);
    await expect(
      deleteUnpublishedWork(db(), owner, extra),
    ).rejects.toMatchObject({ code: "blocked" });
    const items = await listItems(db());
    expect(items.find((i) => i.id === extra)?.archivedAt).toBeTruthy();
    const pointers = await db()
      .select()
      .from(publication)
      .where(and(eq(publication.itemId, extra)));
    expect(
      pointers.every((p) => p.releaseId === null && p.generation >= 2),
    ).toBe(true);
  });

  it("keeps the Grand Hall's three works required", async () => {
    const owner = await testOwner();
    const signature = await signatureId();
    const { payloads, expected } = await drafts(signature);
    await expect(
      saveDraft(db(), owner, {
        itemId: signature,
        expected,
        payloads,
        slots: { "exhibit-a": await workIdBySlug("freight-operations") },
      }),
    ).rejects.toMatchObject({ code: "validation" });
  });
});

describe("Private Studio CMS (CURATOR-01)", () => {
  it("isolates Studio drafts, publishes EN+VI atomically, and enforces published-only Evidence references", async () => {
    const owner = await testOwner();
    const id = await studioId();
    const original = await drafts(id);
    const enOriginal = (original.payloads.en as StudioPayload).text.invitation
      .headline;

    // 1. Draft edits stay private and appear only in draft preview
    const nextPayloads = {
      en: structuredClone(original.payloads.en) as StudioPayload,
      vi: structuredClone(original.payloads.vi) as StudioPayload,
    };
    nextPayloads.en.text.invitation.headline = "Studio draft headline (EN)";
    nextPayloads.vi.text.invitation.headline = "Tiêu đề bản nháp Studio (VI)";
    const saved = await saveDraft(db(), owner, {
      itemId: id,
      expected: original.expected,
      payloads: nextPayloads,
    });

    const pubBefore = projectStudioBundle(
      "en",
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    expect(pubBefore.copy.invitation.headline).toBe(enOriginal);
    const draftPreview = projectStudioBundle(
      "en",
      await readBundle(db(), "en", "draft"),
      publicMediaUrl,
    );
    expect(draftPreview.copy.invitation.headline).toBe(
      "Studio draft headline (EN)",
    );

    // 2. Publishing updates both EN & VI atomically
    await publishItem(db(), owner, {
      itemId: id,
      expected: saved.versions,
      operationId: op(),
    });
    const pubEn = projectStudioBundle(
      "en",
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    const pubVi = projectStudioBundle(
      "vi",
      await readBundle(db(), "vi", "published"),
      publicMediaUrl,
    );
    expect(pubEn.copy.invitation.headline).toBe("Studio draft headline (EN)");
    expect(pubVi.copy.invitation.headline).toBe("Tiêu đề bản nháp Studio (VI)");

    // 3. Cannot publish a visible Evidence entry referencing an unpublished project
    const unpublishedWorkId = await createWork(db(), owner, {
      slug: "studio-draft-only-work",
      title: { en: "Draft Only Project", vi: "Dự án nháp" },
    });
    const withDraftRef = await drafts(id);
    for (const locale of LOCALES) {
      const p = withDraftRef.payloads[locale] as StudioPayload;
      p.shared.evidence.projects.push({
        workId: unpublishedWorkId,
        visible: true,
        solutions: ["custom-software-platforms"],
        mediaAssetId: null,
      });
    }
    const savedWithDraftRef = await saveDraft(db(), owner, {
      itemId: id,
      expected: withDraftRef.expected,
      payloads: withDraftRef.payloads,
    });
    await expect(
      publishItem(db(), owner, {
        itemId: id,
        expected: savedWithDraftRef.versions,
        operationId: op(),
      }),
    ).rejects.toMatchObject({ code: "validation" });

    // 4. Restoring original Studio payloads succeeds and cleans up unpublished test work
    const cur = await drafts(id);
    const restored = await saveDraft(db(), owner, {
      itemId: id,
      expected: cur.expected,
      payloads: original.payloads,
    });
    await publishItem(db(), owner, {
      itemId: id,
      expected: restored.versions,
      operationId: op(),
    });
    await deleteUnpublishedWork(db(), owner, unpublishedWorkId);
  });
});
