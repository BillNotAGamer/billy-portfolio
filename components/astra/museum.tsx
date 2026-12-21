"use client";
import Link from "next/link";
import { preload } from "react-dom";
import type { MouseEvent } from "react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { BayId } from "@/lib/gallery/contract";
import type { MuseumClientView } from "@/lib/cms/view";
import {
  scopedRoutes,
  scopedWorkHref,
  type RouteScope,
} from "@/lib/preview/routes";
import { bayNumber } from "@/lib/gallery/contract";
import {
  consumeMuseumReturnState,
  requestStudioPortal,
  saveMuseumReturnState,
  type MuseumReturnState,
} from "@/lib/studio/portal";
import { firstFrameFiles } from "./assets";
import { Awakening, type AwakeningProblem } from "./awakening";
import { BEATS as beats, GALLERY_BEAT, beatAt, distanceTo } from "./beats";
import {
  DetailsLeft,
  DetailsRight,
  ExhibitView,
  GalleryIndex,
  PrintFacts,
  galleryCopy,
} from "./gallery-panels";
import type { Handle } from "./scene";
import s from "./museum.module.css";

/** Authored compositions along the journey (beats.ts): court, threshold, hall, the three
 * signature works, the gallery wing and the Maker. */
const firstOf = (chapter: number) =>
  beats.findIndex((b) => b.chapter === chapter);
const pad = (n: number) => String(n).padStart(2, "0");
const progressOf = (el: HTMLElement) =>
  Math.min(
    1,
    Math.max(
      0,
      -el.getBoundingClientRect().top /
        Math.max(1, el.offsetHeight - innerHeight),
    ),
  );
const scrollFor = (el: HTMLElement, p: number) =>
  el.offsetTop + p * (el.offsetHeight - innerHeight);
/** While the visitor stands before a work the page keeps its place (and the scrollbar its room). */
function holdPage(on: boolean) {
  const page = document.documentElement;
  const bar = innerWidth > page.clientWidth;
  page.style.overflow = on ? "hidden" : "";
  page.style.scrollbarGutter = on && bar ? "stable" : "";
}
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Directed chapter navigation (D47): a neighbouring composition (up to this much journey away) is
 * reached by a glide along the path; anything further is a cut through a brief dip to dark. */
const GLIDE_MAX = 0.13;
const DIP_OUT_MS = 320,
  DIP_IN_MS = 700;
/** Without a first frame after this long, the visitor is offered Retry and the Archive. */
const SLOW_MS = 20000;

/** A work's published cross-section (case study): its layers, front to back. */
export type Anatomy = {
  title: string;
  layers: { label: string; detail: string }[];
  disclaimer: string;
};

