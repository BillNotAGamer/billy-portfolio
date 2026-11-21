import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
// Relative (not "@/") so the Vitest lifecycle test can load this module without an alias.
import gal from "../../assets-source/shadow-gallery/shadow-gallery.json";

/**
 * THE SHADOW GALLERY (P2B): a baked mineral hall inside the Light Court's gallery envelope.
 * It is always part of the scene. Like the Eclipse, the only progress-driven element is its own
 * electric light (lightmap layer B and the light lines), which wakes continuously as the visitor
 * enters; the laylight's daylight (layer A) is constant.
 *
 * The architecture takes its diffuse light only from the two baked layers and its reflections
 * only from a local probe of the hall, so the live lights that model the exhibits (and that the
 * approved Eclipse frames depend on) neither double-light nor change it.
 */
export type GalleryAsset = {
  scene: T.Group;
  daylight: T.Texture;
  light: T.Texture;
  bytes: number;
};
type MineralOptions = {
  color: [number, number, number];
  roughness: number;
  wall?: [number, number, number, number];
  floor?: [number, number, number, number];
  look?: [number, number, number, number];
  env?: number;
  metalness?: number;
};
type MakeMineral = (name: string, o: MineralOptions) => T.MeshStandardMaterial;

/** Astra's legacy gallery blockout, superseded by the Shadow Gallery (exhibits and Maker stay). */
export const LEGACY_GALLERY =
  /^(Gallery_|Skylight_baffle|(Freight|Hospitality|Portal)_(plinth|light|top))/;

/** Rejects when the signal aborts; pre-handled so an unused rejection is never reported. */
function aborted(signal: AbortSignal) {
  const p = new Promise<never>((_, reject) => {
    if (signal.aborted) reject(signal.reason);
    else
      signal.addEventListener("abort", () => reject(signal.reason), {
        once: true,
      });
  });
  p.catch(() => {});
  return p;
}

export async function loadGallery(signal: AbortSignal): Promise<GalleryAsset> {
  const loader = new T.TextureLoader();
  const base = gal.runtime.base;
  // TextureLoader cannot be cancelled, so the load settles on abort instead of waiting for it.
  const day = loader.loadAsync(base + gal.lightmap.daylight),
    lit = loader.loadAsync(base + gal.lightmap.light);
  try {
    const [response, daylight, light] = await Promise.race([
      Promise.all([fetch(base + "gallery.glb", { signal }), day, lit]),
      aborted(signal),
    ]);
    if (!response.ok) throw Error("Shadow Gallery unavailable");
    const bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    const gltf = await new GLTFLoader().parseAsync(bytes, "");
    signal.throwIfAborted();
    for (const t of [daylight, light]) {
      t.flipY = false;
      t.colorSpace = T.SRGBColorSpace;
      t.channel = 0;
      t.anisotropy = 4;
    }
    return { scene: gltf.scene, daylight, light, bytes: bytes.byteLength };
  } catch (error) {
    // The scene never registers a failed or abandoned load's lightmaps: release them here,
    // including any that only arrive later.
    for (const t of [day, lit])
      t.then(
        (x) => x.dispose(),
        () => {},
      );
    throw error;
  }
}

const LIGHTMAP =
  "vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;";
const HEMI =
  "irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );";
const DIFFUSE =
  "vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;";
const SPECULAR =
  "vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;";
const BEGIN = T.ShaderChunk.lights_fragment_begin.replace(HEMI, "");
if (BEGIN === T.ShaderChunk.lights_fragment_begin)
  throw Error("Shadow Gallery shader patch out of date");

