import type { Locale } from "../../content/portfolio";
import { publicContact } from "../../content/portfolio";
import {
  STUDIO_CONTENT,
  type SolutionId,
  type StudioContent,
} from "../../content/studio";
import { SOLUTION_IDS, type StudioPayload } from "../cms/payloads";
import { publishedBundle } from "../cms/public";
import {
  publicMediaUrl,
  toWorks,
  variantsOf,
  type Bundle,
  type MediaRef,
  type MediaUrl,
  type PublicWork,
} from "../cms/view";
import type { ImageVariant } from "../gallery/contract";

/**
 * Fallback v1.1.0 mapping between the five commercial solution families and published works.
 * Used only when a database has not yet bootstrapped the `private-studio` singleton.
 *
 * Rules:
 * - Only works ACTUALLY present in the live published CMS read model are surfaced.
 * - Never invents slugs, URLs, or unpublished works.
 */
export const SOLUTION_WORK_SLUGS: Record<SolutionId, readonly string[]> = {
  "digital-brand-experiences": [
    "hospitality-platform",
    "kig-holding",
    "billy-museum",
  ],
  "business-operations-automation": [
    "freight-operations",
    "uniwave-go-freight",
  ],
  "custom-software-platforms": [
    "freight-operations",
    "hospitality-platform",
    "logistics-client-portal",
    "viet-han-spa",
  ],
  "technical-consulting-architecture": [
    "freight-operations",
    "logistics-client-portal",
    "billy-museum",
  ],
  "digital-product-reinvention": [
    "hospitality-platform",
    "logistics-client-portal",
  ],
};

/** Solutions directly demonstrated by BILLY — The Museum of Built Worlds itself. */
export const BILLY_SELF_PROOF_SOLUTIONS = new Set<SolutionId>([
  "digital-brand-experiences",
  "technical-consulting-architecture",
]);

/**
 * Primary commercial solution associated with a known published project slug.
 * Returns null for slugs with no verified editorial mapping so we never infer
 * unsupported project-to-solution relationships.
 */
const PRIMARY_SOLUTION_BY_SLUG: Record<string, SolutionId> = {
  "freight-operations": "business-operations-automation",
  "uniwave-go-freight": "business-operations-automation",
  "hospitality-platform": "digital-brand-experiences",
  "kig-holding": "digital-brand-experiences",
  "logistics-client-portal": "custom-software-platforms",
  "viet-han-spa": "custom-software-platforms",
};

export function resolvePrimarySolutionForSlug(slug: string): SolutionId | null {
  return PRIMARY_SOLUTION_BY_SLUG[slug] ?? null;
}

/** Builds a locale-aware Studio inquiry URL from a published case study without inventing unmapped links. */
export function studioCaseStudyInquiryHref(
  locale: Locale,
  slug: string,
  primaryOverride?: SolutionId | null,
): string {
  const params = new URLSearchParams();
  const primary =
    primaryOverride !== undefined
      ? primaryOverride
      : resolvePrimarySolutionForSlug(slug);
  if (primary) params.set("topic", primary);
  params.set("ref", slug);
  return `/${locale}/work-with-me?${params.toString()}#conversation`;
}

export type StudioContact = {
  email: string;
  github: string;
  linkedin: string;
};

export type StudioEvidenceLink = {
  kind: "museum" | "work";
  href: string;
  label: string;
  slug?: string;
};

export type StudioEvidenceMedia = {
  variants: ImageVariant[];
  width: number;
  height: number;
  alt: string;
  caption?: string;
  conceptual: boolean;
};

export type StudioEvidenceWork = PublicWork & {
  studioSummary?: string;
  studioMedia?: StudioEvidenceMedia | null;
};

export type StudioResolvedEvidence = {
  status: "ready" | "empty" | "unavailable";
  works: StudioEvidenceWork[];
  bySolution: Record<SolutionId, StudioEvidenceLink[]>;
  solutionsBySlug: Record<string, SolutionId[]>;
  showBillyEntry: boolean;
  billySolutions: SolutionId[];
};

export type StudioPublicData = {
  locale: Locale;
  makerName: string;
  contact: StudioContact;
  copy: StudioContent;
  evidence: StudioResolvedEvidence;
  source: "cms" | "fallback";
};

/**
 * Merges a structured CMS StudioPayload onto the verified v1.1.0 fallback defaults,
 * preserving fixed system chrome, accessibility strings, and architectural alt text
 * while applying every Owner-editable commercial field and Solution ordering.
 */
