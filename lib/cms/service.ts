import { randomBytes, randomUUID } from "node:crypto";
import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  max,
  sql,
} from "drizzle-orm";
import type { Database, Tx } from "../db/client";
import {
  administrator,
  auditEvent,
  contentDraft,
  contentItem,
  contentRelease,
  draftRelation,
  mediaAsset,
  mediaUsage,
  operationReceipt,
  publication,
  releaseMedia,
  releaseRelation,
  workSlug,
} from "../db/schema";
import { audit, type Actor } from "./audit";
import { reportContentDiagnostic } from "./diagnostics";
import {
  BAY_SLOTS,
  ITEM_KIND_OF,
  LOCALES,
  SCHEMA_VERSION,
  SIGNATURE_SLOTS,
  SINGLETONS,
  canonicalJson,
  digest,
  mediaUses,
  parsePayload,
  publishIssues,
  type AnyPayload,
  type Issue,
  type Locale,
  type PayloadKind,
  type WorkPayload,
} from "./payloads";

/**
 * Draft → release → publication (1A/03, lightweight). Drafts change freely under optimistic
 * versions; publishing validates both languages and every reference, then writes immutable releases
 * and moves the publication pointers in one transaction. Nothing a visitor sees changes before that.
 */
export class CmsError extends Error {
  constructor(
    public readonly code:
      "validation" | "conflict" | "not_found" | "blocked" | "state",
    message: string,
    public readonly issues: Issue[] = [],
  ) {
    super(message);
    this.name = "CmsError";
  }
}

const actorId = (actor: Actor) =>
  actor.kind === "owner" ? actor.adminId : null;
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function payloadKindOf(item: {
  kind: string;
  internalKey: string;
}): PayloadKind {
  if (item.kind === "work") return "work";
  if (item.internalKey === SINGLETONS.profile) return "profile";
  if (item.internalKey === SINGLETONS.studio) return "studio";
  if (item.internalKey === SINGLETONS.signature) return "signature";
  if (item.internalKey === SINGLETONS.gallery) return "gallery";
  throw new CmsError("state", "Unknown content item.");
}
export const slotsFor = (kind: PayloadKind): readonly string[] =>
  kind === "signature" ? SIGNATURE_SLOTS : kind === "gallery" ? BAY_SLOTS : [];

/** The singleton owner row is the publish lock (1A/03 §Exact publish transaction). */
async function lockOwner(tx: Tx, actor: Actor) {
  const [row] = await tx
    .select({ id: administrator.id, disabledAt: administrator.disabledAt })
    .from(administrator)
    .where(eq(administrator.singletonSlot, 1))
    .for("update");
  if (
    actor.kind === "owner" &&
    (!row || row.id !== actor.adminId || row.disabledAt)
  )
    throw new CmsError("blocked", "The administrator account is not active.");
}

async function loadItem(tx: Tx | Database, itemId: string) {
  const [item] = await tx
    .select()
    .from(contentItem)
    .where(eq(contentItem.id, itemId));
  if (!item) throw new CmsError("not_found", "This content no longer exists.");
  return item;
}

async function lockDrafts(tx: Tx, itemId: string) {
  const rows = await tx
    .select()
    .from(contentDraft)
    .where(eq(contentDraft.itemId, itemId))
    .orderBy(contentDraft.locale)
    .for("update");
  return Object.fromEntries(rows.map((r) => [r.locale, r])) as Partial<
    Record<Locale, typeof contentDraft.$inferSelect>
  >;
}

function checkVersions(
  drafts: Partial<Record<Locale, { version: number }>>,
  expected: Partial<Record<Locale, number>>,
) {
  for (const locale of LOCALES)
    if (drafts[locale] && expected[locale] !== drafts[locale]!.version)
      throw new CmsError(
        "conflict",
        "This content changed in another window since you opened it. Reload to see the latest version.",
      );
}

async function checkAssets(tx: Tx, ids: string[], states: string[]) {
  if (!ids.length) return;
  const rows = await tx
    .select({ id: mediaAsset.id, state: mediaAsset.state })
    .from(mediaAsset)
    .where(inArray(mediaAsset.id, ids))
    .for("share");
  const ok = new Set(
    rows.filter((r) => states.includes(r.state)).map((r) => r.id),
  );
  const bad = ids.filter((id) => !ok.has(id));
  if (bad.length)
    throw new CmsError(
      "validation",
      states.includes("quarantined")
        ? "An image this content uses is no longer available."
        : "An image this content uses has not been approved for publication yet.",
      bad.map(() => ({
        locale: "both",
        path: "image",
        message: states.includes("quarantined")
          ? "This image is no longer available; choose another one."
          : "This image has not been approved for publication yet (Media Library → Approve).",
      })),
    );
}

// ---- Creating and saving ----------------------------------------------------------------------

export function emptyWork(
  locale: Locale,
  order: number,
  title: string,
): WorkPayload {
  return {
    schemaVersion: SCHEMA_VERSION,
    kind: "work",
    locale,
    shared: {
      order,
      technologies: [],
      year: null,
      websiteUrl: null,
      evidenceStatus: "approval-pending",
      flagship: false,
      image: null,
      caseStudyLayout: "standard",
    },
    text: {
      title,
      category: "",
      summary: "",
      role: null,
      detail: {
        context: "",
        challenge: [],
        solution: [],
        capabilities: [],
        architecture: [],
        infrastructure: [],
        optimization: [],
        limits: null,
      },
      imageCopy: null,
      caseStudy: null,
    },
  };
}

