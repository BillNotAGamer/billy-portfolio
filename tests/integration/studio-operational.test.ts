import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { STUDIO_CONTENT } from "../../content/studio";
import { readBundle } from "../../lib/cms/bundle";
import {
  importRepositoryContent,
  importStudioContent,
} from "../../lib/cms/import";
import {
  LOCALES,
  SINGLETONS,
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
import {
  StudioProposalRefused,
  proposeStudioCopy,
} from "../../lib/cms/studio-proposal";
import { publicMediaUrl, toMuseum } from "../../lib/cms/view";
import { closeDatabase } from "../../lib/db/client";
import { dbSchemaName } from "../../lib/db/name";
import { contentItem, publication } from "../../lib/db/schema";
import {
  MediaError,
  deleteAsset,
  reviewAsset,
  uploadAsset,
} from "../../lib/media/service";
import { projectStudioBundle } from "../../lib/studio/evidence";
import { provisionTestFixture } from "./global-setup";
import {
  SYSTEM,
  db,
  drafts,
  fakeProvider,
  op,
  profileId,
  studioId,
  testOwner,
  workIdBySlug,
} from "./support";

// Minimal valid 1x1 WebP image (VP8X lossless-free RIFF WEBP header recognized by inspectImage).
function tinyPng(): Uint8Array {
  // 1x1 transparent PNG
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  );
}

beforeAll(async () => {
  expect(dbSchemaName()).toMatch(/^billy_it_/);
  await importRepositoryContent(db(), SYSTEM);
});

afterAll(async () => {
  await closeDatabase();
});

