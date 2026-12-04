import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import museum from "@/assets-source/museum/museum.json";
import type { BayId, GalleryView } from "@/lib/gallery/contract";
import type { PortraitView } from "@/lib/cms/view";
import { MUSEUM_FILES, museumAsset } from "./assets";
import { createExhibition } from "./exhibition";
import { loadPortrait } from "./portrait";
import type { PrintLabels } from "./exhibition-print";
import {
  createWalk,
  pickBay,
  viewpoint,
  type Stance,
  type ViewMode,
  type Walk,
} from "./gallery-wing";
import { BEATS, beatAt, distanceTo } from "./beats";
import {
  BEAT_STOPS,
  PORTRAIT_MAX_WIDTH,
  type Pose,
  keysFor,
  sample,
  snapToBeat,
} from "./journey";
import {
  BEAM_FRAGMENT,
  BEAM_VERTEX,
  CUTOUTS,
  GRADE_SHADER,
  SCULPTURES,
  SHADED_BEYOND,
  SKY_FRAGMENT,
  SKY_VERTEX,
  SURFACES,
  TEXTURES,
  architecturalGlass,
  foliage,
  placeholderCanvas,
  scanned,
  sculpture,
  surface,
  type Reflection,
  type Room,
  type Scan,
  type SurfaceName,
} from "./materials";

/**
 * BILLY — The Museum of Built Worlds (Phase 04: the Dynamic Project Gallery).
 * One continuous building (Light Court → Threshold → Grand Hall → Gallery Wing → The Maker),
 * authored in Blender (assets-source/museum/author_museum.py): baked lightmaps carry sky, bounce and
 * architectural light; the golden-hour sun, floor reflections and probes are real-time. The Grand
 * Hall holds three static works (signature_collection.py) with a light atlas of their own. The
 * Gallery Wing's frames hold prints composed from project data (exhibition.ts); a visitor may stand
 * before one, and scrolling waits until they step back. The Maker's canvas carries the owner's
 * portrait when one is published (portrait.ts); the neutral canvas stays when it is missing.
 */
export type Handle = {
  /** Follow the visitor's scroll position: the camera accelerates and settles smoothly. */
  seek: (p: number) => void;
  /** Stand at p at once (a chapter cut behind a dip to dark, or reduced motion). */
  jump: (p: number) => void;
  /** Walk to a bay (or change how it is framed); null walks back to the corridor. */
  focus: (bay: BayId | null, mode?: ViewMode) => void;
  /** Mark a bay as attended, as hovering does (keyboard focus on its control). */
  attend: (bay: BayId | null) => void;
  dispose: () => void;
};
export type GalleryStage = {
  view: GalleryView;
  labels: PrintLabels;
  onSelect: (bay: BayId) => void;
  onHover: (bay: BayId | null) => void;
  /** The Maker's portrait (published media), or null for the neutral canvas. */
  portrait: PortraitView | null;
  /** The journey camera entered the hold of a composition (its beat index) or left it (null):
   * the page's words follow the camera, not the scrollbar. */
  onArrive?: (beat: number | null) => void;
};
/** A composition holds the camera within this much journey of its beat (beats.ts transit). */
const HOLD = 0.02;
/** How quickly the camera follows the scroll position (critically damped, per second)... */
const FOLLOW = 6.5;
/** ...and the most journey it covers per second, so a long jump is a flight, never a whip. */
const MAX_PACE = 0.42;
export { BEAT_STOPS };

const { sun: SUN, sky: SKY, skyMap: SKYMAP, lightmap: LIGHTMAP } = museum;
const isPortrait = () => innerWidth < PORTRAIT_MAX_WIDTH;
/** Prints are composed once the journey has passed the hall's second work. */
const LOAD_FROM = 0.37;
const LIGHTMAPPED = new Set([
  "BM_ExtStatic",
  "BM_ExtLow",
  "BM_IntStatic",
  "BM_IntRelief",
  "BM_Signature",
  "BM_SignatureSheet",
]);
const INTERIOR = new Set([
  "BM_IntStatic",
  "BM_IntRelief",
  "BM_MetalInt",
  "BM_Portrait",
  "BM_Frame",
]);
/** Regions along the building's axis: court, threshold, hall, gallery, maker. Geometry is split
 * by region so each part can be culled when the visitor is elsewhere. */
const region = (z: number) =>
  z > -3 ? 0 : z > -21 ? 1 : z > -62.5 ? 2 : z > -107 ? 3 : 4;
const REGIONS = 5;

function splitByRegion(g: T.BufferGeometry) {
  const names = ["position", "normal", "uv"] as const;
  const src = names.map((n) => g.getAttribute(n) as T.BufferAttribute);
  const pos = src[0];
  const tris = pos.count / 3;
  const owner = new Uint8Array(tris),
    counts = new Array(REGIONS).fill(0);
  for (let t = 0; t < tris; t++) {
    const z = (pos.getZ(3 * t) + pos.getZ(3 * t + 1) + pos.getZ(3 * t + 2)) / 3;
    owner[t] = region(z);
    counts[owner[t]]++;
  }
  return counts.map((count, r) => {
    if (!count) return null;
    const out = new T.BufferGeometry();
    names.forEach((n, a) => {
      const size = src[a].itemSize,
        from = src[a].array as Float32Array,
        to = new Float32Array(count * 3 * size);
      let w = 0;
      for (let t = 0; t < tris; t++) {
        if (owner[t] !== r) continue;
        to.set(from.subarray(t * 3 * size, (t + 1) * 3 * size), w);
        w += 3 * size;
      }
      out.setAttribute(n, new T.BufferAttribute(to, size));
    });
    out.computeBoundingSphere();
    return out;
  });
}

