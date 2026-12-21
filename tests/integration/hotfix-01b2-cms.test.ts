import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";
import { workDrafts } from "../../lib/cms/admin-data";
import { readBundle } from "../../lib/cms/bundle";
import {
  CmsError,
  getEditable,
  listItems,
  publishItem,
  saveDraft,
} from "../../lib/cms/service";
import { database } from "../../lib/db/client";
import { resolveMaintenanceConnection } from "../../lib/db/connection-config";
import { dbSchemaName } from "../../lib/db/name";
import { contentDraft, contentItem, workSlug } from "../../lib/db/schema";
import { op, testOwner, workIdBySlug } from "./support";

describe("HOTFIX-01B2 CMS integration: APP-02 contract, APP-03 isolation & APP-06 boundaries", () => {
  const cleanupItemIds: string[] = [];

  afterAll(async () => {
    const db = database();
    for (const id of cleanupItemIds) {
      await db.delete(workSlug).where(eq(workSlug.itemId, id));
      await db.delete(contentDraft).where(eq(contentDraft.itemId, id));
      await db.delete(contentItem).where(eq(contentItem.id, id));
    }
  });

  it("publishes 3-layer Freight atomically, rejects invalid cross-section mutations without altering live releases, and restores 4-layer baseline", async () => {
    const db = database();
    const actor = await testOwner();
    const freightId = await workIdBySlug("freight-operations");
    const original = await getEditable(db, freightId);
    expect(original.ok).toBe(true);
    expect(original.dataIssue).toBeNull();
    if (
      !original.ok ||
      original.payloads.en.kind !== "work" ||
      original.payloads.vi.kind !== "work"
    ) {
      throw new Error("expected valid work payloads on freight-operations");
    }

    const enOriginal = structuredClone(original.payloads.en);
    const viOriginal = structuredClone(original.payloads.vi);
    const en3 = structuredClone(enOriginal);
    const vi3 = structuredClone(viOriginal);
    if (
      en3.text.caseStudy?.interaction.kind !== "cross-section" ||
      vi3.text.caseStudy?.interaction.kind !== "cross-section"
    ) {
      throw new Error("expected cross-section on freight-operations");
    }
    en3.text.caseStudy.interaction.layers =
      en3.text.caseStudy.interaction.layers.slice(0, 3);
    vi3.text.caseStudy.interaction.layers =
      vi3.text.caseStudy.interaction.layers.slice(0, 3);

    // 1. Publish legitimate 3-layer Freight Operations atomically
    const saved3 = await saveDraft(db, actor, {
      itemId: freightId,
      expected: original.versions,
      payloads: { en: en3, vi: vi3 },
    });
    const pub3 = await publishItem(db, actor, {
      itemId: freightId,
      expected: saved3.versions,
      operationId: op(),
    });
    expect(pub3.releases.en).toBeTruthy();
    expect(pub3.releases.vi).toBeTruthy();

    const publishedEn = await readBundle(db, "en", "published");
    const pubFreight = publishedEn.works.find(
      (w) => w.slug === "freight-operations",
    );
    expect(pubFreight?.payload.text.caseStudy?.interaction.kind).toBe(
      "cross-section",
    );
    if (
      pubFreight?.payload.text.caseStudy?.interaction.kind === "cross-section"
    ) {
      expect(pubFreight.payload.text.caseStudy.interaction.layers).toHaveLength(
        3,
      );
    }

    // 2. Reject invalid 2-layer + duplicate-lens publication without corrupting live release
    const enBad = structuredClone(en3);
    const viBad = structuredClone(vi3);
    if (
      enBad.text.caseStudy?.interaction.kind === "cross-section" &&
      viBad.text.caseStudy?.interaction.kind === "cross-section"
    ) {
      enBad.text.caseStudy.interaction.layers =
        enBad.text.caseStudy.interaction.layers.slice(0, 2);
      viBad.text.caseStudy.interaction.layers =
        viBad.text.caseStudy.interaction.layers.slice(0, 2);
      enBad.text.caseStudy.interaction.modes[0].id = "system";
    }
    const savedBad = await saveDraft(db, actor, {
      itemId: freightId,
      expected: saved3.versions,
      payloads: { en: enBad, vi: viBad },
    });
    await expect(
      publishItem(db, actor, {
        itemId: freightId,
        expected: savedBad.versions,
        operationId: op(),
      }),
    ).rejects.toBeInstanceOf(CmsError);

    const afterReject = await readBundle(db, "en", "published");
    const stillFreight = afterReject.works.find(
      (w) => w.slug === "freight-operations",
    );
    if (
      stillFreight?.payload.text.caseStudy?.interaction.kind === "cross-section"
    ) {
      expect(
        stillFreight.payload.text.caseStudy.interaction.layers,
      ).toHaveLength(3);
    }

    // 3. Restore original 4-layer Freight Operations so sibling tests see baseline state
    const restored = await saveDraft(db, actor, {
      itemId: freightId,
      expected: savedBad.versions,
      payloads: { en: enOriginal, vi: viOriginal },
    });
    await publishItem(db, actor, {
      itemId: freightId,
      expected: restored.versions,
      operationId: op(),
    });
  }, 60_000);

  it("isolates malformed archived and active Work JSONB drafts in listItems, getEditable, and readBundle without crashing", async () => {
    const db = database();
    const schema = dbSchemaName();
    const maintenanceUrl = resolveMaintenanceConnection(
      "hotfix-01b2-cms.test",
    ).url;
    const sql = postgres(maintenanceUrl, {
      max: 1,
      ssl:
        process.env.BILLY_DB_SSL_NO_VERIFY === "1"
          ? { rejectUnauthorized: false }
          : "require",
    });

    let archivedBadId = "";
    let activeBadId = "";
    try {
      const [archRow] = await sql`
        INSERT INTO ${sql(schema)}.content_item (kind, internal_key, archived_at)
        VALUES ('work', 'it-malformed-archived', now())
        RETURNING id
      `;
      archivedBadId = archRow.id as string;
      const [actRow] = await sql`
        INSERT INTO ${sql(schema)}.content_item (kind, internal_key, archived_at)
        VALUES ('work', 'it-malformed-active', null)
        RETURNING id
      `;
      activeBadId = actRow.id as string;
      cleanupItemIds.push(archivedBadId, activeBadId);

      const corrupt = { kind: "work", shared: { order: 88 } };
      for (const id of [archivedBadId, activeBadId]) {
        for (const locale of ["en", "vi"]) {
          await sql`
            INSERT INTO ${sql(schema)}.content_draft
              (item_id, locale, version, payload, payload_digest)
            VALUES (${id}, ${locale}, 1, ${sql.json(corrupt)}, 'corrupt-digest')
          `;
        }
      }
      await sql`
        INSERT INTO ${sql(schema)}.work_slug (item_id, slug, is_canonical)
        VALUES
          (${archivedBadId}, 'it-malformed-archived', true),
          (${activeBadId}, 'it-malformed-active', true)
      `;
    } finally {
      await sql.end();
    }

    // listItems succeeds without throwing, preserves valid works & exhibition placements, flags both malformed items
    const listed = await listItems(db);
    const archivedBad = listed.find((i) => i.id === archivedBadId);
    const activeBad = listed.find((i) => i.id === activeBadId);
    const validFreight = listed.find((i) => i.slug === "freight-operations");
    const gallery = listed.find((i) => i.kind === "gallery");

    expect(archivedBad?.dataIssue?.code).toBe("malformed_draft");
    expect(archivedBad?.title).toBe("it-malformed-archived");
    expect(archivedBad?.archivedAt).not.toBeNull();

    expect(activeBad?.dataIssue?.code).toBe("malformed_draft");
    expect(activeBad?.title).toBe("it-malformed-active");
    expect(activeBad?.archivedAt).toBeNull();

    expect(validFreight?.dataIssue).toBeNull();
    expect(gallery?.draftSlots.length).toBeGreaterThan(0);

    // getEditable isolates malformed record cleanly with discriminated `ok: false` + `payloads: null`
    const editableBad = await getEditable(db, archivedBadId);
    expect(editableBad.ok).toBe(false);
    expect(editableBad.payloads).toBeNull();
    expect(editableBad.dataIssue?.code).toBe("malformed_draft");
    expect(editableBad.dataIssue?.invalidLocales).toEqual(["en", "vi"]);

    // workDrafts (used by /admin/gallery) validates payloads and excludes malformed works safely (F-01)
    const validatedWorkDrafts = await workDrafts();
    expect(validatedWorkDrafts.has(archivedBadId)).toBe(false);
    expect(validatedWorkDrafts.has(activeBadId)).toBe(false);
    expect(validatedWorkDrafts.has(validFreight!.id)).toBe(true);

    // readBundle("draft") isolates malformed active record while returning valid works intact
    const draftBundle = await readBundle(db, "en", "draft");
    expect(draftBundle.works.some((w) => w.id === activeBadId)).toBe(false);
    expect(draftBundle.works.some((w) => w.slug === "freight-operations")).toBe(
      true,
    );
  }, 60_000);
});