/** Creates an item with its two drafts (and, for a Work, its canonical slug). */
export async function createItem(
  tx: Tx,
  actor: Actor,
  input: {
    kind: PayloadKind;
    internalKey?: string;
    slug?: string;
    payloads: Record<Locale, AnyPayload>;
  },
) {
  {
    const id = randomUUID();
    const itemKind = ITEM_KIND_OF[input.kind];
    const key =
      input.internalKey ??
      (input.kind === "work"
        ? `work:${id}`
        : SINGLETONS[input.kind as keyof typeof SINGLETONS]);
    if (
      input.kind === "work" &&
      (!input.slug || !SLUG.test(input.slug) || input.slug.length > 120)
    )
      throw new CmsError(
        "validation",
        "The address must use lowercase letters, digits and single hyphens.",
      );
    await tx.insert(contentItem).values({
      id,
      kind: itemKind,
      internalKey: key,
      createdBy: actorId(actor),
    });
    if (input.kind === "work") {
      const [taken] = await tx
        .select()
        .from(workSlug)
        .where(eq(workSlug.slug, input.slug!));
      if (taken)
        throw new CmsError(
          "conflict",
          "Another project already uses this address.",
        );
      await tx
        .insert(workSlug)
        .values({ slug: input.slug!, itemId: id, isCanonical: true });
    }
    for (const locale of LOCALES) {
      const parsed = parsePayload(input.kind, input.payloads[locale]);
      if (!parsed.success)
        throw new CmsError(
          "validation",
          "The content is not valid.",
          parsed.error.issues.map((i) => ({
            locale,
            path: i.path.join("."),
            message: i.message,
          })),
        );
      await tx.insert(contentDraft).values({
        itemId: id,
        locale,
        payload: parsed.data,
        payloadDigest: await digest("public-content-v1", parsed.data),
        updatedBy: actorId(actor),
      });
      for (const [useKey, assetId] of mediaUses(parsed.data))
        await tx
          .insert(mediaUsage)
          .values({ assetId, itemId: id, locale, useKey });
    }
    await audit(tx, actor, "item.created", {
      itemId: id,
      detail: { kind: input.kind },
    });
    return id;
  }
}

export async function createWork(
  db: Database,
  actor: Actor,
  input: { slug: string; title: { en: string; vi: string } },
) {
  const slug = input.slug.trim().toLowerCase();
  const [{ next }] = await db
    .select({
      next: sql<number>`coalesce(max((${contentDraft.payload} -> 'shared' ->> 'order')::int), 0) + 1`,
    })
    .from(contentDraft)
    .innerJoin(contentItem, eq(contentItem.id, contentDraft.itemId))
    .where(and(eq(contentItem.kind, "work"), eq(contentDraft.locale, "en")));
  return db.transaction((tx) =>
    createItem(tx, actor, {
      kind: "work",
      slug,
      payloads: {
        en: emptyWork(
          "en",
          Math.min(999, Number(next) || 1),
          input.title.en.trim() || "Untitled project",
        ),
        vi: emptyWork(
          "vi",
          Math.min(999, Number(next) || 1),
          input.title.vi.trim() || "Dự án chưa đặt tên",
        ),
      },
    }),
  );
}

/**
 * Saves both language drafts together (and, for an exhibition, its slots) under optimistic
 * versions. Language-independent fields must be identical; images must exist and not be rejected.
 */
export async function saveDraft(
  db: Database,
  actor: Actor,
  input: {
    itemId: string;
    expected: Record<Locale, number>;
    payloads: Record<Locale, unknown>;
    slug?: string;
    slots?: Record<string, string | null>;
  },
) {
  return db.transaction(async (tx) => {
    const item = await loadItem(tx, input.itemId);
    if (item.archivedAt)
      throw new CmsError(
        "state",
        "Restore this project from the archive before editing it.",
      );
    const kind = payloadKindOf(item);
    const drafts = await lockDrafts(tx, item.id);
    checkVersions(drafts, input.expected);
    const parsed = {} as Record<Locale, AnyPayload>;
    const issues: Issue[] = [];
    for (const locale of LOCALES) {
      const result = parsePayload(kind, input.payloads[locale]);
      if (!result.success)
        issues.push(
          ...result.error.issues.map((i) => ({
            locale,
            path: i.path.join("."),
            message: i.message,
          })),
        );
      else if (result.data.locale !== locale)
        issues.push({ locale, path: "locale", message: "Wrong language" });
      else parsed[locale] = result.data;
    }
    if (issues.length)
      throw new CmsError("validation", "Some fields are not valid.", issues);
    if (canonicalJson(parsed.en.shared) !== canonicalJson(parsed.vi.shared))
      throw new CmsError(
        "validation",
        "Language-independent fields must be the same in both languages.",
      );
    const assets = [
      ...new Set(LOCALES.flatMap((l) => [...mediaUses(parsed[l]).values()])),
    ];
    await checkAssets(tx, assets, ["quarantined", "validated"]);

    if (kind === "studio" && parsed.en.kind === "studio") {
      const refIds = parsed.en.shared.evidence.projects.map((p) => p.workId);
      if (refIds.length) {
        const existingWorks = await tx
          .select({ id: contentItem.id, archivedAt: contentItem.archivedAt })
          .from(contentItem)
          .where(
            and(inArray(contentItem.id, refIds), eq(contentItem.kind, "work")),
          )
          .for("share");
        const activeIds = new Set(
          existingWorks.filter((w) => !w.archivedAt).map((w) => w.id),
        );
        const invalid = refIds.filter((id) => !activeIds.has(id));
        if (invalid.length)
          throw new CmsError(
            "validation",
            "Some selected Studio Evidence projects do not exist or are archived.",
            invalid.map((id) => ({
              locale: "both",
              path: `shared.evidence.projects.${id}`,
              message: "Project does not exist or is archived.",
            })),
          );
      }
    }

    if (input.slug !== undefined && kind === "work")
      await changeSlug(tx, item.id, input.slug);
    let reordered = false;
    if (
      input.slots &&
      kind !== "work" &&
      kind !== "profile" &&
      kind !== "studio"
    ) {
      await replaceSlots(tx, item.id, kind, input.slots);
      reordered = true;
    }
    const versions = {} as Record<Locale, number>;
    for (const locale of LOCALES) {
      const version = (drafts[locale]?.version ?? 0) + 1;
      versions[locale] = version;
      const values = {
        payload: parsed[locale],
        payloadDigest: await digest("public-content-v1", parsed[locale]),
        version,
        updatedAt: new Date(),
        updatedBy: actorId(actor),
      };
      if (drafts[locale])
        await tx
          .update(contentDraft)
          .set(values)
          .where(
            and(
              eq(contentDraft.itemId, item.id),
              eq(contentDraft.locale, locale),
            ),
          );
      else
        await tx
          .insert(contentDraft)
          .values({ itemId: item.id, locale, ...values });
      await tx
        .delete(mediaUsage)
        .where(
          and(eq(mediaUsage.itemId, item.id), eq(mediaUsage.locale, locale)),
        );
      for (const [useKey, assetId] of mediaUses(parsed[locale]))
        await tx
          .insert(mediaUsage)
          .values({ assetId, itemId: item.id, locale, useKey });
    }
    await audit(tx, actor, reordered ? "exhibition.reordered" : "draft.saved", {
      itemId: item.id,
    });
    return { versions };
  });
}

