import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { audit, type Actor } from "../cms/audit";
import { database } from "../db/client";
import { administrator, authSession, sessionGuard } from "../db/schema";
import { adminOrigin, serverEnv } from "../env";
import { auth } from "./auth";
import { factorIsFresh, sessionDeadline, sessionState } from "./policy";
import { enforce, RateLimitedError } from "./limits";

/**
 * The admin data-access gate (1B/02 §Next.js exposure rules). Every admin page, Server Action and
 * Route Handler calls one of these; hiding a link or a layout check is never the authorisation.
 */
export type Owner = {
  adminId: string;
  userId: string;
  sessionId: string;
  name: string;
  email: string;
  twoFactorEnabled: boolean;
  /** When the owner last confirmed a second factor in this session. */
  steppedUpAt: Date | null;
  /** Set when the session began with a recovery code. */
  recoveryUsedAt: Date | null;
  sessionExpiresAt: Date;
  csrf: string;
};

export type GateFailure =
  | "unauthenticated"
  | "forbidden"
  | "csrf"
  | "origin"
  | "step_up_required"
  | "rate_limited";

export class GateError extends Error {
  constructor(
    public readonly code: GateFailure,
    public readonly retryAfter?: number,
  ) {
    super(
      {
        unauthenticated: "Your session has ended. Please sign in again.",
        forbidden: "This account may not administer the museum.",
        csrf: "The form expired. Reload the page and try again.",
        origin: "The request did not come from the administration page.",
        step_up_required: "Confirm with your authenticator code to continue.",
        rate_limited: "Too many changes in a short time. Please wait a moment.",
      }[code],
    );
    this.name = "GateError";
  }
}

const actorOf = (owner: Owner): Actor => ({
  kind: "owner",
  adminId: owner.adminId,
});
export { actorOf };

/** Session-bound CSRF token: HMAC of the session id under the server secret. */
export function csrfToken(sessionId: string) {
  return createHmac("sha256", serverEnv().BETTER_AUTH_SECRET)
    .update(`billy-csrf-v1\n${sessionId}`)
    .digest("base64url");
}

function sameToken(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * The signed-in owner, or null. Ends sessions that are idle, expired or not the owner's. Evaluated
 * once per request (layouts and pages share the result).
 */
export const currentOwner = cache(readOwner);

async function readOwner(): Promise<Owner | null> {
  const h = await headers();
  const session = await auth().api.getSession({ headers: h });
  if (!session) return null;
  const db = database();
  // The administrator record and this session's guard, in one round trip.
  const [row] = await db
    .select({
      id: administrator.id,
      disabledAt: administrator.disabledAt,
      lastSeenAt: sessionGuard.lastSeenAt,
      steppedUpAt: sessionGuard.steppedUpAt,
      recoveryUsedAt: sessionGuard.recoveryUsedAt,
    })
    .from(administrator)
    .leftJoin(sessionGuard, eq(sessionGuard.sessionId, session.session.id))
    .where(eq(administrator.authSubject, session.user.id));
  const admin = row && !row.disabledAt ? row : null;
  if (!admin) {
    await db.delete(authSession).where(eq(authSession.id, session.session.id));
    return null;
  }
  const guard = admin.lastSeenAt
    ? {
        lastSeenAt: admin.lastSeenAt,
        steppedUpAt: admin.steppedUpAt,
        recoveryUsedAt: admin.recoveryUsedAt,
      }
    : null;
  const now = Date.now();
  // 12 h from the start of the session at most, and 30 minutes without activity (policy.ts).
  const state = sessionState(session.session, guard, now);
  if (state !== "active" || !guard) {
    await db.delete(authSession).where(eq(authSession.id, session.session.id));
    if (state === "idle" || state === "expired")
      await audit(
        db,
        { kind: "owner", adminId: admin.id },
        state === "idle" ? "auth.idle_timeout" : "auth.session_expired",
      );
    return null;
  }
  if (now - guard.lastSeenAt.getTime() > 60_000)
    await db
      .update(sessionGuard)
      .set({ lastSeenAt: new Date() })
      .where(eq(sessionGuard.sessionId, session.session.id));
  return {
    adminId: admin.id,
    userId: session.user.id,
    sessionId: session.session.id,
    name: session.user.name,
    email: session.user.email,
    twoFactorEnabled: Boolean(
      (session.user as { twoFactorEnabled?: boolean | null }).twoFactorEnabled,
    ),
    steppedUpAt: guard.steppedUpAt,
    recoveryUsedAt: guard.recoveryUsedAt,
    sessionExpiresAt: sessionDeadline(session.session),
    csrf: csrfToken(session.session.id),
  };
}

/**
 * For admin pages: the owner, or a redirect to sign in. Until an authenticator is enrolled the only
 * page available is the security set-up (password + TOTP is required, 1B/02 §Sessions).
 */
export async function requireOwnerPage(
  o: { setup?: boolean } = {},
): Promise<Owner> {
  const owner = await currentOwner();
  if (!owner) redirect("/admin/login");
  if (!owner.twoFactorEnabled && !o.setup) redirect("/admin/security-setup");
  return owner;
}

export const isFresh = (owner: Owner) =>
  factorIsFresh(owner.steppedUpAt, Date.now());

/**
 * For mutations: the owner, an exact Origin (and Fetch Metadata) match, the session's CSRF token,
 * a per-session rate limit, and — for publishing, unpublishing, media approval or deletion and
 * account changes — a second factor confirmed within the last five minutes.
 */
export async function requireOwnerMutation(o: {
  csrf: unknown;
  fresh?: boolean;
  /** Allowed before TOTP is enrolled (the enrolment itself). */
  setup?: boolean;
}): Promise<Owner> {
  const h = await headers();
  const origin = h.get("origin");
  const site = h.get("sec-fetch-site");
  if (!origin || origin !== adminOrigin() || (site && site !== "same-origin")) {
    await audit(database(), { kind: "anonymous" }, "access.denied", {
      detail: { reason: "origin" },
    });
    throw new GateError("origin");
  }
  const owner = await currentOwner();
  if (!owner) throw new GateError("unauthenticated");
  if (!owner.twoFactorEnabled && !o.setup) throw new GateError("forbidden");
  if (typeof o.csrf !== "string" || !sameToken(o.csrf, owner.csrf)) {
    await audit(database(), actorOf(owner), "access.denied", {
      detail: { reason: "csrf" },
    });
    throw new GateError("csrf");
  }
  try {
    await enforce(database(), {
      key: `mutate:${owner.sessionId}`,
      max: 60,
      windowSeconds: 60,
    });
  } catch (e) {
    if (e instanceof RateLimitedError)
      throw new GateError("rate_limited", e.retryAfterSeconds);
    throw e;
  }
  if (o.fresh && !isFresh(owner)) throw new GateError("step_up_required");
  return owner;
}

/** Records a successful second-factor confirmation for this session. */
export async function markSteppedUp(owner: Owner) {
  await database()
    .update(sessionGuard)
    .set({ steppedUpAt: new Date() })
    .where(eq(sessionGuard.sessionId, owner.sessionId));
}
