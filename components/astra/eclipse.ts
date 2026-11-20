import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import ecl from "@/assets-source/eclipse/eclipse-r1.json";

/**
 * THE ECLIPSE (P2A-R1): a baked mineral room inside the Light Court passage shell.
 * It is always part of the scene. What the visitor sees changes only because the camera moves
 * through it; the one progress-driven element is its own architectural light (layer B and the
 * light lines), which wakes continuously as the visitor approaches, like the gallery lights.
 */
export type EclipseAsset = {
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

// The gate variant served at runtime (assets-source/eclipse/eclipse-r1.json "variant").
const BASE = ecl.runtime.base + ecl.variant + "/";

export async function loadEclipse(signal: AbortSignal): Promise<EclipseAsset> {
  const loader = new T.TextureLoader();
  const [response, daylight, light] = await Promise.all([
    fetch(BASE + "eclipse.glb", { signal }),
    loader.loadAsync(BASE + ecl.lightmap.daylight),
    loader.loadAsync(BASE + ecl.lightmap.light),
  ]);
  if (!response.ok) {
    daylight.dispose();
    light.dispose();
    throw Error("Eclipse unavailable");
  }
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  const gltf = await new GLTFLoader().parseAsync(bytes, "");
  for (const t of [daylight, light]) {
    t.flipY = false;
    t.colorSpace = T.SRGBColorSpace;
    t.channel = 0;
    t.anisotropy = 4;
  }
  return { scene: gltf.scene, daylight, light, bytes: bytes.byteLength };
}

const LINE = "vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;";

export function createEclipse(asset: EclipseAsset, mineral: MakeMineral) {
  const level = { value: 0 };
  const lightGain = ecl.lightmap.lightRange / ecl.lightmap.daylightRange;
  // Second baked layer: the Eclipse's own light, added to the daylight lightmap.
  const layered = <M extends T.MeshStandardMaterial>(m: M, key: string) => {
    const base = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      base.call(m, s, r);
      s.uniforms.ecLight = { value: asset.light };
      s.uniforms.ecLevel = level;
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform sampler2D ecLight;\nuniform float ecLevel;",
        )
        .replace(
          "#include <lights_fragment_maps>",
          T.ShaderChunk.lights_fragment_maps,
        )
        .replace(
          LINE,
          "vec3 lightMapIrradiance = (lightMapTexel.rgb + texture2D( ecLight, vLightMapUv ).rgb * ecLevel) * lightMapIntensity;",
        );
    };
    m.customProgramCacheKey = () => "eclipse-" + key;
    m.shadowSide = T.DoubleSide;
    return m;
  };
  const bronze = new T.MeshStandardMaterial({
    name: "EC_Bronze",
    color: new T.Color().setRGB(0.2, 0.135, 0.08),
    metalness: 0.62,
    roughness: 0.34,
    envMapIntensity: 0.7,
    lightMap: asset.daylight,
    lightMapIntensity: ecl.lightmap.daylightRange,
  });
  const glow = (name: string, c: number[]) =>
    new T.MeshBasicMaterial({
      name,
      color: new T.Color().setRGB(c[0], c[1], c[2]),
      fog: false,
    });
  const materials: Record<string, T.Material> = {
    // Interior limestone: the Light Court's mineral shader at the quiet LC_Interior settings,
    // coursed in 1.2 m bands; the fluted hall has horizontal coursing only.
    EC_Stone: layered(
      mineral("EC_Stone", {
        color: [0.6, 0.52, 0.42],
        roughness: 0.74,
        wall: [2.4, 1.2, 0.002, 0.2],
        floor: [2.4, 1.2, 1, 0.3],
        look: [0.14, 0.1, 0.04, 0.45],
        env: 0.2,
      }),
      "mineral",
    ),
    EC_Shadow: layered(
      mineral("EC_Shadow", {
        color: [0.5, 0.435, 0.355],
        roughness: 0.8,
        wall: [400, 1.2, 0.0015, 0.15],
        floor: [2.4, 1.2, 1, 0.25],
        look: [0.12, 0.08, 0.03, 0.5],
        env: 0.12,
      }),
      "mineral",
    ),
    EC_Floor: layered(
      mineral("EC_Floor", {
        color: [0.27, 0.23, 0.19],
        roughness: 0.4,
        floor: [1.8, 0.9, 1, 0.5],
        look: [0.15, 0.1, 0.16, 0.6],
        env: 0.4,
      }),
      "mineral",
    ),
    EC_Oxide: layered(
      mineral("EC_Oxide", {
        color: [0.44, 0.07, 0.025],
        roughness: 0.5,
        wall: [1.6, 3.2, 0.003, 0.3],
        look: [0.22, 0.22, 0.3, 1.1],
        metalness: 0.15,
      }),
      "mineral",
    ),
    EC_Bronze: layered(bronze, "standard"),
    EC_GlowA: glow("EC_GlowA", ecl.runtime.permanent),
    EC_GlowB: glow("EC_GlowB", ecl.runtime.line),
    EC_Cove: glow("EC_Cove", ecl.runtime.line),
    EC_Corona: glow("EC_Corona", ecl.runtime.corona),
    EC_Graze: glow("EC_Graze", ecl.runtime.line),
  };
  const replaced: T.Material[] = [];
  const geometry: T.BufferGeometry[] = [];
  asset.scene.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    geometry.push(o.geometry);
    replaced.push(o.material);
    const next = materials[o.material.name];
    if (!next) throw Error("Eclipse material missing: " + o.material.name);
    o.material = next;
    const lit = !(next instanceof T.MeshBasicMaterial);
    o.castShadow = lit;
    o.receiveShadow = lit;
  });
  const group = asset.scene;
  group.name = "Eclipse";
  const lines = [
    materials.EC_GlowB,
    materials.EC_Cove,
    materials.EC_Corona,
    materials.EC_Graze,
  ].map((m) => ({
    m: m as T.MeshBasicMaterial,
    on: (m as T.MeshBasicMaterial).color.clone(),
  }));
  const dark = new T.Color().setRGB(0.035, 0.028, 0.022);
  const [w0, w1] = ecl.runtime.wake;
  return {
    group,
    geometry,
    materials: [...Object.values(materials), ...replaced],
    /** Eclipse-owned grading: exposure dips through the umbra and returns exactly to 1 before
     * p 0.26 and after p 0.45, so the Light Court and Gallery frames keep their exposure. */
    grade(p: number) {
      const [a, b, c, d] = ecl.runtime.dip.range;
      const bell =
        T.MathUtils.smoothstep(p, a, b) * (1 - T.MathUtils.smoothstep(p, c, d));
      return 1 - ecl.runtime.dip.depth * bell;
    },
    update(p: number) {
      const wake = T.MathUtils.smoothstep(p, w0, w1);
      level.value = wake * lightGain * ecl.runtime.lightLevel;
      for (const { m, on } of lines) m.color.copy(dark).lerp(on, wake);
    },
  };
}
