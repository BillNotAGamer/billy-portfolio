import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, isLocale } from "@/content/portfolio";
import { Museum, type Anatomy } from "@/components/astra/museum";
import { readMuseum } from "@/lib/cms/public";
import { UnavailableError, forClient } from "@/lib/cms/view";
import { SITE_NAME, jsonLd, publicMetadata, siteOrigin } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  // The published words describe the museum; the repository's description stands in if the
  // content cannot be read (the page itself then reports the problem).
  let description = getContent(locale).meta.description;
  try {
    const { profile } = await readMuseum(locale);
    description = [profile.lightCourt.identity, profile.lightCourt.statement]
      .filter(Boolean)
      .join(" — ");
  } catch {
    /* keep the repository description */
  }
  return publicMetadata({
    locale,
    path: "",
    title: SITE_NAME[locale],
    description,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  let museum;
  try {
    // Published content only (lib/cms/public.ts); never a draft, never a stale fixture.
    museum = await readMuseum(locale);
  } catch (error) {
    if (error instanceof UnavailableError) notFound();
    throw error;
  }
  // The Grand Hall's notes list each work's published cross-section, verbatim.
  const anatomy: Record<string, Anatomy> = {};
  for (const work of museum.works)
    if (work.caseStudy?.interaction.kind === "cross-section")
      anatomy[work.slug] = {
        title: work.caseStudy.interaction.title,
        layers: work.caseStudy.interaction.layers,
        disclaimer: work.caseStudy.interaction.disclaimer,
      };
  // Structured data: the site, its maker and the published works (only published facts).
  const origin = siteOrigin();
  const { maker } = museum.profile;
  const person = {
    "@type": "Person",
    "@id": `${origin}/#maker`,
    name: maker.name,
    jobTitle: museum.profile.lightCourt.identity ?? maker.positioning,
    description: maker.statement ?? maker.biography,
    url: `${origin}/${locale}`,
    sameAs: [museum.contact.github, museum.contact.linkedin],
    ...(maker.capabilityList?.length
      ? { knowsAbout: maker.capabilityList.map((c) => c.title) }
      : {}),
  };
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: SITE_NAME[locale],
        url: `${origin}/${locale}`,
        inLanguage: locale,
        publisher: { "@id": `${origin}/#maker` },
      },
      person,
      ...museum.works.map((w) => ({
        "@type": "CreativeWork",
        name: w.title,
        abstract: w.summary,
        genre: w.category,
        inLanguage: locale,
        url: `${origin}/${locale}/work/${w.slug}`,
        creator: { "@id": `${origin}/#maker` },
      })),
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(graph) }}
      />
      <Museum locale={locale} museum={forClient(museum)} anatomy={anatomy} />
    </>
  );
}
