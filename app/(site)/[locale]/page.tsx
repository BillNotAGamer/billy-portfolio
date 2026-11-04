import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/editorial/home-page";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getContent, getProjects, isLocale } from "@/content/portfolio";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { meta } = getContent(locale);
  return {
    title: meta.title,
    description: meta.description,
    robots: { index: false, follow: true },
  };
}

export default async function LocaleHome({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = getContent(locale);

  return (
    <div id="top">
      <SiteHeader
        locale={locale}
        content={content}
        alternatePath={`/${locale === "en" ? "vi" : "en"}`}
        homeSections
      />
      <main id="main-content">
        <HomePage
          locale={locale}
          content={content}
          projects={getProjects(locale)}
        />
      </main>
      <SiteFooter locale={locale} content={content} />
    </div>
  );
}
