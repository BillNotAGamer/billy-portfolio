import { getCaseStudy } from "../../content/case-studies";
import { getProjects, locales, type Project } from "../../content/portfolio";
import { getPublicProjectEvidence } from "../../content/project-evidence";
import type {
  GalleryMediaRecord,
  GalleryPlacement,
  GalleryRecord,
  GallerySource,
  GalleryTranslation,
  GalleryWorkRecord,
} from "./contract";

/**
 * The verified portfolio records, as a gallery source: every sentence is already published in
 * content/. No year, public address or approved project photograph exists yet, so those stay empty.
 */

/** Which published contribution points describe infrastructure (indexes into responsibility.points). */
const INFRASTRUCTURE: Record<Project["slug"], number[]> = {
  "freight-operations": [1, 2],
  "hospitality-platform": [1, 2, 3],
  "logistics-client-portal": [2, 3],
};

/** The curator's placements: the three verified projects, left and right along the corridor. */
const PLACEMENTS: GalleryPlacement[] = [
  { bay: "bay-01", workId: "freight-operations" },
  { bay: "bay-04", workId: "hospitality-platform" },
  { bay: "bay-05", workId: "logistics-client-portal" },
];

function media(slug: Project["slug"]): GalleryMediaRecord[] {
  const items = new Map<string, GalleryMediaRecord>();
  for (const locale of locales)
    // Already filtered by the evidence gate: pending and rejected media never leave the registry.
    for (const e of getPublicProjectEvidence(slug, locale)) {
      if (e.media.kind === "video") continue;
      const item: GalleryMediaRecord = items.get(e.id) ?? {
        id: e.id,
        classification: e.classification,
        publication: e.publication,
        review: { content: "approved", redaction: "not-required" },
        asset:
          e.media.kind === "image"
            ? {
                kind: "raster",
                provider: "local",
                path: e.media.src,
                width: e.media.width,
                height: e.media.height,
              }
            : { kind: "illustration" },
        copy: {},
      };
      item.copy[locale] = {
        label: e.copy.label,
        title: e.copy.title,
        alt: e.copy.alt,
        caption: e.copy.caption,
      };
      items.set(e.id, item);
    }
  // A photograph of the project, once approved, comes before its illustration.
  return [...items.values()].sort(
    (a, b) =>
      Number(a.asset.kind === "illustration") -
      Number(b.asset.kind === "illustration"),
  );
}

export function localRecord(): GalleryRecord {
  const works = getProjects("en").map(({ slug }): GalleryWorkRecord => {
    const translations: GalleryWorkRecord["translations"] = {};
    let technologies: string[] = [];
    for (const locale of locales) {
      const project = getProjects(locale).find((p) => p.slug === slug);
      if (!project) continue;
      const study = getCaseStudy(locale, slug);
      technologies = project.technologies;
      translations[locale] = {
        title: project.title,
        category: project.category,
        summary: project.summary,
        role: project.scope,
        detail: {
          context: study.context.body,
          challenge: study.context.constraints,
          solution: [study.responsibility.body, study.system.body],
          capabilities: project.highlights,
          architecture: study.system.decisions.map(({ title, body }) => ({
            title,
            body,
          })),
          infrastructure: INFRASTRUCTURE[slug].map(
            (i) => study.responsibility.points[i],
          ),
          limits: study.outcomes.qualifier,
        },
      } satisfies GalleryTranslation;
    }
    return {
      id: slug,
      slug,
      publication: { en: "published", vi: "published" },
      translations,
      technologies,
      year: null,
      websiteUrl: null,
      hasCaseStudy: true,
      media: media(slug),
    };
  });
  return { version: 1, works, placements: PLACEMENTS };
}

export const localSource: GallerySource = {
  read: async () => localRecord(),
  // A local file is delivered as it is; providers with transformations return several widths.
  variants: (asset) =>
    asset.provider === "local" ? [{ url: asset.path, width: asset.width }] : [],
};