export function createGallery(asset: GalleryAsset, mineral: MakeMineral) {
  const level = { value: 0 };
  const gain = gal.lightmap.lightRange / gal.lightmap.daylightRange;
  const hallAir = new T.Color().setRGB(
    ...(gal.runtime.fog.color as [number, number, number]),
  );
  const baked: T.MeshStandardMaterial[] = [];
  const bake = <M extends T.MeshStandardMaterial>(m: M, key: string) => {
    const base = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      base.call(m, s, r);
      s.uniforms.sgLight = { value: asset.light };
      s.uniforms.sgLevel = level;
      s.uniforms.sgFog = { value: hallAir };
      const before = s.fragmentShader;
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform sampler2D sgLight;\nuniform float sgLevel;\nuniform vec3 sgFog;",
        )
        .replace("#include <lights_fragment_begin>", BEGIN)
        .replace(
          "#include <lights_fragment_maps>",
          T.ShaderChunk.lights_fragment_maps,
        )
        .replace(
          LIGHTMAP,
          "vec3 lightMapIrradiance = (lightMapTexel.rgb + texture2D( sgLight, vLightMapUv ).rgb * sgLevel) * lightMapIntensity;",
        )
        .replace(DIFFUSE, "vec3 totalDiffuse = reflectedLight.indirectDiffuse;")
        // The hall's surfaces always recede into the hall's own warm-dark air.
        .replace(
          "#include <fog_fragment>",
          T.ShaderChunk.fog_fragment.replace("fogColor", "sgFog"),
        )
        .replace(
          SPECULAR,
          "vec3 totalSpecular = reflectedLight.indirectSpecular;",
        );
      if (
        !/sgLevel\) \* lightMapIntensity/.test(s.fragmentShader) ||
        before === s.fragmentShader
      )
        throw Error("Shadow Gallery shader patch failed: " + m.name);
    };
    m.customProgramCacheKey = () => "gallery-" + key;
    m.shadowSide = T.DoubleSide;
    baked.push(m);
    return m;
  };
  const M = (name: string, o: MineralOptions) =>
    bake(mineral(name, o), "mineral");
  const bronze = bake(
    new T.MeshStandardMaterial({
      name: "SG_Bronze",
      color: new T.Color().setRGB(0.2, 0.135, 0.08),
      metalness: 0.7,
      roughness: 0.32,
      envMapIntensity: 1,
      lightMap: asset.daylight,
      lightMapIntensity: gal.lightmap.daylightRange,
    }),
    "standard",
  );
  const glow = (name: string, c: number[]) =>
    new T.MeshBasicMaterial({
      name,
      color: new T.Color().setRGB(c[0], c[1], c[2]),
      fog: false,
    });
  const run = gal.runtime;
  const materials: Record<string, T.Material> = {
    // Honed dark stone in 1.2 m squares; polished enough to hold the hall's light.
    SG_Floor: M("SG_Floor", {
      color: [0.07, 0.062, 0.054],
      roughness: 0.06,
      wall: [400, 400, 0.0004, 0.1],
      floor: [2.4, 1.2, 1, 0.18],
      look: [0.16, 0.08, 0.2, 0.4],
      // R1: 1.6 -> 1.25; the static hall probe has no parallax, so the lit niche mirrored at
      // full strength read as a glare patch in mid-floor.
      env: 1.25,
    }),
    SG_Wall: M("SG_Wall", {
      color: [0.15, 0.125, 0.1],
      roughness: 0.85,
      wall: [2.87, 1.2, 0.0015, 0.2],
      look: [0.1, 0.06, 0.03, 0.4],
      env: 0.12,
    }),
    SG_Stone: M("SG_Stone", {
      color: [0.42, 0.35, 0.27],
      roughness: 0.72,
      wall: [400, 1.2, 0.002, 0.25],
      floor: [1.8, 0.9, 1, 0.25],
      look: [0.08, 0.06, 0.04, 0.45],
      env: 0.25,
    }),
    SG_Ceiling: M("SG_Ceiling", {
      color: [0.1, 0.088, 0.075],
      roughness: 0.9,
      wall: [400, 400, 0.001, 0.1],
      floor: [400, 400, 0, 0],
      look: [0.12, 0.08, 0, 0.4],
      env: 0.05,
    }),
    // Coursed stone: 1.2 m horizontal joints, quiet tone so the light, not the noise, models it.
    SG_Corona: M("SG_Corona", {
      color: [0.62, 0.52, 0.38],
      roughness: 0.68,
      wall: [400, 1.2, 0.0015, 0.1],
      floor: [400, 400, 0, 0.5],
      look: [0.06, 0.025, 0.05, 0.35],
      env: 0.3,
    }),
    SG_Ivory: M("SG_Ivory", {
      color: [0.66, 0.6, 0.5],
      roughness: 0.5,
      wall: [400, 400, 0.001, 0.15],
      floor: [400, 400, 0, 0],
      look: [0.12, 0.06, 0.12, 0.6],
      env: 0.4,
    }),
    SG_Basalt: M("SG_Basalt", {
      color: [0.06, 0.065, 0.07],
      roughness: 0.28,
      wall: [400, 400, 0.001, 0.1],
      floor: [400, 400, 0, 0],
      look: [0.18, 0.08, 0.2, 0.6],
      env: 1,
    }),
    SG_Dark: M("SG_Dark", {
      color: [0.13, 0.11, 0.09],
      roughness: 0.6,
      wall: [400, 400, 0.001, 0.2],
      floor: [400, 400, 0, 0],
      look: [0.2, 0.1, 0.1, 0.6],
      env: 0.4,
    }),
    SG_Oxide: M("SG_Oxide", {
      color: [0.44, 0.07, 0.025],
      roughness: 0.5,
      wall: [1.6, 3.2, 0.003, 0.3],
      look: [0.22, 0.22, 0.3, 1.1],
      metalness: 0.15,
      env: 0.4,
    }),
    SG_Travertine: M("SG_Travertine", {
      color: [0.56, 0.47, 0.35],
      roughness: 0.75,
      wall: [3.5, 2.25, 0.002, 0.35],
      look: [0.14, 0.08, 0.06, 0.6],
      env: 0.15,
    }),
    SG_Bronze: bronze,
    SG_Roof: new T.MeshStandardMaterial({
      name: "SG_Roof",
      color: new T.Color().setRGB(0.18, 0.15, 0.12),
      roughness: 0.9,
      shadowSide: T.DoubleSide,
    }),
    SG_Laylight: glow("SG_Laylight", run.laylight),
    SG_NicheLight: glow("SG_NicheLight", run.laylight),
    SG_CrownDay: glow("SG_CrownDay", run.laylight),
    SG_Graze: glow("SG_Graze", run.line),
    SG_Line: glow("SG_Line", run.line),
    SG_Ring: glow("SG_Ring", run.line),
    SG_Wash: glow("SG_Wash", run.line),
    SG_Plinth: glow("SG_Plinth", run.line),
    SG_Cool: glow("SG_Cool", run.cool),
    SG_Lens: glow("SG_Lens", run.lens),
    SG_Crown: glow("SG_Crown", run.line),
    SG_Cove: glow("SG_Cove", run.line),
  };
  const replaced: T.Material[] = [];
  const geometry: T.BufferGeometry[] = [];
  asset.scene.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    geometry.push(o.geometry);
    replaced.push(o.material);
    const next = materials[o.material.name];
    if (!next)
      throw Error("Shadow Gallery material missing: " + o.material.name);
    o.material = next;
    // Only the roof casts the sun's shadow (with the protected cladding it keeps the live sun
    // off the exhibits); nothing receives - the hall's light is baked.
    o.castShadow = next === materials.SG_Roof;
    o.receiveShadow = false;
  });
  const group = asset.scene;
  group.name = "ShadowGallery";
  const lines = [
    "SG_Graze",
    "SG_Line",
    "SG_Ring",
    "SG_Wash",
    "SG_Plinth",
    "SG_Cool",
    "SG_Lens",
    "SG_Crown",
    "SG_Cove",
  ].map((n) => {
    const m = materials[n] as T.MeshBasicMaterial;
    return { m, on: m.color.clone() };
  });
  const dark = new T.Color().setRGB(0.03, 0.025, 0.02);
  const [w0, w1] = run.wake;
  return {
    group,
    geometry,
    materials: [...Object.values(materials), ...replaced],
    /** Reflections of the hall itself, captured once from inside it. */
    setProbe(texture: T.Texture) {
      for (const m of baked) {
        m.envMap = texture;
        m.needsUpdate = true;
      }
    },
    update(p: number) {
      // Standby: the hall's electric light never fully sleeps (owner-tunable floor), so the
      // Gallery seen through the gate from the court keeps a faint glow.
      const wake = T.MathUtils.lerp(
        run.standby,
        1,
        T.MathUtils.smoothstep(p, w0, w1),
      );
      level.value = wake * gain * run.lightLevel;
      for (const { m, on } of lines) m.color.copy(dark).lerp(on, wake);
    },
  };
}