async function changeSlug(tx: Tx, itemId: string, wanted: string) {
  const slug = wanted.trim().toLowerCase();
  const [current] = await tx
    .select()
    .from(workSlug)
    .where(and(eq(workSlug.itemId, itemId), eq(workSlug.isCanonical, true)));
  if (current?.slug === slug) return;
  if (!SLUG.test(slug) || slug.length > 120)
    throw new CmsError(
      "validation",
      "The address must use lowercase letters, digits and single hyphens.",
    );
  const [released] = await tx
    .select({ id: contentRelease.id })
    .from(contentRelease)
    .where(eq(contentRelease.itemId, itemId))
    .limit(1);
  if (released)
    throw new CmsError(
      "blocked",
      "A published project keeps its address, so existing links keep working.",
    );
  const [taken] = await tx
    .select()
    .from(workSlug)
    .where(eq(workSlug.slug, slug));
  if (taken)
    throw new CmsError(
      "conflict",
      "Another project already uses this address.",
    );
  if (current) await tx.delete(workSlug).where(eq(workSlug.slug, current.slug));
  await tx.insert(workSlug).values({ slug, itemId, isCanonical: true });
}

/** Replaces an exhibition's draft slots atomically; the database refuses duplicates. */
async function replaceSlots(
  tx: Tx,
  itemId: string,
  kind: PayloadKind,
  slots: Record<string, string | null>,
) {
  const allowed = slotsFor(kind);
  const entries = Object.entries(slots).filter(([, target]) => target);
  for (const [slot] of Object.entries(slots))
    if (!allowed.includes(slot))
      throw new CmsError("validation", `Unknown position: ${slot}`);
  const targets = entries.map(([, t]) => t!);
  if (new Set(targets).size !== targets.length)
    throw new CmsError(
      "validation",
      "A project can hang in one position only.",
    );
  if (kind === "signature" && entries.length !== SIGNATURE_SLOTS.length)
    throw new CmsError(
      "validation",
      "Each of the three signature works needs its project.",
    );
  if (targets.length) {
    const works = await tx
      .select({ id: contentItem.id, archivedAt: contentItem.archivedAt })
      .from(contentItem)
      .where(
        and(inArray(contentItem.id, targets), eq(contentItem.kind, "work")),
      )
      .for("share");
    const ok = new Set(works.filter((w) => !w.archivedAt).map((w) => w.id));
    if (targets.some((t) => !ok.has(t)))
      throw new CmsError(
        "validation",
        "Only existing, unarchived projects can be placed.",
      );
  }
  await tx.delete(draftRelation).where(eq(draftRelation.itemId, itemId));
  for (const [slot, target] of entries)
    await tx.insert(draftRelation).values({
      itemId,
      role: "exhibition_placement",
      slotKey: slot,
      position: allowed.indexOf(slot),
      targetId: target!,
    });
}

// ---- Publishing ---------------------------------------------------------------------------------

async function receipt(
  tx: Tx | Database,
  operationId: string,
  action: string,
  itemId: string,
) {
  const [row] = await tx
    .select()
    .from(operationReceipt)
    .where(eq(operationReceipt.operationId, operationId));
  if (!row) return null;
  if (row.action !== action || row.itemId !== itemId)
    throw new CmsError(
      "conflict",
      "This request was already used for something else.",
    );
  return row.result;
}

const publicRef = () => randomBytes(16).toString("base64url");