export function Museum({
  locale,
  museum,
  anatomy,
  routeScope = "public",
  previewWorkIds,
}: {
  locale: "en" | "vi";
  /** Published content of this locale (lib/cms/public.ts). */
  museum: MuseumClientView;
  /** Cross-sections by project slug, for the Grand Hall's exhibit notes. */
  anatomy: Record<string, Anatomy>;
  /** Keeps private draft preview links inside `/admin/preview/[locale]` when set to `"preview"`. */
  routeScope?: RouteScope;
  /** Maps project slugs to CMS item IDs for draft work previews. */
  previewWorkIds?: Record<string, string>;
}) {
  // The first frame's files start downloading with the HTML, not after the scripts (D51).
  for (const file of firstFrameFiles())
    preload(file.href, {
      as: file.as,
      crossOrigin: "anonymous",
      fetchPriority: file.href.includes(".glb") ? "high" : "auto",
    });
  const { works: projects, signature, gallery, profile, contact } = museum;
  const email = contact.email;
  const maker = profile.maker;
  const root = useRef<HTMLElement>(null),
    host = useRef<HTMLDivElement>(null),
    handle = useRef<Handle | null>(null),
    /** The corridor position left behind, and the bay whose control to return to. */
    place = useRef<{ p: number; y: number } | null>(null),
    returnTo = useRef<BayId | null>(null),
    /** WebGL contexts lost in this visit (one is recovered automatically). */
    losses = useRef(0),
    /** A running directed glide or dip, so that it can be cancelled. */
    motion = useRef<{ stop: () => void } | null>(null),
    /** One-shot saved chapter position when returning from The Private Studio. */
    pendingReturn = useRef<MuseumReturnState | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
      "loading",
    ),
    /** Each attempt mounts a fresh renderer; enabled=false keeps the museum readable only. */
    [attempt, setAttempt] = useState(0),
    [enabled, setEnabled] = useState(true),
    [problem, setProblem] = useState<AwakeningProblem>(null),
    [unsupported, setUnsupported] = useState(false),
    /** The first frame at the visitor's place is on screen. */
    [framed, setFramed] = useState(false),
    /** The loading composition: on the page and holding, revealing the museum, or gone. */
    [veil, setVeil] = useState<"awakening" | "revealing" | null>("awakening"),
    [restoring, setRestoring] = useState(false),
    /** The composition whose hold the camera is in (null between compositions). */
    [arrivedAt, setArrivedAt] = useState<number | null>(0),
    [dip, setDip] = useState<"out" | "in" | null>(null),
    [beat, setBeat] = useState(0),
    [openAt, setOpenAt] = useState(-1),
    [hovered, setHovered] = useState<BayId | null>(null),
    [stand, setStand] = useState<{ bay: BayId; details: boolean } | null>(null);
  const wing = galleryCopy(locale);
  const vi = locale === "vi";
  const chapters = vi
    ? [
        "Sân Ánh Sáng",
        "Ngưỡng cửa",
        "Đại sảnh",
        "Cánh trưng bày",
        "Người kiến tạo",
      ]
    : [
        "The Light Court",
        "The Threshold",
        "The Grand Hall",
        "The Gallery Wing",
        "The Maker",
      ];
  const chapter = beats[beat].chapter,
    open = openAt === beat;
  /** Words follow the camera: they settle once it has eased into the composition. */
  const arrived = status !== "ready" || arrivedAt === beat;
  function stopMotion() {
    motion.current?.stop();
    motion.current = null;
  }
  /** Step up to a work. `control`: the button used, so that focus can come back to it. */
  function approach(bay: BayId, control: HTMLElement | null) {
    const el = root.current;
    if (!el || !handle.current) return;
    stopMotion();
    if (!place.current) {
      const y = scrollY;
      scrollTo({ top: y, behavior: "instant" }); // ends any scroll still gliding
      place.current = { p: progressOf(el), y };
      holdPage(true);
    }
    returnTo.current = control ? bay : null;
    setStand({ bay, details: false });
    handle.current.focus(bay, "art");
  }
  function frame(bay: BayId, details: boolean) {
    setStand({ bay, details });
    handle.current?.focus(bay, details ? "details" : "art");
  }
  /** Step back to exactly where the visitor stood in the corridor. */
  function leave(refocus = true) {
    const el = root.current,
      from = place.current;
    if (!from) return;
    place.current = null;
    holdPage(false);
    if (el) {
      const top = scrollFor(el, from.p);
      if (Math.abs(top - scrollY) > 1) scrollTo({ top, behavior: "instant" });
    }
    if (!refocus) returnTo.current = null;
    setStand(null);
    handle.current?.focus(null);
  }
  /** Try the 3D museum again (after a failure, a slow start or a second lost context). */
  function retry() {
    stopMotion();
    losses.current = 0;
    setProblem(null);
    setFramed(false);
    setVeil("awakening");
    setEnabled(true);
    setStatus("loading");
    setAttempt((a) => a + 1);
  }
  /** Leave the composition for the readable archive; the 3D museum stays off until asked for. */
  function toArchive() {
    stopMotion();
    setEnabled(false);
    setProblem(null);
    setVeil(null);
    setStatus("fallback");
    requestAnimationFrame(() =>
      document
        .getElementById("collection")
        ?.scrollIntoView({ behavior: reducedMotion() ? "instant" : "smooth" }),
    );
  }
  const onView = useEffectEvent(() => gallery);
  const onPortrait = useEffectEvent(() => museum.portrait);
  const onSelect = useEffectEvent((bay: BayId) => approach(bay, null));
  const onLost = useEffectEvent(() => {
    leave(false);
    stopMotion();
    handle.current = null;
    setFramed(false);
    losses.current += 1;
    if (losses.current === 1) {
      // One recovery: a fresh canvas and context at the same place, behind the composition.
      setRestoring(true);
      setProblem("restoring");
      setVeil("awakening");
      setStatus("loading");
      setAttempt((a) => a + 1);
    } else setStatus("fallback");
  });
  const onEscape = useEffectEvent(() => {
    if (stand?.details) frame(stand.bay, false);
    else leave();
  });
  const standing = stand !== null;
  useEffect(() => {
    if (!standing) {
      if (returnTo.current)
        document
          .querySelector<HTMLElement>(`[data-bay="${returnTo.current}"]`)
          ?.focus({ preventScroll: true });
      returnTo.current = null;
      return;
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onEscape();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [standing]);
  // Consume a fresh return-from-Studio chapter record once on mount (never alters reloads or #hash links).
  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash) return;
    const saved = consumeMuseumReturnState(locale);
    if (saved) pendingReturn.current = saved;
  }, [locale]);
  // Once the 3D Museum reaches data-state="ready" (1500svh height committed), restore the saved scroll & camera.
  useEffect(() => {
    if (status !== "ready") return;
    const restored = pendingReturn.current;
    if (!restored || !root.current || !handle.current) return;
    pendingReturn.current = null;
    const targetTop = scrollFor(root.current, restored.p);
    scrollTo({ top: targetTop, behavior: "instant" });
    handle.current.jump(restored.p);
  }, [status]);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let alive = true;
    const measure = () => {
      const el = root.current;
      if (!el) return;
      const held = place.current;
      if (held) {
        // Nothing scrolls the journey from here; a changed window keeps the same place in it.
        held.y = scrollFor(el, held.p);
        if (Math.abs(scrollY - held.y) > 1)
          scrollTo({ top: held.y, behavior: "instant" });
        return;
      }
      const p = progressOf(el);
      handle.current?.seek(p);
      const at = beatAt(p);
      setBeat(at);
      // Between two compositions the words step back and the architecture has the frame.
      el.toggleAttribute("data-transit", distanceTo(beats[at], p) > 0.02);
      // Along the corridor only the index of bays stays.
      el.toggleAttribute(
        "data-walking",
        at === GALLERY_BEAT && p > beats[at].p + 0.02,
      );
    };
    const slow = setTimeout(() => {
      if (alive) setProblem((p) => p ?? "slow");
    }, SLOW_MS);
    const observer = new IntersectionObserver((es) => {
      // Browser Back can restore a deep scroll position before the journey regains its height.
      if (pendingReturn.current || es.some((e) => e.isIntersecting)) {
        observer.disconnect();
        import("./scene")
          .then((m) => {
            if (!alive || !host.current) return;
            return m.mount(
              host.current,
              controller.signal,
              () => {
                if (alive) onLost();
              },
              {
                view: onView(),
                labels: galleryCopy(onView().locale),
                portrait: onPortrait(),
                onSelect: (bay) => onSelect(bay),
                onHover: setHovered,
                onArrive: (at) => {
                  if (alive) setArrivedAt(at);
                },
              },
            );
          })
          .then((h) => {
            if (!h) return;
            if (!alive) {
              h.dispose();
              return;
            }
            clearTimeout(slow);
            handle.current = h;
            // Restore the visitor's previous chapter when returning from The Private Studio,
            // or otherwise begin wherever the visitor currently stands in the journey.
            const restored = pendingReturn.current;
            if (root.current) {
              if (restored) {
                const targetTop = scrollFor(root.current, restored.p);
                scrollTo({ top: targetTop, behavior: "instant" });
                h.jump(restored.p);
                setBeat(beatAt(restored.p));
                setArrivedAt(beatAt(restored.p));
              } else {
                h.jump(progressOf(root.current));
              }
            }
            setStatus("ready");
            setProblem(null);
            setUnsupported(false);
            // The reveal waits until a frame at that place has been presented.
            requestAnimationFrame(() => {
              measure();
              requestAnimationFrame(() => {
                if (!alive) return;
                setRestoring(false);
                setFramed(true);
              });
            });
          })
          .catch((error: unknown) => {
            if (!alive) return;
            clearTimeout(slow);
            setRestoring(false);
            setStatus("fallback");
            // Without WebGL the readable museum is the museum; a failed load may be tried again.
            const noWebGL =
              error instanceof Error && error.message === "WebGL unavailable";
            setUnsupported(noWebGL);
            setProblem(noWebGL ? null : "failed");
          });
      }
    });
    if (host.current) observer.observe(host.current);
    addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", measure);
    return () => {
      alive = false;
      clearTimeout(slow);
      controller.abort();
      observer.disconnect();
      handle.current?.dispose();
      handle.current = null;
      place.current = null;
      holdPage(false);
      removeEventListener("scroll", measure);
      removeEventListener("resize", measure);
    };
  }, [attempt, enabled]);
  useEffect(() => () => motion.current?.stop(), []);
  /** A directed glide to a neighbouring composition: the page scrolls evenly and the journey's
   * pacing shapes the camera's move; any input of the visitor's takes over at once. */
  function glide(top: number, distance: number) {
    const startY = scrollY,
      start = performance.now();
    const duration = Math.min(2000, Math.max(1000, 700 + distance * 8000));
    let frame = 0;
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"];
    const stop = () => {
      cancelAnimationFrame(frame);
      inputs.forEach((t) => removeEventListener(t, stop));
      if (motion.current?.stop === stop) motion.current = null;
    };
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      scrollTo({ top: startY + (top - startY) * t, behavior: "instant" });
      if (t < 1) frame = requestAnimationFrame(step);
      else stop();
    };
    inputs.forEach((t) => addEventListener(t, stop, { passive: true }));
    motion.current = { stop };
    frame = requestAnimationFrame(step);
  }
  /** A cut to a distant composition: a brief dip to dark, the camera placed, the light returns. */
  function cut(target: number, top: number) {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const stop = () => {
      timers.forEach(clearTimeout);
      setDip(null);
      if (motion.current?.stop === stop) motion.current = null;
    };
    motion.current = { stop };
    setDip("out");
    timers.push(
      setTimeout(() => {
        handle.current?.jump(target);
        scrollTo({ top, behavior: "instant" });
        setDip("in");
        timers.push(setTimeout(stop, DIP_IN_MS));
      }, DIP_OUT_MS),
    );
  }
  function go(i: number) {
    leave(false);
    stopMotion();
    const el = root.current;
    if (!el) return;
    const target = beats[i].p,
      top = scrollFor(el, target);
    if (!handle.current || status !== "ready" || reducedMotion()) {
      handle.current?.jump(target);
      scrollTo({ top, behavior: "instant" });
      return;
    }
    const distance = Math.abs(target - progressOf(el));
    if (distance < 1e-4) return;
    if (distance <= GLIDE_MAX) glide(top, distance);
    else cut(target, top);
  }
  const exhibit = beat >= 3 && beat <= 5 ? beat - 3 : -1;
  const works = signature.works.flatMap((work) => {
    const project = projects.find((p) => p.slug === work.slug);
    return project ? [{ ...work, project }] : [];
  });
  const selected = exhibit >= 0 ? works[exhibit] : null;
  const selectedAnatomy = selected ? anatomy[selected.slug] : undefined;
  const standingWork = stand
    ? gallery.works.find(
        (w) => w.slug === gallery.bays.find((b) => b.id === stand.bay)?.slug,
      )
    : undefined;
  const routes = scopedRoutes(locale, routeScope);
  // The archive holds every published project: those of the hall, then any others.
  const archive = [
    ...works.map(({ project, ...work }) => ({
      slug: project.slug,
      index: project.index,
      title: project.title,
      category: project.category,
      summary: project.summary,
      work,
      href: scopedWorkHref(locale, project.slug, routeScope, previewWorkIds),
    })),
    ...gallery.works
      .filter((w) => !works.some((x) => x.slug === w.slug))
      .map((w, i) => ({
        slug: w.slug,
        index: pad(works.length + i + 1),
        title: w.title,
        category: w.category,
        summary: w.summary,
        work: null,
        href:
          routeScope === "preview"
            ? scopedWorkHref(locale, w.slug, routeScope, previewWorkIds)
            : w.caseStudyHref,
      })),
  ];
  const capabilityList = maker.capabilityList ?? [];
  const studioHref = routes.studioEditorial;
  const immersiveHref = routes.studioImmersive;
  function recordMuseumReturn() {
    const el = root.current;
    const currentProgress = el ? progressOf(el) : (beats[beat]?.p ?? 0);
    saveMuseumReturnState({
      locale,
      beat,
      p: currentProgress,
    });
  }
  function handleStudioPortalClick(e: MouseEvent<HTMLAnchorElement>) {
    // Allow native browser handling for new-tab / modifier clicks.
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    leave(false);
    stopMotion();
    recordMuseumReturn();
    const accepted = requestStudioPortal({
      locale,
      href: immersiveHref,
      source: "maker",
    });
    if (accepted) {
      e.preventDefault();
    }
  }
  const t = {
    creator: vi ? "Người sáng tạo" : "The creator",
    capabilities: vi ? "Năng lực" : "Capabilities",
    philosophy: vi ? "Triết lý" : "Philosophy",
    contact: vi ? "Liên hệ" : "Contact",
    workWithMe: vi ? "Hợp tác" : "Work with me",
    studioEyebrow: vi
      ? "Chương VI · Không gian Studio riêng"
      : "Chapter VI · The Private Studio",
    studioHeading: vi
      ? "Thế giới tiếp theo bắt đầu từ đây."
      : "The next world begins here.",
    studioBody: vi
      ? "Bảo tàng lưu giữ những gì đã được kiến tạo. Không gian Studio riêng là lời mời cùng khám phá điều chúng ta có thể xây dựng tiếp theo."
      : "The Museum is a record of what has been built. The Private Studio is an invitation to explore what we could build together.",
    studioCta: vi ? "Bước vào Private Studio" : "Enter the Private Studio",
  };
  return (
    <>
      <a className={s.skip} href="#collection" onClick={() => leave(false)}>
        {vi ? "Đến bộ sưu tập dự án" : "Skip to project collection"}
      </a>
      <main
        ref={root}
        className={s.journey}
        data-astra
        data-state={status}
        data-beat={beat}
        data-chapter={chapter}
        data-stand={stand ? (stand.details ? "details" : "art") : undefined}
        data-arrived={arrived ? "" : undefined}
        data-veil={veil ?? undefined}
        data-restoring={restoring ? "" : undefined}
        data-dip={dip ?? undefined}
      >
        <div className={s.stage}>
          <div ref={host} className={s.world} aria-hidden="true" data-scene />
          <div className={s.shade} />
          <header className={s.header}>
            <Link href={routes.museumHome}>
              BILLY
              <span>
                THE MUSEUM
                <br />
                OF BUILT WORLDS
              </span>
            </Link>
            <nav aria-label={vi ? "Điều hướng" : "Navigation"}>
              <Link
                href={studioHref}
                prefetch={false}
                className={s.studioNavLink}
                data-museum-studio-nav
                onClick={() => {
                  leave(false);
                  stopMotion();
                  recordMuseumReturn();
                }}
              >
                {t.workWithMe}
              </Link>
              <Link
                href={routes.museumArchiveAnchor}
                onClick={() => leave(false)}
              >
                {vi ? "Hồ sơ" : "Archive"} ↗
              </Link>
              <Link
                href={routes.museumAlternateLocale}
                hrefLang={routes.otherLocale}
              >
                {vi ? "EN" : "VI"}
              </Link>
            </nav>
          </header>
          <h1 className="sr-only">Billy — The Museum of Built Worlds</h1>
          {stand && standingWork ? (
            <ExhibitView
              bay={stand.bay}
              work={standingWork}
              locale={locale}
              details={stand.details}
              onDetails={(details) => frame(stand.bay, details)}
              onBack={() => leave()}
            />
          ) : null}
          <div
            className={
              s.editorial +
              (open ? " " + s.opened : "") +
              (beat === beats.length - 1 ? " " + s.makerPanel : "")
            }
            key={beat}
            hidden={standing}
          >
            <p className={s.eyebrow}>
              {pad(chapter + 1)} / {chapters[chapter]}
              {selected
                ? (vi ? " · Tác phẩm " : " · Exhibit ") + selected.letter
                : ""}
            </p>
            {beat === 0 ? (
              <>
                <div className={s.billy} aria-hidden="true">
                  BILLY
                </div>
                {profile.lightCourt.identity ? (
                  <p className={s.identity}>{profile.lightCourt.identity}</p>
                ) : null}
                <h2>{profile.lightCourt.title}</h2>
                <p className={s.intro}>{profile.lightCourt.statement}</p>
                <div className={s.actions}>
                  <button onClick={() => go(1)}>
                    {profile.lightCourt.enterLabel} <span>↗</span>
                  </button>
                  <a className={s.quiet} href={"mailto:" + email}>
                    {maker.contactLabel}
                  </a>
                </div>
              </>
            ) : beat === 1 ? (
              <>
                <h2>{profile.threshold.title}</h2>
                <p>{profile.threshold.line}</p>
              </>
            ) : beat === 2 ? (
              <>
                <h2>{signature.title}</h2>
                <p>{signature.intro}</p>
                <ul className={s.exhibits}>
                  {works.map((w, i) => (
                    <li key={w.slug}>
                      <button onClick={() => go(3 + i)}>
                        <span aria-hidden="true">{w.letter}</span>
                        <span className={s.workName}>
                          {w.title} <small>{w.project.title}</small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : selected ? (
              <>
                <h2 className={s.work}>{selected.title}</h2>
                <p className={s.project}>
                  <span>{signature.projectLabel}</span> {selected.project.title}
                </p>
                <p>{selected.interpretation}</p>
                <button
                  aria-expanded={open}
                  aria-controls="exhibit-details"
                  onClick={() => setOpenAt(open ? -1 : beat)}
                >
                  {open
                    ? vi
                      ? "Thu gọn"
                      : "Close notes"
                    : vi
                      ? "Ghi chú tác phẩm"
                      : "Exhibit notes"}{" "}
                  <span>{open ? "−" : "+"}</span>
                </button>
                {open && (
                  <div
                    className={s.details + " " + s.label}
                    id="exhibit-details"
                    role="region"
                    aria-label={selected.title}
                    tabIndex={0}
                  >
                    <p className={s.anatomy}>{signature.connectionLabel}</p>
                    <p className={s.connection}>{selected.connection}</p>
                    {selectedAnatomy ? (
                      <>
                        <p className={s.anatomy}>{selectedAnatomy.title}</p>
                        <ol className={s.layers}>
                          {selectedAnatomy.layers.map((l, i) => (
                            <li key={l.label}>
                              <span aria-hidden="true">0{i + 1}</span>
                              <strong>{l.label}</strong> {l.detail}
                            </li>
                          ))}
                        </ol>
                      </>
                    ) : null}
                    <ul>
                      {selected.project.highlights.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    {selectedAnatomy ? (
                      <small>{selectedAnatomy.disclaimer}</small>
                    ) : null}
                  </div>
                )}
                <Link
                  className={s.case}
                  href={scopedWorkHref(
                    locale,
                    selected.slug,
                    routeScope,
                    previewWorkIds,
                  )}
                >
                  {vi ? "Đọc hồ sơ dự án" : "Read the case study"} ↗
                </Link>
                <small className={s.note}>{signature.disclaimer}</small>
              </>
            ) : beat === GALLERY_BEAT ? (
              <>
                <h2>{museum.galleryText.heading}</h2>
                <p>{museum.galleryText.intro}</p>
                <GalleryIndex
                  view={gallery}
                  hovered={hovered}
                  onSelect={approach}
                  onAttend={(bay) => handle.current?.attend(bay)}
                />
                <Link className={s.case} href={routes.museumArchiveAnchor}>
                  {vi ? "Xem hồ sơ dự án" : "Browse the archive"} ↗
                </Link>
              </>
            ) : (
              <div className={s.maker}>
                <section aria-label={t.creator}>
                  <p className={s.kicker}>{t.creator}</p>
                  <h2>{maker.name}</h2>
                  <p className={s.role}>{maker.positioning}</p>
                  {maker.statement ? (
                    <p className={s.statement}>{maker.statement}</p>
                  ) : null}
                  <p className={s.more}>{maker.biography}</p>
                  <p className={s.kicker + " " + s.more}>{t.capabilities}</p>
                  {capabilityList.length ? (
                    <ul className={s.disciplines + " " + s.more}>
                      {capabilityList.map((c) => (
                        <li key={c.title}>{c.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className={s.more}>{maker.capabilities}</p>
                  )}
                </section>
                <section
                  aria-label={
                    vi ? "Triết lý và liên hệ" : "Philosophy and contact"
                  }
                >
                  <p className={s.kicker}>{t.philosophy}</p>
                  <p className={s.lead}>{maker.philosophy}</p>
                  <ol className={s.principles + " " + s.more}>
                    {maker.principles.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ol>
                  <p className={s.kicker}>{t.contact}</p>
                  <p className={s.more}>{maker.contactTitle}</p>
                  <a className={s.contact} href={"mailto:" + email}>
                    {maker.contactLabel} ↗
                  </a>
                  <p className={s.links}>
                    <a href={contact.github} rel="noreferrer" target="_blank">
                      GitHub ↗
                    </a>
                    <a href={contact.linkedin} rel="noreferrer" target="_blank">
                      LinkedIn ↗
                    </a>
                  </p>
                  <div className={s.studioInvite} data-maker-studio-invite>
                    <p className={s.studioInviteEyebrow}>{t.studioEyebrow}</p>
                    <p className={s.studioInviteHeading}>{t.studioHeading}</p>
                    <p className={s.studioInviteBody + " " + s.more}>
                      {t.studioBody}
                    </p>
                    <Link
                      href={immersiveHref}
                      prefetch={false}
                      className={s.studioPortalCta}
                      data-studio-portal-trigger="maker"
                      onClick={handleStudioPortalClick}
                    >
                      <span>{t.studioCta}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </section>
              </div>
            )}
          </div>
          <div className={s.bottom}>
            <span>
              {status === "loading" ? (
                vi ? (
                  "Đang chuẩn bị không gian…"
                ) : (
                  "Preparing the museum…"
                )
              ) : status === "fallback" ? (
                <>
                  {vi
                    ? "Nội dung bên dưới vẫn khả dụng."
                    : "The readable collection remains below."}
                  {unsupported ? null : (
                    <button className={s.retry} onClick={retry}>
                      {vi ? "Mở lại bảo tàng 3D" : "Open the 3D museum again"}
                    </button>
                  )}
                </>
              ) : vi ? (
                "Cuộn để khám phá"
              ) : (
                "Scroll to explore"
              )}
            </span>
            <span>
              {pad(chapter + 1)} / {pad(chapters.length)}
              <span className={s.chapterName}> · {chapters[chapter]}</span>
            </span>
          </div>
          <nav
            className={s.chapters}
            aria-label={vi ? "Các chương" : "Museum chapters"}
          >
            {chapters.map((n, i) => (
              <button
                key={n}
                onClick={() => go(firstOf(i))}
                aria-label={`${pad(i + 1)} ${n}`}
                aria-current={i === chapter ? "step" : undefined}
              >
                <span>{pad(i + 1)}</span>
                <span className={s.railName} aria-hidden="true">
                  {n}
                </span>
              </button>
            ))}
          </nav>
          <div className={s.dip} aria-hidden="true" />
          {veil ? (
            <Awakening
              locale={locale}
              ready={framed || (status === "fallback" && problem === null)}
              problem={problem}
              onRetry={retry}
              onArchive={toArchive}
              onRevealing={() => setVeil("revealing")}
              onRevealed={() => setVeil(null)}
            />
          ) : null}
        </div>
      </main>
      <section
        className={s.archive}
        id="collection"
        aria-labelledby="collection-title"
        inert={standing}
      >
        <p className={s.eyebrow}>BILLY / THE COLLECTION</p>
        <h2 id="collection-title">{profile.archive.title}</h2>
        <p>{profile.archive.intro}</p>
        <div>
          {archive.map(({ work: w, ...p }) => {
            const shown = gallery.works.find((x) => x.slug === p.slug),
              bay = gallery.bays.find((b) => b.slug === p.slug);
            return (
              <article key={p.slug} id={"project-" + p.slug}>
                <p>
                  {p.index} / {p.category}
                </p>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                {w ? (
                  <p className={s.workLine}>
                    <strong>
                      {vi ? "Tác phẩm" : "Exhibit"} {w.letter} — {w.title}.
                    </strong>{" "}
                    {w.interpretation} {w.connection}
                  </p>
                ) : null}
                {shown ? (
                  <details className={s.record}>
                    <summary>{wing.openDetails}</summary>
                    {bay ? (
                      <p>
                        {wing.onView} {bayNumber(bay.id)}.
                      </p>
                    ) : null}
                    <PrintFacts work={shown} locale={locale} />
                    <DetailsLeft work={shown} locale={locale} as="h4" />
                    <DetailsRight
                      work={shown}
                      locale={locale}
                      as="h4"
                      links={false}
                    />
                  </details>
                ) : null}
                {p.href ? (
                  <Link href={p.href}>
                    {vi ? "Đọc hồ sơ" : "Read case study"} ↗
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
        <p>{signature.disclaimer}</p>
        {/* The Maker, readable without WebGL: who built these worlds, and how to reach him. */}
        <section className={s.about} aria-labelledby="about-title">
          <p className={s.eyebrow}>BILLY / {t.creator.toUpperCase()}</p>
          <h2 id="about-title">{maker.name}</h2>
          <p className={s.aboutRole}>{maker.positioning}</p>
          {maker.statement ? (
            <p className={s.aboutLead}>{maker.statement}</p>
          ) : null}
          <p>{maker.biography}</p>
          <div className={s.aboutGrid}>
            <div>
              <h3>{t.capabilities}</h3>
              {capabilityList.length ? (
                <dl className={s.aboutCapabilities}>
                  {capabilityList.map((c) => (
                    <div key={c.title}>
                      <dt>{c.title}</dt>
                      <dd>{c.body}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>{maker.capabilities}</p>
              )}
            </div>
            <div>
              <h3>{t.philosophy}</h3>
              <p className={s.aboutLead}>{maker.philosophy}</p>
              <ul className={s.aboutPrinciples}>
                {maker.principles.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <h3>{t.contact}</h3>
              <p>{maker.contactTitle}</p>
              <p className={s.aboutLinks}>
                <a href={"mailto:" + email}>{maker.contactLabel} ↗</a>
                <a href={contact.github} rel="noreferrer" target="_blank">
                  GitHub ↗
                </a>
                <a href={contact.linkedin} rel="noreferrer" target="_blank">
                  LinkedIn ↗
                </a>
              </p>
              <div className={s.aboutStudio} data-archive-studio-invite>
                <p className={s.eyebrow}>{t.studioEyebrow}</p>
                <p className={s.aboutLead}>{t.studioHeading}</p>
                <p>{t.studioBody}</p>
                <Link
                  href={immersiveHref}
                  prefetch={false}
                  className={s.aboutStudioCta}
                  onClick={() => recordMuseumReturn()}
                >
                  {t.studioCta} →
                </Link>
              </div>
            </div>
          </div>
        </section>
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
