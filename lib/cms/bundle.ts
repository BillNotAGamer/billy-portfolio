import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import type { Database } from "../db/client";
import {
  contentDraft,
  contentItem,
  contentRelease,
  draftRelation,
  mediaAsset,
  mediaUsage,
  publication,
  releaseMedia,
  releaseRelation,
  workSlug,
} from "../db/schema";
import { reportContentDiagnostic } from "./diagnostics";
import {
  SINGLETONS,
  parsePayload,
  type GalleryPayload,
  type Locale,
  type ProfilePayload,
  type SignaturePayload,
  type StudioPayload,
} from "./payloads";
import {
  SEED_BAYS,
  SEED_SIGNATURE,
  seedGallery,
  seedProfile,
  seedSignature,
  seedStudio,
  seedWorks,
} from "./seed";
import type { Bundle, MediaRef } from "./view";

/**
 * Reads one locale's content in one consistent snapshot (REPEATABLE READ, read only).
 * "published": current publication pointers only; the public site reads nothing else.
 * "draft": the working drafts, for the owner's authenticated preview.
 */
export async function readBundle(
  db: Database,
  locale: Locale,
  mode: "published" | "draft",
): Promise<Bundle> {
  return db.transaction(
    async (tx) => {
      type Row = {
        id: string;
        kind: string;
        key: string;
        payload: unknown;
        releaseId: string | null;
      };
      const rows: Row[] =
        mode === "published"
          ? await tx
              .select({
                id: contentItem.id,
                kind: contentItem.kind,
                key: contentItem.internalKey,
                payload: contentRelease.publicPayload,
                releaseId: contentRelease.id,
              })
              .from(publication)
              .innerJoin(
                contentRelease,
                eq(contentRelease.id, publication.releaseId),
              )
              .innerJoin(contentItem, eq(contentItem.id, publication.itemId))
              .where(
                and(
                  eq(publication.locale, locale),
                  isNotNull(publication.releaseId),
                  isNull(contentItem.archivedAt),
                ),
              )
          : (
              await tx
                .select({
                  id: contentItem.id,
                  kind: contentItem.kind,
                  key: contentItem.internalKey,
                  payload: contentDraft.payload,
                })
                .from(contentDraft)
                .innerJoin(contentItem, eq(contentItem.id, contentDraft.itemId))
                .where(
                  and(
                    eq(contentDraft.locale, locale),
                    isNull(contentItem.archivedAt),
                  ),
                )
            ).map((r) => ({ ...r, releaseId: null }));

      const bundle: Bundle = {
        locale,
        works: [],
        profile: null,
        signature: null,
        gallery: null,
        studio: null,
        media: {},
      };
      const workIds = rows.filter((r) => r.kind === "work").map((r) => r.id);
      const slugs = workIds.length
        ? await tx
            .select({ slug: workSlug.slug, itemId: workSlug.itemId })
            .from(workSlug)
            .where(
              and(
                inArray(workSlug.itemId, workIds),
                eq(workSlug.isCanonical, true),
              ),
            )
        : [];
      const slugOf = new Map(slugs.map((s) => [s.itemId, s.slug]));

      // Placements: the release's relations (published) or the curator's draft slots.
      const exhibitions = rows.filter((r) => r.kind === "exhibition");
      const slotsOf = new Map<string, Record<string, string>>();
      if (exhibitions.length) {
        const relations =
          mode === "published"
            ? await tx
                .select({
                  owner: releaseRelation.releaseId,
                  slot: releaseRelation.slotKey,
                  target: releaseRelation.targetId,
                })
                .from(releaseRelation)
                .where(
                  inArray(
                    releaseRelation.releaseId,
                    exhibitions.map((e) => e.releaseId!),
                  ),
                )
            : await tx
                .select({
                  owner: draftRelation.itemId,
                  slot: draftRelation.slotKey,
                  target: draftRelation.targetId,
                })
                .from(draftRelation)
                .where(
                  inArray(
                    draftRelation.itemId,
                    exhibitions.map((e) => e.id),
                  ),
                );
        for (const r of relations) {
          const slots = slotsOf.get(r.owner) ?? {};
          slots[r.slot] = r.target;
          slotsOf.set(r.owner, slots);
        }
      }

      // Media: validated assets of the published releases, or the drafts' references (preview).
      const mediaRows =
        mode === "published"
          ? rows.length
            ? await tx
                .select({
                  itemId: releaseMedia.itemId,
                  useKey: releaseMedia.useKey,
                  ref: releaseMedia.publicRef,
                  width: mediaAsset.width,
                  height: mediaAsset.height,
                  classification: mediaAsset.classification,
                })
                .from(releaseMedia)
                .innerJoin(mediaAsset, eq(mediaAsset.id, releaseMedia.assetId))
                .where(
                  and(
                    inArray(
                      releaseMedia.releaseId,
                      rows.map((r) => r.releaseId!),
                    ),
                    eq(mediaAsset.state, "validated"),
                  ),
                )
            : []
          : await tx
              .select({
                itemId: mediaUsage.itemId,
                useKey: mediaUsage.useKey,
                ref: mediaAsset.id,
                width: mediaAsset.width,
                height: mediaAsset.height,
                classification: mediaAsset.classification,
              })
              .from(mediaUsage)
              .innerJoin(mediaAsset, eq(mediaAsset.id, mediaUsage.assetId))
              .where(
                and(
                  eq(mediaUsage.locale, locale),
                  inArray(mediaAsset.state, ["quarantined", "validated"]),
                ),
              );
      const profileId = rows.find((r) => r.key === SINGLETONS.profile)?.id;
      const studioId = rows.find((r) => r.key === SINGLETONS.studio)?.id;
      for (const m of mediaRows) {
        if (m.width == null || m.height == null) continue;
        const key =
          m.itemId === profileId
            ? `profile:${m.useKey}`
            : m.itemId === studioId
              ? `studio:${m.useKey}`
              : `${m.itemId}:${m.useKey}`;
        bundle.media[key] = {
          ref: m.ref,
          width: m.width,
          height: m.height,
          classification: m.classification as MediaRef["classification"],
        };
      }

      for (const row of rows) {
        if (row.kind === "work") {
          const parsed = parsePayload("work", row.payload);
          const slug = slugOf.get(row.id);
          if (parsed.success && slug) {
            bundle.works.push({ id: row.id, slug, payload: parsed.data });
          } else if (!parsed.success) {
            reportContentDiagnostic({
              boundary: "cms.readBundle",
              code: `malformed_${mode}_work`,
              itemId: row.id,
              kind: "work",
              locale,
            });
          }
        } else if (row.key === SINGLETONS.profile) {
          const parsed = parsePayload("profile", row.payload);
          if (parsed.success) bundle.profile = parsed.data;
          else
            reportContentDiagnostic({
              boundary: "cms.readBundle",
              code: `malformed_${mode}_profile`,
              itemId: row.id,
              kind: "profile",
              locale,
            });
        } else if (row.key === SINGLETONS.studio) {
          const parsed = parsePayload("studio", row.payload);
          if (parsed.success) bundle.studio = parsed.data;
          else
            reportContentDiagnostic({
              boundary: "cms.readBundle",
              code: `malformed_${mode}_studio`,
              itemId: row.id,
              kind: "studio",
              locale,
            });
        } else if (row.key === SINGLETONS.signature) {
          const parsed = parsePayload("signature", row.payload);
          if (parsed.success)
            bundle.signature = {
              payload: parsed.data,
              slots:
                slotsOf.get(mode === "published" ? row.releaseId! : row.id) ??
                {},
            };
          else
            reportContentDiagnostic({
              boundary: "cms.readBundle",
              code: `malformed_${mode}_signature`,
              itemId: row.id,
              kind: "signature",
              locale,
            });
        } else if (row.key === SINGLETONS.gallery) {
          const parsed = parsePayload("gallery", row.payload);
          if (parsed.success)
            bundle.gallery = {
              payload: parsed.data,
              slots:
                slotsOf.get(mode === "published" ? row.releaseId! : row.id) ??
                {},
            };
          else
            reportContentDiagnostic({
              boundary: "cms.readBundle",
              code: `malformed_${mode}_gallery`,
              itemId: row.id,
              kind: "gallery",
              locale,
            });
        }
      }
      // A placed Work that is not itself visible in this snapshot is never shown.
      const visible = new Set(bundle.works.map((w) => w.id));
      for (const owner of [bundle.signature, bundle.gallery])
        if (owner)
          for (const [slot, target] of Object.entries(owner.slots))
            if (!visible.has(target)) delete owner.slots[slot];
      return bundle;
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

/** The verified repository records as a Bundle (explicit "repository" source and tests). */
export function repositoryBundle(locale: Locale): Bundle {
  const works = seedWorks().map((w) => ({
    id: w.slug,
    slug: w.slug,
    payload: w.payloads[locale],
  }));
  return {
    locale,
    works,
    profile: seedProfile()[locale] as ProfilePayload,
    signature: {
      payload: seedSignature()[locale] as SignaturePayload,
      slots: { ...SEED_SIGNATURE },
    },
    gallery: {
      payload: seedGallery()[locale] as GalleryPayload,
      slots: { ...SEED_BAYS },
    },
    studio: seedStudio()[locale] as StudioPayload,
    media: {},
  };
}