/** Publishes both languages of one item from its current drafts. */
export async function publishItem(
  db: Database,
  actor: Actor,
  input: {
    itemId: string;
    expected: Record<Locale, number>;
    operationId: string;
  },
) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(input.operationId))
    throw new CmsError("validation", "Invalid request token.");
  const done = await receipt(db, input.operationId, "publish", input.itemId);
  if (done) return done as { releases: Record<Locale, string> };
  return db.transaction(async (tx) => {
    await lockOwner(tx, actor);
    const item = await loadItem(tx, input.itemId);
    if (item.archivedAt)
      throw new CmsError("state", "Archived projects cannot be published.");
    const kind = payloadKindOf(item);
    const drafts = await lockDrafts(tx, item.id);
    checkVersions(drafts, input.expected);
    const issues = publishIssues(kind, {
      en: drafts.en?.payload,
      vi: drafts.vi?.payload,
    });
    if (issues.length)
      throw new CmsError(
        "validation",
        "This content is not ready to publish.",
        issues,
      );
    const payloads = {
      en: parsePayload(kind, drafts.en!.payload).data!,
      vi: parsePayload(kind, drafts.vi!.payload).data!,
    };
    const uses = Object.fromEntries(
      LOCALES.map((l) => [l, mediaUses(payloads[l])]),
    ) as Record<Locale, Map<string, string>>;
    const assets = [...new Set(LOCALES.flatMap((l) => [...uses[l].values()]))];
    await checkAssets(tx, assets, ["validated"]);
    const geometry = new Map(
      assets.length
        ? (
            await tx
              .select({
                id: mediaAsset.id,
                width: mediaAsset.width,
                height: mediaAsset.height,
              })
              .from(mediaAsset)
              .where(inArray(mediaAsset.id, assets))
          ).map((a) => [a.id, a])
        : [],
    );
    // Placements: every placed Work must itself be published in both languages.
    const slots =
      kind === "signature" || kind === "gallery"
        ? await tx
            .select()
            .from(draftRelation)
            .where(eq(draftRelation.itemId, item.id))
        : [];
    if (kind === "signature" && slots.length !== SIGNATURE_SLOTS.length)
      throw new CmsError(
        "validation",
        "Each of the three signature works needs its project.",
      );
    if (slots.length) {
      const live = await tx
        .select({ itemId: publication.itemId, locale: publication.locale })
        .from(publication)
        .innerJoin(contentItem, eq(contentItem.id, publication.itemId))
        .where(
          and(
            inArray(
              publication.itemId,
              slots.map((s) => s.targetId),
            ),
            isNotNull(publication.releaseId),
            isNull(contentItem.archivedAt),
          ),
        )
        .for("share");
      const both = (id: string) =>
        LOCALES.every((l) =>
          live.some((p) => p.itemId === id && p.locale === l),
        );
      const missing = slots.filter((s) => !both(s.targetId));
      if (missing.length)
        throw new CmsError(
          "validation",
          "Publish the placed projects first (in both languages), or remove them from their positions.",
          missing.map((s) => ({
            locale: "both",
            path: `slots.${s.slotKey}`,
            message: "Project not published",
          })),
        );
    }
    // Studio Evidence Wall: every visible curated Work must itself be published in both languages.
    if (kind === "studio" && payloads.en.kind === "studio") {
      const visibleProjects = payloads.en.shared.evidence.projects.filter(
        (p) => p.visible,
      );
      if (visibleProjects.length) {
        const live = await tx
          .select({ itemId: publication.itemId, locale: publication.locale })
          .from(publication)
          .innerJoin(contentItem, eq(contentItem.id, publication.itemId))
          .where(
            and(
              inArray(
                publication.itemId,
                visibleProjects.map((p) => p.workId),
              ),
              eq(contentItem.kind, "work"),
              isNotNull(publication.releaseId),
              isNull(contentItem.archivedAt),
            ),
          )
          .for("share");
        const both = (id: string) =>
          LOCALES.every((l) =>
            live.some((p) => p.itemId === id && p.locale === l),
          );
        const missing = visibleProjects.filter((p) => !both(p.workId));
        if (missing.length)
          throw new CmsError(
            "validation",
            "Publish the visible Studio Evidence projects in both languages first, or hide them from the Studio Evidence Wall.",
            missing.map((p) => ({
              locale: "both",
              path: `shared.evidence.projects.${p.workId}`,
              message:
                "Project is not published in both languages (or is archived).",
            })),
          );
      }
    }
    const releases = {} as Record<Locale, string>;
    for (const locale of LOCALES) {
      const [{ last }] = await tx
        .select({ last: max(contentRelease.releaseNumber) })
        .from(contentRelease)
        .where(
          and(
            eq(contentRelease.itemId, item.id),
            eq(contentRelease.locale, locale),
          ),
        );
      const [release] = await tx
        .insert(contentRelease)
        .values({
          itemId: item.id,
          itemKind: item.kind,
          locale,
          releaseNumber: (last ?? 0) + 1,
          schemaVersion: SCHEMA_VERSION,
          sourceDraftVersion: drafts[locale]!.version,
          payloadDigest: await digest("public-content-v1", payloads[locale]),
          publicPayload: payloads[locale],
          publishedBy: actorId(actor),
        })
        .returning({ id: contentRelease.id });
      releases[locale] = release.id;
      for (const s of slots)
        await tx.insert(releaseRelation).values({
          releaseId: release.id,
          locale,
          role: "exhibition_placement",
          slotKey: s.slotKey,
          position: s.position,
          targetId: s.targetId,
          dependency: kind === "signature" ? "required" : "optional",
        });
      for (const [useKey, assetId] of uses[locale]) {
        const g = geometry.get(assetId)!;
        await tx.insert(releaseMedia).values({
          releaseId: release.id,
          useKey,
          itemId: item.id,
          locale,
          assetId,
          publicRef: publicRef(),
          publicDescription: { width: g.width!, height: g.height! },
        });
      }
      await tx
        .insert(publication)
        .values({
          itemId: item.id,
          locale,
          releaseId: release.id,
          generation: 1,
          changedBy: actorId(actor),
        })
        .onConflictDoUpdate({
          target: [publication.itemId, publication.locale],
          set: {
            releaseId: release.id,
            generation: sql`${publication.generation} + 1`,
            changedAt: new Date(),
            changedBy: actorId(actor),
          },
        });
    }
    await audit(tx, actor, "content.published", {
      itemId: item.id,
      releaseId: releases.en,
      operationId: input.operationId,
      detail: { kind, releaseVi: releases.vi },
    });
    const result = { releases };
    await tx.insert(operationReceipt).values({
      operationId: input.operationId,
      requestDigest: await digest("mutation-intent-v1", {
        action: "publish",
        itemId: item.id,
        expected: input.expected,
      }),
      actorId: actorId(actor),
      action: "publish",
      itemId: item.id,
      result,
    });
    return result;
  });
}

/**
 * Withdraws a Work in both languages. Its Gallery Wing position is removed in the same transaction
 * — from the curator's draft and, through a new release, from the published wing — so that a later
 * republication never brings the placement back by itself. A Work exhibited in the Grand Hall must be
 * replaced there first.
 */
