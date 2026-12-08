import type { Locale } from "@/content/portfolio";
import { publicContact } from "@/content/portfolio";
import type { SolutionId } from "@/content/studio";
import { publishedBundle } from "@/lib/cms/public";
import { toWorks, type PublicWork } from "@/lib/cms/view";
import { publicMediaUrl } from "@/lib/cms/view";

/**
 * Maintainable mapping between the five commercial solution families and published works.
 *
 * Rules:
 * - Only works ACTUALLY present in the live published CMS read model (`readPublishedWorks`)
 *   are ever surfaced as case-study links.
 * - Future slugs (e.g., if the Owner later publishes named client case studies in the CMS)
 *   resolve automatically when published, and are omitted cleanly when absent or unpublished.
 * - BILLY itself (the live Museum route `/{locale}`) is separately marked as verified live proof.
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
): string {
  const params = new URLSearchParams();
  const primary = resolvePrimarySolutionForSlug(slug);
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

export type StudioResolvedEvidence = {
  status: "ready" | "empty" | "unavailable";
  works: PublicWork[];
  bySolution: Record<SolutionId, StudioEvidenceLink[]>;
  solutionsBySlug: Record<string, SolutionId[]>;
};

export type StudioPublicData = {
  locale: Locale;
  makerName: string;
  contact: StudioContact;
  evidence: StudioResolvedEvidence;
};

/**
 * Pure projection mapping published CMS works onto Studio solutions.
 * Never invents slugs, URLs, or unpublished works.
 */
export function resolveStudioEvidence(
  locale: Locale,
  works: PublicWork[],
  status: "ready" | "unavailable" = "ready",
  billyLabel = "BILLY — The Museum of Built Worlds",
): StudioResolvedEvidence {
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
 * Server-side Studio public data reader.
 * Reuses the existing published CMS read boundary (`publishedBundle`).
 * If the database is temporarily unavailable, core Studio copy, BILLY self-proof,
 * and verified fallback contact channels remain cleanly available without failing the page.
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
    const works = toWorks(bundle, publicMediaUrl);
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
    return {
      locale,
      makerName,
      contact,
      evidence: resolveStudioEvidence(locale, works, "ready", billyLabel),
    };
  } catch {
    return {
      locale,
      makerName: "Billy Tran",
      contact: fallbackContact,
      evidence: resolveStudioEvidence(locale, [], "unavailable", billyLabel),
    };
  }
}
