import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { BRAND } from "../../content/brand";
import type { Database } from "../db/client";
import { TEST_SCHEMA, dbSchemaName } from "../db/name";
import {
  contentDraft,
  contentItem,
  contentRelease,
  publication,
} from "../db/schema";
import type { Actor } from "./audit";
import {
  LOCALES,
  SINGLETONS,
  canonicalJson,
  parsePayload,
  type Locale,
  type ProfilePayload,
} from "./payloads";
import { publishItem, saveDraft } from "./service";

/**
 * The Phase 06 brand foundations (content/brand.ts, D49) applied to the museum profile. Everything
 * the owner set that the brand does not name stays as it is: contact links, the portrait and its
 * description, the name, the enter button and the archive title.
 */
export function brandProfile(current: ProfilePayload): ProfilePayload {
  const b = BRAND[current.locale];
  const t = current.text;
  return {
    ...current,
    text: {
      ...t,
      lightCourt: {
        ...t.lightCourt,
        identity: b.identity,
        title: b.tagline,
        statement: b.hero,
      },
      threshold: { title: b.positioning, line: b.supporting },
      archive: { ...t.archive, intro: b.hero },
      maker: {
        ...t.maker,
        positioning: b.identity,
        statement: b.statement,
        biography: b.biography,
        capabilities: b.capabilitiesIntro,
        capabilityList: b.capabilities.map((c) => ({ ...c })),
        philosophy: b.philosophy,
        principles: [...b.pillars],
        contactTitle: b.invitation,
        contactLabel: b.cta,
      },
    },
  };
}

/** Dotted paths whose values differ between two payloads (for the review summary). */
export function changedPaths(a: unknown, b: unknown, path = ""): string[] {
  if (canonicalJson(a ?? null) === canonicalJson(b ?? null)) return [];
  const objects =
    a &&
    b &&
    typeof a === "object" &&
    typeof b === "object" &&
    !Array.isArray(a) &&
    !Array.isArray(b);
  if (!objects) return [path || "(root)"];
  const keys = new Set([
    ...Object.keys(a as object),
    ...Object.keys(b as object),
  ]);
  return [...keys].flatMap((k) =>
    changedPaths(
      (a as Record<string, unknown>)[k],
      (b as Record<string, unknown>)[k],
      path ? `${path}.${k}` : k,
    ),
  );
}

export class BrandProposalRefused extends Error {}

/**
 * Prepares the brand copy as the profile's draft, for the owner to review in the preview and to
 * publish (or revert) in the workspace. Refuses when the draft already holds unpublished changes,
 * so nothing the owner wrote is overwritten. `publish` exists for disposable test databases only.
 */
export async function proposeBrand(
  db: Database,
  actor: Actor,
  o: { apply: boolean; publish?: boolean },
) {
  if (o.publish && !TEST_SCHEMA.test(dbSchemaName()))
    throw new BrandProposalRefused(
      "Publishing the brand copy is the owner's decision; only a test database may do it here.",
    );
  const [item] = await db
    .select()
    .from(contentItem)
    .where(eq(contentItem.internalKey, SINGLETONS.profile));
  if (!item) throw new BrandProposalRefused("There is no museum profile yet.");
  const drafts = await db
    .select()
    .from(contentDraft)
    .where(eq(contentDraft.itemId, item.id));
  const live = await db
    .select({ locale: publication.locale, release: contentRelease })
    .from(publication)
    .innerJoin(contentRelease, eq(contentRelease.id, publication.releaseId))
    .where(eq(publication.itemId, item.id));
  const draftOf = (l: Locale) => drafts.find((d) => d.locale === l);
  const liveOf = (l: Locale) => live.find((p) => p.locale === l)?.release;
  for (const l of LOCALES) {
    const draft = draftOf(l),
      release = liveOf(l);
    if (!draft || !release)
      throw new BrandProposalRefused(
        "The profile is not published in both languages.",
      );
    if (draft.payloadDigest !== release.payloadDigest)
      throw new BrandProposalRefused(
        "The profile draft holds changes that are not published. Publish or revert them in the workspace first; nothing was changed.",
      );
  }
  const next = {} as Record<Locale, ProfilePayload>;
  const changes: Record<Locale, string[]> = { en: [], vi: [] };
  for (const l of LOCALES) {
    const parsed = parsePayload("profile", liveOf(l)!.publicPayload);
    if (!parsed.success)
      throw new BrandProposalRefused(
        "The published profile could not be read.",
      );
    next[l] = brandProfile(parsed.data);
    changes[l] = changedPaths(parsed.data, next[l]);
  }
  const unchanged = LOCALES.every((l) => changes[l].length === 0);
  if (!o.apply || unchanged) return { applied: false, unchanged, changes };
  const expected = Object.fromEntries(
    LOCALES.map((l) => [l, draftOf(l)!.version]),
  ) as Record<Locale, number>;
  const { versions } = await saveDraft(db, actor, {
    itemId: item.id,
    expected,
    payloads: next,
  });
  if (o.publish)
    await publishItem(db, actor, {
      itemId: item.id,
      expected: versions,
      operationId: randomBytes(18).toString("base64url"),
    });
  return { applied: true, published: !!o.publish, unchanged, changes };
}