export async function unpublishWork(
  db: Database,
  actor: Actor,
  input: { itemId: string; operationId: string },
) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(input.operationId))
    throw new CmsError("validation", "Invalid request token.");
  const done = await receipt(db, input.operationId, "unpublish", input.itemId);
  if (done) return done;
  return db.transaction(async (tx) => {
    await lockOwner(tx, actor);
    const item = await loadItem(tx, input.itemId);
    if (item.kind !== "work")
      throw new CmsError(
        "blocked",
        "The museum's rooms stay published; edit and republish them instead.",
      );
    const pointers = await tx
      .select()
      .from(publication)
      .where(eq(publication.itemId, item.id))
      .for("update");
    if (!pointers.some((p) => p.releaseId))
      throw new CmsError("state", "This project is not published.");
    const exhibitions = await tx
      .select()
      .from(contentItem)
      .where(eq(contentItem.kind, "exhibition"));
    const signature = exhibitions.find(
      (e) => e.internalKey === SINGLETONS.signature,
    );
    const gallery = exhibitions.find(
      (e) => e.internalKey === SINGLETONS.gallery,
    );
    if (signature) {
      const inDraft = await tx
        .select()
        .from(draftRelation)
        .where(
          and(
            eq(draftRelation.itemId, signature.id),
            eq(draftRelation.targetId, item.id),
          ),
        );
      const inLive = await tx
        .select({ id: releaseRelation.releaseId })
        .from(releaseRelation)
        .innerJoin(
          publication,
          eq(publication.releaseId, releaseRelation.releaseId),
        )
        .where(
          and(
            eq(publication.itemId, signature.id),
            eq(releaseRelation.targetId, item.id),
          ),
        );
      if (inDraft.length || inLive.length)
        throw new CmsError(
          "blocked",
          "This project is one of the Grand Hall's signature works. Assign another project there and publish the Grand Hall first.",
        );
    }
    await tx
      .update(publication)
      .set({
        releaseId: null,
        generation: sql`${publication.generation} + 1`,
        changedAt: new Date(),
        changedBy: actorId(actor),
      })
      .where(eq(publication.itemId, item.id));
    let withdrawnFrom: string[] = [];
    if (gallery) {
      await tx
        .delete(draftRelation)
        .where(
          and(
            eq(draftRelation.itemId, gallery.id),
            eq(draftRelation.targetId, item.id),
          ),
        );
      withdrawnFrom = await withdrawPlacement(tx, actor, gallery.id, item.id);
    }
    await audit(tx, actor, "content.unpublished", {
      itemId: item.id,
      operationId: input.operationId,
    });
    const result = { withdrawnFrom };
    await tx.insert(operationReceipt).values({
      operationId: input.operationId,
      requestDigest: await digest("mutation-intent-v1", {
        action: "unpublish",
        itemId: item.id,
      }),
      actorId: actorId(actor),
      action: "unpublish",
      itemId: item.id,
      result,
    });
    return result;
  });
}

/** New releases of an exhibition without one Work's placement (published payload unchanged). */
async function withdrawPlacement(
  tx: Tx,
  actor: Actor,
  exhibitionId: string,
  workId: string,
) {
  await tx
    .select()
    .from(publication)
    .where(eq(publication.itemId, exhibitionId))
    .for("update");
  const live = await tx
    .select({ locale: publication.locale, release: contentRelease })
    .from(publication)
    .innerJoin(contentRelease, eq(contentRelease.id, publication.releaseId))
    .where(eq(publication.itemId, exhibitionId));
  const touched: string[] = [];
  for (const { locale, release } of live) {
    const relations = await tx
      .select()
      .from(releaseRelation)
      .where(eq(releaseRelation.releaseId, release.id));
    if (!relations.some((r) => r.targetId === workId)) continue;
    const [{ last }] = await tx
      .select({ last: max(contentRelease.releaseNumber) })
      .from(contentRelease)
      .where(
        and(
          eq(contentRelease.itemId, exhibitionId),
          eq(contentRelease.locale, locale),
        ),
      );
    const [next] = await tx
      .insert(contentRelease)
      .values({
        itemId: exhibitionId,
        itemKind: "exhibition",
        locale,
        releaseNumber: (last ?? 0) + 1,
        schemaVersion: release.schemaVersion,
        sourceDraftVersion: release.sourceDraftVersion,
        payloadDigest: release.payloadDigest,
        publicPayload: release.publicPayload,
        publishedBy: actorId(actor),
      })
      .returning({ id: contentRelease.id });
    for (const r of relations.filter((r) => r.targetId !== workId))
      await tx.insert(releaseRelation).values({ ...r, releaseId: next.id });
    await tx
      .update(publication)
      .set({
        releaseId: next.id,
        generation: sql`${publication.generation} + 1`,
        changedAt: new Date(),
        changedBy: actorId(actor),
      })
      .where(
        and(
          eq(publication.itemId, exhibitionId),
          eq(publication.locale, locale),
        ),
      );
    await audit(tx, actor, "relation.visibility_changed", {
      itemId: exhibitionId,
      releaseId: next.id,
      detail: { removed: workId, locale },
    });
    touched.push(locale);
  }
  return touched;
}

/** Restores the drafts (and slots) to what is currently published. */
export async function revertDraft(
  db: Database,
  actor: Actor,
  input: { itemId: string; expected: Record<Locale, number> },
) {
  return db.transaction(async (tx) => {
    const item = await loadItem(tx, input.itemId);
    const drafts = await lockDrafts(tx, item.id);
    checkVersions(drafts, input.expected);
    const live = await tx
      .select({ locale: publication.locale, release: contentRelease })
      .from(publication)
      .innerJoin(contentRelease, eq(contentRelease.id, publication.releaseId))
      .where(eq(publication.itemId, item.id));
    if (live.length !== LOCALES.length)
      throw new CmsError("state", "Nothing is published to return to.");
    for (const { locale, release } of live) {
      await tx
        .update(contentDraft)
        .set({
          payload: release.publicPayload,
          payloadDigest: release.payloadDigest,
          version: drafts[locale as Locale]!.version + 1,
          updatedAt: new Date(),
          updatedBy: actorId(actor),
        })
        .where(
          and(
            eq(contentDraft.itemId, item.id),
            eq(contentDraft.locale, locale),
          ),
        );
      await tx
        .delete(mediaUsage)
        .where(
          and(eq(mediaUsage.itemId, item.id), eq(mediaUsage.locale, locale)),
        );
      const parsed = parsePayload(payloadKindOf(item), release.publicPayload);
      if (parsed.success)
        for (const [useKey, assetId] of mediaUses(parsed.data))
          await tx
            .insert(mediaUsage)
            .values({ assetId, itemId: item.id, locale, useKey });
    }
    if (item.kind === "exhibition") {
      const relations = await tx
        .select()
        .from(releaseRelation)
        .where(eq(releaseRelation.releaseId, live[0].release.id));
      await tx.delete(draftRelation).where(eq(draftRelation.itemId, item.id));
      for (const r of relations)
        await tx.insert(draftRelation).values({
          itemId: item.id,
          role: r.role,
          slotKey: r.slotKey,
          position: r.position,
          targetId: r.targetId,
        });
    }
    await audit(tx, actor, "draft.reverted", { itemId: item.id });
  });
}

