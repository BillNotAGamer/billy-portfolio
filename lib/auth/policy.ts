/**
 * Session policy (1B/02 §Sessions), as pure functions so it can be tested with controlled clocks.
 * - A session ends 12 hours after the owner authenticated, whatever happens in between.
 * - It ends after 30 minutes without activity.
 * - Sensitive operations need a second factor confirmed within the last 5 minutes.
 */
export const SESSION_ABSOLUTE_SECONDS = 12 * 60 * 60;
export const SESSION_IDLE_SECONDS = 30 * 60;
export const STEP_UP_SECONDS = 5 * 60;

const ms = (d: Date | string | number) => new Date(d).getTime();

/** When a session ends at the latest: its stored expiry, never later than 12 h after its start. */
export function sessionDeadline(s: {
  createdAt: Date | string;
  expiresAt: Date | string;
}) {
  return new Date(
    Math.min(
      ms(s.expiresAt),
      ms(s.createdAt) + SESSION_ABSOLUTE_SECONDS * 1000,
    ),
  );
}

/**
 * The expiry to store for a new session. Better Auth gives "don't remember me" sessions one day;
 * this caps it at 12 hours, and a session that replaces another (two-factor enrolment, password
 * change) keeps the deadline of the session it replaces, so rotation never extends it.
 */
export function cappedExpiry(
  requested: Date | string,
  now: number,
  replaces?: { createdAt: Date | string; expiresAt: Date | string } | null,
) {
  let deadline = Math.min(ms(requested), now + SESSION_ABSOLUTE_SECONDS * 1000);
  if (replaces)
    deadline = Math.min(deadline, sessionDeadline(replaces).getTime());
  return new Date(deadline);
}

export type SessionState = "active" | "expired" | "idle" | "untracked";

/** Whether a session may still be used at `now`. */
export function sessionState(
  s: { createdAt: Date | string; expiresAt: Date | string },
  guard: { lastSeenAt: Date | string } | null,
  now: number,
): SessionState {
  if (now >= sessionDeadline(s).getTime()) return "expired";
  if (!guard) return "untracked";
  if (now - ms(guard.lastSeenAt) > SESSION_IDLE_SECONDS * 1000) return "idle";
  return "active";
}

/** Whether a second factor was confirmed recently enough for a sensitive operation. */
export function factorIsFresh(steppedUpAt: Date | string | null, now: number) {
  return !!steppedUpAt && now - ms(steppedUpAt) < STEP_UP_SECONDS * 1000;
}

/**
 * The sign-in form's message for a failed step. Credential and code failures stay generic (no hint
 * whether the address exists); a server or network failure (for example an unreachable database)
 * says so, instead of looking like a wrong password.
 */
export function signInFailureMessage(
  step: "password" | "totp" | "backup",
  status?: number,
  retryAfter?: string | null,
) {
  if (status === 429)
    return `Too many attempts. Please wait${retryAfter ? ` ${Math.ceil(Number(retryAfter) / 60)} minute(s)` : ""} and try again.`;
  if (!status || status >= 500)
    return "Sign-in is unavailable right now. Nothing was checked; please try again shortly.";
  return step === "password"
    ? "The e-mail address or password is not correct."
    : "That code is not valid. Check your device's time, or use a recovery code.";
}
