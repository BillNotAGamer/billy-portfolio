import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  bayNumber,
  pickVariant,
  type BayId,
  type GalleryView,
  type GalleryWork,
} from "../../lib/gallery/contract";
import {
  BAYS,
  FRAME,
  PLATE,
  PRINT,
  SHEET,
  bayOf,
  type Bay,
} from "./gallery-wing";
import {
  LAYOUT,
  drawPlate,
  drawPrint,
  drawReserved,
  type Picture,
  type PrintFonts,
  type PrintLabels,
} from "./exhibition-print";

/**
 * The prints in the Gallery Wing: composed from project data when the visitor comes near, hung in
 * the frames the architecture already has and lit by its baked light. Nothing here knows how many
 * projects there are.
 */
export type ExhibitionOptions = {
  view: GalleryView;
  labels: PrintLabels;
  /** The interior lightmap, and the geometry of the plain prints it was baked on. */
  lightMap: T.Texture;
  lightRange: number;
  prints: T.BufferGeometry[];
  compact: boolean;
  anisotropy: number;
  signal: AbortSignal;
  /** Something changed on screen: draw a frame. */
  invalidate: () => void;
  onProgress: (composed: number, total: number) => void;
};

/** Texture widths: hung on the wall, and in front of the visitor. */
const WALL = { wide: 1024, compact: 768 },
  NEAR = { wide: 2048, compact: 1280 };
type Tier = typeof WALL;
const PLATE_REST = 0.78;
/** Picture lights render colour truly: they take half of the gallery's warmth, and shine brighter. */
const PICTURE_LIGHT = /* glsl */ `
vec3 lcLight = lightMapTexel.rgb * lightMapIntensity;
lcLight = mix(vec3(dot(lcLight, vec3(0.2126, 0.7152, 0.0722))), lcLight, 0.4) * 1.85;
reflectedLight.indirectDiffuse += lcLight * RECIPROCAL_PI;`;

/** A vertical quad facing the corridor, with PlaneGeometry's corners (lt, rt, lb, rb as seen). */
function quad(
  bay: Bay,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
) {
  const g = new T.PlaneGeometry(width, height);
  g.rotateY((-bay.side * Math.PI) / 2);
  g.translate(x, y, z);
  return g;
}

/**
 * Where the baked light lies on each bay's print, found in the architecture itself: the four
 * corners (left or right as seen, top or bottom) of the face turned toward the corridor.
 */
export function printLight(prints: T.BufferGeometry[]) {
  const found = new Map<BayId, Map<string, [number, number]>>();
  for (const g of prints) {
    const p = g.getAttribute("position"),
      n = g.getAttribute("normal"),
      uv = g.getAttribute("uv");
    for (let i = 0; i < p.count; i++) {
      const bay = BAYS.find(
        (b) =>
          Math.abs(p.getX(i) - b.face) < 0.004 &&
          Math.abs(p.getZ(i) - b.z) < PRINT.width / 2 + 0.01,
      );
      if (!bay || n.getX(i) * -bay.side < 0.9) continue;
      const side = (p.getZ(i) - bay.z) * bay.right > 0 ? "r" : "l",
        end = p.getY(i) > bay.y ? "t" : "b";
      const corners = found.get(bay.id) ?? new Map<string, [number, number]>();
      corners.set(side + end, [uv.getX(i), uv.getY(i)]);
      found.set(bay.id, corners);
    }
  }
  return found;
}

