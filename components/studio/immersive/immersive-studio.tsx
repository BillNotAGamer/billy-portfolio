"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { Locale } from "@/content/portfolio";
import { scopedRoutes, type RouteScope } from "@/lib/preview/routes";
import {
  anchors,
  requestedNode,
  sectionOf,
  StudioJourney,
  type Destination,
  type JourneyState,
  type Node,
  type Pose,
} from "@/lib/studio/immersive/navigation";
import type { SceneHandle } from "@/lib/studio/immersive/scene";
import studioStyles from "../studio.module.css";
import s from "./immersive.module.css";
import { StudioThreshold } from "./studio-threshold";

const labels = {
  en: {
    title: "The Private Studio",
    chapter: "Chapter VI · BILLY",
    museum: "Return to Museum",
    editorial: "Editorial View",
    language: "Tiếng Việt",
    unavailable: "The 3D Studio is unavailable",
    retry: "Try again",
    entry: "Scroll to enter the Studio",
    enter: "Enter Studio",
    entering: "Scroll forward to the Studio or back to the portal",
    overview: "Studio Overview",
    index: "Studio destinations",
    directions: "Explore the Studio",
    modes: "Studio modes and language",
    back: "Back to Overview",
    threshold: "Toward the bronze threshold",
    inquiry: "Discuss a project",
    moving: "Moving to",
    skip: "Skip to Studio controls",
  },
  vi: {
    title: "Không gian Studio riêng",
    chapter: "Chương VI · BILLY",
    museum: "Về Bảo tàng",
    editorial: "Phiên bản bài viết",
    language: "English",
    unavailable: "Không thể mở Studio 3D",
    retry: "Thử lại",
    entry: "Cuộn để bước vào Studio",
    enter: "Vào Studio",
    entering: "Cuộn tiếp để vào Studio hoặc cuộn ngược về ngưỡng cửa",
    overview: "Toàn cảnh Studio",
    index: "Các điểm đến trong Studio",
    directions: "Khám phá Studio",
    modes: "Chế độ Studio và ngôn ngữ",
    back: "Về toàn cảnh",
    threshold: "Về phía ngưỡng cửa đồng",
    inquiry: "Trao đổi về dự án",
    moving: "Đang di chuyển đến",
    skip: "Đến điều hướng Studio",
  },
};

type View = { phase: "loading" | "fallback" } | JourneyState;
type Projection = ReturnType<SceneHandle["project"]>;
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

function quality(): "mobile" | "desktop" {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const touch = matchMedia("(pointer: coarse)").matches;
  const constrained =
    (nav.deviceMemory ?? 8) <= 4 || nav.hardwareConcurrency <= 4;
  return touch || constrained || (devicePixelRatio > 2 && innerWidth < 1000)
    ? "mobile"
    : "desktop";
}

