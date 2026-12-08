import type { Metadata } from "next";
import type { Locale } from "./cms/payloads";

/**
 * Public addressing and discoverability (Phase 06, D51).
 *
 * - The canonical origin is BILLY_SITE_URL (the production https address), else Netlify's `URL`
 *   (available at build and at function run time), else the admin origin (BETTER_AUTH_URL, the same
 *   host), else the local server.
 * - Search engines may index the site only where BILLY_INDEXING=on is set (the production
 *   deployment); everywhere else — local builds, deploy previews, tests — pages say noindex and
 *   robots.txt disallows everything.
 */
type Env = Record<string, string | undefined>;

export function siteOrigin(env: Env = process.env): string {
  for (const value of [env.BILLY_SITE_URL, env.URL, env.BETTER_AUTH_URL]) {
    if (!value?.trim()) continue;
    try {
      const url = new URL(value.trim());
      if (url.protocol === "https:" || url.hostname === "localhost")
        return url.origin;
    } catch {
      /* not an address: try the next one */
    }
  }
  return "http://localhost:3000";
}

export const indexable = (env: Env = process.env) =>
  env.BILLY_INDEXING?.trim() === "on";

export const SITE_NAME: Record<Locale, string> = {
  en: "Billy — The Museum of Built Worlds",
  vi: "Billy — Bảo tàng của những thế giới được kiến tạo",
};
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", vi: "vi_VN" };
/** Branded Open Graph artwork (public/og/, made by scripts/og-artwork.mjs from the real court). */
export const OG_IMAGE = (locale: Locale) => ({
  url: `/og/billy-${locale}.jpg`,
  width: 1200,
  height: 630,
  alt:
    locale === "vi"
      ? "BILLY — Bảo tàng của những thế giới được kiến tạo: Sân Ánh Sáng lúc hoàng hôn."
      : "BILLY — The Museum of Built Worlds: the Light Court at golden hour.",
});

/** Shared metadata of a public page available in both languages at `/{locale}{path}`. */
export function publicMetadata(input: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  /** Languages in which this page is published (defaults to both). */
  languages?: Locale[];
  /** Optional route-specific Open Graph / Twitter artwork override. */
  image?: { url: string; width: number; height: number; alt: string };
}): Metadata {
  const { locale, path, title, description } = input;
  const languages = input.languages ?? ["en", "vi"];
  const other = locale === "en" ? "vi" : "en";
  const image = input.image ?? OG_IMAGE(locale);
  return {
    metadataBase: new URL(siteOrigin()),
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries([
        ...languages.map((l) => [l, `/${l}${path}`]),
        ...(languages.includes("en") ? [["x-default", `/en${path}`]] : []),
      ]),
    },
    openGraph: {
      type: input.type ?? "website",
      siteName: SITE_NAME[locale],
      title,
      description,
      url: `/${locale}${path}`,
      locale: OG_LOCALE[locale],
      alternateLocale: languages.includes(other) ? [OG_LOCALE[other]] : [],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
    robots: indexable()
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

/** JSON-LD for a script element: "<" escaped so text can never close the element. */
export const jsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");