export async function archiveWork(
  db: Database,
  actor: Actor,
  itemId: string,
  archive: boolean,
) {
  return db.transaction(async (tx) => {
    const item = await loadItem(tx, itemId);
    if (item.kind !== "work")
      throw new CmsError("blocked", "Only projects can be archived.");
    if (archive) {
      const live = await tx
        .select()
        .from(publication)
        .where(
          and(eq(publication.itemId, itemId), isNotNull(publication.releaseId)),
        );
      if (live.length)
        throw new CmsError(
          "blocked",
          "Unpublish this project before archiving it.",
        );
      const signature = await tx
        .select({ id: draftRelation.itemId })
        .from(draftRelation)
        .innerJoin(contentItem, eq(contentItem.id, draftRelation.itemId))
        .where(
          and(
            eq(draftRelation.targetId, itemId),
            eq(contentItem.internalKey, SINGLETONS.signature),
          ),
        );
      if (signature.length)
        throw new CmsError(
          "blocked",
          "Assign another project to its Grand Hall position first.",
        );
      await tx.delete(draftRelation).where(eq(draftRelation.targetId, itemId));
    }
    await tx
      .update(contentItem)
      .set({ archivedAt: archive ? new Date() : null })
      .where(eq(contentItem.id, itemId));
    await audit(tx, actor, archive ? "item.archived" : "item.restored", {
      itemId,
    });
  });
}

/** Permanently removes a project that was never published (its drafts only). */
export async function deleteUnpublishedWork(
  db: Database,
  actor: Actor,
  itemId: string,
) {
  return db.transaction(async (tx) => {
    const item = await loadItem(tx, itemId);
    if (item.kind !== "work")
      throw new CmsError("blocked", "Only projects can be deleted.");
    const [released] = await tx
      .select({ id: contentRelease.id })
      .from(contentRelease)
      .where(eq(contentRelease.itemId, itemId))
      .limit(1);
    if (released)
      throw new CmsError(
        "blocked",
        "A project that was ever published is archived, never deleted, so its history stays intact.",
      );
    const placed = await tx
      .select()
      .from(draftRelation)
      .where(eq(draftRelation.targetId, itemId));
    if (placed.length)
      throw new CmsError(
        "blocked",
        "Remove this project from its exhibition position first.",
      );
    await tx.delete(mediaUsage).where(eq(mediaUsage.itemId, itemId));
    await tx.delete(contentDraft).where(eq(contentDraft.itemId, itemId));
    await tx.delete(publication).where(eq(publication.itemId, itemId));
    await tx.delete(workSlug).where(eq(workSlug.itemId, itemId));
    await tx.delete(contentItem).where(eq(contentItem.id, itemId));
    await audit(tx, actor, "item.deleted", { itemId });
  });
}

// ---- Reading for the admin -------------------------------------------------------------------------

export type ItemStatus = "draft-only" | "published" | "changed" | "unpublished";

export type DraftDataIssue = {
  code:
    | "missing_draft"
    | "missing_en_draft"
    | "missing_vi_draft"
    | "malformed_draft";
  summary: string;
  invalidLocales: Locale[];
};

function safeUpdatedAt(
  dates: Array<Date | string | null | undefined>,
  fallback: Date,
): Date {
  const valid = dates
    .map((value) =>
      value instanceof Date ? value : value ? new Date(value) : null,
    )
    .filter((d): d is Date => !!d && !Number.isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());
  return valid.at(-1) ?? fallback;
}

function safeTitleFromUnknown(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const text = (value as Record<string, unknown>).text;
  if (!text || typeof text !== "object") return null;
  const title = (text as Record<string, unknown>).title;
  return typeof title === "string" && title.trim().length > 0
    ? title.trim()
    : null;
}

function safeOrderFromUnknown(value: unknown): number | null {
  if (!value || typeof value !== "object") return null;
  const shared = (value as Record<string, unknown>).shared;
  if (!shared || typeof shared !== "object") return null;
  const order = (shared as Record<string, unknown>).order;
  return typeof order === "number" && Number.isFinite(order) ? order : null;
}

function singletonTitle(kind: PayloadKind, internalKey: string): string {
  switch (kind) {
    case "profile":
      return "Light Court, Threshold & The Maker";
    case "studio":
      return "The Private Studio";
    case "signature":
      return "Grand Hall — Signature Collection";
    case "gallery":
      return "Gallery Wing";
    default:
      return internalKey;
  }
}

export type ItemSummaryInput = {
  item: {
    id: string;
    kind: string;
    internalKey: string;
    archivedAt: Date | null;
    createdAt: Date;
  };
  drafts: Partial<
    Record<
      Locale,
      {
        version: number;
        payload: unknown;
        digest: string;
        updatedAt: Date;
      }
    >
  >;
  pubs: Partial<
    Record<
      Locale,
      {
        releaseId: string | null;
        digest: string | null;
        changedAt: Date;
        releaseNumber: number | null;
      }
    >
  >;
  slug: string | null;
  draftSlots: { slot: string; target: string }[];
};

/**
 * Safely projects one CMS item summary without throwing on malformed JSONB drafts or missing
 * locale records. Invalid drafts are isolated with an explicit `dataIssue` diagnostic.
 */
