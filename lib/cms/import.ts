import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { and, eq, inArray } from "drizzle-orm";
import type { Database } from "../db/client";
import {
  contentDraft,
  contentItem,
  draftRelation,
  publication,
  workSlug,
} from "../db/schema";
import type { MediaProvider } from "../media/imagekit";
import { reviewAsset, uploadAsset } from "../media/service";
import { audit, type Actor } from "./audit";
import {
  LOCALES,
  SIGNATURE_SLOTS,
  BAY_SLOTS,
  SINGLETONS,
  type ProfilePayload,
} from "./payloads";
import {
  SEED_BAYS,
  SEED_SIGNATURE,
  seedGallery,
  seedProfile,
  seedSignature,
  seedWorks,
} from "./seed";
import { createItem, publishItem, saveDraft } from "./service";

/**
 * The controlled initial import: the verified repository content becomes drafts and first releases.
 * Idempotent — items that already exist are left exactly as they are (never overwritten).
 */
const token = () => randomBytes(18).toString("base64url");

export async function importRepositoryContent(db: Database, actor: Actor) {
  const report = {
    created: [] as string[],
    published: [] as string[],
    kept: [] as string[],
  };
  const existing = await db.select().from(contentItem);
  const slugs = await db.select().from(workSlug);
  const idOf = new Map(slugs.map((s) => [s.slug, s.itemId]));

  for (const work of seedWorks()) {
    if (idOf.has(work.slug)) {
      report.kept.push(`work:${work.slug}`);
      continue;
    }
    const id = await db.transaction((tx) =>
      createItem(tx, actor, {
        kind: "work",
        internalKey: `work:${work.slug}`,
        slug: work.slug,
        payloads: work.payloads,
      }),
    );
    idOf.set(work.slug, id);
    report.created.push(`work:${work.slug}`);
  }
  const singletons = [
    {
      kind: "signature" as const,
      key: SINGLETONS.signature,
      payloads: seedSignature(),
      slots: SEED_SIGNATURE as Record<string, string>,
      allowed: SIGNATURE_SLOTS as readonly string[],
    },
    {
      kind: "gallery" as const,
      key: SINGLETONS.gallery,
      payloads: seedGallery(),
      slots: SEED_BAYS as Record<string, string>,
      allowed: BAY_SLOTS as readonly string[],
    },
    {
      kind: "profile" as const,
      key: SINGLETONS.profile,
      payloads: seedProfile(),
      slots: {} as Record<string, string>,
      allowed: [] as readonly string[],
    },
  ];
  for (const s of singletons) {
    if (existing.some((e) => e.internalKey === s.key)) {
      report.kept.push(s.key);
      continue;
    }
    await db.transaction(async (tx) => {
      const id = await createItem(tx, actor, {
        kind: s.kind,
        payloads: s.payloads,
      });
      for (const [slot, slug] of Object.entries(s.slots))
        await tx.insert(draftRelation).values({
          itemId: id,
          role: "exhibition_placement",
          slotKey: slot,
          position: s.allowed.indexOf(slot),
          targetId: idOf.get(slug)!,
        });
    });
    report.created.push(s.key);
  }

  // First releases, for items that have never been published: works first, then the rooms.
  const items = await db.select().from(contentItem);
  const pubs = await db.select().from(publication);
  const order = (key: string) =>
    key.startsWith("work:")
      ? 0
      : key === SINGLETONS.signature
        ? 1
        : key === SINGLETONS.gallery
          ? 2
          : 3;
  for (const item of items.sort(
    (a, b) => order(a.internalKey) - order(b.internalKey),
  )) {
    if (item.archivedAt || pubs.some((p) => p.itemId === item.id)) continue;
    if (!report.created.some((c) => c === item.internalKey)) continue;
    const drafts = await db
      .select()
      .from(contentDraft)
      .where(eq(contentDraft.itemId, item.id));
    const expected = Object.fromEntries(
      drafts.map((d) => [d.locale, d.version]),
    ) as Record<"en" | "vi", number>;
    await publishItem(db, actor, {
      itemId: item.id,
      expected,
      operationId: token(),
    });
    report.published.push(item.internalKey);
  }
  if (report.created.length)
    await audit(db, actor, "content.imported", {
      detail: { created: report.created },
    });
  return report;
}

/**
 * Imports the owner-supplied portrait as an owner-authorised asset and publishes it with the Maker.
 * Skipped when the profile already has a portrait (in its draft).
 */
export async function importPortrait(
  db: Database,
  provider: MediaProvider,
  actor: Actor,
  input: { file: string; source: string; folder?: string },
) {
  const [profile] = await db
    .select()
    .from(contentItem)
    .where(eq(contentItem.internalKey, SINGLETONS.profile));
  if (!profile) throw new Error("Import the repository content first.");
  const drafts = await db
    .select()
    .from(contentDraft)
    .where(
      and(
        eq(contentDraft.itemId, profile.id),
        inArray(contentDraft.locale, [...LOCALES]),
      ),
    );
  const byLocale = Object.fromEntries(
    drafts.map((d) => [d.locale, d]),
  ) as Record<"en" | "vi", typeof contentDraft.$inferSelect>;
  if ((byLocale.en.payload as ProfilePayload).shared.portrait)
    return { skipped: true as const };
  const bytes = new Uint8Array(await readFile(input.file));
  const asset = await uploadAsset(db, provider, actor, {
    bytes,
    declaredType: "image/webp",
    originalName: "the-maker-portrait.webp",
    label: "The Maker — owner portrait",
    classification: "owner-identity",
    source: input.source,
    folder: input.folder,
  });
  await reviewAsset(db, actor, {
    assetId: asset.id,
    decision: "validate",
    rightsStatus: "reviewed",
    redactionState: "not-required",
  });
  const payloads = Object.fromEntries(
    LOCALES.map((l) => {
      const p = structuredClone(byLocale[l].payload as ProfilePayload);
      p.shared.portrait = { assetId: asset.id };
      return [l, p];
    }),
  ) as Record<"en" | "vi", ProfilePayload>;
  const saved = await saveDraft(db, actor, {
    itemId: profile.id,
    expected: { en: byLocale.en.version, vi: byLocale.vi.version },
    payloads,
  });
  await publishItem(db, actor, {
    itemId: profile.id,
    expected: saved.versions,
    operationId: token(),
  });
  return {
    skipped: false as const,
    assetId: asset.id,
    sha256: asset.sha256,
    width: asset.width,
    height: asset.height,
  };
}
