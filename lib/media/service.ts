import { randomUUID } from "node:crypto";
import { and, eq, inArray, isNotNull, lt, sql } from "drizzle-orm";
import type { Database } from "../db/client";
import {
  contentDraft,
  mediaAsset,
  mediaUsage,
  publication,
  releaseMedia,
} from "../db/schema";
import { audit, type Actor } from "../cms/audit";
import { serverEnv } from "../env";
import { MediaRejected, inspectImage, sha256Hex } from "./inspect";
import { ProviderError, type MediaProvider } from "./imagekit";

/**
 * Media lifecycle (1B/03, simplified for a single owner): upload → quarantined (private, previewable
 * by the owner only) → validated (rights reviewed, redaction verified or not required) or rejected.
 * Only validated assets may enter a release. New bytes are always a new asset; "replacing" swaps the
 * references in drafts and leaves published releases untouched until the owner publishes again.
 * Deletion is refused while a draft or a current publication refers to the asset; the row is kept
 * (state "deleted") so that release history stays intact.
 */
export type Classification =
  "real-project-media" | "conceptual-editorial-illustration" | "owner-identity";

export class MediaError extends Error {
  constructor(
    public readonly code:
      "rejected" | "not_found" | "in_use" | "state" | "provider" | "conflict",
    message: string,
    public readonly details?: string[],
  ) {
    super(message);
    this.name = "MediaError";
  }
}

const managedFolder = () => `${serverEnv().BILLY_MEDIA_FOLDER}/media`;
const TAG = "billy-managed";

export async function uploadAsset(
  db: Database,
  provider: MediaProvider,
  actor: Actor,
  input: {
    bytes: Uint8Array;
    declaredType: string;
    originalName: string;
    label: string;
    classification: Classification;
    source: string;
    notes?: string;
    /** Folder override for integration tests (always inside a test namespace). */
    folder?: string;
  },
) {
  let info;
  try {
    info = inspectImage(input.bytes);
  } catch (e) {
    if (e instanceof MediaRejected) throw new MediaError("rejected", e.message);
    throw e;
  }
  if (input.declaredType && input.declaredType !== info.mime)
    throw new MediaError(
      "rejected",
      "The file's content does not match its type.",
    );
  const label = input.label.normalize("NFC").trim().slice(0, 200);
  if (!label) throw new MediaError("rejected", "Give the image a label.");
  const sha256 = await sha256Hex(input.bytes);
  const id = randomUUID();
  const actorId = actor.kind === "owner" ? actor.adminId : null;
  // 1. Record the intent first: a provider file can then always be traced to a row.
  await db.insert(mediaAsset).values({
    id,
    internalKey: `asset:${id}`,
    classification: input.classification,
    state: "candidate",
    label,
    provenance: {
      source:
        input.source.normalize("NFC").trim().slice(0, 600) || "Owner upload",
      originalName: input.originalName
        .replace(/[^\p{L}\p{N}._ -]/gu, "_")
        .slice(0, 120),
      ...(input.notes
        ? { notes: input.notes.normalize("NFC").trim().slice(0, 1200) }
        : {}),
    },
    sha256,
    bytes: input.bytes.length,
    width: info.width,
    height: info.height,
    mime: info.mime,
    createdBy: actorId,
  });
  // 2. Store the original privately under a server-chosen name (never the client's path).
  let stored;
  try {
    stored = await provider.upload(input.bytes, {
      fileName: `original.${info.extension}`,
      folder: `${input.folder ?? managedFolder()}/${id}`,
      tags: [TAG, `asset-${id}`],
    });
  } catch (e) {
    await db
      .update(mediaAsset)
      .set({ state: "rejected", updatedAt: new Date() })
      .where(eq(mediaAsset.id, id));
    await audit(db, actor, "media.upload_failed", {
      assetId: id,
      detail: { reason: e instanceof ProviderError ? "provider" : "unknown" },
    });
    throw new MediaError(
      "provider",
      "The image could not be stored. Nothing was published; try again.",
    );
  }
  // 3. Quarantine with its locator. If this fails the provider file is removed again (or, failing
  //    that, found later by reconcileMedia as an orphan of a non-quarantined row).
  try {
    await db.transaction(async (tx) => {
      await tx
        .update(mediaAsset)
        .set({
          state: "quarantined",
          privateLocator: { provider: "imagekit", ...stored },
          updatedAt: new Date(),
        })
        .where(and(eq(mediaAsset.id, id), eq(mediaAsset.state, "candidate")));
      await audit(tx, actor, "media.uploaded", {
        assetId: id,
        detail: {
          mime: info.mime,
          width: info.width,
          height: info.height,
          bytes: input.bytes.length,
        },
      });
    });
  } catch (e) {
    await provider.remove(stored.fileId).catch(() => undefined);
    throw e;
  }
  return {
    id,
    width: info.width,
    height: info.height,
    mime: info.mime,
    sha256,
  };
}

