import {
  STUDIO_ARTWORK,
  studioAssetUrl,
  studioSrcSet,
  type StudioArtworkId,
} from "@/lib/studio/artwork";
import styles from "./studio.module.css";

type StudioHeroArtworkProps = {
  alt: string;
};

/**
 * Art-directed Studio Hero artwork using accepted STUDIO-03A-R1 derivatives.
 * - >= 768px: R06_Editorial_Hero_Desktop (AVIF primary, WebP fallback)
 * - < 768px:  Dedicated R06_Editorial_Hero_Mobile portrait composition (AVIF primary, WebP fallback)
 * Prioritized as the route LCP element with explicit dimensions to prevent CLS.
 */
export function StudioHeroArtwork({ alt }: StudioHeroArtworkProps) {
  const desktop = STUDIO_ARTWORK["desktop-hero"];
  const mobile = STUDIO_ARTWORK["mobile-hero"];
  return (
    <div className={styles.heroMedia}>
      <picture className={styles.heroPicture}>
        <source
          media="(max-width: 767px)"
          type="image/avif"
          srcSet={studioSrcSet("mobile-hero", "avif")}
          sizes="100vw"
        />
        <source
          media="(max-width: 767px)"
          type="image/webp"
          srcSet={studioSrcSet("mobile-hero", "webp")}
          sizes="100vw"
        />
        <source
          media="(min-width: 768px)"
          type="image/avif"
          srcSet={studioSrcSet("desktop-hero", "avif")}
          sizes="100vw"
        />
        <source
          media="(min-width: 768px)"
          type="image/webp"
          srcSet={studioSrcSet("desktop-hero", "webp")}
          sizes="100vw"
        />
        <img
          src={studioAssetUrl("desktop-hero", desktop.defaultWidth, "webp")}
          width={desktop.width}
          height={desktop.height}
          alt={alt}
          data-mobile-width={mobile.width}
          data-mobile-height={mobile.height}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className={styles.heroImage}
        />
      </picture>
    </div>
  );
}

type StudioPlateArtworkProps = {
  id: Exclude<StudioArtworkId, "desktop-hero" | "mobile-hero">;
  alt: string;
  caption: string;
  sizes?: string;
};

/**
 * Below-the-fold architectural Studio interlude plate (lazy loaded, AVIF + WebP fallback, 16:9).
 */
export function StudioPlateArtwork({
  id,
  alt,
  caption,
  sizes = "(max-width: 767px) 100vw, (max-width: 1480px) 92vw, 1340px",
}: StudioPlateArtworkProps) {
  const spec = STUDIO_ARTWORK[id];
  return (
    <figure className={styles.plateFigure}>
      <div className={styles.plateFrame}>
        <picture>
          <source
            type="image/avif"
            srcSet={studioSrcSet(id, "avif")}
            sizes={sizes}
          />
          <source
            type="image/webp"
            srcSet={studioSrcSet(id, "webp")}
            sizes={sizes}
          />
          <img
            src={studioAssetUrl(id, spec.defaultWidth, "webp")}
            width={spec.width}
            height={spec.height}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={styles.plateImg}
          />
        </picture>
      </div>
      <figcaption className={styles.plateCaption}>{caption}</figcaption>
    </figure>
  );
}
