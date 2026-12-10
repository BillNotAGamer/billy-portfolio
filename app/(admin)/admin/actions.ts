"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth/auth";
import { enforce, RateLimitedError } from "@/lib/auth/limits";
import {
  GateError,
  actorOf,
  markSteppedUp,
  requireOwnerMutation,
} from "@/lib/auth/owner";
import { audit } from "@/lib/cms/audit";
import { importStudioContent } from "@/lib/cms/import";
import type { Issue } from "@/lib/cms/payloads";
import { PUBLIC_TAG } from "@/lib/cms/public";
import {
  CmsError,
  archiveWork,
  createWork,
  deleteUnpublishedWork,
  publishItem,
  revertDraft,
  saveDraft,
  unpublishWork,
} from "@/lib/cms/service";
import { database } from "@/lib/db/client";
import { imagekit } from "@/lib/media/imagekit";
import {
  MediaError,
  deleteAsset,
  reconcileMedia,
  replaceInDrafts,
  reviewAsset,
  updateAssetDetails,
} from "@/lib/media/service";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { authSession } from "@/lib/db/schema";

/**
 * Every mutation of the workspace. Each one passes requireOwnerMutation (origin, session, CSRF token,
 * rate limit; a fresh second factor where marked) before it touches the database.
 */
export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | {
      ok: false;
      code: string;
      message: string;
      issues?: Issue[];
      retryAfter?: number;
    };

const locales = z.object({ en: z.int().min(0), vi: z.int().min(0) });
const id = z.uuid();
const csrf = z.string().min(10).max(200);
const token = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/);

async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof GateError)
      return {
        ok: false,
        code: e.code,
        message: e.message,
        retryAfter: e.retryAfter,
      };
    if (e instanceof CmsError)
      return { ok: false, code: e.code, message: e.message, issues: e.issues };
    if (e instanceof MediaError)
      return { ok: false, code: e.code, message: e.message };
    if (e instanceof z.ZodError)
      return {
        ok: false,
        code: "validation",
        message: "The request was not valid.",
      };
    console.error(
      "admin action failed:",
      e instanceof Error ? e.name : "unknown",
    );
    return {
      ok: false,
      code: "error",
      message: "Something went wrong. Nothing was changed; please try again.",
    };
  }
}

/** Visitors see a change on their next request: the cached published content expires at once. */
function refreshPublicSite() {
  updateTag(PUBLIC_TAG);
  revalidatePath("/(site)/[locale]", "layout");
}

export async function confirmSecondFactor(input: {
  csrf: string;
  code: string;
}) {
  return run(async () => {
    const { csrf: token, code } = z
      .object({ csrf, code: z.string().regex(/^\d{6}$/) })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: token });
    try {
      await enforce(database(), {
        key: `step-up:${owner.sessionId}`,
        max: 5,
        windowSeconds: 900,
      });
    } catch (e) {
      if (e instanceof RateLimitedError)
        throw new GateError("rate_limited", e.retryAfterSeconds);
      throw e;
    }
    try {
      await auth().api.verifyTOTP({ body: { code }, headers: await headers() });
    } catch {
      await audit(database(), actorOf(owner), "auth.step_up_failed");
      throw new CmsError(
        "validation",
        "That code is not valid. Check the time on your device and try again.",
      );
    }
    await markSteppedUp(owner);
    await audit(database(), actorOf(owner), "auth.step_up");
  });
}

export async function createProject(input: {
  csrf: string;
  slug: string;
  title: { en: string; vi: string };
}) {
  return run(async () => {
    const v = z
      .object({
        csrf,
        slug: z.string().max(120),
        title: z.object({ en: z.string().max(200), vi: z.string().max(200) }),
      })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    return createWork(database(), actorOf(owner), {
      slug: v.slug,
      title: v.title,
    });
  });
}

export async function saveContent(input: {
  csrf: string;
  itemId: string;
  expected: { en: number; vi: number };
  payloads: { en: unknown; vi: unknown };
  slug?: string;
  slots?: Record<string, string | null>;
}) {
  return run(async () => {
    const v = z
      .object({
        csrf,
        itemId: id,
        expected: locales,
        payloads: z.object({ en: z.unknown(), vi: z.unknown() }),
        slug: z.string().max(120).optional(),
        slots: z.record(z.string().max(20), id.nullable()).optional(),
      })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    return saveDraft(database(), actorOf(owner), {
      itemId: v.itemId,
      expected: v.expected,
      payloads: { en: v.payloads.en, vi: v.payloads.vi },
      slug: v.slug,
      slots: v.slots,
    });
  });
}

export async function publishContent(input: {
  csrf: string;
  itemId: string;
  expected: { en: number; vi: number };
  operationId: string;
}) {
  return run(async () => {
    const v = z
      .object({ csrf, itemId: id, expected: locales, operationId: token })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf, fresh: true });
    const result = await publishItem(database(), actorOf(owner), v);
    refreshPublicSite();
    return result;
  });
}