export async function mount(
  host: HTMLElement,
  signal: AbortSignal,
  lost: () => void,
  gallery: GalleryStage,
): Promise<Handle> {
  const start = performance.now(),
    canvas = document.createElement("canvas"),
    gl = canvas.getContext("webgl2", {
      antialias: false,
      powerPreference: "high-performance",
    });
  if (!gl) throw Error("WebGL unavailable");
  const compact = innerWidth < 800;
  const params = new URLSearchParams(location.search);
  const view = params.get("lcview")?.split(",").map(Number);
  // Diagnostic camera override only (?lcview=px,py,pz,tx,ty,tz&lcfov=..).
  const fixed = view?.length === 6 && view.every(Number.isFinite) ? view : null;
  const lens = fixed ? Number(params.get("lcfov")) : 0;
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.info.autoReset = false;
  const geos = new Set<T.BufferGeometry>(),
    mats = new Set<T.Material>(),
    textures = new Set<T.Texture>(),
    extras: { dispose: () => void }[] = [];
  const scene = new T.Scene();
  const haze = new T.Color().setRGB(1.0, 0.8, 0.66),
    hallAir = new T.Color().setRGB(0.12, 0.09, 0.062),
    deepAir = new T.Color().setRGB(0.02, 0.015, 0.011);
  scene.background = haze.clone();
  const fog = new T.FogExp2(haze.clone(), 0.0016);
  scene.fog = fog;
  const camera = new T.PerspectiveCamera(48, 1, 0.3, 1400);
  // Floors (layer 1) and fine ground detail (layer 2) are seen directly but not in the reflection.
  camera.layers.enable(1);
  camera.layers.enable(2);
  const sunDir = new T.Vector3().fromArray(SUN.direction).normalize();
  const sunColor = new T.Color().setRGB(
    SUN.color[0],
    SUN.color[1],
    SUN.color[2],
  );
  const skyMaterial = new T.ShaderMaterial({
    uniforms: {
      uSky: { value: null as T.Texture | null },
      uRange: { value: SKYMAP.range * SKYMAP.strength },
      uGround: { value: new T.Vector3().fromArray(SKY.ground) },
    },
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    side: T.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyGeometry = new T.SphereGeometry(1, 48, 24);
  const sky = new T.Mesh(skyGeometry, skyMaterial);
  sky.scale.setScalar(1000);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  geos.add(skyGeometry);
  mats.add(skyMaterial);
  // First reflection environment: the same sky over a warm mineral ground.
  const envScene = new T.Scene(),
    envSky = new T.Mesh(skyGeometry, skyMaterial),
    envGroundGeometry = new T.CircleGeometry(900, 24).rotateX(-Math.PI / 2),
    envGroundMaterial = new T.MeshBasicMaterial({
      color: new T.Color().setRGB(0.5, 0.39, 0.27),
    }),
    envGround = new T.Mesh(envGroundGeometry, envGroundMaterial);
  envSky.scale.setScalar(1000);
  envGround.position.y = -2;
  envScene.add(envSky, envGround);
  geos.add(envGroundGeometry);
  mats.add(envGroundMaterial);
  scene.add(sky);

  // The golden-hour sun is the only real-time key light; its shadow volume follows the visitor.
  const sun = new T.DirectionalLight(sunColor, SUN.strength);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact ? 2048 : 4096);
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 2.2;
  const SHADOW_R = 46;
  Object.assign(sun.shadow.camera, {
    left: -SHADOW_R,
    right: SHADOW_R,
    bottom: -SHADOW_R,
    top: SHADOW_R,
    near: 1,
    far: 420,
  });
  scene.add(sun, sun.target);
  extras.push({ dispose: () => sun.shadow.dispose() });
  const lightBasis = new T.Matrix4(),
    lightInverse = new T.Matrix4(),
    snapped = new T.Vector3();
  lightBasis.lookAt(sunDir, new T.Vector3(), new T.Vector3(0, 1, 0));
  lightInverse.copy(lightBasis).invert();
  function fitShadow(focus: T.Vector3) {
    // Snap the shadow volume to its texel grid so edges do not swim while the camera moves.
    const texel = (2 * SHADOW_R) / sun.shadow.mapSize.x;
    snapped.copy(focus).applyMatrix4(lightInverse);
    snapped.x = Math.round(snapped.x / texel) * texel;
    snapped.y = Math.round(snapped.y / texel) * texel;
    snapped.applyMatrix4(lightBasis);
    sun.target.position.copy(snapped);
    sun.position.copy(snapped).addScaledVector(sunDir, 220);
    sun.target.updateMatrixWorld();
    sun.updateMatrixWorld();
  }

  let active = true,
    raf = 0;
  let gone = false;
  function release() {
    gone = true;
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    textures.forEach((t) => {
      t.dispose();
      if (
        typeof ImageBitmap !== "undefined" &&
        t.source.data instanceof ImageBitmap
      )
        t.source.data.close();
    });
    extras.forEach((e) => e.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    host.dataset.disposed = "true";
  }
  let bytes: ArrayBuffer;
  let asset: Awaited<ReturnType<GLTFLoader["parseAsync"]>>;
  let lmExterior: T.Texture, lmInterior: T.Texture, lmCollection: T.Texture;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const scans = {} as Record<SurfaceName, Scan>,
    cutouts = {} as Record<(typeof CUTOUTS)[number], T.Texture>;
  // Phones take the scanned surfaces at half size (a quarter of the texture memory).
  async function picture(file: string, half: boolean) {
    const response = await fetch(museumAsset(file), { signal });
    if (!response.ok) throw Error("Museum unavailable");
    const blob = await response.blob();
    const options: ImageBitmapOptions = {
      imageOrientation: "flipY",
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    };
    let bitmap = await createImageBitmap(blob, options);
    if (half) {
      const small = await createImageBitmap(blob, {
        ...options,
        resizeWidth: bitmap.width / 2,
        resizeHeight: bitmap.height / 2,
        resizeQuality: "high",
      });
      bitmap.close();
      bitmap = small;
    }
    if (gone || signal.aborted) {
      bitmap.close();
      throw Error("Museum load cancelled");
    }
    const t = new T.Texture(bitmap);
    t.needsUpdate = true;
    textures.add(t);
    return t;
  }
  async function tile(file: string, color: boolean) {
    const t = await picture(file, compact);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = Math.min(compact ? 4 : 8, maxAniso);
    if (color) t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  try {
    const loader = new T.TextureLoader();
    const [response, ext, int, col, skyMap] = await Promise.all([
      fetch(museumAsset(MUSEUM_FILES.model), { signal }),
      loader.loadAsync(museumAsset(MUSEUM_FILES.lightmaps.exterior)),
      loader.loadAsync(museumAsset(MUSEUM_FILES.lightmaps.interior)),
      loader.loadAsync(museumAsset(MUSEUM_FILES.lightmaps.collection)),
      picture(MUSEUM_FILES.sky, compact),
      ...TEXTURES.map(async (name) => {
        const [color, relief] = await Promise.all([
          tile(`tex/${name}_c.webp`, true),
          tile(`tex/${name}_n.webp`, false),
        ]);
        scans[name] = { color, relief };
      }),
      ...CUTOUTS.map(async (name) => {
        cutouts[name] = await picture(`tex/${name}.webp`, false);
        cutouts[name].colorSpace = T.SRGBColorSpace;
        cutouts[name].anisotropy = Math.min(4, maxAniso);
      }),
    ]);
    lmExterior = ext;
    lmInterior = int;
    lmCollection = col;
    textures.add(ext);
    textures.add(int);
    textures.add(col);
    skyMap.wrapS = T.RepeatWrapping;
    skyMap.generateMipmaps = false;
    skyMap.minFilter = T.LinearFilter;
    skyMaterial.uniforms.uSky.value = skyMap;
    const pmrem = new T.PMREMGenerator(renderer),
      environment = pmrem.fromScene(envScene, 0, 0.1, 2000);
    pmrem.dispose();
    extras.push(environment);
    scene.environment = environment.texture;
    if (!response.ok) throw Error("Museum unavailable");
    bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    asset = await new GLTFLoader().parseAsync(bytes, "");
    asset.scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      geos.add(o.geometry);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        mats.add(m);
        for (const value of Object.values(m))
          if (value instanceof T.Texture) textures.add(value);
      }
    });
    signal.throwIfAborted();
  } catch (error) {
    release();
    throw error;
  }
  for (const lm of [lmExterior, lmInterior, lmCollection]) {
    lm.flipY = false;
    lm.colorSpace = T.SRGBColorSpace;
    lm.channel = 0;
    lm.anisotropy = 4;
  }
  const canvasMap = placeholderCanvas();
  textures.add(canvasMap);

  // ---- Planar reflection of the floor plane (y = 0), shared by every polished floor.
  const reflectScale = compact ? 0.3 : 0.5;
  const reflectTarget = new T.WebGLRenderTarget(2, 2, {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
    samples: compact ? 0 : 4,
  });
  extras.push(reflectTarget);
  const reflection: Reflection = {
    texture: { value: reflectTarget.texture },
    matrix: { value: new T.Matrix4() },
  };
  const mirror = new T.PerspectiveCamera();
  // Ground outside the walls, seen by the mirror only: no daylight bleeds in past a wall's foot.
  mirror.layers.enable(3);
  const footing = mergeGeometries(
    [
      [-60, -7.4, -20, -4],
      [7.4, 60, -20, -4.4],
      [15, 60, -27.4, -20],
      [18, 60, -36.6, -27.4],
      [15, 60, -60, -36.6],
      [-60, 6, -66, -60],
      [12, 60, -66, -60],
      [-60, 1.2, -107, -66],
      [16.8, 60, -107, -66],
      [-60, 7.2, -109, -107],
      [10.8, 60, -109, -107],
      [-60, 1, -125, -109],
      [17, 60, -125, -109],
      [-60, 60, -140, -125],
    ].map(([x0, x1, z0, z1]) =>
      new T.PlaneGeometry(x1 - x0, z1 - z0)
        .rotateX(Math.PI / 2)
        .translate((x0 + x1) / 2, 0.004, (z0 + z1) / 2),
    ),
  );
  const rot = new T.Matrix4(),
    look = new T.Vector3(),
    clip = new T.Vector4(),
    q = new T.Vector4(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0),
    bias = new T.Matrix4().set(
      0.5,
      0,
      0,
      0.5,
      0,
      0.5,
      0,
      0.5,
      0,
      0,
      0.5,
      0.5,
      0,
      0,
      0,
      1,
    );
  function renderReflection() {
    if (camera.position.y <= 0) return;
    rot.extractRotation(camera.matrixWorld);
    look.set(0, 0, -1).applyMatrix4(rot).add(camera.position);
    mirror.position.set(
      camera.position.x,
      -camera.position.y,
      camera.position.z,
    );
    look.y = -look.y;
    mirror.up.set(0, 1, 0).applyMatrix4(rot);
    mirror.up.y = -mirror.up.y;
    mirror.lookAt(look);
    mirror.far = camera.far;
    mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    // The mirrored view is flipped left to right, so a shifted lens offset flips with it.
    mirror.projectionMatrix.elements[8] *= -1;
    reflection.matrix.value
      .copy(bias)
      .multiply(mirror.projectionMatrix)
      .multiply(mirror.matrixWorldInverse);
    // Oblique near plane: nothing below the floor reaches the reflection.
    plane.applyMatrix4(mirror.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    plane.set(new T.Vector3(0, 1, 0), 0);
    const pm = mirror.projectionMatrix.elements;
    q.x = (Math.sign(clip.x) + pm[8]) / pm[0];
    q.y = (Math.sign(clip.y) + pm[9]) / pm[5];
    q.z = -1;
    q.w = (1 + pm[10]) / pm[14];
    clip.multiplyScalar(2 / clip.dot(q));
    pm[2] = clip.x;
    pm[6] = clip.y;
    pm[10] = clip.z + 1;
    pm[14] = clip.w;
    // Deep inside no daylight reaches the floor, so none may bleed in past a wall's foot.
    const deep = camera.position.z < -60;
    const background = scene.background;
    sky.visible = !deep;
    if (deep) scene.background = deepAir;
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(reflectTarget);
    renderer.clear();
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    sky.visible = true;
    scene.background = background;
    renderer.shadowMap.autoUpdate = shadows;
  }

  // ---- Material libraries: one per lightmap atlas, plus unlit and metal finishes.
  const library = (lightMap: T.Texture, range: number, inside: boolean) =>
    Object.fromEntries(
      Object.entries(SURFACES).map(([name, o]) => [
        name,
        surface(name, o, scans, lightMap, range, reflection, inside),
      ]),
    ) as Record<string, T.MeshStandardMaterial>;
  const exterior = library(lmExterior, LIGHTMAP.exterior.range, false),
    interior = library(lmInterior, LIGHTMAP.interior.range, true);
  // Reflection probes: the court, the faces of the bridge and the wing glazing, the hall.
  const COURT = new T.Vector3(2, 4.5, 19),
    BRIDGE = new T.Vector3(1.1, 7, 2.7),
    WING = new T.Vector3(8.6, 5.5, 11.6),
    HALL = new T.Vector3(0, 3.2, -38);
  const glassExt = architecturalGlass("BM_Glass", 0.5, 0.5, WING, 34),
    glassBridge = architecturalGlass("BM_GlassBridge", 0.5, 0.6, BRIDGE, 34),
    glassInt = architecturalGlass("BM_GlassInt", 0.1, 0.4, HALL, 20);
  // The Signature Collection: hall reflections and the works' own presentation lights.
  const room: Room = {
    min: new T.Vector3(-15.2, 0, -60),
    max: new T.Vector3(15, 11.6, -20),
    eye: HALL,
    lights: museum.plan.exhibits.flatMap((e) =>
      [0, 1, 2].map((i) => {
        const l = e.lights[i] ?? { ...e.lights[0], power: 0 };
        return {
          pos: new T.Vector3().fromArray(l.pos),
          // Toward the light, and the cosine of the cone's edge.
          dir: new T.Vector4(
            ...new T.Vector3()
              .fromArray(l.pos)
              .sub(new T.Vector3().fromArray(l.target))
              .normalize()
              .toArray(),
            Math.cos(T.MathUtils.degToRad(l.angle / 2)),
          ),
          color: new T.Vector3(1, 0.86, 0.68).multiplyScalar(
            l.power / (4 * Math.PI),
          ),
        };
      }),
    ),
  };
  const collection: Record<string, T.MeshStandardMaterial> = Object.fromEntries(
    Object.entries(SCULPTURES).map(([name, o]) => [
      name,
      sculpture(name, o, scans, lmCollection, LIGHTMAP.collection.range, room),
    ]),
  );
  const glassClear = architecturalGlass("BM_GlassClear", 0.12, 0.7, HALL, 18, {
      ior: 1.75,
      veil: 0.12,
    }),
    glassWarm = architecturalGlass("BM_GlassWarm", 0.24, 0.7, HALL, 18, {
      ior: 1.75,
      tint: [0.1, 0.05, 0.016],
      veil: 0.12,
    });
  const metal = (name: string, color: number[], roughness: number, env = 1) => {
    const m = new T.MeshStandardMaterial({
      name,
      color: new T.Color().setRGB(color[0], color[1], color[2]),
      metalness: 1,
      roughness,
      envMapIntensity: env,
    });
    m.userData.env = env;
    return m;
  };
  const shared: Record<string, T.Material> = {
    BM_Glow: new T.MeshBasicMaterial({
      name: "BM_Glow",
      color: new T.Color().setRGB(1.75, 0.6, 0.12),
      fog: false,
    }),
    BM_Laylight: new T.MeshBasicMaterial({
      name: "BM_Laylight",
      color: new T.Color().setRGB(1.2, 1.04, 0.82),
      fog: false,
    }),
    BM_Diffuser: new T.MeshBasicMaterial({
      name: "BM_Diffuser",
      color: new T.Color().setRGB(0.78, 0.68, 0.53),
      fog: false,
    }),
    BM_Warm: new T.MeshBasicMaterial({
      name: "BM_Warm",
      color: new T.Color().setRGB(0.6, 0.31, 0.13),
      fog: false,
    }),
    BM_Inlay: metal("BM_Inlay", [0.5, 0.3, 0.12], 0.45, 0.4),
    BM_GlassClear: glassClear,
    BM_GlassWarm: glassWarm,
    BM_Bark: scanned("BM_Bark", scans.bark, 0.4),
    BM_Boulder: scanned("BM_Boulder", scans.boulder, 0.45),
    BM_Leaf: foliage("BM_Leaf", cutouts.leaf, 0.5, 0.36),
    BM_Grass: foliage("BM_Grass", cutouts.grass, 0.6, 0.6),
    BM_Shrub: foliage("BM_Shrub", cutouts.shrub, 0.4, 0.45),
  };
  (shared.BM_Inlay as T.MeshStandardMaterial).emissive.setRGB(
    0.03,
    0.015,
    0.005,
  );
  // Dark architectural bronze and antique gold (no lightmap: reflections and sun only).
  const metals = () => ({
    BM_Bronze: metal("BM_Bronze", [0.09, 0.061, 0.039], 0.42, 0.6),
    BM_Gold: metal("BM_Gold", [0.6, 0.41, 0.16], 0.27, 1.1),
  });
  const metalExt = metals(),
    metalInt = metals();
  for (const m of Object.values(metalInt)) {
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        "#include <shadowmap_pars_fragment>",
        SHADED_BEYOND,
      );
    };
    m.customProgramCacheKey = () => "lc-metal-in";
  }
  // The gold frame sits in the five-spot pool; metals take no lightmap, so it carries that light.
  metalInt.BM_Gold.emissive.setRGB(0.085, 0.05, 0.014);
  // The painted canvas is unlit: its light is the five spots' pool, carried in its colour.
  const PORTRAIT_LIGHT = [0.86, 0.83, 0.78] as const;
  const canvasMaterial = new T.MeshBasicMaterial({
    name: "BM_Canvas",
    map: canvasMap,
    color: new T.Color().setRGB(0.82, 0.77, 0.7),
  });
  const beamMaterial = new T.ShaderMaterial({
    name: "BM_Beam",
    uniforms: {
      uColor: { value: new T.Color().setRGB(1.0, 0.84, 0.62) },
      uStrength: { value: 0.011 },
    },
    vertexShader: BEAM_VERTEX,
    fragmentShader: BEAM_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  });
  for (const set of [
    exterior,
    interior,
    collection,
    shared,
    metalExt,
    metalInt,
  ])
    Object.values(set).forEach((m) => mats.add(m));
  [glassExt, glassBridge, glassInt, canvasMaterial, beamMaterial].forEach((m) =>
    mats.add(m),
  );
  const interiorMaterials = [
    ...Object.values(interior),
    ...Object.values(metalInt),
    ...Object.values(collection),
    glassInt,
    glassClear,
    glassWarm,
  ] as T.MeshStandardMaterial[];
  const exteriorMaterials = [
    ...Object.values(exterior),
    ...Object.values(metalExt),
    glassExt,
    glassBridge,
    shared.BM_Inlay,
    shared.BM_Leaf,
    shared.BM_Grass,
    shared.BM_Shrub,
    shared.BM_Boulder,
    shared.BM_Bark,
  ] as T.MeshStandardMaterial[];
  const reflective = new Set(
    [...Object.values(exterior), ...Object.values(interior)].filter(
      (m) => m.userData.reflect > 0,
    ),
  );

  // ---- Assign finishes, batch immobile architecture by material and region, instance plants.
  asset.scene.updateMatrixWorld(true);
  type Bucket = {
    list: T.BufferGeometry[];
    cast: boolean;
    receive: boolean;
    detail: boolean;
  };
  const buckets = new Map<T.Material, Bucket>();
  const plants = new Map<
    string,
    { geometry: T.BufferGeometry; material: T.Material; matrices: T.Matrix4[] }
  >();
  const sourceMeshes: T.Mesh[] = [];
  const plainPrints: T.BufferGeometry[] = [];
  let missing = 0;
  asset.scene.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    const object = o.parent && o.parent !== asset.scene ? o.parent : o;
    const owner = object.name || o.name;
    const name = o.material.name;
    sourceMeshes.push(o);
    if (owner.startsWith("BM_Plant_") || owner.startsWith("BM_Tree_")) {
      const material = shared[name];
      if (!material) {
        missing++;
        return;
      }
      const matrix = o.matrixWorld.clone();
      const key = o.geometry.uuid + "/" + region(o.getWorldPosition(look).z);
      const entry = plants.get(key) || {
        geometry: o.geometry,
        material,
        matrices: [] as T.Matrix4[],
      };
      entry.matrices.push(matrix);
      plants.set(key, entry);
      return;
    }
    const inside = INTERIOR.has(owner);
    let next: T.Material | undefined;
    if (owner === "BM_Beams") next = beamMaterial;
    else if (owner === "BM_Portrait") next = canvasMaterial;
    else if (LIGHTMAPPED.has(owner))
      next = (
        owner.startsWith("BM_Signature")
          ? collection
          : inside
            ? interior
            : exterior
      )[name];
    else if (name === "BM_Glass")
      next = owner === "BM_GlazingBridge" ? glassBridge : glassExt;
    else
      next =
        shared[name] ??
        (inside ? metalInt : metalExt)[name as "BM_Bronze" | "BM_Gold"];
    if (!next) {
      missing++;
      return;
    }
    const emissive =
      next === shared.BM_Glow ||
      next === shared.BM_Laylight ||
      next === shared.BM_Warm ||
      next === shared.BM_Diffuser;
    const cast =
      !emissive &&
      next !== glassExt &&
      next !== glassBridge &&
      next !== glassClear &&
      next !== glassWarm &&
      next !== beamMaterial &&
      next !== canvasMaterial &&
      !reflective.has(next as T.MeshStandardMaterial) &&
      owner !== "BM_Flat";
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const attribute of Object.keys(g.attributes))
      if (!["position", "normal", "uv"].includes(attribute))
        g.deleteAttribute(attribute);
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    if (!g.getAttribute("uv"))
      g.setAttribute(
        "uv",
        new T.BufferAttribute(
          new Float32Array(g.getAttribute("position").count * 2),
          2,
        ),
      );
    g.applyMatrix4(o.matrixWorld);
    if (name === "BM_Print") plainPrints.push(g);
    const bucket = buckets.get(next) || {
      list: [],
      cast,
      receive: !emissive && next !== beamMaterial,
      detail: owner === "BM_Flat",
    };
    bucket.list.push(g);
    buckets.set(next, bucket);
  });
  if (missing) {
    release();
    throw Error("Museum asset contract broken: unknown finishes");
  }
  const exhibition = createExhibition({
    view: gallery.view,
    labels: gallery.labels,
    lightMap: lmInterior,
    lightRange: LIGHTMAP.interior.range,
    prints: plainPrints,
    compact,
    anisotropy: Math.min(compact ? 4 : 8, maxAniso),
    signal,
    invalidate: () => schedule(),
    onProgress: (composed, total) => {
      host.dataset.prints = composed + "/" + total;
    },
  });
  extras.push(exhibition);
  scene.add(exhibition.group);
  // The portrait replaces the neutral canvas once it has arrived; until then (or if it never does)
  // the neutral canvas stays, so a missing picture never leaves a hole in the frame. Like the
  // gallery's prints it is fetched on the way to it (past p = 0.8), never at start-up.
  host.dataset.portrait = gallery.portrait ? "waiting" : "none";
  let portraitStarted = false;
  const startPortrait = () => {
    if (portraitStarted || !gallery.portrait) return;
    portraitStarted = true;
    host.dataset.portrait = "loading";
    void loadPortrait({
      portrait: gallery.portrait,
      frame: museum.plan.maker.portrait.size as [number, number],
      compact,
      anisotropy: Math.min(compact ? 4 : 8, maxAniso),
      signal,
    }).then((texture) => {
      if (!texture) {
        host.dataset.portrait = "missing";
        return;
      }
      if (!active) {
        texture.dispose();
        return;
      }
      textures.add(texture);
      canvasMaterial.map = texture;
      canvasMaterial.color.setRGB(
        PORTRAIT_LIGHT[0],
        PORTRAIT_LIGHT[1],
        PORTRAIT_LIGHT[2],
      );
      canvasMaterial.needsUpdate = true;
      host.dataset.portrait = "ready";
      schedule();
    });
  };
  const PORTRAIT_FROM = 0.8;
  const world = new T.Group();
  const floors: T.Mesh[] = [];
  for (const [material, bucket] of buckets) {
    const merged = mergeGeometries(bucket.list, false);
    bucket.list.forEach((g) => g.dispose());
    if (!merged) {
      release();
      throw Error("Architecture batching failed");
    }
    // Only large batches are split by region; small ones would cost more draw calls than they save.
    const parts =
      merged.getAttribute("position").count > 9000 || material === glassExt
        ? splitByRegion(merged)
        : [merged];
    parts.forEach((part, r) => {
      if (!part) return;
      geos.add(part);
      // Glass inside the building reflects the hall, not the court.
      const finish = material === glassExt && r > 0 ? glassInt : material;
      const mesh = new T.Mesh(part, finish);
      mesh.castShadow = bucket.cast;
      mesh.receiveShadow = bucket.receive;
      if (material === beamMaterial) mesh.renderOrder = 2;
      // Floor inlays cannot meaningfully appear in a floor reflection.
      if (bucket.detail) mesh.layers.set(2);
      if (reflective.has(material as T.MeshStandardMaterial)) {
        mesh.layers.set(1);
        floors.push(mesh);
      }
      world.add(mesh);
    });
    if (parts[0] !== merged) merged.dispose();
  }
  for (const { geometry, material, matrices } of plants.values()) {
    const mesh = new T.InstancedMesh(geometry, material, matrices.length);
    // Low planting barely reads in the floor: it is left out of the reflection pass.
    if (material === shared.BM_Grass || material === shared.BM_Shrub)
      mesh.layers.set(2);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);
    extras.push(mesh);
  }
  const plantGeometries = new Set([...plants.values()].map((p) => p.geometry));
  sourceMeshes.forEach((o) => {
    o.removeFromParent();
    if (plantGeometries.has(o.geometry)) return;
    o.geometry.dispose();
    geos.delete(o.geometry);
  });
  scene.add(world);
  if (footing) {
    const material = new T.MeshBasicMaterial({ color: 0x050403, fog: false });
    const mesh = new T.Mesh(footing, material);
    mesh.layers.set(3);
    geos.add(footing);
    mats.add(material);
    scene.add(mesh);
  }

  // ---- Image pipeline: HDR target, bloom on the warm light lines, filmic output, grade.
  const target = new T.WebGLRenderTarget(4, 4, {
    type: T.HalfFloatType,
    samples: compact ? 2 : 4,
  });
  const composer = new EffectComposer(renderer, target),
    bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.14, 0.28, 1.32),
    output = new OutputPass(),
    grade = new ShaderPass(GRADE_SHADER);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(output);
  composer.addPass(grade);
  extras.push(target, composer, bloom, output, grade);

  let current = 0,
    goal = 0,
    /** Journey progress per second (the follow spring's velocity). */
    pace = 0,
    /** The composition whose hold the camera is in (null between compositions). */
    arrivedAt: number | null = 0,
    last = 0,
    frames = 0,
    shift = 0,
    rise = 0,
    stale = true,
    keys = keysFor(isPortrait());
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const cpu: number[] = [],
    intervals: number[] = [];
  const pose: Pose = sample(keys, 0);
  const ahead = new T.Vector3(),
    forward = new T.Vector3();
  let probes: {
    threshold: T.Texture;
    hall: T.Texture;
    gallery: T.Texture;
    maker: T.Texture;
  } | null = null;
  let probeInUse: T.Texture | null = null;
  // Lens shift and rise: the camera stays level (verticals stay vertical), the frame moves.
  function project(x: number, y: number) {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (fixed || Math.abs(x) + Math.abs(y) < 1e-4) camera.clearViewOffset();
    else camera.setViewOffset(w, h, -w * x, -h * y, w, h);
    camera.updateProjectionMatrix();
  }
  function size() {
    const ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.25 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(host.clientWidth, host.clientHeight);
    composer.setPixelRatio(ratio);
    composer.setSize(host.clientWidth, host.clientHeight);
    reflectTarget.setSize(
      Math.max(2, Math.round(host.clientWidth * ratio * reflectScale)),
      Math.max(2, Math.round(host.clientHeight * ratio * reflectScale)),
    );
    camera.aspect = host.clientWidth / host.clientHeight;
    keys = keysFor(isPortrait());
    stale = true;
    // Another frame means another place to stand: the walk simply goes on to it.
    if (walk) walk.goal = walkGoal();
    place(current);
    schedule();
  }
  // ---- Standing before a work: the walk leaves the journey, which waits until it is taken up again.
  let walk: Walk | null = null,
    focused: BayId | null = null,
    framing: ViewMode = "art";
  const turn = new T.Euler(0, 0, 0, "YXZ");
  function journeyStance(p: number): Stance {
    const at = sample(keys, p);
    turn.setFromQuaternion(at.quaternion, "YXZ");
    return {
      x: at.position.x,
      y: at.position.y,
      z: at.position.z,
      yaw: turn.y,
      pitch: turn.x,
      fov: at.fov,
      shift: isPortrait() ? 0 : at.shift,
      rise: at.rise,
    };
  }
  const walkGoal = () =>
    focused
      ? viewpoint(focused, framing, host.clientWidth, host.clientHeight)
      : journeyStance(current);
  function focus(bay: BayId | null, mode: ViewMode = "art") {
    if (!active || fixed || (!bay && !walk)) return;
    hover(null);
    exhibition.attend(null);
    walk ??= createWalk(journeyStance(current));
    focused = bay;
    framing = mode;
    walk.goal = walkGoal();
    void exhibition.read(bay);
    host.dataset.focus = bay ?? "";
    host.dataset.settled = "false";
    schedule();
  }
  // ---- Pointing at a frame or its plate.
  const pointer = new T.Vector2(),
    ray = new T.Vector3();
  let pointing = false,
    hovered: BayId | null = null;
  function under() {
    const depth = -camera.position.z;
    if (walk || depth < 58 || depth > 107) return null;
    ray.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position);
    const { x, y, z } = camera.position;
    return pickBay([x, y, z], [ray.x, ray.y, ray.z], exhibition.occupied);
  }
  function hover(bay: BayId | null) {
    if (hovered === bay) return;
    hovered = bay;
    host.style.cursor = bay ? "pointer" : "";
    host.dataset.hover = bay ?? "";
    exhibition.attend(bay);
    gallery.onHover(bay);
  }
  function locate(e: MouseEvent) {
    const box = host.getBoundingClientRect();
    pointer.set(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      1 - ((e.clientY - box.top) / box.height) * 2,
    );
  }
  function pointerMove(e: PointerEvent) {
    if (e.pointerType === "touch") return;
    locate(e);
    pointing = true;
    hover(under());
  }
  function pointerLeave() {
    pointing = false;
    hover(null);
  }
  function click(e: MouseEvent) {
    locate(e);
    const bay = under();
    if (bay) gallery.onSelect(bay);
  }

  function place(p: number) {
    sample(keys, p, pose);
    const fov = lens > 0 ? lens : (walk?.value.fov ?? pose.fov);
    const offset = walk ? walk.value.shift : isPortrait() ? 0 : pose.shift;
    if (walk) {
      const v = walk.value;
      pose.position.set(v.x, v.y, v.z);
      pose.quaternion.setFromEuler(turn.set(v.pitch, v.yaw, 0));
      pose.rise = v.rise;
    }
    if (fixed) {
      camera.position.set(fixed[0], fixed[1], fixed[2]);
      camera.lookAt(fixed[3], fixed[4], fixed[5]);
    } else {
      camera.position.copy(pose.position);
      camera.quaternion.copy(pose.quaternion);
    }
    if (
      stale ||
      Math.abs(camera.fov - fov) > 1e-4 ||
      Math.abs(shift - offset) > 1e-4 ||
      Math.abs(rise - pose.rise) > 1e-4
    ) {
      camera.fov = fov;
      shift = offset;
      rise = pose.rise;
      stale = false;
      project(offset, rise);
    }
    camera.updateMatrixWorld();
    // Region weights from the visitor's depth along the building's axis.
    const depth = -camera.position.z;
    exhibition.group.visible = depth > 34 && depth < 112;
    const inside = T.MathUtils.smoothstep(depth, -2, 16); // court -> threshold -> hall
    const gallery = T.MathUtils.smoothstep(depth, 58, 68); // hall -> gallery wing
    const maker = T.MathUtils.smoothstep(depth, 103, 110); // gallery -> the Maker
    const sealed = Math.max(gallery, maker);
    forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    ahead.copy(camera.position).addScaledVector(forward, 16);
    fitShadow(ahead);
    sun.intensity = SUN.strength * (1 - sealed);
    fog.color.copy(haze).lerp(hallAir, inside).lerp(deepAir, sealed);
    fog.density = T.MathUtils.lerp(0.0016, 0.0045, inside);
    // Interior reflections come from the probe captured in the part of the building in view.
    if (probes) {
      const probe =
        depth > 107
          ? probes.maker
          : depth > 62.5
            ? probes.gallery
            : depth > 19
              ? probes.hall
              : probes.threshold;
      if (probe !== probeInUse) {
        for (const m of interiorMaterials) m.envMap = probe;
        probeInUse = probe;
      }
    }
    const env = 1 - maker * 0.35;
    for (const m of interiorMaterials)
      m.envMapIntensity = (m.userData.env ?? 0.85) * env;
    // The eye opens as the visitor passes from the court's sun into the building.
    const eye = T.MathUtils.lerp(
      T.MathUtils.lerp(
        1 + 0.15 * T.MathUtils.smoothstep(depth, -24, -8),
        2.2,
        T.MathUtils.smoothstep(depth, -9, 3),
      ),
      1.95,
      T.MathUtils.smoothstep(depth, 6, 16),
    );
    renderer.toneMappingExposure =
      T.MathUtils.lerp(eye, 1.5, gallery) * (1 + maker * 0.25);
    // The hall's stone stays pale under its warm bounce light.
    grade.uniforms.uSaturation.value =
      T.MathUtils.lerp(1.1, 0.88, T.MathUtils.smoothstep(depth, 8, 22)) +
      0.1 * gallery +
      0.1 * maker;
    bloom.strength = T.MathUtils.lerp(0.14, 0.08, inside) + maker * 0.05;
    bloom.radius = T.MathUtils.lerp(0.3, 0.45, inside);
    bloom.threshold = T.MathUtils.lerp(1.15, 0.95, inside);
  }
  function draw(now: number) {
    raf = 0;
    if (!active) return;
    const elapsed = last ? (now - last) / 1000 : 0.016,
      dt = Math.min(elapsed, 0.05);
    if (last && intervals.length < 1000) intervals.push(now - last);
    last = now;
    let walking = false;
    if (walk) {
      // The walk integrates exactly, so a slow frame may take a long step.
      walking = !walk.step(Math.min(elapsed, 0.12), motion.matches);
      // Back in the corridor, exactly where it was left: the journey goes on.
      if (!walking && !focused) {
        walk = null;
        exhibition.rest();
      }
    } else if (motion.matches) {
      current = goal;
      pace = 0;
    } else {
      // A critically damped spring: it starts gently, never overshoots, and an interruption keeps
      // its momentum. Its speed is capped, so a long scroll becomes a measured flight.
      const offset = current - goal,
        drive = pace + FOLLOW * offset,
        decay = Math.exp(-FOLLOW * dt);
      pace = T.MathUtils.clamp(
        (pace - FOLLOW * drive * dt) * decay,
        -MAX_PACE,
        MAX_PACE,
      );
      const next = goal + (offset + drive * dt) * decay;
      // The cap holds the camera back; it never lets it move further than the spring would.
      current =
        Math.abs(next - current) > MAX_PACE * dt
          ? current + Math.sign(next - current) * MAX_PACE * dt
          : next;
      if (Math.abs(current - goal) < 0.00005 && Math.abs(pace) < 0.002) {
        current = goal;
        pace = 0;
      }
    }
    place(current);
    // Compose the prints on the way to the gallery, not before.
    if (current > LOAD_FROM || goal > LOAD_FROM) void exhibition.load();
    if (pointing && !walk) hover(under());
    const fading = exhibition.update(dt, motion.matches);
    const travelling = !walk && current !== goal;
    const moving = walking || fading || travelling;
    host.dataset.settled = String(!walking);
    // The page's words wait for the camera: they settle once it has eased into a composition.
    if (!walk) {
      const at = beatAt(current);
      const arrived = distanceTo(BEATS[at], current) <= HOLD ? at : null;
      if (arrived !== arrivedAt) {
        arrivedAt = arrived;
        gallery.onArrive?.(arrived);
      }
    }
    host.dataset.arrived = arrivedAt === null ? "" : String(arrivedAt);
    const time = performance.now();
    renderer.info.reset();
    renderReflection();
    composer.render();
    cpu.push(performance.now() - time);
    if (cpu.length > 120) cpu.shift();
    host.dataset.progress = current.toFixed(5);
    host.dataset.metrics = JSON.stringify({
      frames: ++frames,
      p: current,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      glbBytes: bytes.byteLength,
      camera: camera.position.toArray().map((v) => Number(v.toFixed(2))),
      view: camera.matrixWorld.elements.map((v) => Number(v.toFixed(6))),
      focus: focused,
      segment: pose.segment,
      readyMs: ready,
      compileMs,
      dpr: renderer.getPixelRatio(),
      maxCPUms: Math.max(...cpu),
      intervals,
    });
    if (moving) schedule();
    else last = 0;
  }
  function schedule() {
    if (active && ready && !raf && !document.hidden)
      raf = requestAnimationFrame(draw);
  }
  function dispose() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    removeEventListener("resize", size);
    document.removeEventListener("visibilitychange", visibility);
    canvas.removeEventListener("webglcontextlost", contextLost);
    host.removeEventListener("pointermove", pointerMove);
    host.removeEventListener("pointerleave", pointerLeave);
    host.removeEventListener("click", click);
    host.style.cursor = "";
    signal.removeEventListener("abort", dispose);
    release();
  }
  function contextLost(e: Event) {
    e.preventDefault();
    dispose();
    lost();
  }
  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else schedule();
  }
  let ready = 0,
    compileMs = 0;
  try {
    host.appendChild(canvas);
    size();
    place(0);
    const c = performance.now();
    // Programs depend on what they draw to: compile for the HDR target, not for the screen.
    renderer.setRenderTarget(target);
    const compiled = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    await compiled;
    compileMs = performance.now() - c;
    signal.throwIfAborted();
    // Reflections of the real building, captured once from inside each part of it. Probe cameras see
    // layer 0 only, so the floors join that layer for the capture, polished as at arrival.
    renderReflection();
    const capture = new T.PMREMGenerator(renderer);
    floors.forEach((m) => m.layers.enable(0));
    const probe = (position: T.Vector3, far: number, size = 256) => {
      fitShadow(position);
      const rt = capture.fromScene(scene, 0, 0.3, far, { position, size });
      extras.push(rt);
      return rt.texture;
    };
    sun.intensity = SUN.strength;
    const court = probe(COURT, 1400),
      pane = compact ? 256 : 512,
      bridge = probe(BRIDGE, 1400, pane),
      wing = probe(WING, 1400, pane),
      threshold = probe(new T.Vector3(0, 2, -10), 400),
      hall = probe(HALL, 400);
    sun.intensity = 0;
    const gallery = probe(new T.Vector3(9, 3, -86), 200),
      maker = probe(new T.Vector3(9, 3, -116), 100);
    capture.dispose();
    floors.forEach((m) => m.layers.set(1));
    probes = { threshold, hall, gallery, maker };
    for (const m of exteriorMaterials) m.envMap = court;
    glassExt.envMap = wing;
    glassBridge.envMap = bridge;
    place(current);
    ready = performance.now() - start;
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", contextLost);
    host.addEventListener("pointermove", pointerMove);
    host.addEventListener("pointerleave", pointerLeave);
    host.addEventListener("click", click);
    signal.addEventListener("abort", dispose, { once: true });
    draw(performance.now());
    return {
      seek(p) {
        goal = T.MathUtils.clamp(Number.isFinite(p) ? p : 0, 0, 1);
        if (motion.matches) goal = snapToBeat(goal);
        if (goal >= PORTRAIT_FROM) startPortrait();
        schedule();
      },
      jump(p) {
        goal = current = T.MathUtils.clamp(Number.isFinite(p) ? p : 0, 0, 1);
        pace = 0;
        if (goal >= PORTRAIT_FROM) startPortrait();
        schedule();
      },
      focus,
      attend: (bay) => {
        if (!walk) exhibition.attend(bay);
      },
      dispose,
    };
  } catch (e) {
    dispose();
    throw e;
  }
}
