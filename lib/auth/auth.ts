import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { and, eq, ne } from "drizzle-orm";
import { audit } from "../cms/audit";
import { database } from "../db/client";
import {
  administrator,
  authAccount,
  authRateLimit,
  authSession,
  authTwoFactor,
  authUser,
  authVerification,
  sessionGuard,
} from "../db/schema";
import { serverEnv } from "../env";
import { consume, hashSubject, peek } from "./limits";
import {
  SESSION_ABSOLUTE_SECONDS,
  SESSION_IDLE_SECONDS,
  STEP_UP_SECONDS,
  cappedExpiry,
} from "./policy";

/**
 * Single-owner authentication (Better Auth 1.7). No public registration: sign-up is disabled and the
 * one account is provisioned from the command line (scripts/owner.ts). Password + TOTP with backup
 * codes; sessions are database-backed, revocable, never refreshed past 12 hours, and checked against
 * an idle limit and factor freshness by the admin data layer (lib/auth/owner.ts).
 */
export { SESSION_ABSOLUTE_SECONDS, SESSION_IDLE_SECONDS, STEP_UP_SECONDS };
const LOGIN_FAILURES = { max: 5, windowSeconds: 15 * 60 };

async function ownerActor(userId: string | undefined) {
  if (!userId) return { kind: "anonymous" as const };
  const [row] = await database()
    .select({ id: administrator.id })
    .from(administrator)
    .where(eq(administrator.authSubject, userId));
  return row
    ? { kind: "owner" as const, adminId: row.id }
    : { kind: "anonymous" as const };
}

const failed = (value: unknown) =>
  value instanceof APIError || (value instanceof Error && "status" in value);