export async function unpublishProject(input: {
  csrf: string;
  itemId: string;
  operationId: string;
}) {
  return run(async () => {
    const v = z.object({ csrf, itemId: id, operationId: token }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf, fresh: true });
    const result = await unpublishWork(database(), actorOf(owner), v);
    refreshPublicSite();
    return result;
  });
}

export async function revertContent(input: {
  csrf: string;
  itemId: string;
  expected: { en: number; vi: number };
}) {
  return run(async () => {
    const v = z.object({ csrf, itemId: id, expected: locales }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    await revertDraft(database(), actorOf(owner), v);
  });
}

export async function archiveProject(input: {
  csrf: string;
  itemId: string;
  archive: boolean;
}) {
  return run(async () => {
    const v = z.object({ csrf, itemId: id, archive: z.boolean() }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    await archiveWork(database(), actorOf(owner), v.itemId, v.archive);
  });
}

export async function deleteProject(input: { csrf: string; itemId: string }) {
  return run(async () => {
    const v = z.object({ csrf, itemId: id }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf, fresh: true });
    await deleteUnpublishedWork(database(), actorOf(owner), v.itemId);
  });
}

export async function reviewMedia(input: {
  csrf: string;
  assetId: string;
  decision: "validate" | "reject";
  rightsStatus: "reviewed" | "restricted" | "unknown";
  redactionState: "verified" | "not-required" | "pending";
}) {
  return run(async () => {
    const v = z
      .object({
        csrf,
        assetId: id,
        decision: z.enum(["validate", "reject"]),
        rightsStatus: z.enum(["reviewed", "restricted", "unknown"]),
        redactionState: z.enum(["verified", "not-required", "pending"]),
      })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf, fresh: true });
    await reviewAsset(database(), actorOf(owner), v);
  });
}

export async function updateMedia(input: {
  csrf: string;
  assetId: string;
  label: string;
  source: string;
  notes: string;
  classification:
    | "real-project-media"
    | "conceptual-editorial-illustration"
    | "owner-identity";
}) {
  return run(async () => {
    const v = z
      .object({
        csrf,
        assetId: id,
        label: z.string().max(200),
        source: z.string().max(600),
        notes: z.string().max(1200),
        classification: z.enum([
          "real-project-media",
          "conceptual-editorial-illustration",
          "owner-identity",
        ]),
      })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    await updateAssetDetails(database(), actorOf(owner), v);
  });
}

export async function deleteMedia(input: { csrf: string; assetId: string }) {
  return run(async () => {
    const v = z.object({ csrf, assetId: id }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf, fresh: true });
    await deleteAsset(database(), imagekit, actorOf(owner), v.assetId);
  });
}

export async function replaceMedia(input: {
  csrf: string;
  fromId: string;
  toId: string;
}) {
  return run(async () => {
    const v = z.object({ csrf, fromId: id, toId: id }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    return replaceInDrafts(database(), actorOf(owner), v.fromId, v.toId);
  });
}

export async function reconcileLibrary(input: { csrf: string }) {
  return run(async () => {
    const v = z.object({ csrf }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf, fresh: true });
    return reconcileMedia(database(), imagekit, actorOf(owner));
  });
}

export async function refreshPublicPages(input: { csrf: string }) {
  return run(async () => {
    const v = z.object({ csrf }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    refreshPublicSite();
    await audit(database(), actorOf(owner), "cache.revalidated");
  });
}

/**
 * Idempotently initializes the Private Studio singleton draft from the verified v1.1.0 baseline.
 * Never overwrites an existing Studio record and never publishes automatically.
 */
export async function initializeStudioContent(input: { csrf: string }) {
  return run(async () => {
    const v = z.object({ csrf }).parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    const res = await importStudioContent(database(), actorOf(owner), {
      publish: false,
    });
    revalidatePath("/admin/studio");
    revalidatePath("/admin");
    revalidatePath("/admin/publishing");
    return res;
  });
}

/** Ends one of the owner's other sessions (by id; session tokens never reach the browser). */
export async function endSession(input: { csrf: string; sessionId: string }) {
  return run(async () => {
    const v = z
      .object({ csrf, sessionId: z.string().min(8).max(128) })
      .parse(input);
    const owner = await requireOwnerMutation({ csrf: v.csrf });
    if (v.sessionId === owner.sessionId)
      throw new CmsError("blocked", "Use Sign out to end this session.");
    await database()
      .delete(authSession)
      .where(
        and(
          eq(authSession.id, v.sessionId),
          eq(authSession.userId, owner.userId),
        ),
      );
    await audit(database(), actorOf(owner), "auth.sessions_revoked", {
      detail: { count: 1 },
    });
  });
}
