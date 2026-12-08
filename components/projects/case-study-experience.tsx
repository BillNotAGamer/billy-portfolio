import Link from "next/link";
import type { ReactNode } from "react";
import { DecisionSequence } from "@/components/experience/decision-sequence";
import { OperationalCrossSection } from "@/components/experience/operational-cross-section";
import { WorkflowTrace } from "@/components/experience/workflow-trace";
import { EvidenceFrame } from "@/components/projects/evidence-frame";
import type { Locale, PortfolioContent } from "@/content/portfolio";
import type { PublicWork } from "@/lib/cms/view";
import { studioCaseStudyInquiryHref } from "@/lib/studio/evidence";

type CaseStudyExperienceProps = {
  locale: Locale;
  work: PublicWork;
  related: PublicWork | null;
  /** How many works the archive holds ("01 / 03"). */
  total: number;
  content: PortfolioContent;
  email: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A project's case study, from its published release. Works with an art-directed narrative keep the
 * Phase 1.2 presentation; others use the standard layout built from the exhibit's published details.
 */
export function CaseStudyExperience(props: CaseStudyExperienceProps) {
  const { locale, work, related, total, content, email } = props;
  const study = work.caseStudy;
  const evidenceId =
    work.image?.kind === "illustration"
      ? work.image.key
      : `${work.slug}-representative`;
  const en = locale === "en";

  const cover = (
    <header className="case12-cover">
      <Link className="text-link case-back" href={`/${locale}#collection`}>
        ← {content.caseStudy.back}
      </Link>
      <div className="case12-cover__running">
        <p className="eyebrow">
          {study ? study.cover.runningLabel : work.category}
        </p>
        <span>
          {work.index} / {pad(total)}
        </span>
      </div>
      <h1>{work.title}</h1>
      <p className="case12-cover__proposition">
        {study ? study.cover.proposition : work.summary}
      </p>
      {study ? (
        <p className="case12-cover__introduction">{study.cover.introduction}</p>
      ) : null}
      <div className="case12-cover__scope">
        {work.role ? <span>{work.role}</span> : null}
        <span>{work.technologies.join(" · ")}</span>
        {work.year ? <span>{work.year}</span> : null}
      </div>
      <div className="case12-cover__mark" aria-hidden="true">
        <span>MM</span>
        <i />
        <strong>{work.index}</strong>
      </div>
    </header>
  );

  const closing = (
    <>
      <aside className="case12-publication-note">
        <span>{content.caseStudy.documented}</span>
        <p>
          {en
            ? "The client name and product media remain private. The diagrams use a public alias to explain supported relationships without reproducing production data."
            : "Tên khách hàng và hình ảnh sản phẩm vẫn được giữ riêng tư. Các sơ đồ dùng tên đại diện công khai để giải thích những mối quan hệ có cơ sở mà không tái hiện dữ liệu thực tế."}
        </p>
      </aside>
      {related ? (
        <section className="case12-related" aria-labelledby="related-title">
          <p className="eyebrow">
            {study
              ? study.relatedLabel
              : en
                ? "Continue the folio"
                : "Tiếp tục hồ sơ"}
          </p>
          <h2 id="related-title">{related.title}</h2>
          <Link href={`/${locale}/work/${related.slug}`}>
            {study ? study.relatedAction : related.title}{" "}
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      ) : null}
      <section
        className="case-contact case12-contact"
        aria-labelledby="next-title"
      >
        <p className="eyebrow">
          {en ? "Next conversation" : "Cuộc trao đổi tiếp theo"}
        </p>
        <h2 id="next-title">{content.caseStudy.nextTitle}</h2>
        <p>{content.caseStudy.nextBody}</p>
        <div className="case-contact__actions">
          <Link
            className="button-link button-link--ink"
            href={studioCaseStudyInquiryHref(locale, work.slug)}
            prefetch={false}
            data-case-studio-cta
          >
            {en ? "Discuss a similar project" : "Trao đổi dự án tương tự"} →
          </Link>
          <a className="button-link" href={`mailto:${email}`}>
            {en ? "Send direct email" : "Gửi email trực tiếp"} ↗
          </a>
        </div>
      </section>
    </>
  );

  if (!study)
    return (
      <StandardCaseStudy
        {...props}
        cover={cover}
        closing={closing}
        evidenceId={evidenceId}
      />
    );

  return (
    <article className={`phase12-case phase12-case--${work.slug}`}>
      {cover}
      <nav
        className="case12-nav"
        aria-label={en ? "Case study chapters" : "Các chương case study"}
      >
        <span aria-hidden="true">MM / {work.index}</span>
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
          <DecisionSequence
            content={{
              ...study.interaction,
              visual:
                work.layout === "sequence-hospitality"
                  ? "hospitality"
                  : "portal",
            }}
          />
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

      {work.layout === "cross-section" ? (
        <section
          className="workflow-section case12-workflow"
          aria-labelledby="workflow-title"
        >
          <header>
            <p className="eyebrow">
              {en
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
        {work.image ? (
          <EvidenceFrame id={evidenceId} image={work.image} />
        ) : null}
        <ul className="case12-outcomes">
          {study.outcomes.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {closing}
    </article>
  );
}

/** The standard case study: the exhibit's published details, in the same editorial system. */
function StandardCaseStudy({
  locale,
  work,
  cover,
  closing,
  evidenceId,
}: CaseStudyExperienceProps & {
  cover: ReactNode;
  closing: ReactNode;
  evidenceId: string;
}) {
  const en = locale === "en";
  const d = work.detail;
  const t = en
    ? {
        context: "Business context",
        challenge: "Challenge",
        solution: "Technical solution",
        capabilities: "Implemented capabilities",
        architecture: "System architecture",
        infrastructure: "Infrastructure and optimisation",
        website: "Public website",
        evidence: "Representative image",
      }
    : {
        context: "Bối cảnh kinh doanh",
        challenge: "Thách thức",
        solution: "Giải pháp kỹ thuật",
        capabilities: "Năng lực đã triển khai",
        architecture: "Kiến trúc hệ thống",
        infrastructure: "Hạ tầng và tối ưu hóa",
        website: "Trang web công khai",
        evidence: "Hình ảnh đại diện",
      };
  const infrastructure = [...d.infrastructure, ...d.optimization];
  return (
    <article className="phase12-case phase12-case--standard">
      {cover}
      <section className="case12-spread case12-spread--context" id="context">
        <div className="case12-spread__statement">
          <p className="eyebrow">01 / {t.context}</p>
          <h2>{work.summary}</h2>
        </div>
        <div className="case12-spread__body">
          <p>{d.context}</p>
          {d.challenge.length ? (
            <>
              <p className="eyebrow">{t.challenge}</p>
              <ol className="case12-constraints">
                {d.challenge.map((c, i) => (
                  <li key={c}>
                    <span>{pad(i + 1)}</span>
                    <p>{c}</p>
                  </li>
                ))}
              </ol>
            </>
          ) : null}
        </div>
      </section>
      <section
        className="case12-responsibility"
        aria-labelledby="solution-title"
      >
        <header>
          <p className="eyebrow">02 / {t.solution}</p>
          <h2 id="solution-title">{t.capabilities}</h2>
        </header>
        <div>
          {d.solution.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <ul>
            {d.capabilities.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </section>
      {d.architecture.length ? (
        <section className="case12-spread case12-spread--system" id="system">
          <div className="case12-spread__statement">
            <p className="eyebrow">03 / {t.architecture}</p>
          </div>
          <ol className="case12-decisions">
            {d.architecture.map((a, i) => (
              <li key={a.title}>
                <span>{pad(i + 1)}</span>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <section
        className="case12-evidence"
        id="evidence"
        aria-labelledby="evidence-title"
      >
        <header>
          <p className="eyebrow">04 / {t.infrastructure}</p>
          <h2 id="evidence-title">{work.technologies.join(" · ")}</h2>
          {d.limits ? <p>{d.limits}</p> : null}
        </header>
        {work.image ? (
          <EvidenceFrame id={evidenceId} image={work.image} />
        ) : null}
        {infrastructure.length ? (
          <ul className="case12-outcomes">
            {infrastructure.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        {work.websiteUrl ? (
          <p>
            {t.website}:{" "}
            <a href={work.websiteUrl} rel="noreferrer" target="_blank">
              {new URL(work.websiteUrl).host} ↗
            </a>
          </p>
        ) : null}
      </section>
      {closing}
    </article>
  );
}
