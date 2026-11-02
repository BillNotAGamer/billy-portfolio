import Link from "next/link";
import type { Locale, PortfolioContent, Project } from "@/content/portfolio";

type SelectedWorkProps = {
  locale: Locale;
  projects: Project[];
  work: PortfolioContent["work"];
  compact?: boolean;
};

function ProjectPlate({
  locale,
  project,
}: {
  locale: Locale;
  project: Project;
}) {
  const caption =
    locale === "en"
      ? "Conceptual system plate — illustrative, not a product screen."
      : "Minh họa hệ thống khái niệm — không phải màn hình sản phẩm.";

  return (
    <figure
      className={`project-plate project-plate--${project.slug}`}
      aria-label={caption}
    >
      <div className="project-plate__art" aria-hidden="true">
        {project.slug === "freight-operations" ? (
          <>
            <span>JOB</span>
            <i />
            <span>SHIP</span>
            <i />
            <span>CHARGE</span>
            <i />
            <span>ROLE</span>
          </>
        ) : null}
        {project.slug === "hospitality-platform" ? (
          <>
            <span>BRAND</span>
            <span>MENU</span>
            <span>RESERVE</span>
            <span>OPS</span>
          </>
        ) : null}
        {project.slug === "logistics-client-portal" ? (
          <>
            <strong>EN</strong>
            <i>↔</i>
            <strong>VI</strong>
            <span>QUOTE / TRACK / AUTH</span>
          </>
        ) : null}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function SelectedWork({
  locale,
  projects,
  work,
  compact = false,
}: SelectedWorkProps) {
  return (
    <div
      className={
        compact ? "project-list project-list--compact" : "project-list"
      }
    >
      {projects.map((project) => (
        <article
          className={`project-entry project-entry--${project.index}`}
          key={project.slug}
        >
          <div className="project-entry__number" aria-hidden="true">
            {project.index}
          </div>
          <div className="project-entry__heading">
            <p className="eyebrow">{project.category}</p>
            <h3>{project.title}</h3>
          </div>
          <p className="project-entry__summary">{project.summary}</p>
          {!compact ? <ProjectPlate locale={locale} project={project} /> : null}
          <div className="project-entry__scope">
            <p>{project.scope}</p>
            <ul aria-label={locale === "en" ? "Technologies" : "Công nghệ"}>
              {project.technologies
                .slice(0, compact ? 6 : 4)
                .map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
            </ul>
          </div>
          <Link
            className="text-link project-entry__link"
            href={`/${locale}/work/${project.slug}`}
          >
            {work.viewProject} <span aria-hidden="true">↗</span>
          </Link>
        </article>
      ))}
    </div>
  );
}
