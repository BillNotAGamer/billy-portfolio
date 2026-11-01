import Link from "next/link";
import type { Locale, PortfolioContent, Project } from "@/content/portfolio";
import { publicContact } from "@/content/portfolio";

type ProjectShellProps = {
  locale: Locale;
  project: Project;
  content: PortfolioContent;
};

export function ProjectShell({ locale, project, content }: ProjectShellProps) {
  return (
    <>
      <header className="case-hero case-hero--shell">
        <Link className="text-link case-back" href={`/${locale}/work`}>
          ← {content.caseStudy.back}
        </Link>
        <p className="eyebrow">
          {project.category} / {project.index}
        </p>
        <h1>{project.title}</h1>
        <p className="case-deck">{project.summary}</p>
        <div className="evidence-line">
          <span>{content.caseStudy.documented}</span>
          <span>{content.caseStudy.approvalPending}</span>
        </div>
      </header>

      <section className="shell-story" aria-labelledby="scope-title">
        <header>
          <p className="eyebrow">{content.caseStudy.responsibility}</p>
          <h2 id="scope-title">{project.scope}</h2>
        </header>
        <div>
          <ul className="large-list">
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <div className="technology-list">
            <p className="eyebrow">{content.caseStudy.technology}</p>
            <p>{project.technologies.join(" · ")}</p>
          </div>
          <p className="publication-note">
            {content.caseStudy.approvalPending}.{" "}
            {locale === "en"
              ? "This Phase 1.0 page is an intentionally lightweight semantic shell; detailed narrative and media require further review."
              : "Trang Phase 1.0 này chủ ý là một semantic shell gọn nhẹ; nội dung chi tiết và media cần được duyệt thêm."}
          </p>
        </div>
      </section>

      <section className="case-contact" aria-labelledby="next-title">
        <p className="eyebrow">
          {locale === "en" ? "Next conversation" : "Cuộc trao đổi tiếp theo"}
        </p>
        <h2 id="next-title">{content.caseStudy.nextTitle}</h2>
        <p>{content.caseStudy.nextBody}</p>
        <a
          className="button-link button-link--ink"
          href={`mailto:${publicContact.email}`}
        >
          {content.caseStudy.contact} ↗
        </a>
      </section>
    </>
  );
}
