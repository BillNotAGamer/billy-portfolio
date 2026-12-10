import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { database } from "../../lib/db/client";
import {
  administrator,
  authUser,
  contentDraft,
  contentItem,
  workSlug,
} from "../../lib/db/schema";
import type { Actor } from "../../lib/cms/audit";
import type {
  ListedFile,
  MediaProvider,
  StoredFile,
} from "../../lib/media/imagekit";
import {
  SINGLETONS,
  type AnyPayload,
  type Locale,
} from "../../lib/cms/payloads";

export const db = () => database();
export const op = () => randomBytes(18).toString("base64url");
export const SYSTEM: Actor = { kind: "system" };

/** A test owner inside the disposable schema (never in the real one). */
export async function testOwner(): Promise<Actor & { kind: "owner" }> {
  const existing = await db().select().from(administrator);
  if (existing[0]) return { kind: "owner", adminId: existing[0].id };
  const userId = `it-${randomBytes(8).toString("hex")}`;
  await db()
    .insert(authUser)
    .values({
      id: userId,
      name: "Integration Owner",
      email: `${userId}@example.invalid`,
    });
  const [row] = await db()
    .insert(administrator)
    .values({ authSubject: userId })
    .returning();
  return { kind: "owner", adminId: row.id };
}

export async function itemByKey(key: string) {
  const [item] = await db()
    .select()
    .from(contentItem)
    .where(eq(contentItem.internalKey, key));
  return item;
}
export async function workIdBySlug(slug: string) {
  const [row] = await db()
    .select()
    .from(workSlug)
    .where(eq(workSlug.slug, slug));
  return row.itemId;
}
export async function drafts(itemId: string) {
  const rows = await db()
    .select()
    .from(contentDraft)
    .where(eq(contentDraft.itemId, itemId));
  const by = Object.fromEntries(rows.map((r) => [r.locale, r])) as Record<
    Locale,
    typeof contentDraft.$inferSelect
  >;
  return {
    payloads: {
      en: structuredClone(by.en.payload) as AnyPayload,
      vi: structuredClone(by.vi.payload) as AnyPayload,
    },
    expected: { en: by.en.version, vi: by.vi.version },
  };
}
export const galleryId = async () => (await itemByKey(SINGLETONS.gallery)).id;
export const signatureId = async () =>
  (await itemByKey(SINGLETONS.signature)).id;
export const profileId = async () => (await itemByKey(SINGLETONS.profile)).id;
export const studioId = async () => (await itemByKey(SINGLETONS.studio)).id;

/** An in-memory provider whose failures can be switched on. */
export function fakeProvider() {
  const files = new Map<string, ListedFile>();
  const state = {
    failUpload: false,
    failRemove: false,
    removed: [] as string[],
  };
  const provider: MediaProvider = {
    async upload(_bytes, o): Promise<StoredFile> {
      if (state.failUpload)
        throw Object.assign(new Error("provider down"), {
          name: "ProviderError",
        });
      const fileId = `fake${randomBytes(6).toString("hex")}`;
      const file = {
        fileId,
        filePath: `${o.folder}/${o.fileName}`,
        tags: o.tags,
        createdAt: new Date(Date.now() - 2 * 3600_000),
      };
      files.set(fileId, file);
      return file;
    },
    async remove(fileId) {
      if (state.failRemove) throw new Error("provider down");
      state.removed.push(fileId);
      return files.delete(fileId) ? "deleted" : "missing";
    },
    async list(folder) {
      return [...files.values()].filter(
        (f) =>
          f.filePath.startsWith(`${folder}/`) || f.filePath.startsWith(folder),
      );
    },
    async fetchVariant() {
      return new Response(new Uint8Array([82, 73, 70, 70]), {
        headers: { "content-type": "image/webp" },
      });
    },
  };
  return { provider, files, state };
}