/** Owner review: rights and redaction decide whether an asset may be published. */
export async function reviewAsset(
  db: Database,
  actor: Actor,
  input: {
    assetId: string;
    decision: "validate" | "reject";
    rightsStatus: "reviewed" | "restricted" | "unknown";
    redactionState: "verified" | "not-required" | "pending";
  },
) {
  return db.transaction(async (tx) => {
    const [asset] = await tx
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, input.assetId))
      .for("update");
    if (!asset)
      throw new MediaError("not_found", "The image no longer exists.");
    if (
      !["quarantined", "validated", "rejected"].includes(asset.state) ||
      !asset.privateLocator
    )
      throw new MediaError(
        "state",
        "This image cannot be reviewed in its current state.",
      );
    if (input.decision === "validate") {
      if (input.rightsStatus !== "reviewed")
        throw new MediaError(
          "rejected",
          "Confirm that the rights have been reviewed before approving.",
        );
      if (input.redactionState === "pending")
        throw new MediaError(
          "rejected",
          "Confirm the redaction (or that none is needed) before approving.",
        );
    } else if (asset.state === "validated") {
      // Withdrawing an approval is a revocation when a current publication still shows the asset.
      const live = await liveReleaseUses(tx, input.assetId);
      if (live.length)
        throw new MediaError(
          "in_use",
          "A published release shows this image. Replace it and publish first.",
        );
    }
    await tx
      .update(mediaAsset)
      .set({
        state: input.decision === "validate" ? "validated" : "rejected",
        rightsStatus: input.rightsStatus,
        redactionState: input.redactionState,
        rightsReviewedBy: actor.kind === "owner" ? actor.adminId : null,
        rightsReviewedAt: new Date(),
        policyEpoch: sql`${mediaAsset.policyEpoch} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(mediaAsset.id, input.assetId));
    await audit(
      tx,
      actor,
      input.decision === "validate" ? "media.validated" : "media.rejected",
      {
        assetId: input.assetId,
      },
    );
  });
}

export async function updateAssetDetails(
  db: Database,
  actor: Actor,
  input: {
    assetId: string;
    label: string;
    source: string;
    notes: string;
    classification: Classification;
  },
) {
  await db.transaction(async (tx) => {
    const [asset] = await tx
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, input.assetId))
      .for("update");
    if (!asset || asset.state === "deleted")
      throw new MediaError("not_found", "The image no longer exists.");
    if (
      asset.classification !== input.classification &&
      (await liveReleaseUses(tx, input.assetId)).length
    )
      throw new MediaError(
        "in_use",
        "The classification of a published image cannot change.",
      );
    await tx
      .update(mediaAsset)
      .set({
        label: input.label.normalize("NFC").trim().slice(0, 200) || asset.label,
        classification: input.classification,
        provenance: {
          ...asset.provenance,
          source:
            input.source.normalize("NFC").trim().slice(0, 600) ||
            asset.provenance.source,
          notes:
            input.notes.normalize("NFC").trim().slice(0, 1200) || undefined,
        },
        updatedAt: new Date(),
      })
      .where(eq(mediaAsset.id, input.assetId));
    await audit(tx, actor, "media.updated", { assetId: input.assetId });
  });
}

type Reader = Pick<Database, "select">;

/** Release uses that the public site currently shows. */
async function liveReleaseUses(db: Reader, assetId: string) {
  return db
    .select({ itemId: releaseMedia.itemId, locale: releaseMedia.locale })
    .from(releaseMedia)
    .innerJoin(
      publication,
      and(
        eq(publication.releaseId, releaseMedia.releaseId),
        eq(publication.locale, releaseMedia.locale),
      ),
    )
    .where(eq(releaseMedia.assetId, assetId));
}

export async function assetUsage(db: Reader, assetId: string) {
  const drafts = await db
    .select({
      itemId: mediaUsage.itemId,
      locale: mediaUsage.locale,
      useKey: mediaUsage.useKey,
    })
    .from(mediaUsage)
    .where(eq(mediaUsage.assetId, assetId));
  const live = await liveReleaseUses(db, assetId);
  return { drafts, live };
}

/**
 * Deletes an asset that nothing refers to: no draft and no current publication. The provider file is
 * removed after the database records the request; a provider failure leaves the request in place
 * for reconcileMedia() to finish.
 */
export async function deleteAsset(
  db: Database,
  provider: MediaProvider,
  actor: Actor,
  assetId: string,
) {
  const locator = await db.transaction(async (tx) => {
    const [asset] = await tx
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, assetId))
      .for("update");
    if (!asset || asset.state === "deleted")
      throw new MediaError("not_found", "The image no longer exists.");
    const usage = await assetUsage(tx, assetId);
    if (usage.drafts.length || usage.live.length)
      throw new MediaError(
        "in_use",
        "This image is still used. Remove it from every draft and publish those changes first.",
        [
          ...usage.drafts.map(
            (d) => `draft:${d.itemId}:${d.locale}:${d.useKey}`,
          ),
          ...usage.live.map((l) => `published:${l.itemId}:${l.locale}`),
        ],
      );
    await tx
      .update(mediaAsset)
      .set({
        deletionRequestedAt: new Date(),
        state: asset.state === "validated" ? "revoked" : asset.state,
        updatedAt: new Date(),
      })
      .where(eq(mediaAsset.id, assetId));
    return asset.privateLocator;
  });
  if (locator) {
    try {
      await provider.remove(locator.fileId);
    } catch {
      await audit(db, actor, "media.delete_failed", { assetId });
      throw new MediaError(
        "provider",
        "The image is withdrawn, but the stored file could not be removed yet. It will be retried.",
      );
    }
  }
  await db
    .update(mediaAsset)
    .set({
      state: "deleted",
      privateLocator: null,
      deletionRequestedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(mediaAsset.id, assetId));
  await audit(db, actor, "media.deleted", { assetId });
}

/**
 * Swaps one asset for another in every draft that uses it (both languages), bumping each draft's
 * version. Published releases are untouched until the owner publishes.
 */
export async function replaceInDrafts(
  db: Database,
  actor: Actor,
  fromId: string,
  toId: string,
) {
  if (fromId === toId)
    throw new MediaError("conflict", "Choose a different image.");
  return db.transaction(async (tx) => {
    const [to] = await tx
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.id, toId))
      .for("share");
    if (!to || !["quarantined", "validated"].includes(to.state))
      throw new MediaError(
        "state",
        "The new image must be uploaded and not rejected.",
      );
    const uses = await tx
      .select()
      .from(mediaUsage)
      .where(eq(mediaUsage.assetId, fromId));
    let drafts = 0;
    for (const use of uses) {
      const [draft] = await tx
        .select()
        .from(contentDraft)
        .where(
          and(
            eq(contentDraft.itemId, use.itemId),
            eq(contentDraft.locale, use.locale),
          ),
        )
        .for("update");
      if (!draft) continue;
      const payload = JSON.parse(
        JSON.stringify(draft.payload).split(`"${fromId}"`).join(`"${toId}"`),
      );
      await tx
        .update(contentDraft)
        .set({
          payload,
          version: draft.version + 1,
          updatedAt: new Date(),
          updatedBy: actor.kind === "owner" ? actor.adminId : null,
        })
        .where(
          and(
            eq(contentDraft.itemId, use.itemId),
            eq(contentDraft.locale, use.locale),
          ),
        );
      await tx
        .update(mediaUsage)
        .set({ assetId: toId })
        .where(eq(mediaUsage.id, use.id));
      drafts++;
    }
    await audit(tx, actor, "media.replaced_in_drafts", {
      assetId: fromId,
      detail: { replacement: toId, drafts },
    });
    return { drafts };
  });
}

/**
 * Finds and removes provider files that no live asset row explains: uploads whose database step
 * failed, and deletions the provider did not complete. Only files inside this application's folder
 * that carry its tag are ever touched; anything else in the ImageKit account is left alone.
 */
export async function reconcileMedia(
  db: Database,
  provider: MediaProvider,
  actor: Actor,
  o: { folder?: string; graceMinutes?: number } = {},
) {
  const folder = o.folder ?? managedFolder();
  const grace = (o.graceMinutes ?? 60) * 60_000;
  const report = {
    listed: 0,
    removed: 0,
    retried: 0,
    kept: 0,
    staleCandidates: 0,
  };
  // Pending deletions first.
  const pending = await db
    .select({ id: mediaAsset.id, locator: mediaAsset.privateLocator })
    .from(mediaAsset)
    .where(isNotNull(mediaAsset.deletionRequestedAt));
  for (const p of pending) {
    if (p.locator)
      await provider.remove(p.locator.fileId).catch(() => undefined);
    await db
      .update(mediaAsset)
      .set({
        state: "deleted",
        privateLocator: null,
        deletionRequestedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(mediaAsset.id, p.id));
    await audit(db, actor, "media.deleted", {
      assetId: p.id,
      detail: { retried: true },
    });
    report.retried++;
  }
  // Candidates that never reached quarantine (provider or database failure).
  const stale = await db
    .update(mediaAsset)
    .set({ state: "rejected", updatedAt: new Date() })
    .where(
      and(
        eq(mediaAsset.state, "candidate"),
        lt(mediaAsset.createdAt, new Date(Date.now() - grace)),
      ),
    )
    .returning({ id: mediaAsset.id });
  report.staleCandidates = stale.length;
  const files = await provider.list(folder);
  report.listed = files.length;
  const ids = files
    .map((f) => /\/([0-9a-f-]{36})\/[^/]+$/.exec(f.filePath)?.[1])
    .filter((x): x is string => !!x);
  const rows = ids.length
    ? await db
        .select({
          id: mediaAsset.id,
          state: mediaAsset.state,
          locator: mediaAsset.privateLocator,
        })
        .from(mediaAsset)
        .where(inArray(mediaAsset.id, ids))
    : [];
  const known = new Map(rows.map((r) => [r.id, r]));
  for (const f of files) {
    const id = /\/([0-9a-f-]{36})\/[^/]+$/.exec(f.filePath)?.[1];
    const inside = f.filePath.startsWith(`${folder}/`) && f.tags.includes(TAG);
    if (!id || !inside || Date.now() - f.createdAt.getTime() < grace) {
      report.kept++;
      continue;
    }
    const row = known.get(id);
    const explained =
      row &&
      ["quarantined", "validated", "revoked"].includes(row.state) &&
      row.locator?.fileId === f.fileId;
    if (explained) {
      report.kept++;
      continue;
    }
    await provider.remove(f.fileId);
    await audit(db, actor, "media.orphan_removed", {
      assetId: row ? id : null,
      detail: { known: !!row },
    });
    report.removed++;
  }
  return report;
}

/** Library listing for the admin. */
export async function listAssets(db: Database) {
  const [assets, usage, live] = await db.transaction(
    (tx) =>
      Promise.all([
        tx
          .select({
            id: mediaAsset.id,
            label: mediaAsset.label,
            classification: mediaAsset.classification,
            state: mediaAsset.state,
            width: mediaAsset.width,
            height: mediaAsset.height,
            bytes: mediaAsset.bytes,
            mime: mediaAsset.mime,
            rightsStatus: mediaAsset.rightsStatus,
            redactionState: mediaAsset.redactionState,
            provenance: mediaAsset.provenance,
            createdAt: mediaAsset.createdAt,
            deletionRequestedAt: mediaAsset.deletionRequestedAt,
          })
          .from(mediaAsset)
          .orderBy(sql`${mediaAsset.createdAt} desc`),
        tx
          .select({
            assetId: mediaUsage.assetId,
            itemId: mediaUsage.itemId,
            locale: mediaUsage.locale,
          })
          .from(mediaUsage),
        tx
          .select({
            assetId: releaseMedia.assetId,
            itemId: releaseMedia.itemId,
            locale: releaseMedia.locale,
          })
          .from(releaseMedia)
          .innerJoin(
            publication,
            and(
              eq(publication.releaseId, releaseMedia.releaseId),
              eq(publication.locale, releaseMedia.locale),
            ),
          ),
      ]),
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
  return assets
    .filter((a) => a.state !== "deleted")
    .map((a) => ({
      ...a,
      draftUses: usage.filter((u) => u.assetId === a.id).length,
      liveUses: live.filter((u) => u.assetId === a.id).length,
    }));
}

/**
 * Bytes of one variant for a request that has already been authorised by the caller.
 * Returns null when the asset is not deliverable in that context.
 */
export async function variantResponse(
  provider: MediaProvider,
  locator: { filePath: string } | null,
  width: number,
): Promise<Response | null> {
  if (!locator) return null;
  const upstream = await provider.fetchVariant(locator.filePath, width);
  if (
    !upstream.ok ||
    !upstream.headers.get("content-type")?.startsWith("image/webp")
  )
    return null;
  return upstream;
}
