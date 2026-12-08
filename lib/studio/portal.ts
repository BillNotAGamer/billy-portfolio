import type { Locale } from "@/content/portfolio";

export const MUSEUM_RETURN_STORAGE_KEY = "billy:studio-museum-return";
const RETURN_TTL_MS = 30 * 60 * 1000;

export type MuseumReturnState = {
  locale: Locale;
  beat: number;
  p: number;
  ts: number;
};

export type StudioPortalRequest = {
  locale: Locale;
  href: string;
  source: "maker";
};

const PORTAL_EVENT = "billy:studio-portal";
export const STUDIO_HANDOFF_LIMIT_MS = 4500;
let thresholdStart: { locale: Locale; time: number } | undefined;

export function startStudioThreshold(locale: Locale) {
  thresholdStart = { locale, time: performance.now() };
}

export function clearStudioThresholdStart() {
  thresholdStart = undefined;
}

export function studioThresholdElapsed(locale: Locale) {
  if (thresholdStart?.locale !== locale) return 0;
  const elapsed = performance.now() - thresholdStart.time;
  return elapsed <= STUDIO_HANDOFF_LIMIT_MS ? elapsed : 0;
}

/**
 * Records the visitor's Museum composition right before crossing into The Private Studio,
 * so returning via "Return to Museum" or browser Back can safely restore their place
 * (e.g., The Maker) without heavy global state management.
 */
export function saveMuseumReturnState(state: Omit<MuseumReturnState, "ts">) {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return;
    const payload: MuseumReturnState = {
      locale: state.locale,
      beat: state.beat,
      p: Math.min(1, Math.max(0, Number.isFinite(state.p) ? state.p : 0)),
      ts: Date.now(),
    };
    window.sessionStorage.setItem(
      MUSEUM_RETURN_STORAGE_KEY,
      JSON.stringify(payload),
    );
  } catch {
    /* Private browsing or disabled storage: return safely falls back to the Museum arrival. */
  }
}

/**
 * Consumes a fresh Museum return record once on mount.
 * Returns null if missing, expired, malformed, or belonging to a different locale,
 * ensuring reloads and direct visits always open cleanly at The Light Court.
 */
export function consumeMuseumReturnState(
  locale: Locale,
): MuseumReturnState | null {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(MUSEUM_RETURN_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(MUSEUM_RETURN_STORAGE_KEY);
    const parsed = JSON.parse(raw) as Partial<MuseumReturnState>;
    if (
      parsed.locale !== locale ||
      typeof parsed.p !== "number" ||
      !Number.isFinite(parsed.p) ||
      typeof parsed.beat !== "number" ||
      typeof parsed.ts !== "number"
    ) {
      return null;
    }
    if (Date.now() - parsed.ts > RETURN_TTL_MS) return null;
    return {
      locale,
      beat: parsed.beat,
      p: Math.min(1, Math.max(0, parsed.p)),
      ts: parsed.ts,
    };
  } catch {
    return null;
  }
}

/**
 * Dispatches an explicit Cinematic Portal crossing request to <StudioPortalHost />.
 * Returns true if the portal host accepted the transition, or false if the caller
 * should allow immediate native navigation (e.g. reduced motion, already active, or no host).
 */
export function requestStudioPortal(request: StudioPortalRequest): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  const event = new CustomEvent<StudioPortalRequest>(PORTAL_EVENT, {
    detail: request,
    cancelable: true,
  });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

export function subscribeStudioPortal(
  handler: (request: StudioPortalRequest) => boolean,
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (raw: Event) => {
    const custom = raw as CustomEvent<StudioPortalRequest>;
    if (!custom.detail) return;
    if (handler(custom.detail)) {
      custom.preventDefault();
    }
  };
  window.addEventListener(PORTAL_EVENT, listener);
  return () => window.removeEventListener(PORTAL_EVENT, listener);
}
