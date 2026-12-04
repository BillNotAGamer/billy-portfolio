import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CaseStudyExperience } from "@/components/projects/case-study-experience";
import { getContent, isLocale } from "@/content/portfolio";
import { requireOwnerPage } from "@/lib/auth/owner";
import { readBundle } from "@/lib/cms/bundle";
import { previewMediaUrl, toWorks } from "@/lib/cms/view";
import { database } from "@/lib/db/client";

export const dynamic = "force-dynamic";

/** One project's case study from its draft (including never-published projects). */
export default async function WorkPreview({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await requireOwnerPage();
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const bundle = await readBundle(database(), locale, "draft");
  const works = toWorks(bundle, previewMediaUrl);
  const at = works.findIndex((w) => w.id === id);
  if (at < 0) notFound();
  const content = getContent(locale);
  const other = locale === "en" ? "vi" : "en";
  return (
    <div id="top">
      <SiteHeader
        locale={locale}
        content={content}
        alternatePath={`/admin/preview/${other}/work/${id}`}
      />
      <main id="main-content" className="case-study">
        <CaseStudyExperience
          locale={locale}
          work={works[at]}
          related={works.length > 1 ? works[(at + 1) % works.length] : null}
          total={works.length}
          content={content}
          email={bundle.profile?.shared.contact.email ?? ""}
        />
      </main>
      <SiteFooter locale={locale} content={content} />
    </div>
  );
}
