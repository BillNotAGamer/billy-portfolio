import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SelectedWork } from "@/components/projects/selected-work";
import { getContent, getProjects, isLocale } from "@/content/portfolio";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = getContent(locale);
  return {
    title: `${content.nav.work} — Billy Tran`,
    description: content.workIndex.intro,
    robots: { index: false, follow: true },
  };
}

export default async function WorkIndexPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = getContent(locale);

  return (
    <div id="top">
      <SiteHeader
        locale={locale}
        content={content}
        alternatePath={`/${locale === "en" ? "vi" : "en"}/work`}
      />
      <main id="main-content" className="work-index">
        <header className="work-index__hero">
          <p className="eyebrow">{content.workIndex.eyebrow}</p>
          <h1>{content.workIndex.title}</h1>
          <p>{content.workIndex.intro}</p>
        </header>
        <SelectedWork
          locale={locale}
          projects={getProjects(locale)}
          work={content.work}
          compact
        />
      </main>
      <SiteFooter locale={locale} content={content} />
    </div>
  );
}
