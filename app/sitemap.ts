import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/cms/payloads";
import { readPublishedWorks } from "@/lib/cms/public";
import { siteOrigin } from "@/lib/site";

/**
 * Every public page in both languages, with its alternates: the museum and each published case
 * study. Read from the published content, so it follows publication and withdrawal; the public
 * cache tag expires it with every release (lib/cms/public.ts).
 */
export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  const at = (path: string) => `${origin}${path}`;
  const works = Object.fromEntries(
    await Promise.all(
      LOCALES.map(
        async (l) =>
          [
            l,
            new Set((await readPublishedWorks(l)).map((w) => w.slug)),
          ] as const,
      ),
    ),
  );
  const entries: MetadataRoute.Sitemap = [
    ...LOCALES.map((l) => ({
      url: at(`/${l}`),
      changeFrequency: "monthly" as const,
      priority: 1,
      alternates: {
        languages: Object.fromEntries(LOCALES.map((x) => [x, at(`/${x}`)])),
      },
    })),
    ...LOCALES.map((l) => ({
      url: at(`/${l}/work-with-me`),
      changeFrequency: "monthly" as const,
      priority: 0.9,
      alternates: {
        languages: Object.fromEntries(
          LOCALES.map((x) => [x, at(`/${x}/work-with-me`)]),
        ),
      },
    })),
  ];
  for (const l of LOCALES)
    for (const slug of works[l]) {
      const languages = LOCALES.filter((x) => works[x].has(slug));
      entries.push({
        url: at(`/${l}/work/${slug}`),
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: {
          languages: Object.fromEntries(
            languages.map((x) => [x, at(`/${x}/work/${slug}`)]),
          ),
        },
      });
    }
  return entries;
}
