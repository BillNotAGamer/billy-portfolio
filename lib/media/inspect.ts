/**
 * Server-side inspection of an uploaded raster, by its bytes rather than its name or declared type
 * (1B/03 §Upload): JPEG, PNG or WebP only; single frame; 8-bit; at most 10 MiB, 8,000 px per side
 * and 16 megapixels. Nothing here decodes pixels; delivery only ever serves re-encoded variants.
 */
export const MEDIA_LIMITS = {
  bytes: 10 * 1024 * 1024,
  side: 8000,
  pixels: 16_000_000,
} as const;

/**
 * The upload size accepted by this deployment: the 10 MiB contract, or less where the host cannot
 * carry it (BILLY_UPLOAD_MAX_MIB, a whole number from 1 to 10; Netlify Functions accept about
 * 4.5 MB of binary request body — docs/operations/DEPLOYMENT_NETLIFY.md). Never more than 10 MiB.
 */
export function uploadMaxBytes(value = process.env.BILLY_UPLOAD_MAX_MIB) {
  const mib = Number(value?.trim() || 10);
  if (!Number.isInteger(mib) || mib < 1 || mib > 10)
    throw new Error("BILLY_UPLOAD_MAX_MIB must be a whole number from 1 to 10");
  return mib * 1024 * 1024;
}
export const describeBytes = (bytes: number) =>
  `${Math.round((bytes / 1024 / 1024) * 10) / 10} MiB`;

export type ImageInfo = {
  mime: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
  width: number;
  height: number;
};

export class MediaRejected extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaRejected";
  }
}

const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u32be = (b: Uint8Array, i: number) =>
  ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
const u24le = (b: Uint8Array, i: number) =>
  b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
const ascii = (b: Uint8Array, i: number, n: number) =>
  String.fromCharCode(...b.subarray(i, i + n));

function png(b: Uint8Array): ImageInfo {
  if (ascii(b, 12, 4) !== "IHDR")
    throw new MediaRejected("The PNG file is damaged.");
  const width = u32be(b, 16),
    height = u32be(b, 20),
    depth = b[24],
    colour = b[25];
  if (depth !== 8 || ![0, 2, 3, 4, 6].includes(colour))
    throw new MediaRejected("Only 8-bit PNG images are accepted.");
  // Walk the chunks: an animation control chunk means more than one frame.
  for (let i = 8; i + 8 <= b.length;) {
    const length = u32be(b, i),
      type = ascii(b, i + 4, 4);
    if (type === "acTL")
      throw new MediaRejected("Animated PNG images are not accepted.");
    if (type === "IDAT" || type === "IEND") break;
    i += 12 + length;
  }
  return { mime: "image/png", extension: "png", width, height };
}

function jpeg(b: Uint8Array): ImageInfo {
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) throw new MediaRejected("The JPEG file is damaged.");
    const marker = b[i + 1];
    if (marker === 0xff) {
      i++;
      continue;
    }
    if (
      marker === 0xd8 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      i += 2;
      continue;
    }
    const length = u16be(b, i + 2);
    const sof =
      marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (sof) {
      if (b[i + 4] !== 8)
        throw new MediaRejected("Only 8-bit JPEG images are accepted.");
      return {
        mime: "image/jpeg",
        extension: "jpg",
        height: u16be(b, i + 5),
        width: u16be(b, i + 7),
      };
    }
    if (marker === 0xda) break;
    i += 2 + length;
  }
  throw new MediaRejected("The JPEG file has no readable image header.");
}

function webp(b: Uint8Array): ImageInfo {
  const chunk = ascii(b, 12, 4);
  if (chunk === "VP8X") {
    if (b[20] & 0x02)
      throw new MediaRejected("Animated WebP images are not accepted.");
    return {
      mime: "image/webp",
      extension: "webp",
      width: 1 + u24le(b, 24),
      height: 1 + u24le(b, 27),
    };
  }
  if (chunk === "VP8 ") {
    if (b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a)
      throw new MediaRejected("The WebP file is damaged.");
    return {
      mime: "image/webp",
      extension: "webp",
      width: (b[26] | (b[27] << 8)) & 0x3fff,
      height: (b[28] | (b[29] << 8)) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    if (b[20] !== 0x2f) throw new MediaRejected("The WebP file is damaged.");
    const bits = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
    return {
      mime: "image/webp",
      extension: "webp",
      width: (bits & 0x3fff) + 1,
      height: ((bits >>> 14) & 0x3fff) + 1,
    };
  }
  throw new MediaRejected("The WebP file is damaged.");
}

export function inspectImage(
  bytes: Uint8Array,
  maxBytes: number = MEDIA_LIMITS.bytes,
): ImageInfo {
  const limit = Math.min(maxBytes, MEDIA_LIMITS.bytes);
  if (bytes.length > limit)
    throw new MediaRejected(`Images may be at most ${describeBytes(limit)}.`);
  if (bytes.length < 32)
    throw new MediaRejected("The file is empty or damaged.");
  let info: ImageInfo;
  if (
    bytes[0] === 0x89 &&
    ascii(bytes, 1, 3) === "PNG" &&
    u32be(bytes, 4) === 0x0d0a1a0a
  )
    info = png(bytes);
  else if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    info = jpeg(bytes);
  else if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP")
    info = webp(bytes);
  else throw new MediaRejected("Only JPEG, PNG and WebP images are accepted.");
  if (!info.width || !info.height)
    throw new MediaRejected("The image has no size.");
  if (info.width > MEDIA_LIMITS.side || info.height > MEDIA_LIMITS.side)
    throw new MediaRejected("Images may be at most 8,000 pixels on each side.");
  if (info.width * info.height > MEDIA_LIMITS.pixels)
    throw new MediaRejected("Images may be at most 16 megapixels.");
  return info;
}

export async function sha256Hex(bytes: Uint8Array) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    bytes as Uint8Array<ArrayBuffer>,
  );
  return [...new Uint8Array(hash)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