export function toStudioContent(
  locale: Locale,
  payload: StudioPayload | null | undefined,
): StudioContent {
  const base = STUDIO_CONTENT[locale];
  if (!payload) return base;
  const t = payload.text;
  const itemsById = new Map(t.solutions.items.map((item) => [item.id, item]));
  const orderedSolutions = payload.shared.solutionOrder
    .map((id) => itemsById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const stagesById = new Map(t.method.stages.map((s) => [s.id, s]));
  const orderedStages = base.method.stages.map(
    (s) => stagesById.get(s.id) ?? s,
  );
  const modelsById = new Map(
    t.method.engagements.items.map((item) => [item.id, item]),
  );
  const orderedModels = base.method.engagements.items.map(
    (m) => modelsById.get(m.id) ?? m,
  );

  return {
    meta: {
      title: t.meta.title,
      description: t.meta.description,
      ogAlt: t.meta.ogAlt,
    },
    chrome: {
      ...base.chrome,
      currentLocationLabel: t.chrome.currentLocationLabel,
      primaryCta: t.chrome.primaryCta,
      footerNote: t.chrome.footerNote,
      footerChapter: t.chrome.footerChapter,
      sections: { ...t.chrome.sections },
    },
    invitation: {
      ...base.invitation,
      eyebrow: t.invitation.eyebrow,
      identity: t.invitation.identity,
      headline: t.invitation.headline,
      positioning: t.invitation.positioning,
      narrative: t.invitation.narrative,
      capabilities: [...t.invitation.capabilities],
      primaryCta: t.invitation.primaryCta,
      secondaryCta: t.invitation.secondaryCta,
      pillars: [
        t.invitation.pillars[0],
        t.invitation.pillars[1],
        t.invitation.pillars[2],
      ],
    },
    solutions: {
      eyebrow: t.solutions.eyebrow,
      title: t.solutions.title,
      intro: t.solutions.intro,
      note: t.solutions.note,
      labels: {
        ...base.solutions.labels,
        noPublishedLink: t.solutions.noPublishedLink,
      },
      items:
        orderedSolutions.length === base.solutions.items.length
          ? orderedSolutions
          : base.solutions.items,
    },
    evidence: {
      ...base.evidence,
      eyebrow: t.evidence.eyebrow,
      title: t.evidence.title,
      intro: t.evidence.intro,
      plateCaption: t.evidence.plateCaption,
      billyEntry: {
        ...t.evidence.billyEntry,
        highlights: [...t.evidence.billyEntry.highlights],
      },
      labels: {
        ...base.evidence.labels,
        publishedWorksHeading: t.evidence.publishedWorksHeading,
        readCaseStudy: t.evidence.readCaseStudy,
        approvalPending:
          t.evidence.approvalPendingLabel ??
          base.evidence.labels.approvalPending,
        documented:
          t.evidence.documentedLabel ?? base.evidence.labels.documented,
        openMuseum:
          t.evidence.openMuseumLabel ?? base.evidence.labels.openMuseum,
        conceptualVisualNote: t.evidence.conceptualVisualNote,
        mappedToLabel: t.evidence.mappedToLabel,
      },
      emptyState: { ...t.evidence.emptyState },
      unavailableState: { ...t.evidence.unavailableState },
    },
    method: {
      ...base.method,
      eyebrow: t.method.eyebrow,
      title: t.method.title,
      intro: t.method.intro,
      plateCaption: t.method.plateCaption,
      aiDisciplineTitle: t.method.aiDisciplineTitle,
      aiDisciplineBody: t.method.aiDisciplineBody,
      stages: orderedStages,
      engagements: {
        eyebrow: t.method.engagements.eyebrow,
        title: t.method.engagements.title,
        intro: t.method.engagements.intro,
        bestForLabel: t.method.engagements.bestForLabel,
        commercialNote: t.method.engagements.commercialNote,
        items: orderedModels,
      },
    },
    conversation: {
      ...base.conversation,
      eyebrow: t.conversation.eyebrow,
      title: t.conversation.title,
      intro: t.conversation.intro,
      plateCaption: t.conversation.plateCaption,
      shareHeading: t.conversation.shareHeading,
      shareItems: t.conversation.shareItems.map((item) => ({ ...item })),
      channelsHeading: t.conversation.channelsHeading,
      directEmailLabel: t.conversation.directEmailLabel,
      githubLabel: t.conversation.githubLabel,
      linkedinLabel: t.conversation.linkedinLabel,
      composer: {
        ...base.conversation.composer,
        heading: t.conversation.composer.heading,
        intro: t.conversation.composer.intro,
        topicLabel: t.conversation.composer.topicLabel,
        topicDefault: t.conversation.composer.topicDefault,
        modelLabel: t.conversation.composer.modelLabel,
        modelAny: t.conversation.composer.modelAny,
        contextLabel: t.conversation.composer.contextLabel,
        contextPlaceholder: t.conversation.composer.contextPlaceholder,
        constraintsLabel: t.conversation.composer.constraintsLabel,
        constraintsPlaceholder: t.conversation.composer.constraintsPlaceholder,
        openDraftCta: t.conversation.composer.openDraftCta,
        copyEmailCta: t.conversation.composer.copyEmailCta,
        prefilledFromNote: t.conversation.composer.prefilledFromNote,
        referenceProjectPrefix: t.conversation.composer.referenceProjectPrefix,
        disclosure: t.conversation.composer.disclosure,
        noJsNote: t.conversation.composer.noJsNote,
        draftSubjectPrefix: t.conversation.composer.draftSubjectPrefix,
      },
    },
  };
}

/**
 * Pure projection mapping published (or draft-preview) CMS works onto Studio solutions
 * and the Studio Evidence Wall.
 * - Never invents slugs, URLs, or unpublished works.
 * - When a CMS StudioPayload is provided, strictly intersects visible curated entries
 *   against the snapshot's works, preserving Studio order, solution mappings, optional
 *   summary overrides, and approved Media Library assets with truthful conceptual flags.
 */
export function resolveStudioEvidence(
  locale: Locale,
  works: PublicWork[],
  status: "ready" | "unavailable" = "ready",
  billyLabel = "BILLY — The Museum of Built Worlds",
  options?: {
    studio?: StudioPayload | null;
    media?: Record<string, MediaRef>;
    mediaUrl?: MediaUrl;
  },
): StudioResolvedEvidence {
  const studio = options?.studio ?? null;

  if (studio) {
    const byId = new Map(works.map((w) => [w.id, w]));
    const bySlug = new Map(works.map((w) => [w.slug, w]));
    const showBillyEntry = studio.shared.evidence.showBillyEntry;
    const billySolutions = [...studio.shared.evidence.billySolutions];
    const billySet = new Set<SolutionId>(billySolutions);

    const bySolution = Object.fromEntries(
      SOLUTION_IDS.map((id) => [
        id,
        showBillyEntry && billySet.has(id)
          ? [
              {
                kind: "museum" as const,
                href: `/${locale}`,
                label: billyLabel,
              },
            ]
          : [],
      ]),
    ) as Record<SolutionId, StudioEvidenceLink[]>;

    const solutionsBySlug: Record<string, SolutionId[]> = {};
    const curatedWorks: StudioEvidenceWork[] = [];
    const seenIds = new Set<string>();

    for (const entry of studio.shared.evidence.projects) {
      if (!entry.visible) continue;
      const work = byId.get(entry.workId) ?? bySlug.get(entry.workId);
      if (!work || seenIds.has(work.id)) continue;
      seenIds.add(work.id);

      const override = studio.text.evidence.projectOverrides[entry.workId];
      let studioMedia: StudioEvidenceMedia | null = null;
      if (entry.mediaAssetId && options?.media && options?.mediaUrl) {
        const ref = options.media[`studio:evidence:${entry.workId}`];
        if (ref) {
          studioMedia = {
            variants: variantsOf(ref, options.mediaUrl),
            width: ref.width,
            height: ref.height,
            alt: override?.mediaAlt?.trim() || work.title,
            caption: override?.mediaCaption?.trim() || undefined,
            conceptual:
              ref.classification === "conceptual-editorial-illustration",
          };
        }
      }

      curatedWorks.push({
        ...work,
        studioSummary: override?.summary?.trim() || undefined,
        studioMedia,
      });

      const mappedSolutions = [...entry.solutions];
      solutionsBySlug[work.slug] = mappedSolutions;
      for (const solutionId of mappedSolutions) {
        bySolution[solutionId].push({
          kind: "work",
          href: `/${locale}/work/${work.slug}`,
          label: work.title,
          slug: work.slug,
        });
      }
    }

    const finalStatus =
      status === "unavailable"
        ? "unavailable"
        : curatedWorks.length === 0
          ? "empty"
          : "ready";

    return {
      status: finalStatus,
      works: curatedWorks,
      bySolution,
      solutionsBySlug,
      showBillyEntry,
      billySolutions,
    };
  }

  // Fallback v1.1.0 mode (when `private-studio` singleton has not been bootstrapped yet).
  const bySlug = new Map(works.map((work) => [work.slug, work]));
  const solutionsBySlug: Record<string, SolutionId[]> = {};
  const bySolution = {} as Record<SolutionId, StudioEvidenceLink[]>;

  for (const [solutionId, candidateSlugs] of Object.entries(
    SOLUTION_WORK_SLUGS,
  ) as Array<[SolutionId, readonly string[]]>) {
    const links: StudioEvidenceLink[] = [];
    if (BILLY_SELF_PROOF_SOLUTIONS.has(solutionId)) {
      links.push({
        kind: "museum",
        href: `/${locale}`,
        label: billyLabel,
      });
    }
    const seen = new Set<string>();
    for (const slug of candidateSlugs) {
      if (seen.has(slug)) continue;
      const work = bySlug.get(slug);
      if (!work) continue;
      seen.add(slug);
      links.push({
        kind: "work",
        href: `/${locale}/work/${work.slug}`,
        label: work.title,
        slug: work.slug,
      });
      solutionsBySlug[work.slug] ??= [];
      solutionsBySlug[work.slug].push(solutionId);
    }
    bySolution[solutionId] = links;
  }

  const finalStatus =
    status === "unavailable"
      ? "unavailable"
      : works.length === 0
        ? "empty"
        : "ready";

  return {
    status: finalStatus,
    works,
    bySolution,
    solutionsBySlug,
    showBillyEntry: true,
    billySolutions: [...BILLY_SELF_PROOF_SOLUTIONS],
  };
}

/** Safe URL guard for external contact destinations (https only). */
function safeHttpsUrl(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

function safeEmail(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim() ?? "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : fallback;
}

/**
 * Pure projection from a CMS Bundle (published OR authenticated draft) to the unified
 * Studio presentation model shared by both Immersive (/[locale]/studio) and Editorial
 * (/[locale]/work-with-me).
 */
export function projectStudioBundle(
  locale: Locale,
  bundle: Bundle,
  mediaUrl: MediaUrl,
  billyLabelOverride?: string,
): StudioPublicData {
  const fallbackContact: StudioContact = {
    email: publicContact.email,
    github: publicContact.github,
    linkedin: publicContact.linkedin,
  };
  const copy = toStudioContent(locale, bundle.studio);
  const works = toWorks(bundle, mediaUrl);
  const contact: StudioContact = {
    email: safeEmail(
      bundle.profile?.shared.contact.email,
      fallbackContact.email,
    ),
    github: safeHttpsUrl(
      bundle.profile?.shared.contact.github,
      fallbackContact.github,
    ),
    linkedin: safeHttpsUrl(
      bundle.profile?.shared.contact.linkedin,
      fallbackContact.linkedin,
    ),
  };
  const makerName = bundle.profile?.text.maker.name?.trim() || "Billy Tran";
  const billyLabel = billyLabelOverride ?? copy.evidence.billyEntry.title;
  return {
    locale,
    makerName,
    contact,
    copy,
    evidence: resolveStudioEvidence(locale, works, "ready", billyLabel, {
      studio: bundle.studio,
      media: bundle.media,
      mediaUrl,
    }),
    source: bundle.studio ? "cms" : "fallback",
  };
}

/**
 * Server-side Studio public data reader.
 * Reuses the existing published CMS read boundary (`publishedBundle`).
 * If the database is temporarily unavailable, core Studio fallback copy, BILLY self-proof,
 * and verified fallback contact channels remain cleanly available without failing the page
 * and without ever reading draft content.
 */
export async function readStudioPublicData(
  locale: Locale,
  billyLabel?: string,
  loader: typeof publishedBundle = publishedBundle,
): Promise<StudioPublicData> {
  const fallbackContact: StudioContact = {
    email: publicContact.email,
    github: publicContact.github,
    linkedin: publicContact.linkedin,
  };

  try {
    const bundle = await loader(locale);
    return projectStudioBundle(locale, bundle, publicMediaUrl, billyLabel);
  } catch {
    const copy = STUDIO_CONTENT[locale];
    return {
      locale,
      makerName: "Billy Tran",
      contact: fallbackContact,
      copy,
      evidence: resolveStudioEvidence(
        locale,
        [],
        "unavailable",
        billyLabel ?? copy.evidence.billyEntry.title,
      ),
      source: "fallback",
    };
  }
}