function useStudioScene(attempt: number) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rail = useRef<HTMLElement>(null);
  const journey = useRef<StudioJourney>(null);
  const [view, setView] = useState<View>({ phase: "loading" });
  const [profile, setProfile] = useState<"mobile" | "desktop">();
  const [positions, setPositions] = useState<
    Partial<Record<Destination, Projection>>
  >({});
  const [compact, setCompact] = useState(false);

  const scrollToOverview = useCallback(
    (behavior: ScrollBehavior = "instant") => {
      const root = rail.current;
      if (!root) return;
      window.scrollTo({
        top:
          root.offsetTop +
          root.offsetHeight -
          (canvas.current?.parentElement?.clientHeight ?? innerHeight),
        behavior,
      });
    },
    [],
  );

  useEffect(() => {
    const surface = canvas.current;
    const root = rail.current;
    if (!surface || !root) return;
    const abort = new AbortController();
    const { signal } = abort;
    const tier = quality();
    let handle: SceneHandle | undefined;
    let initializing = true;
    let bootFrame = 0;
    let scrollFrame = 0;
    let readyFrame = 0;
    let resize: ResizeObserver | undefined;
    const fail = () => {
      if (signal.aborted) return;
      abort.abort();
      journey.current?.dispose();
      journey.current = null;
      setView({ phase: "fallback" });
    };
    const measureProjection = () => {
      if (!handle) return;
      setCompact(
        surface.clientWidth < 960 ||
          surface.clientWidth / surface.clientHeight < 1.12,
      );
      setPositions(
        Object.fromEntries(
          anchors
            .filter((a) => a.id !== "the-arrival")
            .map((anchor) => [anchor.id, handle!.project(anchor.threePos)]),
        ),
      );
    };
    const paint = (pose: Pose) => handle?.draw(pose);
    const publish = (state: JourneyState) => {
      setView(state);
      if (state.phase === "overview") measureProjection();
      if (state.phase === "overview" || state.phase === "focused") {
        performance.mark(`studio:${state.phase}`, {
          detail: { node: state.node, ...handle?.stats() },
        });
      }
    };
    const updateScroll = () => {
      scrollFrame = 0;
      if (initializing || document.hidden || !journey.current) return;
      const travel =
        root.offsetHeight -
        (surface.parentElement?.clientHeight ?? innerHeight);
      if (travel > 0)
        journey.current.scroll(
          Math.max(0, Math.min(1, (window.scrollY - root.offsetTop) / travel)),
        );
    };
    const onScroll = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    };
    const restore = () => {
      const state = journey.current;
      if (!state || initializing) return;
      const target = requestedNode(location.hash);
      if (
        target ||
        state.state.phase === "focused" ||
        state.state.phase === "moving"
      ) {
        scrollToOverview();
        state.focus(target ?? "overview");
      } else onScroll();
    };
    const repaint = (force = false) => {
      if (!handle || signal.aborted) return;
      if (!handle.resize() && !force) return;
      if (journey.current) paint(journey.current.pose);
      if (journey.current?.state.phase === "overview") measureProjection();
      onScroll();
    };
    const resume = () => {
      journey.current?.resetFrameClock();
      if (!document.hidden) repaint(true);
    };
    const mount = async () => {
      try {
        performance.mark("studio:mount-start");
        const { mountStudio } = await import("@/lib/studio/immersive/scene");
        if (signal.aborted) return;
        performance.mark("studio:renderer-module");
        handle = await mountStudio(surface, tier, signal, fail);
        if (signal.aborted) return;
        performance.mark("studio:scene-prepared");
        const scene = new StudioJourney(paint, publish, reducedMotion);
        journey.current = scene;
        resize = new ResizeObserver(() => repaint());
        resize.observe(surface);
        const reveal = () => {
          if (signal.aborted) return;
          if (document.hidden) {
            readyFrame = requestAnimationFrame(reveal);
            return;
          }
          paint(scene.pose);
          const stats = handle?.stats();
          if (!stats?.calls) {
            fail();
            return;
          }
          performance.mark("studio:first-frame", { detail: stats });
          readyFrame = requestAnimationFrame(() => {
            if (signal.aborted) return;
            clearTimeout(timeout);
            setProfile(tier);
            setView(scene.state);
            initializing = false;
            const target = requestedNode(location.hash);
            if (target) {
              readyFrame = requestAnimationFrame(() => {
                if (signal.aborted) return;
                scrollToOverview();
                scene.focus(target, true);
              });
            } else onScroll();
            performance.mark("studio:portal-ready", {
              detail: handle?.stats(),
            });
          });
        };
        readyFrame = requestAnimationFrame(reveal);
      } catch {
        fail();
      }
    };
    const timeout = setTimeout(fail, 22000);
    // Let the departing route dispose its renderer before allocating a new context.
    bootFrame = requestAnimationFrame(() => {
      void mount();
    });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("popstate", restore);
    addEventListener("hashchange", restore);
    addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(bootFrame);
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(readyFrame);
      abort.abort();
      resize?.disconnect();
      journey.current?.dispose();
      journey.current = null;
      removeEventListener("scroll", onScroll);
      removeEventListener("popstate", restore);
      removeEventListener("hashchange", restore);
      removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [attempt, scrollToOverview]);

  return {
    canvas,
    rail,
    journey,
    view,
    setView,
    profile,
    positions,
    compact,
    scrollToOverview,
  };
}

