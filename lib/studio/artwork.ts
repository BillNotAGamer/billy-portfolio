/**
 * Accepted STUDIO-03A-R1 responsive artwork registry for The Private Studio.
 * Every file in public/studio/artwork/ matches its accepted R1 manifest SHA-256 checksum.
 * Served directly as pre-optimized AVIF (primary) and WebP (fallback) with immutable caching
 * and zero runtime image re-encoding overhead.
 */

export type StudioArtworkId =
  | "desktop-hero"
  | "mobile-hero"
  | "studio-entrance"
  | "evidence-wall"
  | "creation-table"
  | "consultation-space";

export type StudioArtworkSpec = {
  id: StudioArtworkId;
  width: number;
  height: number;
  widths: readonly number[];
  defaultWidth: number;
};

export const STUDIO_ARTWORK: Record<StudioArtworkId, StudioArtworkSpec> = {
  "desktop-hero": {
    id: "desktop-hero",
    width: 1920,
    height: 1080,
    widths: [768, 1280, 1920, 2560],
    defaultWidth: 1920,
  },
  "mobile-hero": {
    id: "mobile-hero",
    width: 1080,
    height: 1920,
    widths: [480, 768, 1080],
    defaultWidth: 1080,
  },
  "studio-entrance": {
    id: "studio-entrance",
    width: 1920,
    height: 1080,
    widths: [480, 768, 1280, 1920],
    defaultWidth: 1280,
  },
  "evidence-wall": {
    id: "evidence-wall",
    width: 1920,
    height: 1080,
    widths: [480, 768, 1280, 1920],
    defaultWidth: 1280,
  },
  "creation-table": {
    id: "creation-table",
    width: 1920,
    height: 1080,
    widths: [480, 768, 1280, 1920],
    defaultWidth: 1280,
  },
  "consultation-space": {
    id: "consultation-space",
    width: 1920,
    height: 1080,
    widths: [480, 768, 1280, 1920],
    defaultWidth: 1280,
  },
};

const STUDIO_ASSETS_VERSION = process.env.NEXT_PUBLIC_STUDIO_ASSETS?.trim();

export function studioAssetUrl(
  id: StudioArtworkId,
  width: number,
  format: "avif" | "webp",
): string {
  const base = `/studio/artwork/${id}-${width}w.${format}`;
  return STUDIO_ASSETS_VERSION ? `${base}?v=${STUDIO_ASSETS_VERSION}` : base;
}

export function studioSrcSet(
  id: StudioArtworkId,
  format: "avif" | "webp",
): string {
  const spec = STUDIO_ARTWORK[id];
  return spec.widths
    .map((w) => `${studioAssetUrl(id, w, format)} ${w}w`)
    .join(", ");
}

/** Exact file list expected under public/studio/artwork/ (used for manifest parity verification). */
export function expectedStudioArtworkFiles(): string[] {
  const files: string[] = [];
  for (const spec of Object.values(STUDIO_ARTWORK)) {
    for (const width of spec.widths) {
      files.push(`${spec.id}-${width}w.avif`);
      files.push(`${spec.id}-${width}w.webp`);
    }
  }
  return files.sort();
}

/** Accepted R1 WebP derivative used for Studio Open Graph metadata (1280x720, byte-verified). */
export const STUDIO_OG_ARTWORK = {
  url: "/studio/artwork/desktop-hero-1280w.webp",
  width: 1280,
  height: 720,
} as const;