describe("CURATOR-02 PostgreSQL operational validation, backward compatibility & media governance", () => {
  it("preserves Museum reads, Profile queries, and generic listItems alongside private-studio (zero-DDL compatibility)", async () => {
    const items = await listItems(db());
    const profile = items.find((i) => i.kind === "profile");
    const studio = items.find((i) => i.kind === "studio");
    expect(profile?.internalKey).toBe(SINGLETONS.profile);
    expect(studio?.internalKey).toBe(SINGLETONS.studio);
    expect(profile?.id).not.toBe(studio?.id);

    // Both share DB content_item.kind = 'profile' without colliding in any read model
    const rawProfileRows = await db()
      .select({ id: contentItem.id, key: contentItem.internalKey })
      .from(contentItem)
      .where(eq(contentItem.kind, "profile"));
    expect(rawProfileRows.map((r) => r.key).sort()).toEqual([
      SINGLETONS.profile,
      SINGLETONS.studio,
    ]);

    // Museum v1.0.0 public projection remains intact
    for (const locale of LOCALES) {
      const bundle = await readBundle(db(), locale, "published");
      const museum = toMuseum(bundle, publicMediaUrl);
      expect(museum.profile.maker.name).toBe("Billy Tran");
      expect(museum.works).toHaveLength(3);
      expect(bundle.studio?.kind).toBe("studio");
    }

    // Re-running importStudioContent is strictly idempotent and overwrites nothing
    const repeat = await importStudioContent(db(), SYSTEM, { publish: false });
    expect(repeat.created).toBe(false);
    expect(repeat.published).toBe(false);
    expect(repeat.itemId).toBe(await studioId());
  });

  it("enforces stale draft-version conflict, revert, CU-01 label editing, and safe post-publish work unpublishing", async () => {
    const owner = await testOwner();
    const id = await studioId();
    const freightId = await workIdBySlug("freight-operations");
    const baseline = await drafts(id);

    // 1. Stale version rejected with conflict
    await expect(
      saveDraft(db(), owner, {
        itemId: id,
        expected: { en: baseline.expected.en - 1, vi: baseline.expected.vi },
        payloads: baseline.payloads,
      }),
    ).rejects.toMatchObject({ code: "conflict" });

    // 2. Edit CU-01 Evidence status labels and revert cleanly
    const edited = {
      en: structuredClone(baseline.payloads.en) as StudioPayload,
      vi: structuredClone(baseline.payloads.vi) as StudioPayload,
    };
    edited.en.text.evidence.approvalPendingLabel = "Anonymized case study";
    edited.vi.text.evidence.approvalPendingLabel = "Hồ sơ dự án ẩn danh";
    const saved = await saveDraft(db(), owner, {
      itemId: id,
      expected: baseline.expected,
      payloads: edited,
    });
    // Public still sees previous published wording
    const pubWhileDraft = projectStudioBundle(
      "vi",
      await readBundle(db(), "vi", "published"),
      publicMediaUrl,
    );
    expect(pubWhileDraft.copy.evidence.labels.approvalPending).toBe(
      STUDIO_CONTENT.vi.evidence.labels.approvalPending,
    );
    // Revert restores published draft
    await revertDraft(db(), owner, { itemId: id, expected: saved.versions });
    const afterRevert = await drafts(id);
    expect(
      (afterRevert.payloads.vi as StudioPayload).text.evidence
        .approvalPendingLabel,
    ).toBe(STUDIO_CONTENT.vi.evidence.labels.approvalPending);

    // 3. Archived project reference is rejected on saveDraft
    const archivedWorkId = await createWork(db(), owner, {
      slug: "studio-archived-ref-test",
      title: { en: "Archived Test", vi: "Dự án lưu trữ" },
    });
    await archiveWork(db(), owner, archivedWorkId, true);
    const withArchived = {
      en: structuredClone(afterRevert.payloads.en) as StudioPayload,
      vi: structuredClone(afterRevert.payloads.vi) as StudioPayload,
    };
    for (const locale of LOCALES) {
      withArchived[locale].shared.evidence.projects.push({
        workId: archivedWorkId,
        visible: false,
        solutions: [],
        mediaAssetId: null,
      });
    }
    await expect(
      saveDraft(db(), owner, {
        itemId: id,
        expected: afterRevert.expected,
        payloads: withArchived,
      }),
    ).rejects.toBeInstanceOf(CmsError);
    await archiveWork(db(), owner, archivedWorkId, false);
    await deleteUnpublishedWork(db(), owner, archivedWorkId);

    // 4. Unpublishing a curated project after Studio publication removes it from public Studio immediately
    //    without blocking unpublish or breaking Studio rendering.
    //    (Use a temporary work so Grand Hall signature slots remain untouched!)
    const tempWorkId = await createWork(db(), owner, {
      slug: "studio-live-unpublish-test",
      title: { en: "Temporary Live Project", vi: "Dự án tạm thời" },
    });
    const tempDrafts = await drafts(tempWorkId);
    for (const locale of LOCALES) {
      const p = tempDrafts.payloads[locale] as {
        shared: { technologies: string[] };
        text: {
          category: string;
          summary: string;
          role: string;
          detail: {
            context: string;
            challenge: string[];
            solution: string[];
            capabilities: string[];
            architecture: { title: string; body: string }[];
            infrastructure: string[];
            optimization: string[];
            limits: string;
          };
        };
      };
      p.shared.technologies = ["Next.js", "PostgreSQL"];
      p.text.category = locale === "en" ? "Platform" : "Nền tảng";
      p.text.summary =
        locale === "en"
          ? "Synthetic work for Studio unpublish safety test."
          : "Dự án mô phỏng kiểm tra ẩn khỏi Studio khi hủy xuất bản.";
      p.text.role = locale === "en" ? "Architecture" : "Kiến trúc";
      p.text.detail = {
        context:
          locale === "en" ? "Operational test context." : "Bối cảnh kiểm thử.",
        challenge: [locale === "en" ? "Challenge" : "Thách thức"],
        solution: [locale === "en" ? "Solution" : "Giải pháp"],
        capabilities: [locale === "en" ? "Capability" : "Năng lực"],
        architecture: [
          {
            title: locale === "en" ? "Decision" : "Quyết định",
            body: locale === "en" ? "Modular boundary." : "Ranh giới mô-đun.",
          },
        ],
        infrastructure: [],
        optimization: [],
        limits: locale === "en" ? "Synthetic test work." : "Dự án kiểm thử.",
      };
    }
    const savedTempWork = await saveDraft(db(), owner, {
      itemId: tempWorkId,
      expected: tempDrafts.expected,
      payloads: tempDrafts.payloads,
    });
    await publishItem(db(), owner, {
      itemId: tempWorkId,
      expected: savedTempWork.versions,
      operationId: op(),
    });

    const beforeAdd = await drafts(id);
    const withTemp = {
      en: structuredClone(beforeAdd.payloads.en) as StudioPayload,
      vi: structuredClone(beforeAdd.payloads.vi) as StudioPayload,
    };
    for (const locale of LOCALES) {
      withTemp[locale].shared.evidence.projects.unshift({
        workId: tempWorkId,
        visible: true,
        solutions: ["custom-software-platforms"],
        mediaAssetId: null,
      });
    }
    const savedTemp = await saveDraft(db(), owner, {
      itemId: id,
      expected: beforeAdd.expected,
      payloads: withTemp,
    });
    await publishItem(db(), owner, {
      itemId: id,
      expected: savedTemp.versions,
      operationId: op(),
    });
    const withTempLive = projectStudioBundle(
      "en",
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    expect(withTempLive.evidence.works[0]?.slug).toBe(
      "studio-live-unpublish-test",
    );

    // Now unpublish the work — Studio does NOT block it, and public Studio immediately omits it
    await unpublishWork(db(), owner, { itemId: tempWorkId, operationId: op() });
    const afterUnpub = projectStudioBundle(
      "en",
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    expect(afterUnpub.evidence.works.map((w) => w.slug)).not.toContain(
      "studio-live-unpublish-test",
    );
    expect(afterUnpub.evidence.works.map((w) => w.id)).toContain(freightId);

    // Restore original Studio baseline
    const cur = await drafts(id);
    const restored = await saveDraft(db(), owner, {
      itemId: id,
      expected: cur.expected,
      payloads: baseline.payloads,
    });
    await publishItem(db(), owner, {
      itemId: id,
      expected: restored.versions,
      operationId: op(),
    });
    await archiveWork(db(), owner, tempWorkId, true);
  });

  it("enforces Media Library validation, opaque public refs, and deletion/revocation protection for Studio Evidence assets (mocked provider)", async () => {
    const owner = await testOwner();
    const { provider } = fakeProvider();
    const id = await studioId();
    const freightId = await workIdBySlug("freight-operations");
    const baseline = await drafts(id);

    const uploaded = await uploadAsset(db(), provider, owner, {
      bytes: tinyPng(),
      declaredType: "image/png",
      originalName: "studio-evidence-plate.png",
      label: "Studio Evidence Architectural Plate",
      classification: "conceptual-editorial-illustration",
      source: "CURATOR-02 operational test fixture",
      folder: "/billy-it/mock-studio-media",
    });

    // Attach quarantined asset to Studio draft — saveDraft allowed
    const withMedia = {
      en: structuredClone(baseline.payloads.en) as StudioPayload,
      vi: structuredClone(baseline.payloads.vi) as StudioPayload,
    };
    for (const locale of LOCALES) {
      const entry = withMedia[locale].shared.evidence.projects.find(
        (p) => p.workId === freightId,
      )!;
      entry.mediaAssetId = uploaded.id;
      withMedia[locale].text.evidence.projectOverrides[freightId] = {
        mediaAlt:
          locale === "en"
            ? "Conceptual operational diagram"
            : "Sơ đồ kiến trúc vận hành minh họa",
      };
    }
    const saved = await saveDraft(db(), owner, {
      itemId: id,
      expected: baseline.expected,
      payloads: withMedia,
    });

    // Publishing with quarantined asset MUST fail
    await expect(
      publishItem(db(), owner, {
        itemId: id,
        expected: saved.versions,
        operationId: op(),
      }),
    ).rejects.toMatchObject({ code: "validation" });

    // Deleting asset while referenced by Studio draft MUST fail
    await expect(
      deleteAsset(db(), provider, owner, uploaded.id),
    ).rejects.toMatchObject({ code: "in_use" });

    // Approve asset -> publish succeeds & emits opaque /media/p/ public ref with truthful conceptual=true
    await reviewAsset(db(), owner, {
      assetId: uploaded.id,
      decision: "validate",
      rightsStatus: "reviewed",
      redactionState: "verified",
    });
    await publishItem(db(), owner, {
      itemId: id,
      expected: saved.versions,
      operationId: op(),
    });
    const pub = projectStudioBundle(
      "en",
      await readBundle(db(), "en", "published"),
      publicMediaUrl,
    );
    const freight = pub.evidence.works.find((w) => w.id === freightId)!;
    expect(freight.studioMedia?.conceptual).toBe(true);
    expect(freight.studioMedia?.variants[0]?.url).toMatch(
      /^\/media\/p\/[A-Za-z0-9_-]+\/\d+\.webp$/,
    );

    // Revoking or deleting a live Studio asset MUST fail
    await expect(
      reviewAsset(db(), owner, {
        assetId: uploaded.id,
        decision: "reject",
        rightsStatus: "restricted",
        redactionState: "pending",
      }),
    ).rejects.toBeInstanceOf(MediaError);
    await expect(
      deleteAsset(db(), provider, owner, uploaded.id),
    ).rejects.toMatchObject({ code: "in_use" });

    // Remove asset from Studio, republish, and confirm clean deletion
    const cur = await drafts(id);
    const cleared = await saveDraft(db(), owner, {
      itemId: id,
      expected: cur.expected,
      payloads: baseline.payloads,
    });
    await publishItem(db(), owner, {
      itemId: id,
      expected: cleared.versions,
      operationId: op(),
    });
    await deleteAsset(db(), provider, owner, uploaded.id);
  });

  it("proposeStudioCopy applies v1.2.0 draft safely, never auto-publishes, and refuses to overwrite Owner edits", async () => {
    const owner = await testOwner();
    const id = await studioId();

    // Dry run reports changes without modifying draft
    const dry = await proposeStudioCopy(db(), SYSTEM, { apply: false });
    expect(dry.applied).toBe(false);
    expect(dry.unchanged).toBe(false);
    expect(dry.changes.vi).toContain("text.evidence.title");
    expect(dry.changes.vi).toContain("text.evidence.approvalPendingLabel");

    // Apply saves draft only; public site remains untouched
    const applied = await proposeStudioCopy(db(), SYSTEM, { apply: true });
    expect(applied.applied).toBe(true);
    const draftAfter = projectStudioBundle(
      "vi",
      await readBundle(db(), "vi", "draft"),
      publicMediaUrl,
    );
    expect(draftAfter.copy.evidence.title).toBe(
      "Năng lực được chứng minh bằng những công trình thực tế.",
    );
    const pubAfter = projectStudioBundle(
      "vi",
      await readBundle(db(), "vi", "published"),
      publicMediaUrl,
    );
    expect(pubAfter.copy.evidence.title).toBe(STUDIO_CONTENT.vi.evidence.title);

    // Running again while draft differs from published MUST refuse (protects Owner edits)
    await expect(
      proposeStudioCopy(db(), SYSTEM, { apply: true }),
    ).rejects.toBeInstanceOf(StudioProposalRefused);

    // Discard draft back to baseline
    const cur = await drafts(id);
    await revertDraft(db(), owner, { itemId: id, expected: cur.expected });
    expect(await profileId()).toBeTruthy();
  });

  it("S-05: drops disposable schema and runtime role cleanly when initialization fails after createTestSchema", async () => {
    // Only superuser/role-creator connections can run CREATE ROLE; skip gracefully if running inside runtime-role mode.
    if (process.env.BILLY_DB_ROLE) return;
    const url =
      process.env.SUPABASE_DIRECT_URL || process.env.SUPABASE_DATABASE_URL!;
    const activeSchema = dbSchemaName();
    let createdSchema = "";
    let createdRole: string | null = null;
    const injected = new Error(
      "S-05 simulated post-role initialization failure",
    );

    await expect(
      provisionTestFixture(url, {
        runtimeRole: true,
        hooks: {
          async afterRoleGrant(ctx) {
            createdSchema = ctx.schema;
            createdRole = ctx.role;
            throw injected;
          },
        },
      }),
    ).rejects.toBe(injected);

    expect(createdSchema).toMatch(/^billy_it_/);
    expect(createdRole).toMatch(/^billy_it_rt_/);

    const checkSql = postgres(url, {
      max: 1,
      ssl: "require",
      onnotice: () => {},
    });
    try {
      const leftoverSchemas =
        await checkSql`select nspname from pg_namespace where nspname = ${createdSchema}`;
      const leftoverRoles =
        await checkSql`select rolname from pg_roles where rolname = ${createdRole!}`;
      const activeStillExists =
        await checkSql`select nspname from pg_namespace where nspname = ${activeSchema}`;
      expect(leftoverSchemas).toEqual([]);
      expect(leftoverRoles).toEqual([]);
      expect(activeStillExists).toHaveLength(1);
    } finally {
      await checkSql.end({ timeout: 5 });
    }

    // Verify existing publications in the active schema were completely untouched
    const activePubs = await db().select().from(publication);
    expect(activePubs.length).toBeGreaterThanOrEqual(14);
  });
});
