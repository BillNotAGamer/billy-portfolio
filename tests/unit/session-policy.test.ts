import { describe, expect, it } from "vitest";
import {
  SESSION_ABSOLUTE_SECONDS,
  cappedExpiry,
  factorIsFresh,
  sessionDeadline,
  sessionState,
  signInFailureMessage,
} from "../../lib/auth/policy";

const T0 = Date.parse("2026-12-03T15:49:00Z");
const h = (n: number) => n * 3600_000;
const min = (n: number) => n * 60_000;

describe("session policy (controlled clock)", () => {
  it("caps Better Auth's one-day 'don't remember me' expiry at 12 hours", () => {
    const oneDay = new Date(T0 + h(24));
    expect(cappedExpiry(oneDay, T0).getTime()).toBe(T0 + h(12));
    expect(cappedExpiry(new Date(T0 + h(2)), T0).getTime()).toBe(T0 + h(2));
  });

  it("never extends the deadline when a session replaces another", () => {
    const original = { createdAt: new Date(T0), expiresAt: new Date(T0 + h(12)) };
    // Two-factor enrolment or a password change eleven hours later.
    const later = T0 + h(11);
    expect(cappedExpiry(new Date(later + h(24)), later, original).getTime()).toBe(T0 + h(12));
    // A legacy session stored with a one-day expiry still ends 12 h after its start.
    const legacy = { createdAt: new Date(T0), expiresAt: new Date(T0 + h(24)) };
    expect(sessionDeadline(legacy).getTime()).toBe(T0 + SESSION_ABSOLUTE_SECONDS * 1000);
    expect(cappedExpiry(new Date(later + h(24)), later, legacy).getTime()).toBe(T0 + h(12));
  });

  it("ends a session 12 h after it started, whatever its activity", () => {
    const s = { createdAt: new Date(T0), expiresAt: new Date(T0 + h(24)) };
    const busy = (at: number) => ({ lastSeenAt: new Date(at - min(1)) });
    expect(sessionState(s, busy(T0 + h(11) + min(59)), T0 + h(11) + min(59))).toBe("active");
    expect(sessionState(s, busy(T0 + h(12)), T0 + h(12))).toBe("expired");
    expect(sessionState(s, busy(T0 + h(20)), T0 + h(20))).toBe("expired");
  });

  it("ends a session after 30 minutes without activity", () => {
    const s = { createdAt: new Date(T0), expiresAt: new Date(T0 + h(12)) };
    expect(sessionState(s, { lastSeenAt: new Date(T0) }, T0 + min(29))).toBe("active");
    expect(sessionState(s, { lastSeenAt: new Date(T0) }, T0 + min(31))).toBe("idle");
    expect(sessionState(s, null, T0 + min(1))).toBe("untracked");
  });

  it("requires a second factor confirmed within five minutes", () => {
    expect(factorIsFresh(null, T0)).toBe(false);
    expect(factorIsFresh(new Date(T0 - min(4)), T0)).toBe(true);
    expect(factorIsFresh(new Date(T0 - min(5)), T0)).toBe(false);
    expect(factorIsFresh(new Date(T0 - min(6)), T0)).toBe(false);
  });
});

describe("sign-in failure messages", () => {
  it("keeps credential and code failures generic", () => {
    for (const status of [400, 401, 403])
      expect(signInFailureMessage("password", status)).toBe(
        "The e-mail address or password is not correct.",
      );
    expect(signInFailureMessage("totp", 401)).toMatch(/code is not valid/);
    expect(signInFailureMessage("backup", 400)).toMatch(/code is not valid/);
  });

  it("never reports an unreachable server or database as a wrong password", () => {
    for (const status of [undefined, 0, 500, 502, 503])
      for (const step of ["password", "totp"] as const)
        expect(signInFailureMessage(step, status)).toMatch(/unavailable/);
  });

  it("states the wait when rate limited", () => {
    expect(signInFailureMessage("password", 429, "600")).toMatch(/10 minute\(s\)/);
    expect(signInFailureMessage("totp", 429)).toMatch(/^Too many attempts/);
  });
});
