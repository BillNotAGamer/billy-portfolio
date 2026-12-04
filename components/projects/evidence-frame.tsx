import type { PublicImage } from "@/lib/cms/view";

/**
 * A project's representative image in its case study. Conceptual illustrations are code-drawn
 * plates and always say so; raster media comes from same-origin published variants (never through
 * the image optimiser, whose cache would outlive an unpublished release).
 */
export function EvidenceFrame({
  id,
  image,
}: {
  id: string;
  image: PublicImage;
}) {
  const captionId = `${id}-caption`;
  return (
    <figure
      className={`evidence-frame evidence-frame--${image.kind === "illustration" ? "illustration" : "image"}`}
      data-evidence-id={id}
      data-evidence-classification={
        image.conceptual
          ? "conceptual-editorial-illustration"
          : "real-project-media"
      }
      data-publication-state={image.conceptual ? "conceptual" : "approved"}
      aria-describedby={captionId}
    >
      {image.kind === "illustration" ? (
        <div
          className="evidence-frame__plate"
          role="img"
          aria-label={image.alt}
        >
          <span>{image.label}</span>
          <strong>{image.title}</strong>
          <i />
          <small>MM / EVIDENCE 01</small>
        </div>
      ) : (
        <div className="evidence-frame__media">
          {/* eslint-disable-next-line @next/next/no-img-element -- published variants, no optimiser cache */}
          <img
            src={image.variants[image.variants.length - 1].url}
            srcSet={image.variants
              .map((v) => `${v.url} ${v.width}w`)
              .join(", ")}
            sizes="(max-width: 700px) 100vw, (max-width: 1200px) 70vw, 55vw"
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <figcaption id={captionId}>
        <span>{image.label}</span>
        <div>
          {image.context ? <small>{image.context}</small> : null}
          <p>{image.caption}</p>
        </div>
      </figcaption>
    </figure>
  );
}
