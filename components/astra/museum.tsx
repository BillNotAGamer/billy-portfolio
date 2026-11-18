"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project, PortfolioContent } from "@/content/portfolio";
import type { Handle } from "./scene";
import s from "./museum.module.css";
const stops = [0, 0.25, 0.47, 0.6, 0.72, 0.84, 1];
export function Museum({
  locale,
  projects,
  hero,
  email,
}: {
  locale: "en" | "vi";
  projects: Project[];
  hero: PortfolioContent["hero"];
  email: string;
}) {
  const root = useRef<HTMLElement>(null),
    host = useRef<HTMLDivElement>(null),
    handle = useRef<Handle | null>(null);
  const [status, setStatus] = useState("loading"),
    [beat, setBeat] = useState(0),
    [open, setOpen] = useState<number | null>(null);
  const vi = locale === "vi";
  const names = vi
    ? [
        "Sân sáng",
        "Ngưỡng cửa",
        "Phòng trưng bày",
        "Vận hành",
        "Hospitality",
        "Cổng khách hàng",
        "Người kiến tạo",
      ]
    : [
        "The Light Court",
        "The Eclipse",
        "Shadow Gallery",
        "Freight",
        "Hospitality",
        "Client Portal",
        "The Maker",
      ];
  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    const measure = () => {
      if (!root.current) return;
      const p =
        -root.current.getBoundingClientRect().top /
        Math.max(1, root.current.offsetHeight - innerHeight);
      handle.current?.seek(p);
      setBeat(
        p < 0.16
          ? 0
          : p < 0.4
            ? 1
            : p < 0.54
              ? 2
              : p < 0.66
                ? 3
                : p < 0.78
                  ? 4
                  : p < 0.92
                    ? 5
                    : 6,
      );
    };
    const observer = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        observer.disconnect();
        import("./scene")
          .then((m) => {
            if (!alive || !host.current) return;
            return m.mount(host.current, controller.signal, () => {
              if (alive) setStatus("fallback");
            });
          })
          .then((h) => {
            if (!h) return;
            if (!alive) {
              h.dispose();
              return;
            }
            handle.current = h;
            setStatus("ready");
            requestAnimationFrame(measure);
          })
          .catch(() => {
            if (alive) setStatus("fallback");
          });
      }
    });
    if (host.current) observer.observe(host.current);
    addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", measure);
    return () => {
      alive = false;
      controller.abort();
      observer.disconnect();
      handle.current?.dispose();
      handle.current = null;
      removeEventListener("scroll", measure);
      removeEventListener("resize", measure);
    };
  }, []);
  function go(i: number) {
    if (root.current)
      scrollTo({
        top:
          root.current.offsetTop +
          stops[i] * (root.current.offsetHeight - innerHeight),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  function interact(i: number) {
    const next = open === i ? null : i;
    for (let j = 0; j < 3; j++) handle.current?.interact(j, next === j);
    setOpen(next);
  }
  const selected = beat >= 3 && beat <= 5 ? projects[beat - 3] : null;
  return (
    <>
      <a className={s.skip} href="#collection">
        {vi ? "Đến bộ sưu tập dự án" : "Skip to project collection"}
      </a>
      <main
        ref={root}
        className={s.journey}
        data-astra
        data-state={status}
        data-beat={beat}
      >
        <div className={s.stage}>
          <div ref={host} className={s.world} aria-hidden="true" data-scene />
          <div className={s.shade} />
          <header className={s.header}>
            <Link href={"/" + locale}>
              BILLY
              <span>
                THE MUSEUM
                <br />
                OF BUILT WORLDS
              </span>
            </Link>
            <nav aria-label={vi ? "Điều hướng" : "Navigation"}>
              <Link href={"/" + locale + "/work"}>
                {vi ? "Hồ sơ" : "Archive"} ↗
              </Link>
              <Link href={"/" + (vi ? "en" : "vi") + "/museum"}>
                {vi ? "EN" : "VI"}
              </Link>
            </nav>
          </header>
          <h1 className="sr-only">Billy — The Museum of Built Worlds</h1>
          <div className={s.editorial} key={beat}>
            <p className={s.eyebrow}>
              0{beat + 1} / {names[beat]}
            </p>
            {beat === 0 ? (
              <>
                <div className={s.billy} aria-hidden="true">
                  BILLY
                </div>
                <h2>
                  {vi
                    ? "Những thế giới được xây dựng."
                    : "Worlds, built with purpose."}
                </h2>
                <p className={s.intro}>{hero.statement}</p>
                <button onClick={() => go(1)}>
                  {vi ? "Bước vào bảo tàng" : "Enter the museum"} <span>↗</span>
                </button>
              </>
            ) : beat === 1 ? (
              <>
                <h2>
                  {vi ? "Ánh sáng nhường chỗ." : "A quieter kind of light."}
                </h2>
                <p>{vi ? "Đi qua ngưỡng cửa." : "Through the threshold."}</p>
              </>
            ) : beat === 2 ? (
              <>
                <h2>
                  {vi
                    ? "Kiến trúc của hệ thống."
                    : "The architecture of systems."}
                </h2>
                <p>
                  {vi
                    ? "Ba góc nhìn về những sản phẩm số."
                    : "Three perspectives on built digital worlds."}
                </p>
                <button onClick={() => go(3)}>
                  {vi ? "Khám phá bộ sưu tập" : "Explore the collection"} ↗
                </button>
              </>
            ) : selected ? (
              <>
                <h2>{selected.title}</h2>
                <p>{selected.summary}</p>
                <button
                  aria-expanded={open === beat - 3}
                  onClick={() => interact(beat - 3)}
                >
                  {open === beat - 3
                    ? vi
                      ? "Thu lại"
                      : "Recompose"
                    : vi
                      ? "Mở các lớp"
                      : "Reveal the layers"}{" "}
                  <span>+</span>
                </button>
                {open === beat - 3 && (
                  <div className={s.details}>
                    <ul>
                      {selected.highlights.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <small>
                      {vi
                        ? "Tác phẩm trừu tượng — không phải ảnh giao diện dự án."
                        : "Abstract interpretation — not a project screenshot."}
                    </small>
                  </div>
                )}
                <Link
                  className={s.case}
                  href={"/" + locale + "/work/" + selected.slug}
                >
                  {vi ? "Đọc hồ sơ dự án" : "Read the case study"} ↗
                </Link>
              </>
            ) : (
              <>
                <h2>
                  {vi
                    ? "Cùng xây dựng điều tiếp theo."
                    : "Let’s build what comes next."}
                </h2>
                <p>{hero.body}</p>
                <a className={s.contact} href={"mailto:" + email}>
                  {vi ? "Bắt đầu trao đổi" : "Start a conversation"} ↗
                </a>
              </>
            )}
          </div>
          <div className={s.bottom}>
            <span>
              {status === "loading"
                ? vi
                  ? "Đang chuẩn bị không gian…"
                  : "Preparing the museum…"
                : status === "fallback"
                  ? vi
                    ? "Nội dung bên dưới vẫn khả dụng."
                    : "The readable collection remains below."
                  : vi
                    ? "Cuộn để khám phá"
                    : "Scroll to explore"}
            </span>
            <span>{String(beat + 1).padStart(2, "0")} / 07</span>
          </div>
          <nav
            className={s.chapters}
            aria-label={vi ? "Các chương" : "Museum chapters"}
          >
            {names.map((n, i) => (
              <button
                key={n}
                onClick={() => go(i)}
                aria-label={`${String(i + 1).padStart(2, "0")} ${n}`}
                aria-current={i === beat ? "step" : undefined}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </nav>
        </div>
      </main>
      <section
        className={s.archive}
        id="collection"
        aria-labelledby="collection-title"
      >
        <p className={s.eyebrow}>BILLY / THE COLLECTION</p>
        <h2 id="collection-title">
          {vi ? "Các hệ thống đã xây dựng." : "Built worlds. Real work."}
        </h2>
        <p>{hero.body}</p>
        <div>
          {projects.map((p) => (
            <article key={p.slug}>
              <p>
                {p.index} / {p.category}
              </p>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <Link href={"/" + locale + "/work/" + p.slug}>
                {vi ? "Đọc hồ sơ" : "Read case study"} ↗
              </Link>
            </article>
          ))}
        </div>
        <a href={"mailto:" + email}>
          {vi ? "Liên hệ Billy" : "Contact Billy"} ↗
        </a>
        <noscript>
          <p>
            {vi
              ? "JavaScript đã tắt. Hồ sơ dự án vẫn khả dụng."
              : "JavaScript is disabled. All project records remain accessible here."}
          </p>
        </noscript>
      </section>
    </>
  );
}
