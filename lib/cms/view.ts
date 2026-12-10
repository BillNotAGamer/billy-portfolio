import {
  BAY_IDS,
  projectGallery,
  type BayId,
  type GalleryMediaRecord,
  type GalleryRecord,
  type GalleryView,
  type ImageVariant,
} from "../gallery/contract";
import type {
  CaseStudyNarrative,
  GalleryPayload,
  IllustrationKey,
  Locale,
  ProfilePayload,
  SignaturePayload,
  StudioPayload,
  WorkPayload,
} from "./payloads";

/**
 * The public (or preview) read model of one locale. A Bundle holds published payloads as stored;
 * toMuseum() turns it into what pages render. Pure: no database, no provider, no secrets.
 */

export type MediaRef = {
  /** Opaque reference: release_media.public_ref (public) or the asset id (authenticated preview). */
  ref: string;
  width: number;
  height: number;
  classification:
    | "real-project-media"
    | "conceptual-editorial-illustration"
    | "owner-identity";
};

export type Bundle = {
  locale: Locale;
  works: { id: string; slug: string; payload: WorkPayload }[];
  profile: ProfilePayload | null;
  signature: {
    payload: SignaturePayload;
    slots: Record<string, string>;
  } | null;
  gallery: { payload: GalleryPayload; slots: Record<string, string> } | null;
  studio?: StudioPayload | null;
  /** Keyed `${itemId}:${useKey}` (or `profile:${useKey}` / `studio:${useKey}`). */
  media: Record<string, MediaRef>;
};

/** Code-owned delivery widths (no arbitrary transformation is ever requested). */
export const MEDIA_WIDTHS = [320, 768, 1024, 1280, 2048] as const;
export type MediaUrl = (ref: string, width: number) => string;
export const publicMediaUrl: MediaUrl = (ref, width) =>
  `/media/p/${ref}/${width}.webp`;
export const previewMediaUrl: MediaUrl = (ref, width) =>
  `/admin/media/preview/${ref}/${width}.webp`;

export function variantsOf(media: MediaRef, url: MediaUrl): ImageVariant[] {
  const widths = MEDIA_WIDTHS.filter((w) => w < media.width);
  return [...widths, Math.min(media.width, 2048)].map((width) => ({
    url: url(media.ref, width),
    width,
  }));
}

export type ImageCopy = {
  label: string;
  title: string;
  alt: string;
  caption: string;
  context: string | null;
};

export type PublicImage = ImageCopy & { conceptual: boolean } & (
    | { kind: "illustration"; key: IllustrationKey }
    | {
        kind: "raster";
        width: number;
        height: number;
        focus: [number, number];
        variants: ImageVariant[];
      }
  );

export type PublicWork = {
  id: string;
  slug: string;
  /** Two-digit archive number ("01"). */
  index: string;
  title: string;
  category: string;
  summary: string;
  role: string | null;
  technologies: string[];
  /** The published capabilities (shown as highlights). */
  highlights: string[];
  year: string | null;
  websiteUrl: string | null;
  evidenceStatus: WorkPayload["shared"]["evidenceStatus"];
  flagship: boolean;
  layout: WorkPayload["shared"]["caseStudyLayout"];
  detail: WorkPayload["text"]["detail"];
  caseStudy: CaseStudyNarrative | null;
  image: PublicImage | null;
};

export type SignatureView = {
  title: string;
  intro: string;
  projectLabel: string;
  connectionLabel: string;
  disclaimer: string;
  works: {
    slot: string;
    letter: "A" | "B" | "C";
    slug: string;
    title: string;
    interpretation: string;
    connection: string;
  }[];
};

export type PortraitView = {
  alt: string;
  width: number;
  height: number;
  variants: ImageVariant[];
};

/** What the client-side Museum needs of each work (case studies stay on the server). */
export type MuseumWork = Pick<
  PublicWork,
  "slug" | "index" | "title" | "category" | "summary" | "highlights"
>;
/** The museum as sent to the browser: works reduced to their archive fields. */
export type MuseumClientView = Omit<MuseumView, "works"> & {
  works: MuseumWork[];
};
export const forClient = (museum: MuseumView): MuseumClientView => ({
  ...museum,
  works: museum.works.map(
    ({ slug, index, title, category, summary, highlights }) => ({
      slug,
      index,
      title,
      category,
      summary,
      highlights,
    }),
  ),
});

export type MuseumView = {
  locale: Locale;
  works: PublicWork[];
  profile: ProfilePayload["text"];
  contact: ProfilePayload["shared"]["contact"];
  portrait: PortraitView | null;
  signature: SignatureView;
  galleryText: GalleryPayload["text"];
  gallery: GalleryView;
};

const pad = (n: number) => String(n).padStart(2, "0");

function workImage(
  id: string,
  payload: WorkPayload,
  bundle: Bundle,
  url: MediaUrl,
): PublicImage | null {
  const image = payload.shared.image;
  const copy = payload.text.imageCopy;
  if (!image || !copy) return null;
  if (image.kind === "illustration")
    return { ...copy, conceptual: true, kind: "illustration", key: image.key };
  const media = bundle.media[`${id}:representative`];
  if (!media) return null;
  return {
    ...copy,
    conceptual: media.classification === "conceptual-editorial-illustration",
    kind: "raster",
    width: media.width,
    height: media.height,
    focus: image.focus,
    variants: variantsOf(media, url),
  };
}

