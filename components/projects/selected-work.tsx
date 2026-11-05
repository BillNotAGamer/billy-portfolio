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
  const captions: Record<Project["slug"], Record<Locale, string>> = {
    "freight-operations": {
      en: "Conceptual map of a freight record path.",
      vi: "Sơ đồ khái niệm về luồng hồ sơ vận tải.",
    },
    "hospitality-platform": {
      en: "Conceptual study of the guest-to-staff relationship.",
      vi: "Nghiên cứu khái niệm về mối quan hệ giữa khách và nhân viên.",
    },
    "logistics-client-portal": {
      en: "Fictionalized study of a bilingual request and response.",
      vi: "Nghiên cứu hư cấu hóa về yêu cầu và phản hồi song ngữ.",
    },
  };
  const caption = captions[project.slug][locale];

  const labels =
    locale === "en"
      ? {
          freight: ["Job", "Shipping", "Charge", "Role"],
          hospitality: ["Brand", "Menu", "Reserve", "Operations"],
          portal: ["Request", "API response", "Localized status"],
          record: "Record path",
          guest: "Guest",
          staff: "Staff",
        }
      : {
          freight: ["Hồ sơ", "Vận chuyển", "Chi phí", "Vai trò"],
          hospitality: ["Thương hiệu", "Thực đơn", "Đặt bàn", "Vận hành"],
          portal: ["Yêu cầu", "Phản hồi API", "Trạng thái đã dịch"],
          record: "Luồng bản ghi",
          guest: "Khách",
          staff: "Nhân viên",
        };

  return (
    <figure
      className={`project-plate project-plate--${project.slug}`}
      aria-label={caption}
    >
      <div className="project-plate__art" aria-hidden="true">
        {project.slug === "freight-operations" ? (
          <div className="freight-ledger">
            <span className="plate-running-label">{labels.record}</span>
            {labels.freight.map((label, index) => (
              <span className="freight-ledger__record" key={label}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <em>{label}</em>
                <i />
              </span>
            ))}
          </div>
        ) : null}
        {project.slug === "hospitality-platform" ? (
          <div className="hospitality-diptych">
            <span className="hospitality-diptych__brand">
              {labels.hospitality[0]}
            </span>
            <span className="hospitality-diptych__menu">
              {labels.hospitality[1]}
            </span>
            <span className="hospitality-diptych__reservation">
              <b>{labels.guest}</b>
              <em>{labels.hospitality[2]}</em>
              <i>19:30</i>
            </span>
            <span className="hospitality-diptych__ops">
              <b>{labels.staff}</b>
              <em>{labels.hospitality[3]}</em>
            </span>
          </div>
        ) : null}
        {project.slug === "logistics-client-portal" ? (
          <>
            <strong>EN</strong>
            <i>↔</i>
            <strong>VI</strong>
            <span>REST / {labels.portal[1]}</span>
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
