import type { Locale } from "@/content/portfolio";

export type RouteScope = "public" | "preview";

export type ScopedRoutes = {
  scope: RouteScope;
  locale: Locale;
  otherLocale: Locale;
  museumHome: string;
  museumAlternateLocale: string;
  museumArchiveAnchor: string;
  studioEditorial: string;
  studioEditorialAlternateLocale: string;
  studioImmersive: string;
  studioImmersiveAlternateLocale: string;
};

/**
 * Computes locale-aware route targets for either public visitors or the authenticated private
 * draft preview (`/admin/preview/[locale]/...`), preserving draft context across EN/VI switches
 * while leaving public URLs unchanged (HOTFIX-01B2 APP-05).
 */
export function scopedRoutes(
  locale: Locale,
  scope: RouteScope = "public",
): ScopedRoutes {
  const otherLocale: Locale = locale === "en" ? "vi" : "en";
  const prefix =
    scope === "preview" ? `/admin/preview/${locale}` : `/${locale}`;
  const otherPrefix =
    scope === "preview" ? `/admin/preview/${otherLocale}` : `/${otherLocale}`;
  return {
    scope,
    locale,
    otherLocale,
    museumHome: prefix,
    museumAlternateLocale: otherPrefix,
    museumArchiveAnchor: `${prefix}#collection`,
    studioEditorial: `${prefix}/work-with-me`,
    studioEditorialAlternateLocale: `${otherPrefix}/work-with-me`,
    studioImmersive: `${prefix}/studio`,
    studioImmersiveAlternateLocale: `${otherPrefix}/studio`,
  };
}

/**
 * Resolves a project case-study href within the active route scope. In private preview, links
 * point to `/admin/preview/[locale]/work/[id]` when the item ID is known.
 */
export function scopedWorkHref(
  locale: Locale,
  slug: string,
  scope: RouteScope = "public",
  previewWorkIds?: Record<string, string>,
): string {
  if (scope === "preview") {
    const id = previewWorkIds?.[slug];
    if (id) return `/admin/preview/${locale}/work/${id}`;
  }
  return `/${locale}/work/${slug}`;
}
