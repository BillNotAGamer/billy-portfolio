"use client";
import { useEffect, useRef, useState } from "react";
import type { LabHandle } from "./scene";
import styles from "./journey.module.css";
export function Journey({ locale }: { locale: "en" | "vi" }) {
  const expandedRef = useRef(false);
  const root = useRef<HTMLDivElement>(null),
    host = useRef<HTMLDivElement>(null),
    handle = useRef<LabHandle | null>(null);
  const [status, setStatus] = useState("loading"),
    [expanded, setExpanded] = useState(false);
  const vi = locale === "vi";
  useEffect(() => {
    const abort = new AbortController();
    let dead = false;
    const progress = () => {
      if (!root.current) return;
      const r = root.current.getBoundingClientRect();
      handle.current?.progress(
        Math.max(0, Math.min(1, -r.top / (r.height - innerHeight))),
      );
    };
    import("./scene")
      .then(({ mountJourney }) => {
        if (dead || !host.current) return;
        return mountJourney(host.current, abort.signal, () => {
          if (!dead) setStatus("fallback");
        }).then((api) => {
          if (dead) {
            api.dispose();
            return;
          }
          handle.current = api;
          api.expand(expandedRef.current);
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
    <main className={styles.lab} lang={locale}>
      <a className={styles.skip} href="#threshold">
        {vi ? "Đến nội dung" : "Skip to content"}
      </a>
      <header className={styles.header}>
        <a href={`/${locale}`}>
          BILLY <span>THE MUSEUM OF BUILT WORLDS</span>
        </a>
        <a href={`/museum-lab/journey-01/${vi ? "en" : "vi"}`}>
          {vi ? "EN" : "VI"}
        </a>
        <a href={`/${locale}/work`}>{vi ? "Hồ sơ" : "Archive"} ↗</a>
      </header>
      <div ref={root} className={styles.scrollRoot} data-lab-status={status}>
        <div className={styles.stage} aria-hidden="true">
          <div ref={host} className={styles.canvas} />
          {status !== "ready" && (
            <div className={styles.fallback}>
              {vi
                ? "Không gian ý niệm / nội dung bên dưới"
                : "Conceptual space / editorial content remains available"}
            </div>
          )}
        </div>
        <section id="threshold" className={styles.beat}>
          <div className={styles.copy}>
            <p className={styles.kicker}>
              01 / {vi ? "NGƯỠNG CỬA" : "THE THRESHOLD"}
            </p>
            <h1>
              {vi ? (
                <>
                  Đi vào
                  <br />
                  không gian
                  <br />
                  <em>được xây dựng.</em>
                </>
              ) : (
                <>
                  Enter the
                  <br />
                  built
                  <br />
                  <em>world.</em>
                </>
              )}
            </h1>
            <p>
              {vi
                ? "Ánh sáng, cấu trúc và những hệ thống phía sau."
                : "Light, structure, and the systems beneath the surface."}
            </p>
            <a href="#passage">{vi ? "Bước tiếp" : "Step inside"} ↓</a>
          </div>
        </section>
        <section id="passage" className={styles.beat}>
          <div className={styles.copy}>
            <p className={styles.kicker}>
              02 / {vi ? "CHUYỂN TIẾP" : "THE PASSAGE"}
            </p>
            <h2>
              {vi ? (
                <>
                  Mỗi lớp.
                  <br />
                  Một vai trò.
                </>
              ) : (
                <>
                  Every layer.
                  <br />A purpose.
                </>
              )}
            </h2>
            <p>
              {vi
                ? "Đi qua nhịp không gian, từ bề mặt đến cấu trúc."
                : "Move beyond the surface. Read the relationships that hold a system together."}
            </p>
            <a href="#exhibit">
              {vi ? "Khám phá cấu trúc" : "Find the structure"} ↓
            </a>
          </div>
        </section>
        <section id="exhibit" className={styles.beat}>
          <div className={styles.copy}>
            <p className={styles.kicker}>
              03 / {vi ? "CẤU TRÚC VẬN HÀNH" : "OPERATIONAL STRUCTURE"}
            </p>
            <h2>
              {vi ? (
                <>
                  Trật tự trong
                  <br />
                  <em>phức hợp.</em>
                </>
              ) : (
                <>
                  Order within
                  <br />
                  <em>complexity.</em>
                </>
              )}
            </h2>
            <p>
              {vi
                ? "Nghiên cứu điêu khắc trừu tượng lấy cảm hứng từ hệ thống vận hành vận tải. Không mô tả giao diện hay dữ liệu khách hàng."
                : "An abstract study inspired by freight operations. A conceptual sculpture, not a client interface or system diagram."}
            </p>
            <button
              aria-expanded={expanded}
              aria-controls="lab-layer-notes"
              onClick={() => {
                expandedRef.current = !expanded;
                setExpanded((v) => !v);
                handle.current?.expand(!expanded);
              }}
            >
              {expanded
                ? vi
                  ? "Khép các lớp"
                  : "Close the layers"
                : vi
                  ? "Mở các lớp"
                  : "Open the layers"}{" "}
              ↗
            </button>
            <div
              id="lab-layer-notes"
              hidden={!expanded}
              className={styles.notes}
            >
              <h3>{vi ? "Đọc mối quan hệ" : "Read the relationships"}</h3>
              <p>
                {vi
                  ? "Các lớp biểu đạt sự phối hợp và ranh giới giữa thành phần. Đây là diễn giải nghệ thuật, không phải bằng chứng kỹ thuật của dự án."
                  : "Separated layers make dependencies and boundaries visible. This is an artistic interpretation, not project evidence."}
              </p>
              <a href={`/${locale}/work/freight-operations`}>
                {vi ? "Đọc nghiên cứu dự án" : "Read the case study"} ↗
              </a>
            </div>
          </div>
        </section>
      </div>
      <nav
        className={styles.navigation}
        aria-label={vi ? "Các chặng" : "Journey beats"}
      >
        <a href="#threshold">
          01 <span>{vi ? "Cửa" : "Arrival"}</span>
        </a>
        <a href="#passage">
          02 <span>{vi ? "Lối" : "Passage"}</span>
        </a>
        <a href="#exhibit">
          03 <span>{vi ? "Vật" : "Exhibit"}</span>
        </a>
      </nav>
      <footer className={styles.footer}>
        LAB1 /{" "}
        {vi
          ? "THỬ NGHIỆM — KHÔNG PHẢI THIẾT KẾ CUỐI"
          : "AN ORIGINAL SPATIAL STUDY — NOT FINAL ART DIRECTION"}
      </footer>
    </main>
  );
}
