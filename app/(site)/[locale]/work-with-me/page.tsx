import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioExperience } from "@/components/studio/studio-experience";
import { isLocale } from "@/content/portfolio";
import { SITE_NAME, jsonLd, publicMetadata, siteOrigin } from "@/lib/site";
import { STUDIO_OG_ARTWORK } from "@/lib/studio/artwork";
import { readStudioPublicData } from "@/lib/studio/evidence";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const data = await readStudioPublicData(locale);
  const copy = data.copy;

  return publicMetadata({
    locale,
    path: "/work-with-me",
    title: copy.meta.title,
    description: copy.meta.description,
    image: {
      url: STUDIO_OG_ARTWORK.url,
      width: STUDIO_OG_ARTWORK.width,
      height: STUDIO_OG_ARTWORK.height,
      alt: copy.meta.ogAlt,
    },
  });
}

export default async function WorkWithMePage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const data = await readStudioPublicData(locale);
  const copy = data.copy;

  // Restrained, factual structured data only (no fabricated reviews, ratings, prices, or addresses).
  const origin = siteOrigin();
  const pageUrl = `${origin}/${locale}/work-with-me`;
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: copy.meta.title,
        description: copy.meta.description,
        inLanguage: locale,
        isPartOf: {
          "@type": "WebSite",
          "@id": `${origin}/#website`,
          name: SITE_NAME[locale],
          url: `${origin}/${locale}`,
        },
      },
      {
        "@type": "Person",
        "@id": `${origin}/#maker`,
        name: data.makerName,
        jobTitle: copy.invitation.identity,
        url: `${origin}/${locale}`,
        sameAs: [data.contact.github, data.contact.linkedin],
      },
      {
        "@type": "Service",
        name: copy.chrome.currentLocationLabel,
        description: copy.invitation.positioning,
        provider: { "@id": `${origin}/#maker` },
        url: pageUrl,
        serviceType: copy.solutions.items.map((item) => item.title),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structured) }}
      />
      <StudioExperience locale={locale} copy={copy} data={data} />
    </>
  );
}
