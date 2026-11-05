import Link from "next/link";
import { DecisionSequence } from "@/components/experience/decision-sequence";
import { OperationalCrossSection } from "@/components/experience/operational-cross-section";
import { WorkflowTrace } from "@/components/experience/workflow-trace";
import { EvidenceFrame } from "@/components/projects/evidence-frame";
import type { CaseStudyRecord } from "@/content/case-studies";
import type { Locale, PortfolioContent, Project } from "@/content/portfolio";
import { publicContact } from "@/content/portfolio";
import { getPublicEvidenceById } from "@/content/project-evidence";

type CaseStudyExperienceProps = {
  locale: Locale;
  project: Project;
  relatedProject: Project;
  content: PortfolioContent;
  study: CaseStudyRecord;
};

export function CaseStudyExperience({
  locale,
  project,
  relatedProject,
  content,
  study,
}: CaseStudyExperienceProps) {
  const evidence = getPublicEvidenceById(study.evidenceId, locale);

  return (
    <article className={`phase12-case phase12-case--${project.slug}`}>
      <header className="case12-cover">
        <Link className="text-link case-back" href={`/${locale}/work`}>
          ← {content.caseStudy.back}
        </Link>
        <div className="case12-cover__running">
          <p className="eyebrow">{study.cover.runningLabel}</p>
          <span>{project.index} / 03</span>
        </div>
        <h1>{project.title}</h1>
        <p className="case12-cover__proposition">{study.cover.proposition}</p>
        <p className="case12-cover__introduction">{study.cover.introduction}</p>
        <div className="case12-cover__scope">
          <span>{project.scope}</span>
          <span>{project.technologies.join(" · ")}</span>
        </div>
        <div className="case12-cover__mark" aria-hidden="true">
          <span>MM</span>
          <i />
          <strong>{project.index}</strong>
        </div>
      </header>

      <nav
        className="case12-nav"
        aria-label={
          locale === "en" ? "Case study chapters" : "Các chương case study"
        }
      >
        <span aria-hidden="true">MM / {project.index}</span>
        <ol>
          {study.navigation.map((item, index) => (
            <li key={item.id}>
              <Link href={`#${item.id}`}>
                <span aria-hidden="true">0{index + 1}</span> {item.label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <section className="case12-spread case12-spread--context" id="context">
        <div className="case12-spread__statement">
          <p className="eyebrow">{study.context.eyebrow}</p>
          <h2>{study.context.title}</h2>
        </div>
        <div className="case12-spread__body">
          <p>{study.context.body}</p>
          <ol className="case12-constraints">
            {study.context.constraints.map((constraint, index) => (
              <li key={constraint}>
                <span>0{index + 1}</span>
                <p>{constraint}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="case12-responsibility"
        aria-labelledby="responsibility-title"
      >
        <header>
          <p className="eyebrow">{study.responsibility.eyebrow}</p>
          <h2 id="responsibility-title">{study.responsibility.title}</h2>
        </header>
        <div>
          <p>{study.responsibility.body}</p>
          <ul>
            {study.responsibility.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="case12-interaction"
        id="experience"
        aria-labelledby="interaction-title"
      >
        <header>
          <p className="eyebrow">{study.experience.eyebrow}</p>
          <h2 id="interaction-title">{study.interaction.title}</h2>
          <p>{study.interaction.intro}</p>
        </header>
        {study.interaction.kind === "cross-section" ? (
          <OperationalCrossSection content={study.interaction} />
        ) : (
          <DecisionSequence content={study.interaction} />
        )}
      </section>

      <section className="case12-spread case12-spread--system" id="system">
        <div className="case12-spread__statement">
          <p className="eyebrow">{study.system.eyebrow}</p>
          <h2>{study.system.title}</h2>
          <p>{study.system.body}</p>
        </div>
        <ol className="case12-decisions">
          {study.system.decisions.map((decision) => (
            <li key={decision.index}>
              <span>{decision.index}</span>
              <h3>{decision.title}</h3>
              <p>{decision.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {project.slug === "freight-operations" ? (
        <section
          className="workflow-section case12-workflow"
          aria-labelledby="workflow-title"
        >
          <header>
            <p className="eyebrow">
              {locale === "en"
                ? "Workflow trace / representative model"
                : "Dấu vết quy trình / mô hình đại diện"}
            </p>
            <h2 id="workflow-title">{content.caseStudy.workflowTitle}</h2>
            <p>{content.caseStudy.workflowIntro}</p>
          </header>
          <WorkflowTrace caseStudy={content.caseStudy} />
        </section>
      ) : null}

      <section
        className="case12-evidence"
        id="evidence"
        aria-labelledby="evidence-title"
      >
        <header>
          <p className="eyebrow">{study.outcomes.eyebrow}</p>
          <h2 id="evidence-title">{study.outcomes.title}</h2>
          <p>{study.outcomes.qualifier}</p>
        </header>
        {evidence ? (
          <EvidenceFrame evidence={evidence} locale={locale} />
        ) : null}
        <ul className="case12-outcomes">
          {study.outcomes.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <aside className="case12-publication-note">
        <span>{content.caseStudy.documented}</span>
        <p>
          {locale === "en"
            ? "The client name and product media remain private. The diagrams use a public alias to explain supported relationships without reproducing production data."
            : "Tên khách hàng và hình ảnh sản phẩm vẫn được giữ riêng tư. Các sơ đồ dùng tên đại diện công khai để giải thích những mối quan hệ có cơ sở mà không tái hiện dữ liệu thực tế."}
        </p>
      </aside>

      <section className="case12-related" aria-labelledby="related-title">
        <p className="eyebrow">{study.relatedLabel}</p>
        <h2 id="related-title">{relatedProject.title}</h2>
        <Link href={`/${locale}/work/${relatedProject.slug}`}>
          {study.relatedAction} <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <section
        className="case-contact case12-contact"
        aria-labelledby="next-title"
      >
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
    </article>
  );
}
