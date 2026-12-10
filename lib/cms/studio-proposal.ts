import { eq } from "drizzle-orm";
import { STUDIO_PROPOSAL_V120 } from "../../content/studio-proposal-v120";
import type { Database } from "../db/client";
import {
  contentDraft,
  contentItem,
  contentRelease,
  publication,
} from "../db/schema";
import type { Actor } from "./audit";
import { changedPaths } from "./brand";
import {
  LOCALES,
  SINGLETONS,
  parsePayload,
  type Locale,
  type StudioPayload,
} from "./payloads";
import { saveDraft } from "./service";

/**
 * Pure transformation applying the CURATOR-02 commercial content proposal onto an existing
 * StudioPayload while preserving all Owner-curated shared settings (solution order, project
 * visibility/order/solution mappings/media) and per-project overrides.
 */
export function applyStudioProposalV120(current: StudioPayload): StudioPayload {
  const p = STUDIO_PROPOSAL_V120[current.locale];
  const t = current.text;
  return {
    ...current,
    text: {
      ...t,
      meta: { ...p.meta },
      invitation: {
        ...t.invitation,
        positioning: p.invitation.positioning,
        narrative: p.invitation.narrative,
      },
      solutions: {
        ...t.solutions,
        title: p.solutions.title,
        intro: p.solutions.intro,
        note: p.solutions.note,
        noPublishedLink: p.solutions.noPublishedLink,
      },
      evidence: {
        ...t.evidence,
        title: p.evidence.title,
        intro: p.evidence.intro,
        publishedWorksHeading: p.evidence.publishedWorksHeading,
        approvalPendingLabel: p.evidence.approvalPendingLabel,
        documentedLabel: p.evidence.documentedLabel,
        conceptualVisualNote: p.evidence.conceptualVisualNote,
        billyEntry: {
          ...t.evidence.billyEntry,
          category: p.evidence.billyEntry.category,
          summary: p.evidence.billyEntry.summary,
          highlights: [...p.evidence.billyEntry.highlights],
          badge: p.evidence.billyEntry.badge,
        },
        emptyState: { ...p.evidence.emptyState },
        unavailableState: { ...p.evidence.unavailableState },
      },
      method: {
        ...t.method,
        title: p.method.title,
        intro: p.method.intro,
        aiDisciplineTitle: p.method.aiDisciplineTitle,
        aiDisciplineBody: p.method.aiDisciplineBody,
        engagements: {
          ...t.method.engagements,
          intro: p.method.engagements.intro,
          commercialNote: p.method.engagements.commercialNote,
        },
      },
      conversation: {
        ...t.conversation,
        intro: p.conversation.intro,
        composer: {
          ...t.conversation.composer,
          intro: p.conversation.composer.intro,
          disclosure: p.conversation.composer.disclosure,
        },
      },
    },
  };
}

export class StudioProposalRefused extends Error {}

/**
 * Prepares the CURATOR-02 commercial copy refinement as the Private Studio's draft, for the
 * Owner to review in `/admin/studio` and Draft Preview and explicitly publish (or discard).
 *
 * Safety rules:
 * - Refuses if the Studio draft already holds unpublished Owner changes (never overwrites work).
 * - Never publishes automatically (publishing is always an Owner TOTP-confirmed decision).
 */
export async function proposeStudioCopy(
  db: Database,
  actor: Actor,
  options: { apply: boolean },
) {
  const [item] = await db
    .select()
    .from(contentItem)
    .where(eq(contentItem.internalKey, SINGLETONS.studio));
  if (!item) {
    throw new StudioProposalRefused(
      "The Private Studio singleton has not been initialized yet. Run content:import-studio first.",
    );
  }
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

  const next = {} as Record<Locale, StudioPayload>;
  const changes: Record<Locale, string[]> = { en: [], vi: [] };

  for (const l of LOCALES) {
    const draft = draftOf(l);
    if (!draft) {
      throw new StudioProposalRefused(
        `The Private Studio ${l.toUpperCase()} draft is missing.`,
      );
    }
    const release = liveOf(l);
    if (
      (release && draft.payloadDigest !== release.payloadDigest) ||
      (!release && draft.version > 1)
    ) {
      throw new StudioProposalRefused(
        "The Private Studio draft holds unpublished changes. Publish or discard them in /admin/studio first; nothing was overwritten.",
      );
    }
    const parsed = parsePayload("studio", draft.payload);
    if (!parsed.success) {
      throw new StudioProposalRefused(
        `The Private Studio ${l.toUpperCase()} draft could not be parsed.`,
      );
    }
    next[l] = applyStudioProposalV120(parsed.data);
    changes[l] = changedPaths(parsed.data, next[l]);
  }

  const unchanged = LOCALES.every((l) => changes[l].length === 0);
  if (!options.apply || unchanged) {
    return { applied: false, unchanged, changes };
  }

  const expected = Object.fromEntries(
    LOCALES.map((l) => [l, draftOf(l)!.version]),
  ) as Record<Locale, number>;

  await saveDraft(db, actor, {
    itemId: item.id,
    expected,
    payloads: next,
  });

  return { applied: true, unchanged, changes };
}
