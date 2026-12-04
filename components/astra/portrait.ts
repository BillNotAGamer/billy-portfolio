import * as T from "three";
import { pickVariant } from "@/lib/gallery/contract";
import type { PortraitView } from "@/lib/cms/view";

/**
 * The Maker's portrait on the canvas inside the golden frame (Phase 05). The owner's painting is
 * shown whole: scaled to the canvas width, never cropped, stretched or retouched, and set on a dark
 * umber ground where its proportions differ from the frame's (2.0 × 2.9 m). The five spotlights' pool
 * is carried as a gentle falloff toward the frame, as on the placeholder canvas before it.
 */

/** Ground around the painting: the deep umber of the placeholder's edge. */
const GROUND = "rgb(30, 24, 17)";
/** The spot pool: full light at the centre (slightly above, as the beams converge), dimmer at the frame. */
const POOL = { centreY: 0.45, edge: 0.8 };

export function portraitLayout(
  image: { width: number; height: number },
  canvas: { width: number; height: number },
) {
  const scale = Math.min(
    canvas.width / image.width,
    canvas.height / image.height,
  );
  const width = image.width * scale,
    height = image.height * scale;
  return {
    x: (canvas.width - width) / 2,
    y: (canvas.height - height) / 2,
    width,
    height,
  };
}

export async function loadPortrait(o: {
  portrait: PortraitView;
  /** Canvas size in metres (museum.json maker.portrait.size). */
  frame: [number, number];
  compact: boolean;
  anisotropy: number;
  signal: AbortSignal;
}): Promise<T.Texture | null> {
  const pixels = o.compact ? 1024 : 1280;
  try {
    const { url } = pickVariant(o.portrait.variants, pixels);
    const response = await fetch(url, {
      signal: o.signal,
      credentials: "same-origin",
    });
    if (!response.ok) return null;
    const source = await createImageBitmap(await response.blob());
    if (o.signal.aborted) {
      source.close();
      return null;
    }
    const width = Math.min(source.width, pixels);
    const height = Math.round((width * o.frame[1]) / o.frame[0]);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      source.close();
      return null;
    }
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, width, height);
    const at = portraitLayout(source, { width, height });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, at.x, at.y, at.width, at.height);
    source.close();
    // The light of the five spots: a soft multiply, never a recolouring.
    const pool = ctx.createRadialGradient(
      width / 2,
      height * POOL.centreY,
      0,
      width / 2,
      height * POOL.centreY,
      Math.hypot(width / 2, height * (1 - POOL.centreY)),
    );
    const edge = Math.round(255 * POOL.edge);
    pool.addColorStop(0, "rgb(255,255,255)");
    pool.addColorStop(0.55, "rgb(250,250,250)");
    pool.addColorStop(1, `rgb(${edge},${edge},${edge})`);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    // The canvas mesh carries Blender's UVs exported to glTF (v from the top), so the picture is
    // uploaded as drawn, top row first, with flipY off.
    const bitmap = await createImageBitmap(canvas, {
      premultiplyAlpha: "none",
    });
    canvas.width = canvas.height = 0;
    if (o.signal.aborted) {
      bitmap.close();
      return null;
    }
    const texture = new T.Texture(bitmap);
    texture.flipY = false;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = o.anisotropy;
    texture.generateMipmaps = true;
    texture.minFilter = T.LinearMipmapLinearFilter;
    texture.magFilter = T.LinearFilter;
    texture.onUpdate = () => bitmap.close();
    texture.needsUpdate = true;
    return texture;
  } catch {
    return null;
  }
}
