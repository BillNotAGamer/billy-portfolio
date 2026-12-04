import { eq } from "drizzle-orm";
import { audit } from "../cms/audit";
import type { Database } from "../db/client";
import {
  administrator,
  authSession,
  authTwoFactor,
  authUser,
} from "../db/schema";
import { auth } from "./auth";

/**
 * Owner provisioning and break-glass recovery (1B/02 §Identity and bootstrap, §Recovery Tier 2).
 * Called only from the command line by someone holding the database credentials — never from a URL.
 * Credentials are typed by the owner; nothing here stores, prints or logs them.
 */
export class ProvisionError extends Error {}

export const PASSWORD_RULE = "at least 12 and at most 128 characters";
export function checkPassword(password: string) {
  if (password.length < 12 || password.length > 128)
    throw new ProvisionError(`The password must have ${PASSWORD_RULE}.`);
  if (/^(.)\1+$/.test(password))
    throw new ProvisionError("The password may not repeat one character.");
}

export async function ownerStatus(db: Database) {
  const [row] = await db
    .select({
      id: administrator.id,
      disabledAt: administrator.disabledAt,
      userId: authUser.id,
      email: authUser.email,
      twoFactor: authUser.twoFactorEnabled,
    })
    .from(administrator)
    .innerJoin(authUser, eq(authUser.id, administrator.authSubject));
  if (!row) return { provisioned: false as const };
  const sessions = await db
    .select({ id: authSession.id })
    .from(authSession)
    .where(eq(authSession.userId, row.userId));
  return {
    provisioned: true as const,
    disabled: !!row.disabledAt,
    twoFactorEnabled: row.twoFactor,
    activeSessions: sessions.length,
    emailHint: row.email.replace(/^(.).*(@.*)$/, "$1…$2"),
  };
}

/** Creates the one owner account. Refuses when an owner already exists. */
export async function provisionOwner(
  db: Database,
  input: { email: string; name: string; password: string },
) {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new ProvisionError("Enter a valid e-mail address.");
  const name = input.name.normalize("NFC").trim();
  if (!name || name.length > 120)
    throw new ProvisionError("Enter a name (at most 120 characters).");
  checkPassword(input.password);
  const [existing] = await db.select().from(administrator);
  if (existing)
    throw new ProvisionError(
      "An owner account already exists. Use the recovery command instead.",
    );
  const ctx = await auth().$context;
  const user = await ctx.internalAdapter.createUser(
    { email, name, emailVerified: true },
    { method: "admin" },
  );
  try {
    await ctx.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: await ctx.password.hash(input.password),
    });
    const [admin] = await db
      .insert(administrator)
      .values({ authSubject: user.id })
      .returning();
    await audit(db, { kind: "owner", adminId: admin.id }, "owner.provisioned");
    return { adminId: admin.id };
  } catch (e) {
    await db.delete(authUser).where(eq(authUser.id, user.id));
    throw e;
  }
}

/**
 * Break-glass recovery: a new password, the authenticator and recovery codes removed (to be enrolled
 * again at the next sign-in), every session ended.
 */
export async function recoverOwner(
  db: Database,
  input: { email: string; password: string },
) {
  checkPassword(input.password);
  const [row] = await db
    .select({
      adminId: administrator.id,
      userId: authUser.id,
      email: authUser.email,
    })
    .from(administrator)
    .innerJoin(authUser, eq(authUser.id, administrator.authSubject));
  if (!row)
    throw new ProvisionError(
      "No owner account exists yet. Use the set-up command.",
    );
  if (row.email !== input.email.trim().toLowerCase())
    throw new ProvisionError("That is not the owner's e-mail address.");
  const ctx = await auth().$context;
  await ctx.internalAdapter.updatePassword(
    row.userId,
    await ctx.password.hash(input.password),
  );
  await db.transaction(async (tx) => {
    await tx.delete(authTwoFactor).where(eq(authTwoFactor.userId, row.userId));
    await tx
      .update(authUser)
      .set({ twoFactorEnabled: false, updatedAt: new Date() })
      .where(eq(authUser.id, row.userId));
    await tx.delete(authSession).where(eq(authSession.userId, row.userId));
    await tx
      .update(administrator)
      .set({ disabledAt: null })
      .where(eq(administrator.id, row.adminId));
    await audit(
      tx,
      { kind: "owner", adminId: row.adminId },
      "owner.recovered",
      {
        detail: { sessionsRevoked: true, factorsReset: true },
      },
    );
  });
}
