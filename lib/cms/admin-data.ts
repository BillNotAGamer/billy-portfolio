import { and, eq } from "drizzle-orm";
import { cache } from "react";
import { database } from "../db/client";
import { contentDraft, contentItem } from "../db/schema";
import { listAssets } from "../media/service";
import { reportContentDiagnostic } from "./diagnostics";
import { parsePayload, type WorkPayload } from "./payloads";
import { changedExhibitionSlotIds, listItems } from "./service";

/**
 * Admin read models (server-only; the caller has already passed requireOwnerPage). Multi-table
 * reads run inside read-only snapshots and batch exhibition placement comparisons to bound
 * per-request connection demand.
 */
export const adminItems = cache(async () => {
  const db = database();
  const items = await listItems(db);
  const publishedExhibitions = items.filter(
    (item) =>
      (item.kind === "gallery" || item.kind === "signature") &&
      item.status === "published",
  );
  if (publishedExhibitions.length) {
    const changed = await changedExhibitionSlotIds(db, publishedExhibitions);
    for (const item of publishedExhibitions) {
      if (changed.has(item.id)) item.status = "changed";
    }
  }
  return items;
});

/** The validated English draft payload of every work, in one query (pickers and the curator). */
export async function workDrafts() {
  const rows = await database()
    .select({ itemId: contentDraft.itemId, payload: contentDraft.payload })
    .from(contentDraft)
    .innerJoin(contentItem, eq(contentItem.id, contentDraft.itemId))
    .where(and(eq(contentItem.kind, "work"), eq(contentDraft.locale, "en")));
  const map = new Map<string, WorkPayload>();
  for (const r of rows) {
    const parsed = parsePayload("work", r.payload);
    if (parsed.success) {
      map.set(r.itemId, parsed.data);
    } else {
      reportContentDiagnostic({
        boundary: "cms.workDrafts",
        code: "malformed_work_draft",
        itemId: r.itemId,
        kind: "work",
        locale: "en",
      });
    }
  }
  return map;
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