export function toWorks(bundle: Bundle, url: MediaUrl): PublicWork[] {
  return bundle.works
    .map(({ id, slug, payload }) => ({
      id,
      slug,
      index: pad(payload.shared.order),
      title: payload.text.title,
      category: payload.text.category,
      summary: payload.text.summary,
      role: payload.text.role,
      technologies: [...payload.shared.technologies],
      highlights: [...payload.text.detail.capabilities],
      year: payload.shared.year,
      websiteUrl: payload.shared.websiteUrl,
      evidenceStatus: payload.shared.evidenceStatus,
      flagship: payload.shared.flagship,
      layout: payload.shared.caseStudyLayout,
      detail: payload.text.detail,
      caseStudy: payload.text.caseStudy,
      image: workImage(id, payload, bundle, url),
    }))
    .sort(
      (a, b) =>
        Number(a.index) - Number(b.index) || a.slug.localeCompare(b.slug),
    );
}

/** The Phase 04 gallery contract, fed from published works and the curator's placements. */
export function toGallery(bundle: Bundle, works: PublicWork[]): GalleryView {
  const byId = new Map(works.map((w) => [w.id, w]));
  const record: GalleryRecord = {
    version: 1,
    works: works.map((w) => {
      const media: GalleryMediaRecord[] = [];
      if (w.image) {
        const real = !w.image.conceptual;
        media.push({
          id: `${w.id}:representative`,
          classification: real
            ? "real-project-media"
            : "conceptual-editorial-illustration",
          publication: real ? "approved" : "conceptual",
          review: {
            content: "approved",
            redaction: real ? "verified" : "not-required",
          },
          asset:
            w.image.kind === "illustration"
              ? { kind: "illustration" }
              : {
                  kind: "raster",
                  provider: "imagekit",
                  path: `${w.id}:representative`,
                  width: w.image.width,
                  height: w.image.height,
                  focus: w.image.focus,
                },
          copy: {
            [bundle.locale]: {
              label: w.image.label,
              title: w.image.title,
              alt: w.image.alt,
              caption: w.image.caption,
            },
          },
        });
      }
      return {
        id: w.id,
        slug: w.slug,
        publication: { [bundle.locale]: "published" },
        translations: {
          [bundle.locale]: {
            title: w.title,
            category: w.category,
            summary: w.summary,
            role: w.role,
            detail: {
              context: w.detail.context,
              challenge: w.detail.challenge,
              solution: w.detail.solution,
              capabilities: w.detail.capabilities,
              architecture: w.detail.architecture,
              infrastructure: [
                ...w.detail.infrastructure,
                ...w.detail.optimization,
              ],
              limits: w.detail.limits,
            },
          },
        },
        technologies: w.technologies,
        year: w.year,
        websiteUrl: w.websiteUrl,
        hasCaseStudy: true,
        media,
      };
    }),
    placements: BAY_IDS.flatMap((bay) => {
      const workId = bundle.gallery?.slots[bay];
      return workId && byId.has(workId) ? [{ bay: bay as BayId, workId }] : [];
    }),
  };
  const variants = new Map<string, ImageVariant[]>(
    works.flatMap((w) =>
      w.image?.kind === "raster"
        ? [[`${w.id}:representative`, w.image.variants]]
        : [],
    ),
  );
  return projectGallery(
    record,
    bundle.locale,
    (asset) => variants.get(asset.path) ?? [],
  );
}

export class UnavailableError extends Error {
  constructor(what: string) {
    super(`${what} is not published`);
    this.name = "UnavailableError";
  }
}

export function toMuseum(bundle: Bundle, url: MediaUrl): MuseumView {
  if (!bundle.profile) throw new UnavailableError("The museum profile");
  if (!bundle.signature) throw new UnavailableError("The Signature Collection");
  if (!bundle.gallery) throw new UnavailableError("The Gallery Wing");
  const works = toWorks(bundle, url);
  const byId = new Map(works.map((w) => [w.id, w]));
  const s = bundle.signature.payload.text;
  const letters = {
    "exhibit-a": "A",
    "exhibit-b": "B",
    "exhibit-c": "C",
  } as const;
  const portraitMedia = bundle.media[`profile:maker-portrait`];
  return {
    locale: bundle.locale,
    works,
    profile: bundle.profile.text,
    contact: bundle.profile.shared.contact,
    portrait:
      bundle.profile.shared.portrait && portraitMedia
        ? {
            alt: bundle.profile.text.maker.portraitAlt,
            width: portraitMedia.width,
            height: portraitMedia.height,
            variants: variantsOf(portraitMedia, url),
          }
        : null,
    signature: {
      title: s.title,
      intro: s.intro,
      projectLabel: s.projectLabel,
      connectionLabel: s.connectionLabel,
      disclaimer: s.disclaimer,
      works: (["exhibit-a", "exhibit-b", "exhibit-c"] as const).flatMap(
        (slot) => {
          const work = byId.get(bundle.signature!.slots[slot] ?? "");
          return work
            ? [
                {
                  slot,
                  letter: letters[slot],
                  slug: work.slug,
                  ...s.works[slot],
                },
              ]
            : [];
        },
      ),
    },
    galleryText: bundle.gallery.payload.text,
    gallery: toGallery(bundle, works),
  };
}
