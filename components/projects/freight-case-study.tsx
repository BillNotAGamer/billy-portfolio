import Link from "next/link";
import type { Locale, PortfolioContent, Project } from "@/content/portfolio";
import { publicContact } from "@/content/portfolio";
import { WorkflowTrace } from "@/components/experience/workflow-trace";

type FreightCaseStudyProps = {
  locale: Locale;
  project: Project;
  content: PortfolioContent;
};

export function FreightCaseStudy({
  locale,
  project,
  content,
}: FreightCaseStudyProps) {
  const copy =
    locale === "en"
      ? {
          domain: "Freight operations / internal product system",
          challenge:
            "Freight teams can inherit scattered spreadsheets, copied records, and manual handoffs. Sales and Accounting also need different access to pricing, cost, and margin-sensitive information.",
          responsibility:
            "Designed and implemented the full-stack structure across interface, backend, and relational data; built type-safe operational flows and role-aware behavior; translated manual freight work into a maintainable internal system.",
          systemTitle:
            "Not a collection of forms—a chain of accountable records.",
          systemBody:
            "Jobsheets, shipping notes, selling and buying charges, VAT-sensitive rules, and export needs were treated as connected operating concerns. The design task was to make those concerns clear without flattening their permissions or consequence.",
          evidenceLabel: "Evidence boundary",
          evidenceBody:
            "Responsibilities and technology context are documented in the supplied portfolio audit. The spatial diagrams and workflow sequence on this page are explanatory reconstructions, not production screenshots or a verified literal architecture trace.",
        }
      : {
          domain: "Vận hành freight / hệ sản phẩm nội bộ",
          challenge:
            "Đội ngũ freight có thể phải làm việc với spreadsheet rời rạc, bản ghi sao chép và handoff thủ công. Sales và Accounting cũng cần quyền truy cập khác nhau tới giá bán, giá vốn và thông tin nhạy cảm về margin.",
          responsibility:
            "Thiết kế và triển khai cấu trúc full-stack trên giao diện, backend và dữ liệu quan hệ; xây dựng luồng vận hành type-safe cùng hành vi theo vai trò; chuyển thao tác freight thủ công thành hệ thống nội bộ dễ bảo trì.",
          systemTitle:
            "Không phải tập hợp form—mà là chuỗi bản ghi có trách nhiệm.",
          systemBody:
            "Jobsheet, shipping note, selling và buying charge, quy tắc nhạy cảm với VAT cùng nhu cầu export được xem như các mối quan tâm vận hành liên kết. Bài toán thiết kế là làm chúng rõ ràng mà không xóa nhòa quyền hạn hay hệ quả.",
          evidenceLabel: "Ranh giới bằng chứng",
          evidenceBody:
            "Trách nhiệm và bối cảnh công nghệ có trong tài liệu audit được cung cấp. Sơ đồ không gian và trình tự workflow trên trang là diễn giải minh họa, không phải ảnh production hay bản trace kiến trúc đã xác minh.",
        };

  return (
    <>
      <header className="case-hero">
        <Link className="text-link case-back" href={`/${locale}/work`}>
          ← {content.caseStudy.back}
        </Link>
        <div className="case-hero__meta">
          <p className="eyebrow">{copy.domain}</p>
          <span>01 / FLAGSHIP</span>
        </div>
        <h1>{project.title}</h1>
        <p className="case-deck">{project.summary}</p>
        <div className="evidence-line">
          <span>{content.caseStudy.documented}</span>
          <span>{content.caseStudy.approvalPending}</span>
        </div>
      </header>

      <section
        className="case-overview"
        aria-label={content.caseStudy.challenge}
      >
        <article>
          <p className="eyebrow">01 / {content.caseStudy.challenge}</p>
          <p>{copy.challenge}</p>
        </article>
        <article>
          <p className="eyebrow">02 / {content.caseStudy.responsibility}</p>
          <p>{copy.responsibility}</p>
        </article>
        <aside>
          <p className="eyebrow">03 / {content.caseStudy.technology}</p>
          <p>{project.technologies.join(" · ")}</p>
        </aside>
      </section>

      <section
        className="system-statement"
        aria-labelledby="system-statement-title"
      >
        <p className="eyebrow">
          {locale === "en"
            ? "System proposition / conceptual model"
            : "Đề xuất hệ thống / mô hình khái niệm"}
        </p>
        <h2 id="system-statement-title">{copy.systemTitle}</h2>
        <p>{copy.systemBody}</p>
        <div
          className="record-diagram"
          aria-label={
            locale === "en"
              ? "Conceptual record relationships"
              : "Quan hệ bản ghi mang tính khái niệm"
          }
        >
          <span>JOB / 01</span>
          <i aria-hidden="true" />
          <span>SHIP / 02</span>
          <i aria-hidden="true" />
          <span>CHARGE / 03</span>
          <i aria-hidden="true" />
          <span>ROLE / 04</span>
        </div>
      </section>

      <section className="workflow-section" aria-labelledby="workflow-title">
        <header>
          <p className="eyebrow">Workflow trace / representative model</p>
          <h2 id="workflow-title">{content.caseStudy.workflowTitle}</h2>
          <p>{content.caseStudy.workflowIntro}</p>
        </header>
        <WorkflowTrace caseStudy={content.caseStudy} />
      </section>

      <aside className="evidence-boundary">
        <p className="eyebrow">{copy.evidenceLabel}</p>
        <p>{copy.evidenceBody}</p>
      </aside>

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
