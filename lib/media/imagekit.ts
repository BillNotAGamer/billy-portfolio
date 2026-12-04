import { createHmac } from "node:crypto";
import { serverEnv } from "../env";

/**
 * The media provider boundary. ImageKit holds originals as private files; the browser never sees a
 * provider address, key or signature: the server fetches fixed, code-owned transformations through
 * short-lived signed URLs and passes the bytes on (app/media, app/(admin)/admin/media/preview).
 */
export type StoredFile = { fileId: string; filePath: string };
export type ListedFile = StoredFile & { tags: string[]; createdAt: Date };

export interface MediaProvider {
  upload(
    bytes: Uint8Array,
    o: { fileName: string; folder: string; tags: string[] },
  ): Promise<StoredFile>;
  remove(fileId: string): Promise<"deleted" | "missing">;
  list(folder: string): Promise<ListedFile[]>;
  /** A delivery-ready rendition (WebP, given width) of a stored file. */
  fetchVariant(filePath: string, width: number): Promise<Response>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

const TIMEOUT = 20_000;
const QUALITY = 82;

function authHeader() {
  return (
    "Basic " +
    Buffer.from(`${serverEnv().IMAGEKIT_PRIVATE_KEY}:`).toString("base64")
  );
}

/**
 * Signed delivery URL for a private file: HMAC-SHA1 over the path after the endpoint + expiry.
 * The expiry is rounded up to a ten-minute bucket (plus one more), so the same rendition keeps the
 * same address for a while and ImageKit's CDN can serve it from cache. Valid 10–20 minutes.
 */
export function signedUrl(
  filePath: string,
  transformation: string,
  expiresInSeconds?: number,
) {
  const endpoint = serverEnv().IMAGEKIT_URL_ENDPOINT.replace(/\/+$/, "");
  const path = `tr:${transformation}${filePath.startsWith("/") ? "" : "/"}${filePath}`;
  const now = Math.floor(Date.now() / 1000);
  const expiry =
    expiresInSeconds !== undefined
      ? now + expiresInSeconds
      : (Math.ceil(now / 600) + 1) * 600;
  const signature = createHmac("sha1", serverEnv().IMAGEKIT_PRIVATE_KEY)
    .update(`${path}${expiry}`)
    .digest("hex");
  return `${endpoint}/${path}?ik-t=${expiry}&ik-s=${signature}`;
}
/** The only transformation ever requested: a WebP of a code-owned width, metadata not kept. */
export const variantTransformation = (width: number) =>
  `w-${width},f-webp,q-${QUALITY}`;

/**
 * One request to the provider. Idempotent requests (GET, DELETE) are retried three times after a
 * network failure such as a reset connection, 0.3 s, 0.9 s and 2.7 s apart (the provider can reset
 * several connections in a row while it prepares the first rendition of a fresh upload); an upload
 * never is (it could store a second copy).
 */
async function call(url: string, init: RequestInit, what: string, sign = true) {
  const idempotent =
    !init.method || init.method === "GET" || init.method === "DELETE";
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(url, {
        ...init,
        headers: sign
          ? { Authorization: authHeader(), ...(init.headers ?? {}) }
          : init.headers,
        signal: AbortSignal.timeout(TIMEOUT),
        cache: "no-store",
      });
    } catch (e) {
      if (idempotent && attempt < 3) {
        await new Promise((r) => setTimeout(r, 300 * 3 ** attempt));
        continue;
      }
      const cause = (e as { cause?: { code?: string } }).cause;
      throw new ProviderError(
        `${what}: the media provider did not answer (${(e as Error).name}${cause?.code ? ` ${cause.code}` : ""})`,
      );
    }
  }
}
export const imagekit: MediaProvider = {
  async upload(bytes, o) {
    const form = new FormData();
    form.set("file", new Blob([bytes as Uint8Array<ArrayBuffer>]), o.fileName);
    form.set("fileName", o.fileName);
    form.set("folder", o.folder);
    form.set("useUniqueFileName", "false");
    form.set("overwriteFile", "false");
    form.set("isPrivateFile", "true");
    form.set("tags", o.tags.join(","));
    const response = await call(
      "https://upload.imagekit.io/api/v1/files/upload",
      { method: "POST", body: form },
      "Upload",
    );
    if (!response.ok)
      throw new ProviderError(
        `Upload refused by the media provider (HTTP ${response.status})`,
        response.status,
      );
    const body = (await response.json()) as {
      fileId?: string;
      filePath?: string;
    };
    if (!body.fileId || !body.filePath)
      throw new ProviderError("Upload answer without a file id");
    return { fileId: body.fileId, filePath: body.filePath };
  },
  async remove(fileId) {
    if (!/^[A-Za-z0-9_-]{6,64}$/.test(fileId))
      throw new ProviderError("Unexpected file id");
    const response = await call(
      `https://api.imagekit.io/v1/files/${fileId}`,
      { method: "DELETE" },
      "Delete",
    );
    if (response.status === 204 || response.status === 200) return "deleted";
    if (response.status === 404) return "missing";
    throw new ProviderError(
      `Delete refused by the media provider (HTTP ${response.status})`,
      response.status,
    );
  },
  async list(folder) {
    const files: ListedFile[] = [];
    for (let skip = 0; ; skip += 500) {
      const url = `https://api.imagekit.io/v1/files?type=file&path=${encodeURIComponent(folder)}&limit=500&skip=${skip}`;
      const response = await call(url, { method: "GET" }, "List");
      if (!response.ok)
        throw new ProviderError(
          `Listing refused by the media provider (HTTP ${response.status})`,
          response.status,
        );
      const page = (await response.json()) as {
        fileId: string;
        filePath: string;
        tags: string[] | null;
        createdAt: string;
      }[];
      for (const f of page)
        files.push({
          fileId: f.fileId,
          filePath: f.filePath,
          tags: f.tags ?? [],
          createdAt: new Date(f.createdAt),
        });
      if (page.length < 500) return files;
    }
  },
  async fetchVariant(filePath, width) {
    // The signed address never leaves the server. A rendition of a file uploaded moments ago can
    // briefly answer 404, and the provider can answer 5xx/429: two more tries, 0.5 s then 1 s.
    const url = signedUrl(filePath, variantTransformation(width));
    for (let attempt = 0; ; attempt++) {
      const response = await call(url, { method: "GET" }, "Delivery", false);
      const transient =
        response.status === 404 ||
        response.status === 429 ||
        response.status >= 500;
      if (!transient || attempt === 2) {
        if (!response.ok)
          console.warn(`media delivery: provider answered ${response.status}`);
        return response;
      }
      await response.body?.cancel();
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  },
};
