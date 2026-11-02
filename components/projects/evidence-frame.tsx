import type { EvidenceRecord } from "@/content/case-studies";

export function EvidenceFrame({ evidence }: { evidence: EvidenceRecord }) {
  return (
    <figure
      className="evidence-frame"
      data-evidence-category={evidence.category}
      data-publication-permission={evidence.permission}
      data-redaction={evidence.redaction}
      aria-label={evidence.alt}
    >
      <div className="evidence-frame__plate" aria-hidden="true">
        <span>{evidence.publicLabel}</span>
        <strong>{evidence.title}</strong>
        <i />
        <small>MM / EVIDENCE 01</small>
      </div>
      <figcaption>
        <span>{evidence.publicLabel}</span>
        <p>{evidence.caption}</p>
      </figcaption>
    </figure>
  );
}
