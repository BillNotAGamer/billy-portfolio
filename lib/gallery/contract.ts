import type { Locale } from "../../content/portfolio";

/**
 * The Gallery Wing's content contract (Phase 04). Provider-independent: a source returns a
 * GalleryRecord (private, both locales); projectGallery() turns it into the GalleryView one locale
 * may show. It follows the accepted content model (docs/museum-architecture/phase-1a, 1c): a project
 * is a Work, the wing is one Exhibition, a bay is an exhibition placement's stable slot. See
 * docs/ARCHITECTURE.md §11 for the mapping.
 */

/** Physical bays in walking order from the hall: odd on the left (west), even on the right. */
export const BAY_IDS = [
  "bay-01",
  "bay-02",
  "bay-03",
  "bay-04",
  "bay-05",
  "bay-06",
  "bay-07",
  "bay-08",
] as const;
export type BayId = (typeof BAY_IDS)[number];
export const bayNumber = (id: BayId) => id.slice(-2);

export type PublicationState = "draft" | "published" | "unpublished";

export type ImageVariant = { url: string; width: number };

/** Where a raster lives. The source's adapter resolves it into delivery variants. */
export type RasterAsset = {
  kind: "raster";
  provider: "local" | "imagekit";
  path: string;
  width: number;
  height: number;
  /** Point of the image (0–1, from the top left) that a crop must keep. */
  focus?: [number, number];
};
/** An approved code-drawn illustration: the print template draws its steps. */
export type IllustrationAsset = { kind: "illustration" };

export type MediaCopy = {
  label: string;
  title: string;
  alt: string;
  caption: string;
};

export type GalleryMediaRecord = {
  id: string;
  classification: "real-project-media" | "conceptual-editorial-illustration";
  publication: "approved" | "conceptual" | "pending-review" | "rejected";
  review: {
    content: "approved" | "pending" | "rejected";
    redaction: "verified" | "not-required" | "pending";
  };
  asset: RasterAsset | IllustrationAsset;
  copy: Partial<Record<Locale, MediaCopy>>;
};

export type GalleryDetail = {
  context: string;
  challenge: string[];
  solution: string[];
  capabilities: string[];
  architecture: { title: string; body: string }[];
  infrastructure: string[];
  /** What the published record does not claim. */
  limits: string | null;
};

export type GalleryTranslation = {
  title: string;
  category: string;
  summary: string;
  role: string | null;
  detail: GalleryDetail;
};

export type GalleryWorkRecord = {
  id: string;
  slug: string;
  publication: Partial<Record<Locale, PublicationState>>;
  translations: Partial<Record<Locale, GalleryTranslation>>;
  technologies: string[];
  year: string | null;
  websiteUrl: string | null;
  /** Whether /:locale/work/:slug exists. */
  hasCaseStudy: boolean;
  /** In order of preference; the first eligible item represents the project. */
  media: GalleryMediaRecord[];
  /** A stand-in used to review the presentation; never a project. */
  sample?: boolean;
};

/** The curator's choice: which project hangs in which bay. */
export type GalleryPlacement = { bay: BayId; workId: string };

export type GalleryRecord = {
  version: 1;
  works: GalleryWorkRecord[];
  placements: GalleryPlacement[];
};

/** The replaceable data-access boundary. Phase 05 adds a Supabase/ImageKit implementation. */
export type GallerySource = {
  read: () => Promise<GalleryRecord>;
  variants: (asset: RasterAsset) => ImageVariant[];
};

// ---- What a visitor may receive.

export type GalleryImage = MediaCopy & { conceptual: boolean } & (
    | { kind: "illustration" }
    | {
        kind: "raster";
        width: number;
        height: number;
        focus: [number, number];
        variants: ImageVariant[];
      }
  );

export type GalleryWork = Omit<GalleryTranslation, "detail"> & {
  slug: string;
  year: string | null;
  technologies: string[];
  websiteUrl: string | null;
  caseStudyHref: string | null;
  image: GalleryImage | null;
  sample: boolean;
  detail: GalleryDetail;
};

