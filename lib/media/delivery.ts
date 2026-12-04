import { and, eq, inArray } from "drizzle-orm";
import { database } from "../db/client";
import { mediaAsset, publication, releaseMedia } from "../db/schema";
import { MEDIA_WIDTHS } from "../cms/view";
import { imagekit } from "./imagekit";
import { variantResponse } from "./service";

/**
 * Same-origin media delivery. The public route serves a variant only while a current publication
 * shows the asset and the asset stays approved; the preview route serves the owner's drafts.
 * Responses carry fixed headers: no provider address, no ETag, no range requests.
 */
export const allowedWidths = (assetWidth: number) => [
  ...MEDIA_WIDTHS.filter((w) => w < assetWidth),
  Math.min(assetWidth, 2048),
];

const BASE_HEADERS = {
  "Content-Type": "image/webp",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'none'",
  "Referrer-Policy": "no-referrer",
  "Accept-Ranges": "none",
};

export function notFound(cache = "no-store") {
  return new Response("Not found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": cache,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function parseFile(file: string) {
  const match = /^(\d{2,4})\.webp$/.exec(file);
  return match ? Number(match[1]) : null;
}

/**
 * Delivered public variants kept in this server's memory for five minutes (at most 48 MiB), so
 * visitors do not wait for the provider on every request. Only consulted after the publication
 * check of the current request, so a withdrawn image is refused at once even while cached.
 */
const CACHE = { limit: 48 * 1024 * 1024, ttl: 300_000 };
type Cached = { bytes: Uint8Array; at: number };
const store = globalThis as unknown as {
  __billyMedia?: { map: Map<string, Cached>; size: number };
};
const cache = () => (store.__billyMedia ??= { map: new Map(), size: 0 });
function cached(key: string) {
  const c = cache();
  const hit = c.map.get(key);
  if (!hit) return null;
  c.map.delete(key);
  if (Date.now() - hit.at > CACHE.ttl) {
    c.size -= hit.bytes.length;
    return null;
  }
  c.map.set(key, hit);
  return hit.bytes;
}
function remember(key: string, bytes: Uint8Array) {
  const c = cache();
  if (bytes.length > CACHE.limit / 8) return;
  c.map.set(key, { bytes, at: Date.now() });
  c.size += bytes.length;
  for (const [k, v] of c.map) {
    if (c.size <= CACHE.limit) break;
    c.map.delete(k);
    c.size -= v.bytes.length;
  }
}

async function relay(
  locator: { filePath: string } | null,
  width: number,
  cacheControl: string,
  o: { extra?: Record<string, string>; memory?: boolean } = {},
) {
  const headers = {
    ...BASE_HEADERS,
    "Cache-Control": cacheControl,
    ...(o.extra ?? {}),
  };
  const key = locator ? `${locator.filePath}|${width}` : "";
  const hit = o.memory && key ? cached(key) : null;
  if (hit)
    return new Response(hit as Uint8Array<ArrayBuffer>, {
      status: 200,
      headers,
    });
  const upstream = await variantResponse(imagekit, locator, width).catch(
    () => null,
  );
  if (!upstream?.body)
    return new Response("Unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "30" },
    });
  const bytes = new Uint8Array(await upstream.arrayBuffer());
  if (o.memory) remember(key, bytes);
  return new Response(bytes, { status: 200, headers });
}
/** Public: published and approved only. Browsers may keep a copy for five minutes (T2 window). */
export async function publicVariant(ref: string, file: string) {
  const width = parseFile(file);
  if (!width || !/^[A-Za-z0-9_-]{16,32}$/.test(ref)) return notFound();
  const [row] = await database()
    .select({ locator: mediaAsset.privateLocator, width: mediaAsset.width })
    .from(releaseMedia)
    .innerJoin(
      publication,
      and(
        eq(publication.releaseId, releaseMedia.releaseId),
        eq(publication.locale, releaseMedia.locale),
      ),
    )
    .innerJoin(mediaAsset, eq(mediaAsset.id, releaseMedia.assetId))
    .where(
      and(eq(releaseMedia.publicRef, ref), eq(mediaAsset.state, "validated")),
    );
  if (!row?.width || !allowedWidths(row.width).includes(width))
    return notFound();
  return relay(row.locator, width, "public, max-age=300", { memory: true });
}

/** Owner preview: any uploaded asset that is not rejected or deleted. Never cached. */
export async function previewVariant(assetId: string, file: string) {
  const width = parseFile(file);
  if (!width || !/^[0-9a-f-]{36}$/.test(assetId)) return notFound();
  const [row] = await database()
    .select({ locator: mediaAsset.privateLocator, width: mediaAsset.width })
    .from(mediaAsset)
    .where(
      and(
        eq(mediaAsset.id, assetId),
        inArray(mediaAsset.state, ["quarantined", "validated", "revoked"]),
      ),
    );
  if (!row?.width || !allowedWidths(row.width).includes(width))
    return notFound();
  return relay(row.locator, width, "private, no-store", {
    extra: { "X-Robots-Tag": "noindex, nofollow, noarchive" },
  });
}
