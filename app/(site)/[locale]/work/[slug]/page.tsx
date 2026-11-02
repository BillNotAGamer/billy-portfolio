import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CaseStudyExperience } from "@/components/projects/case-study-experience";
import { getCaseStudy } from "@/content/case-studies";
import {
  getContent,
  getProject,
  getProjects,
  isLocale,
  locales,
} from "@/content/portfolio";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getProjects(locale).map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = getProject(locale, slug);
  if (!project) return {};
  return {
    title: `${project.title} — Billy Tran`,
    description: project.summary,
    robots: { index: false, follow: true },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = getProject(locale, slug);
  if (!project) notFound();
  const content = getContent(locale);
  const projects = getProjects(locale);
  const projectIndex = projects.findIndex((item) => item.slug === project.slug);
  const relatedProject = projects[(projectIndex + 1) % projects.length];
  const study = getCaseStudy(locale, project.slug);
  const alternateLocale = locale === "en" ? "vi" : "en";

  return (
    <div id="top">
      <SiteHeader
        locale={locale}
        content={content}
        alternatePath={`/${alternateLocale}/work/${slug}`}
      />
      <main id="main-content" className="case-study">
        <CaseStudyExperience
          locale={locale}
          project={project}
          relatedProject={relatedProject}
          content={content}
          study={study}
        />
      </main>
      <SiteFooter locale={locale} content={content} />
    </div>
  );
}