export function projectItemSummary(input: ItemSummaryInput) {
  const { item, drafts: d, pubs: p, slug, draftSlots } = input;
  const kind = payloadKindOf(item);
  const published = LOCALES.every((l) => p[l]?.releaseId);
  const everPublished = LOCALES.some((l) => p[l]);
  const changed =
    published && LOCALES.some((l) => d[l]?.digest !== p[l]?.digest);
  const status: ItemStatus = published
    ? changed
      ? "changed"
      : "published"
    : everPublished
      ? "unpublished"
      : "draft-only";

  const enParsed = d.en ? parsePayload(kind, d.en.payload) : null;
  const viParsed = d.vi ? parsePayload(kind, d.vi.payload) : null;

  let dataIssue: DraftDataIssue | null = null;
  if (!d.en && !d.vi) {
    dataIssue = {
      code: "missing_draft",
      summary: "Both English and Vietnamese drafts are missing.",
      invalidLocales: ["en", "vi"],
    };
  } else if (!d.en) {
    dataIssue = {
      code: "missing_en_draft",
      summary: "English draft record is missing.",
      invalidLocales: ["en"],
    };
  } else if (!d.vi) {
    dataIssue = {
      code: "missing_vi_draft",
      summary: "Vietnamese draft record is missing.",
      invalidLocales: ["vi"],
    };
  } else {
    const invalidLocales: Locale[] = [];
    if (enParsed && !enParsed.success) invalidLocales.push("en");
    if (viParsed && !viParsed.success) invalidLocales.push("vi");
    if (invalidLocales.length > 0) {
      dataIssue = {
        code: "malformed_draft",
        summary: `Saved ${invalidLocales.map((l) => l.toUpperCase()).join(" / ")} draft data does not match the expected schema and requires recovery.`,
        invalidLocales,
      };
    }
  }

  let title: string;
  if (kind === "work") {
    const enTitle =
      enParsed?.success && enParsed.data.kind === "work"
        ? enParsed.data.text.title
        : safeTitleFromUnknown(d.en?.payload);
    const viTitle =
      viParsed?.success && viParsed.data.kind === "work"
        ? viParsed.data.text.title
        : safeTitleFromUnknown(d.vi?.payload);
    title = enTitle || viTitle || slug || item.internalKey;
  } else {
    title = singletonTitle(kind, item.internalKey);
  }

  let order = 0;
  if (kind === "work") {
    order =
      enParsed?.success && enParsed.data.kind === "work"
        ? enParsed.data.shared.order
        : viParsed?.success && viParsed.data.kind === "work"
          ? viParsed.data.shared.order
          : (safeOrderFromUnknown(d.en?.payload) ??
            safeOrderFromUnknown(d.vi?.payload) ??
            999);
  }

  return {
    id: item.id,
    kind,
    internalKey: item.internalKey,
    slug,
    title,
    archivedAt: item.archivedAt,
    status,
    dataIssue,
    versions: { en: d.en?.version ?? 0, vi: d.vi?.version ?? 0 },
    updatedAt: safeUpdatedAt(
      [d.en?.updatedAt, d.vi?.updatedAt],
      item.createdAt,
    ),
    publishedAt: p.en?.releaseId ? p.en.changedAt : null,
    releaseNumber: p.en?.releaseNumber ?? null,
    order,
    draftSlots,
  };
}