export function ImmersiveStudio({
  locale,
  chapters,
  invitationHeadline,
  inquiryLabel,
  routeScope = "public",
}: {
  locale: Locale;
  chapters: Record<Destination, ReactNode>;
  invitationHeadline?: string;
  inquiryLabel?: string;
  routeScope?: RouteScope;
}) {
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [indexOpen, setIndexOpen] = useState(false);
  const {
    canvas,
    rail,
    journey,
    view,
    setView,
    positions,
    compact,
    profile,
    scrollToOverview,
  } = useStudioScene(attempt);
  const reading = useRef<HTMLElement>(null);
  const index = useRef<HTMLButtonElement>(null);
  const overviewFocus = useRef(false);
  const copy = labels[locale];
  const routes = scopedRoutes(locale, routeScope);
  const other: Locale = routes.otherLocale;
  const localizedTitle = (anchor: (typeof anchors)[number]) =>
    locale === "vi" ? anchor.titleVi : anchor.titleEn;
  const node = "node" in view ? view.node : "overview";
  const focused = view.phase === "focused" && node !== "overview";
  const loading = view.phase === "loading";
  const fallback = view.phase === "fallback";
  const isDiscovery =
    view.phase === "overview" ||
    view.phase === "moving" ||
    view.phase === "focused";
  const title =
    (view.phase === "moving" ? view.destination : node) ?? "overview";
  const destination = anchors.find((anchor) => anchor.id === title);
  const editorial = `${routes.studioEditorial}${query}${focused ? `#${sectionOf(node)}` : ""}`;
  const otherHref = `${routes.studioImmersiveAlternateLocale}${query}${focused ? `#${node}` : isDiscovery ? "#overview" : ""}`;

  useEffect(() => {
    const sync = () => setQuery(location.search);
    const frame = requestAnimationFrame(sync);
    addEventListener("popstate", sync);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    if (focused) reading.current?.focus({ preventScroll: true });
    if (view.phase === "overview" && overviewFocus.current) {
      overviewFocus.current = false;
      index.current?.focus({ preventScroll: true });
    }
  }, [focused, view.phase, node]);

  useEffect(() => {
    if (!focused && view.phase !== "moving") return;
    const keepReadingLocal = (event: WheelEvent) => {
      if (event.ctrlKey || !(event.target instanceof Element)) return;
      if (event.target.closest("[data-panel], #studio-destinations")) return;
      event.preventDefault();
    };
    addEventListener("wheel", keepReadingLocal, { passive: false });
    return () => removeEventListener("wheel", keepReadingLocal);
  }, [focused, view.phase]);

  function enter() {
    overviewFocus.current = true;
    scrollToOverview(reducedMotion() ? "instant" : "smooth");
    if (reducedMotion()) journey.current?.scroll(1);
  }

  function choose(next: Node, topic?: string) {
    const stage = journey.current;
    if (
      !stage ||
      (stage.state.node === next && stage.state.phase === "focused" && !topic)
    )
      return;
    const url = new URL(location.href);
    url.hash = next;
    if (topic) url.searchParams.set("topic", topic);
    if (url.href !== location.href) {
      if (stage.state.phase === "moving")
        history.replaceState(history.state, "", url);
      else history.pushState(history.state, "", url);
      setQuery(url.search);
    }
    if (next === "overview") overviewFocus.current = true;
    setIndexOpen(false);
    scrollToOverview();
    stage.focus(next);
  }

  function panelLink(event: MouseEvent<HTMLElement>) {
    if (
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey ||
      event.defaultPrevented
    )
      return;
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>(
      "a[href]",
    );
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || (!href.startsWith("#") && !href.startsWith("?topic="))) return;
    const url = new URL(anchor.href);
    const next = requestedNode(url.hash);
    if (!next) return;
    event.preventDefault();
    choose(next, anchor.dataset.solutionInquiry);
  }

  return (
    <main
      ref={rail}
      className={s.journey}
      data-immersive-studio
      data-phase={view.phase}
      data-view={node}
      data-profile={profile}
      lang={locale}
    >
      <div
        className={s.stage}
        onKeyDown={(event) => {
          if (event.key === "Escape" && (focused || view.phase === "moving"))
            choose("overview");
        }}
      >
        {loading ? null : (
          <a href="#studio-controls" className={s.skip}>
            {copy.skip}
          </a>
        )}
        <canvas
          key={attempt}
          ref={canvas}
          className={s.canvas}
          aria-hidden="true"
        />
        {fallback ? null : (
          <StudioThreshold
            key={attempt}
            locale={locale}
            ready={!loading}
            invitationHeadline={invitationHeadline}
          />
        )}
        <header className={s.header}>
          <div hidden={loading}>
            <p>{copy.chapter}</p>
            <h1>{copy.title}</h1>
          </div>
          <nav aria-label={copy.modes}>
            <Link href={routes.museumHome} prefetch={false}>
              {copy.museum}
            </Link>
            <Link href={editorial} prefetch={false}>
              {copy.editorial}
            </Link>
            <Link
              href={otherHref}
              prefetch={false}
              hrefLang={other}
              lang={other}
              aria-label={`${other.toUpperCase()} · ${copy.language}`}
            >
              {other.toUpperCase()}
            </Link>
          </nav>
        </header>
        <div id="studio-controls" className={s.controls}>
          {fallback ? (
            <div className={s.callout}>
              <p role="status">{copy.unavailable}</p>
              <button
                type="button"
                onClick={() => {
                  setView({ phase: "loading" });
                  setAttempt((n) => n + 1);
                }}
              >
                {copy.retry}
              </button>
              <Link href={routes.studioEditorial} prefetch={false}>
                {copy.editorial} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          ) : null}
          {view.phase === "portal" || view.phase === "entering" ? (
            <div className={s.callout}>
              <p>{view.phase === "portal" ? copy.entry : copy.entering}</p>
              <button type="button" onClick={enter}>
                {copy.enter} <span aria-hidden="true">↓</span>
              </button>
            </div>
          ) : null}
          {isDiscovery ? (
            <div className={s.discovery}>
              {view.phase !== "overview" ? (
                <button type="button" onClick={() => choose("overview")}>
                  {copy.back}
                </button>
              ) : (
                <p>{copy.overview}</p>
              )}
              <button
                type="button"
                ref={index}
                aria-expanded={indexOpen}
                aria-controls="studio-destinations"
                onClick={() => setIndexOpen((open) => !open)}
              >
                {copy.index}
              </button>
              {node !== "the-conversation" ? (
                <button
                  type="button"
                  onClick={() => choose("the-conversation")}
                >
                  {inquiryLabel ?? copy.inquiry}
                </button>
              ) : null}
              <nav
                id="studio-destinations"
                hidden={!indexOpen}
                aria-label={copy.index}
              >
                {anchors.map((anchor) => (
                  <button
                    type="button"
                    key={anchor.id}
                    data-destination={anchor.id}
                    aria-current={node === anchor.id ? "location" : undefined}
                    onClick={() => choose(anchor.id)}
                  >
                    <span aria-hidden="true">0{anchor.order}</span>{" "}
                    {localizedTitle(anchor)}
                  </button>
                ))}
              </nav>
            </div>
          ) : null}
        </div>
        {view.phase === "overview" ? (
          <nav className={s.spatial} aria-label={copy.directions}>
            {anchors.map((anchor) => {
              const projected = positions[anchor.id];
              const arrival = anchor.id === "the-arrival";
              if (!arrival && !projected?.visible) return null;
              const style = arrival
                ? undefined
                : ({
                    "--anchor-x": `${Math.max(compact ? 9 : 13, Math.min(compact ? 91 : 87, projected!.x * 100))}%`,
                    "--anchor-y": `${Math.max(22, Math.min(78, projected!.y * 100))}%`,
                  } as CSSProperties);
              return (
                <button
                  type="button"
                  key={anchor.id}
                  data-spatial-anchor={anchor.id}
                  data-compact={compact}
                  className={`${s.marker}${arrival ? ` ${s.arrival}` : ""}`}
                  style={style}
                  aria-label={
                    compact && !arrival
                      ? `0${anchor.order} ${localizedTitle(anchor)}`
                      : undefined
                  }
                  onClick={() => choose(anchor.id)}
                >
                  <b aria-hidden="true">{arrival ? "←" : `0${anchor.order}`}</b>
                  <span>
                    {localizedTitle(anchor)}
                    {arrival ? <small>{copy.threshold}</small> : null}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : null}
        {view.phase === "moving" ? (
          <p className={s.announcement} role="status">
            {copy.moving}{" "}
            {destination ? localizedTitle(destination) : copy.overview}
          </p>
        ) : null}
        {focused ? (
          <aside
            className={s.panel}
            data-panel={node}
            ref={reading}
            tabIndex={-1}
            aria-label={destination ? localizedTitle(destination) : copy.title}
            onClick={panelLink}
          >
            <div className={s.panelTop}>
              <span>
                {destination ? localizedTitle(destination) : copy.title}
              </span>
              <button type="button" onClick={() => choose("overview")}>
                {copy.back} <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className={studioStyles.studio} data-immersive-copy>
              {chapters[node]}
            </div>
          </aside>
        ) : null}
      </div>
    </main>
  );
}
