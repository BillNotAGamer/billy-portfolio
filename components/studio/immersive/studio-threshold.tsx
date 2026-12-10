import { useCallback, useEffect, type AnimationEvent } from "react";
import type { Locale } from "@/content/portfolio";
import { studioInvitationHeadline } from "@/content/studio-invitation";
import { studioThresholdElapsed } from "@/lib/studio/portal";
import { thresholdStyle } from "./studio-threshold-style";

const labels = {
  en: {
    chapter: "BILLY · Chapter VI",
    title: "The Private Studio",
    preparing: "Preparing the Studio",
    noScript:
      "The 3D Studio needs JavaScript. You can read the complete Studio in Editorial View.",
  },
  vi: {
    chapter: "BILLY · Chương VI",
    title: "Không gian Studio riêng",
    preparing: "Đang chuẩn bị không gian Studio",
    noScript:
      "Studio 3D cần JavaScript. Bạn có thể đọc toàn bộ nội dung ở phiên bản bài viết.",
  },
};

export function StudioThreshold({
  locale,
  crossing = false,
  ready = false,
  invitationHeadline,
}: {
  locale: Locale;
  crossing?: boolean;
  ready?: boolean;
  invitationHeadline?: string;
}) {
  const copy = labels[locale];
  const setClock = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return;
      const elapsed = studioThresholdElapsed(locale);
      if (elapsed > 0)
        element.style.setProperty("--threshold-offset", `${-elapsed}ms`);
      if (!crossing) performance.mark("studio:loading-interface");
    },
    [crossing, locale],
  );

  useEffect(() => {
    if (!ready) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finishReduced = () => {
      if (motion.matches) performance.mark("studio:reveal-complete");
    };
    finishReduced();
    motion.addEventListener("change", finishReduced);
    return () => motion.removeEventListener("change", finishReduced);
  }, [ready]);

  function finishReveal(event: AnimationEvent<HTMLDivElement>) {
    if (ready && event.target === event.currentTarget)
      performance.mark("studio:reveal-complete");
  }

  return (
    <div
      ref={setClock}
      className="billy-threshold"
      data-studio-threshold={
        crossing ? "crossing" : ready ? "revealing" : "preparing"
      }
      aria-hidden={crossing || ready ? true : undefined}
      onAnimationEnd={finishReveal}
    >
      <style>{thresholdStyle}</style>
      <svg
        className="billy-threshold__drawing"
        viewBox="0 0 1000 562.5"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Projected outlines of the accepted R2 jambs, head, recessed sleeve and rear mullions. */}
        <g>
          <path
            className="billy-threshold__beyond"
            pathLength={1}
            d="M244 458.5L756 458.5M341.3 426.9L658.7 426.9M341.3 426.9L445 329.7M340.9 109.1L444.9 219.6M658.7 426.9L555 329.7M659.1 109.1L555.1 219.6M509.7 330.6L509.7 192.2M467.1 330.6L467 192.2M424.5 330.6L424.4 192.2M552.3 330.6L552.4 192.2"
          />
          <path
            className="billy-threshold__depth"
            pathLength={1}
            d="M341.3 426.9L340.9 109.1L659.1 109.1L658.7 426.9M295.2 458.5L341.3 426.9M294.5 70.4L340.9 109.1M704.8 458.5L658.7 426.9M705.5 70.4L659.1 109.1M310.6 455.6L310 76.2L340.9 109.1M689.4 455.6L690 76.2L659.1 109.1"
          />
          <path
            className="billy-threshold__structure"
            pathLength={1}
            d="M244 458.5L243.1 43.5L756.9 43.5L756 458.5M295.2 458.5L294.5 70.4L705.5 70.4L704.8 458.5"
          />
          <path
            className="billy-threshold__light"
            pathLength={1}
            d="M478.7 90.4L521.3 90.4"
          />
        </g>
      </svg>
      <div className="billy-threshold__caption">
        <p className="billy-threshold__chapter">{copy.chapter}</p>
        <h1 className="billy-threshold__title">{copy.title}</h1>
        <p className="billy-threshold__invitation">
          {invitationHeadline ?? studioInvitationHeadline[locale]}
        </p>
        <p
          className="billy-threshold__status"
          role={crossing ? undefined : "status"}
          data-threshold-status
        >
          {copy.preparing}
        </p>
        {crossing ? null : (
          <noscript>
            <style>{"[data-threshold-status]{display:none}"}</style>
            <p className="billy-threshold__status">{copy.noScript}</p>
          </noscript>
        )}
      </div>
    </div>
  );
}
