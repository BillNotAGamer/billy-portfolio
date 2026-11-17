import { getContent, type Locale } from "@/content/portfolio";

/** Public Phase 1C MuseumManifest projection; S0 deliberately has no exhibition. */
export function arrivalFixture(locale: Locale) {
  const content = getContent(locale);
  const vi = locale === "vi";
  return {
    contractVersion: 1 as const,
    context: "public" as const,
    kind: "museum-manifest" as const,
    locale,
    projectionToken: {
      scope: "museum" as const,
      ownerId: "museum-root",
      locale,
      value: "s0-fixture-v1",
    },
    availableLocales: ["en", "vi"] as const,
    scenes: [
      ["arrival", "Arrival", "The Museum of Built Worlds"],
      ["awakening", "Awakening", "The Folio Core"],
      ["eclipse", "The Eclipse", "Light & shadow"],
      ["shadow-gallery", "Shadow Gallery", "Built systems"],
      ["signature-exhibits", "Encounter", "Anatomy / Method"],
      ["artifact-to-editorial", "Case study", "Read the work"],
      ["maker-commission", "The Maker", "Commission"],
    ].map(([id, label, heading]) => ({
      id,
      label,
      heading,
      intro: content.hero.body,
      fallback: {
        heading,
        body: content.hero.body,
        archiveHref: `/${locale}/work`,
      },
    })),
    featuredExhibition: null,
    maker: {
      displayName: "Billy Tran",
      headline: content.hero.statement,
      portrait: null,
      commissionLabel: vi ? "Liên hệ hợp tác" : "Start a conversation",
      contactHref: `/${locale}#contact`,
    },
  };
}
