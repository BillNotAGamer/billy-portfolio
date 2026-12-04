import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CaseStudyExperience } from "@/components/projects/case-study-experience";
import { getContent, isLocale, locales } from "@/content/portfolio";
import {
  publishedBundle,
  readPublishedWorks,
  readWork,
} from "@/lib/cms/public";
import { jsonLd, publicMetadata, siteOrigin } from "@/lib/site";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

/** Every published work in each language; works published later render on first request. */
export async function generateStaticParams() {
  const params = await Promise.all(
    locales.map(async (locale) =>
      (await readPublishedWorks(locale)).map((w) => ({ locale, slug: w.slug })),
    ),
  );
  return params.flat();
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const found = await readWork(locale, slug);
  if (!found) return {};
  const other = locale === "en" ? "vi" : "en";
  // hreflang names only the translations that are themselves published.
  const translated = !!(await readWork(other, slug));
  return publicMetadata({
    locale,
    path: `/work/${slug}`,
    title: `${found.work.title} — Billy Tran`,
    description: found.work.summary,
    type: "article",
    languages: translated ? ["en", "vi"] : [locale],
  });
}

export default async function ProjectPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const found = await readWork(locale, slug);
  if (!found) notFound();
  const content = getContent(locale);
  const alternateLocale = locale === "en" ? "vi" : "en";
  // The language switch only points at a translation that is itself published.
  const alternate = await readWork(alternateLocale, slug);
  const profile = (await publishedBundle(locale)).profile;
  const email = profile?.shared.contact.email;

  const origin = siteOrigin();
  const structured = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: found.work.title,
    abstract: found.work.summary,
    genre: found.work.category,
    inLanguage: locale,
    url: `${origin}/${locale}/work/${slug}`,
    keywords: found.work.technologies.join(", "),
    creator: {
      "@type": "Person",
      "@id": `${origin}/#maker`,
      name: profile?.text.maker.name,
    },
  };
  return (
    <div id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structured) }}
      />
      <SiteHeader
        locale={locale}
        content={content}
        alternatePath={
          alternate ? `/${alternateLocale}/work/${slug}` : `/${alternateLocale}`
        }
      />
      <main id="main-content" className="case-study">
        <CaseStudyExperience
          locale={locale}
          work={found.work}
          related={found.related}
          total={found.total}
          content={content}
          email={email ?? ""}
        />
      </main>
      <SiteFooter locale={locale} content={content} />
    </div>
  );
}
