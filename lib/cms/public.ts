import { unstable_cache } from "next/cache";
import { database } from "../db/client";
import { dbSchemaName } from "../db/name";
import { contentSource } from "../env";
import { projectGallery } from "../gallery/contract";
import { sampleSource } from "../gallery/sample";
import { readBundle, repositoryBundle } from "./bundle";
import type { Locale } from "./payloads";
import {
  publicMediaUrl,
  toMuseum,
  toWorks,
  type Bundle,
  type MuseumView,
  type PublicWork,
} from "./view";

/**
 * The public read path. Server-only (imports the database client). Results are cached under one
 * tag that every publish, unpublish or curator change expires (lib/cms/revalidate.ts); the time
 * limit is only a safety net. The repository source is used only when BILLY_CONTENT_SOURCE says so.
 */
export const PUBLIC_TAG = "billy-public";

const cachedBundle = unstable_cache(
  async (schema: string, locale: Locale): Promise<Bundle> => {
    void schema; // part of the cache key: a test schema never shares entries with the real one
    return readBundle(database(), locale, "published");
  },
  ["billy-public-bundle-v1"],
  { tags: [PUBLIC_TAG], revalidate: 900 },
);

export async function publishedBundle(locale: Locale): Promise<Bundle> {
  return contentSource() === "repository"
    ? repositoryBundle(locale)
    : cachedBundle(dbSchemaName(), locale);
}

export async function readMuseum(locale: Locale): Promise<MuseumView> {
  const museum = toMuseum(await publishedBundle(locale), publicMediaUrl);
  // Review aid kept from Phase 04: BILLY_GALLERY_SOURCE=sample:<n> hangs labelled samples instead.
  const sample = /^sample:(\d{1,2})$/.exec(
    process.env.BILLY_GALLERY_SOURCE ?? "",
  );
  if (sample) {
    const source = sampleSource(Math.min(24, Number(sample[1])));
    museum.gallery = projectGallery(
      await source.read(),
      locale,
      source.variants,
    );
  }
  return museum;
}

export async function readPublishedWorks(
  locale: Locale,
): Promise<PublicWork[]> {
  return toWorks(await publishedBundle(locale), publicMediaUrl);
}

export async function readWork(locale: Locale, slug: string) {
  const works = await readPublishedWorks(locale);
  const at = works.findIndex((w) => w.slug === slug);
  if (at < 0) return null;
  return {
    work: works[at],
    related: works.length > 1 ? works[(at + 1) % works.length] : null,
    total: works.length,
  };
}