export async function listItems(db: Database) {
  const [items, drafts, pubs, slugs, draftSlots] = await db.transaction(
    (tx) =>
      Promise.all([
        tx.select().from(contentItem).orderBy(contentItem.createdAt),
        tx
          .select({
            itemId: contentDraft.itemId,
            locale: contentDraft.locale,
            version: contentDraft.version,
            payload: contentDraft.payload,
            digest: contentDraft.payloadDigest,
            updatedAt: contentDraft.updatedAt,
          })
          .from(contentDraft),
        tx
          .select({
            itemId: publication.itemId,
            locale: publication.locale,
            releaseId: publication.releaseId,
            generation: publication.generation,
            changedAt: publication.changedAt,
            digest: contentRelease.payloadDigest,
            releaseNumber: contentRelease.releaseNumber,
          })
          .from(publication)
          .leftJoin(
            contentRelease,
            eq(contentRelease.id, publication.releaseId),
          ),
        tx.select().from(workSlug).where(eq(workSlug.isCanonical, true)),
        tx.select().from(draftRelation),
      ]),
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
  return items.map((item) => {
    const d = Object.fromEntries(
      drafts.filter((x) => x.itemId === item.id).map((x) => [x.locale, x]),
    ) as Partial<Record<Locale, (typeof drafts)[number]>>;
    const p = Object.fromEntries(
      pubs.filter((x) => x.itemId === item.id).map((x) => [x.locale, x]),
    ) as Partial<Record<Locale, (typeof pubs)[number]>>;
    const summary = projectItemSummary({
      item,
      drafts: d,
      pubs: p,
      slug: slugs.find((s) => s.itemId === item.id)?.slug ?? null,
      draftSlots: draftSlots
        .filter((s) => s.itemId === item.id)
        .map((s) => ({ slot: s.slotKey, target: s.targetId })),
    });
    if (summary.dataIssue) {
      reportContentDiagnostic({
        boundary: "cms.listItems",
        code: summary.dataIssue.code,
        itemId: item.id,
        kind: summary.kind,
      });
    }
    return summary;
  });
}

function slotFingerprint(slots: { slot: string; target: string }[]) {
  return slots
    .map((d) => `${d.slot}=${d.target}`)
    .sort()
    .join(",");
}

/**
 * Returns the subset of published exhibition IDs whose draft placements differ from the currently
 * published English release placements, in one batched query using already-loaded draft slots.
 */
export async function changedExhibitionSlotIds(
  db: Database,
  exhibitions: { id: string; draftSlots: { slot: string; target: string }[] }[],
): Promise<Set<string>> {
  if (!exhibitions.length) return new Set();
  const liveRows = await db
    .select({
      itemId: publication.itemId,
      slot: releaseRelation.slotKey,
      target: releaseRelation.targetId,
    })
    .from(publication)
    .innerJoin(
      releaseRelation,
      eq(releaseRelation.releaseId, publication.releaseId),
    )
    .where(
      and(
        inArray(
          publication.itemId,
          exhibitions.map((e) => e.id),
        ),
        eq(publication.locale, "en"),
      ),
    );
  const liveByItem = new Map<string, { slot: string; target: string }[]>();
  for (const row of liveRows) {
    const list = liveByItem.get(row.itemId) ?? [];
    list.push({ slot: row.slot, target: row.target });
    liveByItem.set(row.itemId, list);
  }
  const changed = new Set<string>();
  for (const exhibition of exhibitions) {
    const draftSig = slotFingerprint(exhibition.draftSlots);
    const liveSig = slotFingerprint(liveByItem.get(exhibition.id) ?? []);
    if (draftSig !== liveSig) changed.add(exhibition.id);
  }
  return changed;
}

/** Whether the published exhibition's placements differ from the curator's draft. */
export async function slotsChanged(db: Database, itemId: string) {
  const [draft, live] = await db.transaction(
    (tx) =>
      Promise.all([
        tx
          .select({
            slot: draftRelation.slotKey,
            target: draftRelation.targetId,
          })
          .from(draftRelation)
          .where(eq(draftRelation.itemId, itemId)),
        tx
          .select({
            slot: releaseRelation.slotKey,
            target: releaseRelation.targetId,
          })
          .from(publication)
          .innerJoin(
            releaseRelation,
            eq(releaseRelation.releaseId, publication.releaseId),
          )
          .where(
            and(eq(publication.itemId, itemId), eq(publication.locale, "en")),
          ),
      ]),
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
  return slotFingerprint(draft) !== slotFingerprint(live);
}

export async function getEditable(db: Database, itemId: string) {
  const [item, drafts, [slug], slots, releases, pubs] = await db.transaction(
    (tx) =>
      Promise.all([
        loadItem(tx, itemId),
        tx.select().from(contentDraft).where(eq(contentDraft.itemId, itemId)),
        tx
          .select()
          .from(workSlug)
          .where(
            and(eq(workSlug.itemId, itemId), eq(workSlug.isCanonical, true)),
          ),
        tx.select().from(draftRelation).where(eq(draftRelation.itemId, itemId)),
        tx
          .select({
            id: contentRelease.id,
            locale: contentRelease.locale,
            number: contentRelease.releaseNumber,
            publishedAt: contentRelease.publishedAt,
            digest: contentRelease.payloadDigest,
          })
          .from(contentRelease)
          .where(eq(contentRelease.itemId, itemId))
          .orderBy(desc(contentRelease.publishedAt)),
        tx.select().from(publication).where(eq(publication.itemId, itemId)),
      ]),
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
  const kind = payloadKindOf(item);
  const byLocale = Object.fromEntries(
    drafts.map((d) => [d.locale, d]),
  ) as Partial<Record<Locale, typeof contentDraft.$inferSelect>>;
  const enDraft = byLocale.en;
  const viDraft = byLocale.vi;
  const enParsed = enDraft ? parsePayload(kind, enDraft.payload) : null;
  const viParsed = viDraft ? parsePayload(kind, viDraft.payload) : null;

  let dataIssue: DraftDataIssue | null = null;
  if (!enDraft && !viDraft) {
    dataIssue = {
      code: "missing_draft",
      summary: "Both English and Vietnamese drafts are missing.",
      invalidLocales: ["en", "vi"],
    };
  } else if (!enDraft) {
    dataIssue = {
      code: "missing_en_draft",
      summary: "English draft record is missing.",
      invalidLocales: ["en"],
    };
  } else if (!viDraft) {
    dataIssue = {
      code: "missing_vi_draft",
      summary: "Vietnamese draft record is missing.",
      invalidLocales: ["vi"],
    };
  } else {
    const invalidLocales: Locale[] = [];
    if (enParsed && !enParsed.success) invalidLocales.push("en");
    if (viParsed && !viParsed.success) invalidLocales.push("vi");
    if (invalidLocales.length > 0) {
      dataIssue = {
        code: "malformed_draft",
        summary: `Saved ${invalidLocales.map((l) => l.toUpperCase()).join(" / ")} draft data does not match the expected schema and requires recovery.`,
        invalidLocales,
      };
    }
  }
  if (dataIssue) {
    reportContentDiagnostic({
      boundary: "cms.getEditable",
      code: dataIssue.code,
      itemId,
      kind,
    });
  }
  const base = {
    item,
    kind,
    slug: slug?.slug ?? null,
    everReleased: releases.length > 0,
    versions: { en: enDraft?.version ?? 0, vi: viDraft?.version ?? 0 },
    digests: {
      en: enDraft?.payloadDigest ?? "",
      vi: viDraft?.payloadDigest ?? "",
    },
    slots: Object.fromEntries(
      slots.map((s) => [s.slotKey, s.targetId]),
    ) as Record<string, string>,
    releases,
    publication: Object.fromEntries(pubs.map((p) => [p.locale, p])) as Partial<
      Record<Locale, typeof publication.$inferSelect>
    >,
  };
  if (dataIssue || !enParsed?.success || !viParsed?.success) {
    const issue: DraftDataIssue = dataIssue ?? {
      code: "malformed_draft",
      summary:
        "Saved draft data does not match the expected schema and requires recovery.",
      invalidLocales: ["en", "vi"],
    };
    return {
      ...base,
      ok: false as const,
      dataIssue: issue,
      payloads: null,
    };
  }
  return {
    ...base,
    ok: true as const,
    dataIssue: null,
    payloads: {
      en: enParsed.data,
      vi: viParsed.data,
    },
  };
}

export async function recentAudit(db: Database, limit = 50) {
  return db
    .select()
    .from(auditEvent)
    .orderBy(desc(auditEvent.occurredAt))
    .limit(limit);
}
