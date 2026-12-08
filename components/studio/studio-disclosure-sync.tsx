"use client";

import { useEffect } from "react";

const INQUIRY_SELECT_EVENT = "billy:studio-select-inquiry";

export type StudioInquirySelectDetail = {
  topicId?: string;
  refSlug?: string;
};

export function emitStudioInquirySelect(detail: StudioInquirySelectDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(INQUIRY_SELECT_EVENT, { detail }));
}

export function subscribeStudioInquirySelect(
  handler: (detail: StudioInquirySelectDetail) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (raw: Event) => {
    const ev = raw as CustomEvent<StudioInquirySelectDetail>;
    if (ev.detail) handler(ev.detail);
  };
  window.addEventListener(INQUIRY_SELECT_EVENT, listener);
  return () => window.removeEventListener(INQUIRY_SELECT_EVENT, listener);
}

/**
 * Tiny progressive-enhancement helper for the Studio editorial page:
 * 1. Opens the matching native <details data-solution-details="<id>"> whenever a visitor
 *    follows a deep link (#solution-<id>) so linked content is never trapped in a closed disclosure.
 * 2. Bridges clicks on in-page solution CTAs (a[data-solution-inquiry]) to pre-select the matching
 *    solution in StudioInquiryComposer without blocking native #conversation anchor scrolling.
 */
export function StudioProgressiveSync() {
  useEffect(() => {
    const syncHashDisclosure = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#solution-")) return;
      const solutionId = hash.slice("#solution-".length);
      if (!solutionId) return;
      const details = document.querySelector<HTMLDetailsElement>(
        `details[data-solution-details="${CSS.escape(solutionId)}"]`,
      );
      if (details && !details.open) {
        details.open = true;
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>(
        "a[data-solution-inquiry]",
      );
      if (!link) return;
      const topicId = link.getAttribute("data-solution-inquiry") ?? undefined;
      if (!topicId) return;
      emitStudioInquirySelect({ topicId });
    };

    syncHashDisclosure();
    window.addEventListener("hashchange", syncHashDisclosure);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", syncHashDisclosure);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
