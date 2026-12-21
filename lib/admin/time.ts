/**
 * Deterministic UTC date/time formatters for Admin SSR & hydration safety (HOTFIX-01B2 APP-04).
 * Initial server and client renders always use explicit `"en-GB"` + `timeZone: "UTC"` so markup
 * matches byte-for-byte regardless of server or browser locale/timezone without relying on
 * `suppressHydrationWarning`. Browser-local time formatting is applied only inside `useEffect`.
 */

const UTC_TIME = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const UTC_DATE = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

const UTC_DATE_TIME = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function toValidDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatUtcTime(value: string | Date): string {
  const date = toValidDate(value);
  return date ? `${UTC_TIME.format(date)} UTC` : "—";
}

export function formatUtcDate(value: string | Date): string {
  const date = toValidDate(value);
  return date ? UTC_DATE.format(date) : "—";
}

export function formatUtcDateTime(value: string | Date): string {
  const date = toValidDate(value);
  return date ? `${UTC_DATE_TIME.format(date)} UTC` : "—";
}

/** Browser-local short time, intended strictly for post-hydration `useEffect` updates. */
export function formatLocalTime(
  value: string | Date,
  options?: { locale?: string; timeZone?: string },
): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat(options?.locale, {
    hour: "2-digit",
    minute: "2-digit",
    ...(options?.timeZone ? { timeZone: options.timeZone } : {}),
  }).format(date);
}
