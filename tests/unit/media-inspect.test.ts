import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MediaRejected,
  inspectImage,
  sha256Hex,
} from "../../lib/media/inspect";
import { testPng } from "../../lib/media/test-image";
import { MEDIA_WIDTHS, variantsOf } from "../../lib/cms/view";
import { portraitLayout } from "../../components/astra/portrait";

const reject = (bytes: Uint8Array, message: RegExp) =>
  expect(() => inspectImage(bytes)).toThrow(message);

describe("upload inspection by content", () => {
  it("reads PNG, WebP and JPEG headers", () => {
    expect(inspectImage(testPng(64, 48))).toMatchObject({
      mime: "image/png",
      width: 64,
      height: 48,
    });
    const portrait = new Uint8Array(
      readFileSync(
        "docs/design/museum-masterplan/owner-assets/the-maker-portrait.webp",
      ),
    );
    expect(inspectImage(portrait)).toMatchObject({
      mime: "image/webp",
      width: 1792,
      height: 2400,
    });
    // Minimal baseline JPEG header: SOI, SOF0 (8-bit, 300 × 200), SOS.
    const jpeg = new Uint8Array([
      0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x00, 0xc8, 0x01, 0x2c, 0x03, 1,
      0x22, 0, 2, 0x11, 1, 3, 0x11, 1, 0xff, 0xda, 0, 8, 1, 1, 0, 0, 0x3f, 0, 0,
      0, 0,
    ]);
    expect(inspectImage(jpeg)).toMatchObject({
      mime: "image/jpeg",
      width: 300,
      height: 200,
    });
  });

  it("refuses everything else, whatever the file is called", () => {
    reject(
      new TextEncoder().encode(
        '<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'.padEnd(64),
      ),
      /Only JPEG, PNG and WebP/,
    );
    reject(
      new TextEncoder().encode("%PDF-1.7".padEnd(64)),
      /Only JPEG, PNG and WebP/,
    );
    reject(new Uint8Array(8), /empty or damaged/);
    reject(testPng(9000, 4), /8,000 pixels/);
    reject(testPng(4100, 4100), /16 megapixels/);
    expect(() => inspectImage(new Uint8Array(11 * 1024 * 1024))).toThrow(
      MediaRejected,
    );
  });

  it("refuses animated and 16-bit images", () => {
    const png = testPng(16, 16);
    const animated = new Uint8Array(png.length + 20);
    animated.set(png.subarray(0, 33));
    animated.set(
      [
        0,
        0,
        0,
        8,
        ...new TextEncoder().encode("acTL"),
        0,
        0,
        0,
        2,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
      ],
      33,
    );
    animated.set(png.subarray(33), 53);
    reject(animated, /Animated PNG/);
    const deep = testPng(16, 16);
    deep[24] = 16;
    reject(deep, /8-bit PNG/);
    const webp = new Uint8Array(40);
    webp.set(new TextEncoder().encode("RIFF"), 0);
    webp.set(new TextEncoder().encode("WEBPVP8X"), 8);
    webp[20] = 0x02;
    reject(webp, /Animated WebP/);
  });

  it("hashes content deterministically", async () => {
    const a = await sha256Hex(testPng(8, 8));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256Hex(testPng(8, 8))).toBe(a);
  });
});

describe("delivery and composition", () => {
  it("offers only code-owned widths, never larger than the original", () => {
    const v = variantsOf(
      { ref: "r", width: 1792, height: 2400, classification: "owner-identity" },
      (r, w) => `/x/${r}/${w}`,
    );
    expect(v.map((x) => x.width)).toEqual([320, 768, 1024, 1280, 1792]);
    expect(MEDIA_WIDTHS.every((w) => w <= 2048)).toBe(true);
    expect(
      variantsOf(
        {
          ref: "r",
          width: 200,
          height: 100,
          classification: "real-project-media",
        },
        (r, w) => `${w}`,
      ).map((x) => x.width),
    ).toEqual([200]);
  });

  it("fits the portrait inside the 2.0 × 2.9 m canvas without cropping or distortion", () => {
    const canvas = { width: 1280, height: Math.round((1280 * 2.9) / 2.0) };
    const at = portraitLayout({ width: 1792, height: 2400 }, canvas);
    expect(at.width).toBeCloseTo(1280);
    expect(at.height / at.width).toBeCloseTo(2400 / 1792, 6);
    expect(at.y).toBeGreaterThan(0);
    expect(at.y * 2 + at.height).toBeCloseTo(canvas.height);
    expect(at.x).toBe(0);
  });
});