export function createExhibition(o: ExhibitionOptions) {
  const group = new T.Group();
  group.visible = false;
  const geometries: T.BufferGeometry[] = [],
    materials: T.Material[] = [],
    textures = new Set<T.Texture>();
  const works = new Map(o.view.works.map((w) => [w.slug, w]));
  const hung = new Map<BayId, GalleryWork>();
  for (const b of o.view.bays) {
    const work = b.slug ? works.get(b.slug) : undefined;
    if (work) hung.set(b.id, work);
  }
  const life = new AbortController();
  const end = () => life.abort();
  if (o.signal.aborted) end();
  o.signal.addEventListener("abort", end, { once: true });
  const lost = () => life.signal.aborted;

  // ---- Meshes exist from the start, so their programs compile with the museum's. Until a picture
  // is composed they carry a single texel.
  const texel = (rgba: number[], channel: number) => {
    const t = new T.DataTexture(new Uint8Array(rgba), 1, 1, T.RGBAFormat);
    t.colorSpace = T.SRGBColorSpace;
    t.channel = channel;
    t.needsUpdate = true;
    textures.add(t);
    return t;
  };
  const blank = texel([112, 104, 92, 255], 1),
    clear = texel([0, 0, 0, 0], 0);
  type Hung = {
    bay: Bay;
    work: GalleryWork;
    mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
    wall: T.Texture | null;
    near: T.Texture | null;
    glow: number;
  };
  const prints: Hung[] = [];
  const light = printLight(o.prints);
  for (const [id, work] of hung) {
    const bay = bayOf(id);
    const g = quad(
      bay,
      bay.face - bay.side * 0.004,
      bay.y,
      bay.z,
      SHEET.width,
      SHEET.height,
    );
    // uv: the baked light; uv1: the picture.
    g.setAttribute("uv1", g.getAttribute("uv").clone());
    const corners = light.get(id);
    if (corners?.size === 4) {
      const uv = g.getAttribute("uv") as T.BufferAttribute;
      ["lt", "rt", "lb", "rb"].forEach((c, i) =>
        uv.setXY(i, ...corners.get(c)!),
      );
    }
    const m = new T.MeshBasicMaterial({
      name: "BM_ExhibitionPrint",
      map: blank,
      lightMap: o.lightMap,
      lightMapIntensity: o.lightRange,
    });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        "reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;",
        PICTURE_LIGHT,
      );
    };
    m.customProgramCacheKey = () => "lc-picture";
    const mesh = new T.Mesh(g, m);
    mesh.name = "exhibition-" + id;
    geometries.push(g);
    materials.push(m);
    prints.push({ bay, work, mesh, wall: null, near: null, glow: 0 });
    group.add(mesh);
  }
  const overlay = (name: string, list: T.BufferGeometry[], tinted: boolean) => {
    if (!list.length) return null;
    const g = mergeGeometries(list)!;
    list.forEach((x) => x.dispose());
    const m = new T.MeshBasicMaterial({
      name,
      map: clear,
      vertexColors: tinted,
      transparent: true,
      depthWrite: false,
    });
    const mesh = new T.Mesh(g, m);
    geometries.push(g);
    materials.push(m);
    group.add(mesh);
    return mesh;
  };
  const reserved = overlay(
    "BM_ExhibitionReserved",
    BAYS.filter((b) => !hung.has(b.id)).map((b) =>
      quad(b, b.face - b.side * 0.004, b.y, b.z, PRINT.width, PRINT.height),
    ),
    false,
  );
  const plates = overlay(
    "BM_ExhibitionPlate",
    prints.map(({ bay }, i) => {
      const g = quad(
        bay,
        bay.plateFace - bay.side * 0.003,
        bay.plate.y,
        bay.plate.z,
        PLATE.width,
        PLATE.height,
      );
      // One row of the plates' shared texture each, from the top.
      const uv = g.getAttribute("uv") as T.BufferAttribute;
      for (let k = 0; k < 4; k++)
        uv.setY(k, 1 - (i + 1 - uv.getY(k)) / prints.length);
      g.setAttribute(
        "color",
        new T.BufferAttribute(new Float32Array(12).fill(PLATE_REST), 3),
      );
      return g;
    }),
    true,
  );
  // The hover line: a fine gilded fillet between the bronze frame and the sheet.
  const fillet = new T.MeshBasicMaterial({
    name: "BM_ExhibitionFillet",
    color: new T.Color().setRGB(0.95, 0.5, 0.15),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const inset = 0.065;
  const strips = [
    [FRAME.width - 2 * inset, 0.028, 0, FRAME.height / 2 - inset],
    [FRAME.width - 2 * inset, 0.028, 0, inset - FRAME.height / 2],
    [0.028, FRAME.height - 2 * inset, FRAME.width / 2 - inset, 0],
    [0.028, FRAME.height - 2 * inset, inset - FRAME.width / 2, 0],
  ].map(([w, h, x, y]) => new T.PlaneGeometry(w, h).translate(x, y, 0));
  const line = mergeGeometries(strips)!;
  strips.forEach((g) => g.dispose());
  const ring = new T.Mesh(line, fillet);
  ring.visible = false;
  geometries.push(line);
  materials.push(fillet);
  group.add(ring);

  // ---- Composing: one canvas, one sheet at a time, yielding to the frames between.
  let fonts: PrintFonts | null = null;
  async function typefaces() {
    if (fonts) return fonts;
    const root = getComputedStyle(document.documentElement);
    const family = (name: string, fallback: string) => {
      const value = root.getPropertyValue(name).trim();
      return value ? `${value}, ${fallback}` : fallback;
    };
    const f = {
      serif: family("--font-newsreader", "Georgia, serif"),
      sans: family("--font-be-vietnam-pro", "Arial, sans-serif"),
    };
    const sample = "Aa Ăă Ệệ →";
    await Promise.all([
      document.fonts.load(`400 24px ${f.serif}`, sample),
      document.fonts.load(`400 24px ${f.sans}`, sample),
      document.fonts.load(`600 24px ${f.sans}`, sample),
    ]).catch(() => undefined); // system faces will do
    return (fonts = f);
  }
  const canvas = document.createElement("canvas");
  // A software canvas: reading an accelerated one back would stall the renderer.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let chain: Promise<unknown> = Promise.resolve();
  function compose(
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ): Promise<T.Texture | null> {
    const job = chain.then(async () => {
      await new Promise((r) => setTimeout(r, 0));
      if (!ctx || lost()) return null;
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      draw(ctx);
      const bitmap = await createImageBitmap(canvas, {
        imageOrientation: "flipY",
        premultiplyAlpha: "none",
      });
      if (lost()) {
        bitmap.close();
        return null;
      }
      const t = new T.Texture(bitmap);
      t.flipY = false;
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = o.anisotropy;
      // Once uploaded, the copy in memory is not needed again.
      t.onUpdate = () => bitmap.close();
      t.needsUpdate = true;
      textures.add(t);
      return t;
    });
    chain = job.catch(() => undefined);
    return job;
  }
  /** A picture just large enough; null when it is missing or cannot be read. */
  async function picture(
    work: GalleryWork,
    pixels: number,
    signal: AbortSignal,
  ): Promise<Picture | null> {
    if (work.image?.kind !== "raster") return null;
    try {
      const { url } = pickVariant(work.image.variants, pixels);
      // Same-origin media only (public /media/p/… or the owner's authenticated preview).
      const response = await fetch(url, { signal, credentials: "same-origin" });
      if (!response.ok) return null;
      let bitmap = await createImageBitmap(await response.blob());
      if (bitmap.width > pixels * 1.5) {
        const small = await createImageBitmap(bitmap, {
          resizeWidth: Math.round(pixels),
          resizeQuality: "high",
        });
        bitmap.close();
        bitmap = small;
      }
      if (signal.aborted) {
        bitmap.close();
        return null;
      }
      return { source: bitmap, width: bitmap.width, height: bitmap.height };
    } catch {
      return null;
    }
  }
  async function sheet(work: GalleryWork, tier: Tier, signal: AbortSignal) {
    const f = await typefaces();
    const width = o.compact ? tier.compact : tier.wide,
      k = width / SHEET.width;
    const image = await picture(work, LAYOUT.image.w * k, signal);
    const t = signal.aborted
      ? null
      : await compose(width, SHEET.height * k, (c) =>
          drawPrint(c, k, work, image, o.labels, f),
        );
    if (image) (image.source as ImageBitmap).close();
    if (t) t.channel = 1;
    return t;
  }
  function drop(t: T.Texture) {
    t.dispose();
    if (t.image instanceof ImageBitmap) t.image.close();
    textures.delete(t);
  }

  let started = false;
  /** Composes everything on the walls, nearest rows first. */
  async function load() {
    if (started || lost()) return;
    started = true;
    o.onProgress(0, prints.length);
    const f = await typefaces();
    const wear = (mesh: typeof plates, t: T.Texture | null) => {
      if (!mesh || !t) return;
      mesh.material.map = t;
      o.invalidate();
    };
    if (reserved) {
      const k = 512 / PRINT.width;
      wear(
        reserved,
        await compose(512, PRINT.height * k, (c) =>
          drawReserved(c, k, o.labels, f),
        ),
      );
    }
    if (plates) {
      const k = 768 / PLATE.width;
      wear(
        plates,
        await compose(768, PLATE.height * k * prints.length, (c) => {
          c.clearRect(0, 0, canvas.width, canvas.height);
          prints.forEach(({ bay, work }, i) =>
            drawPlate(c, k, i * PLATE.height, bayNumber(bay.id), work, f),
          );
        }),
      );
    }
    let composed = 0;
    for (const p of prints) {
      if (lost()) return;
      const t = await sheet(p.work, WALL, life.signal);
      if (!t) continue;
      p.wall = t;
      if (!p.near) p.mesh.material.map = t;
      o.onProgress(++composed, prints.length);
      o.invalidate();
    }
  }

  // ---- The sheet in front of the visitor, at reading resolution.
  let reading: { id: BayId; abort: AbortController } | null = null;
  /** Returns the sheets read so far to the wall's resolution, except one. */
  function rest(except: BayId | null = null) {
    for (const p of prints) {
      if (p.bay.id === except || !p.near) continue;
      p.mesh.material.map = p.wall ?? blank;
      drop(p.near);
      p.near = null;
    }
  }
  async function read(id: BayId | null) {
    if (reading?.id === id) return;
    reading?.abort.abort();
    reading = null;
    if (!id) return; // on the way back the sheet stays sharp; rest() follows on arrival
    rest(id);
    const p = prints.find((x) => x.bay.id === id);
    if (!p || p.near || lost()) return;
    const mine = { id: p.bay.id, abort: new AbortController() };
    reading = mine;
    const t = await sheet(p.work, NEAR, mine.abort.signal);
    if (!t) return;
    if (reading !== mine || lost()) {
      drop(t);
      return;
    }
    p.near = t;
    p.mesh.material.map = t;
    o.invalidate();
  }

  // ---- Attention: the hovered (or keyboard-focused) work brightens a little.
  let attended: BayId | null = null;
  function attend(id: BayId | null) {
    if (attended === id) return;
    attended = id;
    const p = prints.find((x) => x.bay.id === id);
    if (p) {
      ring.position.set(p.bay.face - p.bay.side * 0.006, p.bay.y, p.bay.z);
      ring.rotation.y = (-p.bay.side * Math.PI) / 2;
    }
    o.invalidate();
  }
  /** Returns true while a highlight is still fading. */
  function update(dt: number, instant: boolean) {
    let moving = false,
      strongest = 0;
    const colors = plates?.geometry.getAttribute("color");
    prints.forEach((p, i) => {
      const goal = p.bay.id === attended ? 1 : 0;
      if (p.glow !== goal) {
        const next = instant
          ? goal
          : p.glow + (goal - p.glow) * (1 - Math.exp(-dt * 9));
        p.glow = Math.abs(next - goal) < 0.01 ? goal : next;
        if (p.glow !== goal) moving = true;
        p.mesh.material.color.setScalar(1 + 0.16 * p.glow);
        if (colors) {
          const c = PLATE_REST + (1 - PLATE_REST) * p.glow;
          for (let k = 0; k < 4; k++) colors.setXYZ(i * 4 + k, c, c, c);
          colors.needsUpdate = true;
        }
      }
      strongest = Math.max(strongest, p.glow);
    });
    fillet.opacity = 0.85 * strongest;
    ring.visible = strongest > 0;
    return moving;
  }

  return {
    group,
    occupied: (bay: Bay) => hung.has(bay.id),
    load,
    read,
    rest,
    attend,
    update,
    dispose() {
      end();
      o.signal.removeEventListener("abort", end);
      reading?.abort.abort();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      [...textures].forEach(drop);
      canvas.width = canvas.height = 0;
    },
  };
}
export type Exhibition = ReturnType<typeof createExhibition>;
