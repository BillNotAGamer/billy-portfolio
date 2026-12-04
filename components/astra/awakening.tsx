"use client";
import { useEffect, useEffectEvent, useState } from "react";
import { FACADE } from "./facade-lines";
import s from "./awakening.module.css";

/**
 * The Museum Awakens (D46): the loading composition, in the initial HTML and critical CSS, with no
 * WebGL of its own. Darkness → First Light (warm bronze light rises, the BILLY mark appears) →
 * Architectural Awakening (a rising band of light uncovers the Light Court facade: the real
 * building's edges seen from the arrival camera, so they lie exactly on the first rendered frame) → Grand Reveal (the drawing
 * dissolves into the rendered museum).
 *
 * The reveal waits for the renderer's first presented frame (`ready`) and, on a first visit, for
 * the composition's minimum length; a later visit in the same session, or a returning visitor,
 * gets a short version. Nothing pretends to measure progress. Reduced motion: a still drawing and a
 * short cross-fade. A slow start offers Retry and the Archive after a while; a failure offers them
 * at once. Without JavaScript the composition is never shown (CSS `scripting`), and if the page's
 * scripts never run, a plain link to the Archive appears on its own after a few seconds.
 */
export type AwakeningProblem = null | "slow" | "failed" | "restoring";

const SESSION_KEY = "billy.awakened";
const VISITED_KEY = "billy.visited";
/** Minimum composition before the reveal (ms), by visit. */
const HOLD = {
  first: 2300,
  returning: 1300,
  session: 350,
  reduced: 0,
} as const;
/** How long the reveal takes (ms); mirrored in awakening.module.css. */
const REVEAL = { full: 1100, reduced: 220 } as const;

function storage(kind: "session" | "local") {
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function Awakening({
  locale,
  ready,
  problem,
  onRetry,
  onArchive,
  onRevealing,
  onRevealed,
}: {
  locale: "en" | "vi";
  /** The renderer's first frame is on screen (or the museum fell back to its readable form). */
  ready: boolean;
  problem: AwakeningProblem;
  onRetry: () => void;
  onArchive: () => void;
  /** The reveal has begun: the museum's interface may settle in. */
  onRevealing: () => void;
  /** The reveal has finished; the composition can leave the page. */
  onRevealed: () => void;
}) {
  const vi = locale === "vi";
  const [visit, setVisit] = useState<keyof typeof HOLD | null>(null);
  const [held, setHeld] = useState(false);
  const revealing = useEffectEvent(onRevealing);
  const revealed = useEffectEvent(onRevealed);

  // Which visit this is decides how much of the composition plays (read once, after hydration).
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const session = storage("session"),
      local = storage("local");
    const kind: keyof typeof HOLD = reduced
      ? "reduced"
      : session?.getItem(SESSION_KEY)
        ? "session"
        : local?.getItem(VISITED_KEY)
          ? "returning"
          : "first";
    const timers = [
      setTimeout(() => setVisit(kind), 0),
      setTimeout(() => setHeld(true), HOLD[kind]),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Grand Reveal: only when the museum is genuinely ready and the composition has had its moment.
  const phase = ready && held ? "revealing" : "awakening";
  useEffect(() => {
    if (phase !== "revealing") return;
    revealing();
    try {
      storage("session")?.setItem(SESSION_KEY, "1");
      storage("local")?.setItem(VISITED_KEY, "1");
    } catch {
      /* private browsing: the full composition simply plays again */
    }
    const timer = setTimeout(
      () => revealed(),
      visit === "reduced" ? REVEAL.reduced : REVEAL.full,
    );
    return () => clearTimeout(timer);
  }, [phase, visit]);

  const status =
    phase === "revealing"
      ? vi
        ? "Bảo tàng đã sẵn sàng."
        : "The museum is open."
      : problem === "failed"
        ? vi
          ? "Không thể mở không gian 3D lúc này."
          : "The museum could not open just now."
        : problem === "slow"
          ? vi
            ? "Việc chuẩn bị lâu hơn thường lệ."
            : "This is taking longer than usual."
          : problem === "restoring"
            ? vi
              ? "Đang khôi phục không gian…"
              : "Restoring the museum…"
            : vi
              ? "Đang chuẩn bị bảo tàng…"
              : "Preparing the museum…";
  const offer =
    phase === "awakening" && (problem === "slow" || problem === "failed");

  return (
    <div
      className={s.awakening}
      data-awakening={phase}
      data-visit={visit ?? "pending"}
      data-problem={problem ?? undefined}
    >
      <svg
        className={s.facade}
        viewBox="-1000 -1000 2000 2000"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
      >
        {(["desktop", "portrait"] as const).map((v) => (
          <g key={v} className={s[v]}>
            <path className={s.structure} d={FACADE[v].structure} />
            <path className={s.bronze} d={FACADE[v].bronze} />
            <path className={s.glass} d={FACADE[v].glass} />
          </g>
        ))}
      </svg>
      <div className={s.curtain} aria-hidden="true" />
      <div className={s.light} aria-hidden="true" />
      <div className={s.mark}>
        <p className={s.billy} aria-hidden="true">
          BILLY
        </p>
        <p className={s.name} aria-hidden="true">
          {vi
            ? "Bảo tàng của những thế giới được kiến tạo"
            : "The Museum of Built Worlds"}
        </p>
        <p className={s.status} role="status" aria-live="polite">
          {status}
        </p>
        {offer ? (
          <p className={s.actions}>
            <button type="button" onClick={onRetry}>
              {vi ? "Thử lại" : "Try again"}
            </button>
            <a
              href="#collection"
              onClick={(e) => {
                e.preventDefault();
                onArchive();
              }}
            >
              {vi ? "Mở kho hồ sơ" : "Open the Archive"} ↓
            </a>
          </p>
        ) : null}
      </div>
      {/* Only if the page's scripts never take over: a way out, without JavaScript. */}
      <a className={s.escape} href="#collection">
        {vi ? "Mở kho hồ sơ" : "Open the Archive"} ↓
      </a>
    </div>
  );
}