export type GalleryBay = { id: BayId; slug: string | null };

export type GalleryView = {
  locale: Locale;
  /** Always the eight physical bays, in walking order. */
  bays: GalleryBay[];
  /** Every published project, exhibited or not, in the curator's order. */
  works: GalleryWork[];
};

const isHttps = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};
/** Same-origin path or plain https; nothing else ever reaches an href or a fetch. */
const isDeliverable = (url: string) => /^\/(?![/\\])/.test(url) || isHttps(url);

/** The same gate as content/project-evidence.ts, on every media item. */
function isEligible(media: GalleryMediaRecord) {
  if (media.review.content !== "approved") return false;
  if (media.publication === "conceptual")
    return media.classification === "conceptual-editorial-illustration";
  return (
    media.publication === "approved" &&
    (media.review.redaction === "verified" ||
      media.review.redaction === "not-required")
  );
}

function publicImage(
  media: GalleryMediaRecord[],
  locale: Locale,
  variants: GallerySource["variants"],
): GalleryImage | null {
  for (const item of media) {
    const copy = item.copy[locale];
    if (!copy || !isEligible(item)) continue;
    const common = {
      label: copy.label,
      title: copy.title,
      alt: copy.alt,
      caption: copy.caption,
      conceptual: item.classification === "conceptual-editorial-illustration",
    };
    if (item.asset.kind === "illustration")
      return { ...common, kind: "illustration" };
    const usable = variants(item.asset)
      .filter((v) => v.width > 0 && isDeliverable(v.url))
      .sort((a, b) => a.width - b.width);
    if (usable.length)
      return {
        ...common,
        kind: "raster",
        width: item.asset.width,
        height: item.asset.height,
        focus: item.asset.focus ?? [0.5, 0.5],
        variants: usable,
      };
  }
  return null;
}

/** The public read model of one locale: allowlisted fields of published works only. */
export function projectGallery(
  record: GalleryRecord,
  locale: Locale,
  variants: GallerySource["variants"],
): GalleryView {
  const eligible = new Map<string, GalleryWork>();
  for (const work of record.works) {
    const text = work.translations[locale];
    if (!text || work.publication[locale] !== "published") continue;
    eligible.set(work.id, {
      slug: work.slug,
      title: text.title,
      category: text.category,
      summary: text.summary,
      role: text.role,
      year: work.year,
      technologies: [...work.technologies],
      websiteUrl:
        work.websiteUrl && isHttps(work.websiteUrl) ? work.websiteUrl : null,
      caseStudyHref: work.hasCaseStudy ? `/${locale}/work/${work.slug}` : null,
      image: publicImage(work.media, locale, variants),
      sample: work.sample ?? false,
      detail: {
        context: text.detail.context,
        challenge: [...text.detail.challenge],
        solution: [...text.detail.solution],
        capabilities: [...text.detail.capabilities],
        architecture: text.detail.architecture.map(({ title, body }) => ({
          title,
          body,
        })),
        infrastructure: [...text.detail.infrastructure],
        limits: text.detail.limits,
      },
    });
  }
  // One project per bay and one bay per project: the first placement wins, in bay order.
  const hung = new Set<string>();
  const bays = BAY_IDS.map((id): GalleryBay => {
    const placement = record.placements.find(
      (p) => p.bay === id && eligible.has(p.workId) && !hung.has(p.workId),
    );
    if (!placement) return { id, slug: null };
    hung.add(placement.workId);
    return { id, slug: eligible.get(placement.workId)!.slug };
  });
  return { locale, bays, works: [...eligible.values()] };
}

/** The lightest variant that still fills `pixels`; the largest when none does. */
export function pickVariant(variants: ImageVariant[], pixels: number) {
  return (
    variants.find((v) => v.width >= pixels) ?? variants[variants.length - 1]
  );
}
