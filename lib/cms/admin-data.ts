import { and, eq } from "drizzle-orm";
import { cache } from "react";
import { database } from "../db/client";
import { contentDraft, contentItem } from "../db/schema";
import { listAssets } from "../media/service";
import type { WorkPayload } from "./payloads";
import { listItems, slotsChanged } from "./service";

/**
 * Admin read models (server-only; the caller has already passed requireOwnerPage). Independent
 * reads run in parallel: every query is a round trip to the database.
 */
export const adminItems = cache(async () => {
  const db = database();
  const items = await listItems(db);
  const changed = await Promise.all(
    items.map((item) =>
      (item.kind === "gallery" || item.kind === "signature") &&
      item.status === "published"
        ? slotsChanged(db, item.id)
        : false,
    ),
  );
  items.forEach((item, i) => {
    if (changed[i]) item.status = "changed";
  });
  return items;
});

/** The English draft payload of every work, in one query (pickers and the curator). */
export async function workDrafts() {
  const rows = await database()
    .select({ itemId: contentDraft.itemId, payload: contentDraft.payload })
    .from(contentDraft)
    .innerJoin(contentItem, eq(contentItem.id, contentDraft.itemId))
    .where(and(eq(contentItem.kind, "work"), eq(contentDraft.locale, "en")));
  return new Map(rows.map((r) => [r.itemId, r.payload as WorkPayload]));
}

export async function assetOptions() {
  return (await listAssets(database())).map((a) => ({
    id: a.id,
    label: a.label,
    state: a.state,
    classification: a.classification,
    width: a.width,
    height: a.height,
  }));
}
