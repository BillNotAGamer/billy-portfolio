import Image from "next/image";
import type { Locale } from "@/content/portfolio";
import type { PublicEvidenceAsset } from "@/content/project-evidence";

export function EvidenceFrame({
  evidence,
  locale,
}: {
  evidence: PublicEvidenceAsset;
  locale: Locale;
}) {
  const { copy, media } = evidence;
  const captionId = `${evidence.id}-caption`;

  return (
    <figure
      className={`evidence-frame evidence-frame--${media.kind}`}
      data-evidence-id={evidence.id}
      data-evidence-classification={evidence.classification}
      data-publication-state={evidence.publication}
      aria-describedby={captionId}
    >
      {media.kind === "illustration" ? (
        <div className="evidence-frame__plate" role="img" aria-label={copy.alt}>
          <span>{copy.label}</span>
          <strong>{copy.title}</strong>
          <i />
          <small>MM / EVIDENCE 01</small>
        </div>
      ) : null}

      {media.kind === "image" ? (
        <div className="evidence-frame__media">
          <Image
            src={media.src}
            width={media.width}
            height={media.height}
            alt={copy.alt}
            sizes="(max-width: 700px) 100vw, (max-width: 1200px) 70vw, 55vw"
            priority={media.priority}
          />
        </div>
      ) : null}

      {media.kind === "video" ? (
        <div className="evidence-frame__media">
          <video
            controls
            playsInline
            preload="metadata"
            poster={media.poster}
            width={media.width}
            height={media.height}
            aria-label={copy.alt}
          >
            {media.sources.map((source) => (
              <source key={source.src} src={source.src} type={source.type} />
            ))}
            {media.captions?.[locale] ? (
              <track
                default
                kind="captions"
                src={media.captions[locale]}
                srcLang={locale}
                label={locale === "en" ? "English" : "Tiếng Việt"}
              />
            ) : null}
          </video>
        </div>
      ) : null}

      <figcaption id={captionId}>
        <span>{copy.label}</span>
        <div>
          {copy.context ? <small>{copy.context}</small> : null}
          <p>{copy.caption}</p>
        </div>
      </figcaption>

      {copy.transcript ? (
        <details className="evidence-frame__transcript">
          <summary>
            {locale === "en" ? "Read transcript" : "Đọc transcript"}
          </summary>
          <p>{copy.transcript}</p>
        </details>
      ) : null}
    </figure>
  );
}
