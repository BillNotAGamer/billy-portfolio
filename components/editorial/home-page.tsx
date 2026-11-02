import Link from "next/link";
import type { Locale, PortfolioContent, Project } from "@/content/portfolio";
import { publicContact } from "@/content/portfolio";
import { SectionIntro } from "@/components/editorial/section-intro";
import { ProofExperience } from "@/components/experience/proof-experience";
import { SelectedWork } from "@/components/projects/selected-work";

export function HomePage({
  locale,
  content,
  projects,
}: {
  locale: Locale;
  content: PortfolioContent;
  projects: Project[];
}) {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__identity">
          <p className="eyebrow">{content.hero.eyebrow}</p>
          <h1 id="hero-title">{content.hero.title}</h1>
          <p className="hero__statement">{content.hero.statement}</p>
        </div>

        <div className="hero__field" aria-hidden="true">
          <span className="hero-field__index">MM / FIELD 01</span>
          <span className="hero-node hero-node--a">UX</span>
          <span className="hero-node hero-node--b">SYS</span>
          <span className="hero-node hero-node--c">DATA</span>
          <span className="hero-node hero-node--d">TRUST</span>
          <i className="hero-line hero-line--a" />
          <i className="hero-line hero-line--b" />
          <i className="hero-line hero-line--c" />
          <i className="hero-line hero-line--d" />
          <span className="hero-pulse hero-pulse--a" />
          <span className="hero-pulse hero-pulse--b" />
          <span className="hero-axis">INTERFACE ↔ OPERATION</span>
        </div>

        <div className="hero__body">
          <p>{content.hero.body}</p>
          <div className="hero__actions">
            <Link className="button-link" href={`/${locale}/work`}>
              {content.hero.viewWork} ↗
            </Link>
            <a className="text-link" href={`mailto:${publicContact.email}`}>
              {content.hero.contact} ↗
            </a>
          </div>
        </div>
      </section>

      <section className="selected-work" id="work" aria-labelledby="work-title">
        <SectionIntro
          eyebrow={content.work.eyebrow}
          title={content.work.title}
          intro={content.work.intro}
          id="work-title"
        />
        <SelectedWork locale={locale} projects={projects} work={content.work} />
        <Link className="text-link selected-work__all" href={`/${locale}/work`}>
          {content.work.allWork} ↗
        </Link>
      </section>

      <section className="proof-section" aria-labelledby="proof-title">
        <SectionIntro
          eyebrow={content.proof.eyebrow}
          title={content.proof.title}
          intro={content.proof.intro}
          id="proof-title"
        />
        <ProofExperience proof={content.proof} />
      </section>

      <section
        className="perspective"
        id="approach"
        aria-labelledby="approach-title"
      >
        <div className="perspective__statement">
          <p className="eyebrow">{content.perspective.eyebrow}</p>
          <h2 id="approach-title">{content.perspective.title}</h2>
          <p>{content.perspective.body}</p>
        </div>
        <ol className="principle-list">
          {content.perspective.principles.map((principle) => (
            <li key={principle.number}>
              <span>{principle.number}</span>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="contact-section"
        id="contact"
        aria-labelledby="contact-title"
      >
        <p className="eyebrow">{content.contact.eyebrow}</p>
        <h2 id="contact-title">{content.contact.title}</h2>
        <p className="contact-section__body">{content.contact.body}</p>
        <a className="contact-email" href={`mailto:${publicContact.email}`}>
          {content.contact.email} <span aria-hidden="true">↗</span>
        </a>
        <div className="contact-links">
          <a href={publicContact.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a href={publicContact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        </div>
      </section>
    </>
  );
}
