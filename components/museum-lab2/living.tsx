"use client";
import { useEffect, useRef, useState } from "react";
import type { LivingHandle, Phase } from "./scene";
import styles from "./living.module.css";
export function LivingMuseum({ locale }: { locale: "en" | "vi" }) {
  const root = useRef<HTMLDivElement>(null),
    host = useRef<HTMLDivElement>(null),
    handle = useRef<LivingHandle | null>(null);
  const [status, setStatus] = useState("loading"),
    [phase, setPhase] = useState<Phase>("exterior");
  const vi = locale === "vi";
  useEffect(() => {
    const abort = new AbortController();
    let dead = false;
    const progress = () => {
      const e = root.current;
      if (!e) return;
      const r = e.getBoundingClientRect();
      handle.current?.progress(
        Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))),
      );
    };
    import("./scene")
      .then(({ mountLiving }) => {
        if (dead || !host.current) return;
        return mountLiving(
          host.current,
          abort.signal,
          () => {
            if (!dead) setStatus("fallback");
          },
          (p) => {
            if (!dead) setPhase(p);
          },
        ).then((api) => {
          if (dead) {
            api.dispose();
            return;
          }
          handle.current = api;
          setStatus("ready");
          progress();
        });
      })
      .catch(() => {
        if (!dead) setStatus("fallback");
      });
    addEventListener("scroll", progress, { passive: true });
    addEventListener("resize", progress);
    return () => {
      dead = true;
      abort.abort();
      removeEventListener("scroll", progress);
      removeEventListener("resize", progress);
      handle.current?.dispose();
      handle.current = null;
    };
  }, []);
  return (
    <main
      className={styles.museum}
      data-living-status={status}
      data-phase={phase}
      lang={locale}
    >
      <a className={styles.skip} href="#exterior">
        {vi ? "Đến nội dung" : "Skip to content"}
      </a>
      <header className={styles.header}>
        <a className={styles.brand} href={`/${locale}`}>
          BILLY
          <span>
            THE MUSEUM OF
            <br />
            BUILT WORLDS
          </span>
        </a>
        <div>
          <a href={`/museum-lab/living-museum/${vi ? "en" : "vi"}`}>
            {vi ? "EN" : "VI"}
          </a>
          <a href={`/${locale}/work`}>
            {vi ? "Hồ sơ chuyên môn" : "Professional Archive"} ↗
          </a>
        </div>
      </header>
      <div ref={root} className={styles.scrollRoot}>
        <div className={styles.stage} aria-hidden="true">
          <div ref={host} className={styles.canvas} />
          {status !== "ready" && (
            <p className={styles.fallback}>
              {vi
                ? "Hành trình không gian / nội dung và hồ sơ luôn sẵn sàng."
                : "A spatial journey / editorial content and the Archive remain available."}
            </p>
          )}
        </div>
        <section id="exterior" className={`${styles.beat} ${styles.opening}`}>
          <div className={styles.openingCopy}>
            <p className={styles.eyebrow}>
              01 / {vi ? "BÊN NGOÀI" : "THE EXTERIOR"}
            </p>
            <h1>BILLY</h1>
            <p className={styles.museumTitle}>
              {vi
                ? "Bảo tàng của những thế giới được xây dựng."
                : "The Museum of Built Worlds."}
            </p>
            <p className={styles.intro}>
              {vi
                ? "Đi qua ánh sáng. Khám phá những hệ thống phía sau."
                : "Move through light. Discover the systems beneath."}
            </p>
            <a className={styles.entry} href="#entrance">
              {vi ? "Bước vào bảo tàng" : "Enter the Museum"} ↓
            </a>
          </div>
        </section>
        <section id="entrance" className={styles.beat}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>
              02 / {vi ? "LỐI VÀO" : "THE ENTRANCE"}
            </p>
            <h2>
              {vi ? (
                <>
                  Từ bên ngoài.
                  <br />
                  <em>Đến chiều sâu.</em>
                </>
              ) : (
                <>
                  Beyond
                  <br />
                  <em>the surface.</em>
                </>
              )}
            </h2>
            <p>
              {vi
                ? "Một lối đi liên tục, mở ra không gian bên trong."
                : "A continuous passage from the public face to the structures within."}
            </p>
            <a href="#eclipse">{vi ? "Đi tiếp" : "Continue"} ↓</a>
          </div>
        </section>
        <section id="eclipse" className={`${styles.beat} ${styles.eclipse}`}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>03 / THE ECLIPSE</p>
            <h2>
              {vi ? (
                <>
                  Khoảng lặng
                  <br />
                  <em>của bóng.</em>
                </>
              ) : (
                <>
                  An interval
                  <br />
                  <em>of shadow.</em>
                </>
              )}
            </h2>
            <p>
              {vi
                ? "Kiến trúc khép tầm nhìn trước khi phòng trưng bày mở ra."
                : "The architecture closes the view before the collection opens."}
            </p>
            <a href="#gallery">
              {vi ? "Khám phá bộ sưu tập" : "Discover the collection"} ↓
            </a>
          </div>
        </section>
        <section
          id="gallery"
          className={`${styles.beat} ${styles.galleryBeat}`}
        >
          <div className={styles.galleryCopy}>
            <p className={styles.eyebrow}>
              04 / {vi ? "PHÒNG TRƯNG BÀY" : "THE COLLECTION"}
            </p>
            <h2>
              The Shadow
              <br />
              <em>Gallery.</em>
            </h2>
            <p>
              {vi
                ? "Ba không gian dự kiến. Những hệ thống khác biệt. Một bộ sưu tập."
                : "Three future exhibit zones. Distinct systems. One collection."}
            </p>
          </div>
          <div className={styles.galleryLabels}>
            {[
              ["freight-operations", "Freight Operations"],
              ["hospitality-platform", "Hospitality"],
              ["logistics-client-portal", "Client Portal"],
            ].map(([slug, title], i) => (
              <a href={`/${locale}/work/${slug}`} key={slug}>
                <span>
                  0{i + 1} / {vi ? "KHÔNG GIAN DỰ KIẾN" : "SPATIAL PLACEHOLDER"}
                </span>
                <strong>{title} ↗</strong>
                <small>
                  {vi ? "Đọc nghiên cứu dự án" : "Read the case study"}
                </small>
              </a>
            ))}
          </div>
        </section>
      </div>
      <nav
        className={styles.nav}
        aria-label={vi ? "Các chặng bảo tàng" : "Museum chapters"}
      >
        <a href="#exterior">
          01 <span>{vi ? "Ngoài" : "Exterior"}</span>
        </a>
        <a href="#entrance">
          02 <span>{vi ? "Vào" : "Entrance"}</span>
        </a>
        <a href="#eclipse">
          03 <span>Eclipse</span>
        </a>
        <a href="#gallery">
          04 <span>Gallery</span>
        </a>
      </nav>
      <footer className={styles.footer}>
        LAB2 /{" "}
        {vi
          ? "MÔ HÌNH KHÔNG GIAN — CHƯA PHÊ DUYỆT NGHỆ THUẬT CUỐI"
          : "ARCHITECTURAL STUDY — NOT FINAL ART DIRECTION"}
      </footer>
    </main>
  );
}
