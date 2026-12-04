import { GateError, actorOf, requireOwnerMutation } from "@/lib/auth/owner";
import { enforce, RateLimitedError } from "@/lib/auth/limits";
import { database } from "@/lib/db/client";
import { imagekit } from "@/lib/media/imagekit";
import { describeBytes, uploadMaxBytes } from "@/lib/media/inspect";
import {
  MediaError,
  uploadAsset,
  type Classification,
} from "@/lib/media/service";

/**
 * Upload of one image by the owner (multipart: file, label, classification, source, notes).
 * The body is read with a hard cap while it streams; type, size and dimensions are then checked from
 * the bytes themselves. Limits: 10 uploads and 100 MiB per hour; at most 10 MiB per image, or the smaller
 * size the deployment sets (BILLY_UPLOAD_MAX_MIB) where its host cannot carry larger request bodies.
 */
export const dynamic = "force-dynamic";
const CLASSIFICATIONS: Classification[] = [
  "real-project-media",
  "conceptual-editorial-illustration",
  "owner-identity",
];
const json = (
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });

async function readCapped(request: Request, cap: number) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > cap) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

export async function POST(request: Request) {
  let owner;
  try {
    owner = await requireOwnerMutation({
      csrf: request.headers.get("x-billy-csrf"),
    });
  } catch (e) {
    if (e instanceof GateError)
      return json(
        e.code === "unauthenticated"
          ? 401
          : e.code === "rate_limited"
            ? 429
            : 403,
        { ok: false, code: e.code, message: e.message },
      );
    throw e;
  }
  const db = database();
  try {
    await enforce(db, {
      key: `upload-count:${owner.adminId}`,
      max: 10,
      windowSeconds: 3600,
    });
  } catch (e) {
    if (e instanceof RateLimitedError)
      return json(
        429,
        {
          ok: false,
          code: "rate_limited",
          message: "Upload limit reached (10 per hour).",
        },
        { "Retry-After": String(e.retryAfterSeconds) },
      );
    throw e;
  }
  const max = uploadMaxBytes();
  const tooLarge = () =>
    json(413, {
      ok: false,
      code: "rejected",
      message: `Images may be at most ${describeBytes(max)}.`,
    });
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > max + 64 * 1024) return tooLarge();
  const body = await readCapped(request, max + 64 * 1024);
  if (!body) return tooLarge();
  try {
    await enforce(db, {
      key: `upload-bytes:${owner.adminId}`,
      max: 100 * 1024 * 1024,
      windowSeconds: 3600,
      cost: body.length,
    });
  } catch (e) {
    if (e instanceof RateLimitedError)
      return json(429, {
        ok: false,
        code: "rate_limited",
        message: "Upload volume limit reached (100 MiB per hour).",
      });
    throw e;
  }
  let form: FormData;
  try {
    form = await new Request("http://upload.local/", {
      method: "POST",
      body,
      headers: { "content-type": request.headers.get("content-type") ?? "" },
    }).formData();
  } catch {
    return json(400, {
      ok: false,
      code: "rejected",
      message: "The upload could not be read.",
    });
  }
  const file = form.get("file");
  const classification = String(form.get("classification") ?? "");
  if (!(file instanceof File))
    return json(400, {
      ok: false,
      code: "rejected",
      message: "Choose an image file.",
    });
  if (!CLASSIFICATIONS.includes(classification as Classification))
    return json(400, {
      ok: false,
      code: "rejected",
      message: "Choose what kind of image this is.",
    });
  if (file.size > max) return tooLarge();
  try {
    const asset = await uploadAsset(db, imagekit, actorOf(owner), {
      bytes: new Uint8Array(await file.arrayBuffer()),
      declaredType: file.type,
      originalName: file.name,
      label: String(form.get("label") ?? ""),
      classification: classification as Classification,
      source: String(form.get("source") ?? ""),
      notes: String(form.get("notes") ?? ""),
    });
    return json(201, {
      ok: true,
      asset: { id: asset.id, width: asset.width, height: asset.height },
    });
  } catch (e) {
    if (e instanceof MediaError)
      return json(e.code === "provider" ? 502 : 400, {
        ok: false,
        code: e.code,
        message: e.message,
      });
    throw e;
  }
}