function createAuth() {
  const env = serverEnv();
  const db = database();
  return betterAuth({
    appName: "Billy — Museum Administration",
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/auth",
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [new URL(env.BETTER_AUTH_URL).origin],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: authUser,
        session: authSession,
        account: authAccount,
        verification: authVerification,
        twoFactor: authTwoFactor,
        rateLimit: authRateLimit,
      },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      autoSignIn: false,
      revokeSessionsOnPasswordReset: true,
    },
    session: {
      expiresIn: SESSION_ABSOLUTE_SECONDS,
      disableSessionRefresh: true,
      freshAge: STEP_UP_SECONDS,
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 120,
      customRules: {
        "/sign-in/email": { window: 15 * 60, max: 30 },
        "/two-factor/verify-totp": { window: 15 * 60, max: 30 },
        "/two-factor/verify-backup-code": { window: 15 * 60, max: 15 },
        "/change-password": { window: 15 * 60, max: 10 },
      },
    },
    advanced: {
      cookiePrefix: "billy-admin",
      useSecureCookies: env.BETTER_AUTH_URL.startsWith("https://"),
      defaultCookieAttributes: { sameSite: "lax", httpOnly: true, path: "/" },
    },
    telemetry: { enabled: false },
    databaseHooks: {
      session: {
        create: {
          // Better Auth stores one day for "don't remember me" sessions: cap every session at
          // 12 h, and let a replacing session keep the deadline of the one it replaces.
          before: async (session, ctx) => {
            const current = (
              ctx?.context as
                | {
                    session?: {
                      session?: {
                        userId: string;
                        createdAt: Date;
                        expiresAt: Date;
                      };
                    } | null;
                  }
                | undefined
            )?.session?.session;
            const replaces =
              current && current.userId === session.userId ? current : null;
            return {
              data: {
                ...session,
                expiresAt: cappedExpiry(
                  session.expiresAt,
                  Date.now(),
                  replaces,
                ),
              },
            };
          },
          after: async (session) => {
            await db
              .insert(sessionGuard)
              .values({ sessionId: session.id })
              .onConflictDoNothing();
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-in/email") return;
        const email = typeof ctx.body?.email === "string" ? ctx.body.email : "";
        const state = await peek(
          db,
          `login-fail:${await hashSubject(email)}`,
          LOGIN_FAILURES.max,
          LOGIN_FAILURES.windowSeconds,
        );
        if (state.blocked)
          throw new APIError(
            "TOO_MANY_REQUESTS",
            { message: "Too many attempts. Please wait before trying again." },
            { "Retry-After": String(state.retryAfter) },
          );
      }),
      after: createAuthMiddleware(async (ctx) => {
        const returned = ctx.context.returned;
        const newSession = ctx.context.newSession;
        if (ctx.path === "/sign-in/email") {
          if (failed(returned)) {
            const email =
              typeof ctx.body?.email === "string" ? ctx.body.email : "";
            await consume(db, {
              key: `login-fail:${await hashSubject(email)}`,
              ...LOGIN_FAILURES,
            });
            await audit(db, { kind: "anonymous" }, "auth.sign_in_failed", {
              detail: { reason: "invalid_credentials" },
            });
          } else if (newSession && !newSession.user.twoFactorEnabled)
            await audit(
              db,
              await ownerActor(newSession.user.id),
              "auth.signed_in",
              {
                detail: { factor: "password" },
              },
            );
          return;
        }
        if (
          ctx.path === "/two-factor/verify-totp" ||
          ctx.path === "/two-factor/verify-backup-code"
        ) {
          const backup = ctx.path.endsWith("backup-code");
          if (failed(returned)) {
            await audit(
              db,
              await ownerActor(ctx.context.session?.user.id),
              "auth.second_factor_failed",
              {
                detail: { factor: backup ? "backup_code" : "totp" },
              },
            );
            return;
          }
          if (!newSession) return; // enrolment or step-up with an existing session
          const actor = await ownerActor(newSession.user.id);
          await audit(db, actor, "auth.signed_in", {
            detail: { factor: backup ? "backup_code" : "totp" },
          });
          if (backup) {
            // Tier 1 recovery: every other session ends; the owner is asked to renew the factor.
            await db
              .delete(authSession)
              .where(
                and(
                  eq(authSession.userId, newSession.user.id),
                  ne(authSession.id, newSession.session.id),
                ),
              );
            await db
              .insert(sessionGuard)
              .values({
                sessionId: newSession.session.id,
                recoveryUsedAt: new Date(),
              })
              .onConflictDoUpdate({
                target: sessionGuard.sessionId,
                set: { recoveryUsedAt: new Date() },
              });
            await audit(db, actor, "auth.recovery_code_used");
          }
          return;
        }
        if (failed(returned)) return;
        const actor = await ownerActor(ctx.context.session?.user.id);
        if (ctx.path === "/two-factor/enable")
          await audit(db, actor, "auth.totp_enabled", {
            detail: { stage: "secret_issued" },
          });
        else if (ctx.path === "/two-factor/disable")
          await audit(db, actor, "auth.totp_disabled");
        else if (ctx.path === "/two-factor/generate-backup-codes")
          await audit(db, actor, "auth.backup_codes_regenerated");
        else if (ctx.path === "/change-password")
          await audit(db, actor, "auth.password_changed");
        else if (ctx.path === "/sign-out")
          await audit(db, actor, "auth.signed_out");
        else if (
          ctx.path === "/revoke-other-sessions" ||
          ctx.path === "/revoke-sessions"
        )
          await audit(db, actor, "auth.sessions_revoked");
      }),
    },
    plugins: [
      twoFactor({
        issuer: "Billy Museum",
        backupCodeOptions: { amount: 10, length: 10 },
        accountLockout: {
          enabled: true,
          maxFailedAttempts: 10,
          durationSeconds: 15 * 60,
        },
      }),
      nextCookies(),
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;
const g = globalThis as unknown as { __billyAuth?: Auth };

/** The configured instance (created on first use, after the environment is validated). */
export function auth(): Auth {
  g.__billyAuth ??= createAuth();
  return g.__billyAuth;
}
