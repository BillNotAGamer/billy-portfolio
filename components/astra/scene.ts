import * as T from "three";
import { createEclipse, loadEclipse } from "./eclipse";
import { LEGACY_GALLERY, createGallery, loadGallery } from "./gallery";
import gal from "@/assets-source/shadow-gallery/shadow-gallery.json";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import journey from "@/assets-source/astra/journey.json";
import court from "@/assets-source/astra/light-court.json";
export type Handle = {
  seek: (p: number) => void;
  interact: (i: number, on: boolean) => void;
  dispose: () => void;
};
const { positions, targets, stops, portrait } = journey;
// Narrow viewports use their own opening keys (journey.portrait) and rejoin the shared path after them.
const isPortrait = () => innerWidth < portrait.maxWidth;
const key = (list: number[][], own: number[][], i: number) =>
  isPortrait() && i < own.length ? own[i] : list[i];
const ASSET = "/museum/astra/light-court.glb";
const LIGHTMAP = "/museum/astra/" + court.lightmap.file;

// Original tileable mineral detail: R veining, G pores, B grain. Generated, not downloaded.
function mineralDetail() {
  const n = 512,
    data = new Uint8Array(n * n * 4);
  let seed = 90317;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const lattice = (w: number, h: number) => {
    const g = new Float32Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = rand();
    return { g, w, h };
  };
  const sample = (l: ReturnType<typeof lattice>, u: number, v: number) => {
    const x = u * l.w,
      y = v * l.h,
      x0 = Math.floor(x),
      y0 = Math.floor(y);
    let fx = x - x0,
      fy = y - y0;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const at = (i: number, j: number) => l.g[(j % l.h) * l.w + (i % l.w)];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx,
      b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return a + (b - a) * fy;
  };
  const veinA = lattice(3, 40),
    veinB = lattice(7, 110),
    cloud = lattice(5, 5),
    warp = lattice(6, 6),
    pore = lattice(70, 190);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = j / n,
        w = (sample(warp, u, v) - 0.5) * 0.05;
      const tone =
        0.5 * sample(veinA, u, v + w) +
        0.3 * sample(veinB, u, v + w * 0.6) +
        0.2 * sample(cloud, u, v);
      const p = sample(pore, u, v + w);
      const k = (j * n + i) * 4;
      data[k] = Math.max(0, Math.min(255, (tone - 0.5) * 2.2 * 255 + 128));
      data[k + 1] = Math.max(0, Math.min(255, (p - 0.8) * 9 * 255));
      data[k + 2] = 96 + rand() * 159;
      data[k + 3] = 255;
    }
  const t = new T.DataTexture(data, n, n, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

const MINERAL_PARS = /* glsl */ `
uniform sampler2D lcDetail;
uniform vec4 lcWall;  // panel width, panel height, bump metres, pore strength
uniform vec4 lcFloor; // paver width, paver depth, bond, joint strength
uniform vec4 lcLook;  // vein contrast, tone spread, gloss from veins, detail scale
varying vec3 vLcPos;
varying vec3 vLcNrm;
float lcHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 lcPlane(vec2 p, vec2 size, float bond, out float tone) {
  vec2 q = p / size;
  float row = floor(q.y);
  q.x += bond * (0.5 * mod(row, 2.0) + lcHash(vec2(row, 7.0)) * 0.37);
  vec2 id = floor(q), f = fract(q);
  vec2 dd = min(f, 1.0 - f) * size;
  float d = min(dd.x, dd.y);
  float aa = fwidth(d) + 1e-4;
  float line = (1.0 - smoothstep(0.005, 0.005 + aa, d)) * clamp(0.014 / aa, 0.0, 1.0);
  tone = lcHash(id);
  vec4 t = texture2D(lcDetail, p * lcLook.w + vec2(tone * 13.7, tone * 5.3));
  return vec4(t.rgb, line);
}
`;
const MINERAL_MAP = /* glsl */ `
vec3 lcN = normalize(vLcNrm);
vec3 lcW = pow(abs(lcN), vec3(8.0));
lcW /= lcW.x + lcW.y + lcW.z;
float lcTx, lcTy, lcTz;
vec4 lcSx = lcPlane(vLcPos.zy, lcWall.xy, 1.0, lcTx);
vec4 lcSz = lcPlane(vLcPos.xy, lcWall.xy, 1.0, lcTz);
vec4 lcSy = lcPlane(vLcPos.xz, lcFloor.xy, lcFloor.z, lcTy);
vec4 lcS = lcSx * lcW.x + lcSy * lcW.y + lcSz * lcW.z;
float lcTone = lcTx * lcW.x + lcTy * lcW.y + lcTz * lcW.z;
float lcMacro = texture2D(lcDetail, vLcPos.xz * 0.023 + vLcPos.y * 0.031).r;
float lcJoint = lcS.a * lcFloor.w;
vec3 lcCol = diffuseColor.rgb;
lcCol *= 1.0 + (lcTone - 0.5) * lcLook.y;
lcCol *= 1.0 + (lcS.r - 0.5) * lcLook.x;
lcCol *= 0.9 + 0.2 * lcMacro;
lcCol = mix(lcCol, lcCol * vec3(0.5, 0.44, 0.4), lcS.g * lcWall.w);
lcCol *= 1.0 - 0.6 * lcJoint;
diffuseColor.rgb = lcCol;
float lcHeight = lcS.r * 0.4 + lcS.b * 0.3 - lcS.g * 2.0 * lcWall.w - lcJoint * 2.5;
`;
const MINERAL_BUMP = /* glsl */ `
{
  vec3 lcPx = dFdx(-vViewPosition), lcPy = dFdy(-vViewPosition);
  float lcFade = clamp(1.4 - length(vViewPosition) / 70.0, 0.15, 1.0);
  vec2 lcDh = vec2(dFdx(lcHeight), dFdy(lcHeight)) * lcWall.z * lcFade;
  vec3 lcR1 = cross(lcPy, normal), lcR2 = cross(normal, lcPx);
  float lcDet = dot(lcPx, lcR1);
  normal = normalize(abs(lcDet) * normal - sign(lcDet) * (lcDh.x * lcR1 + lcDh.y * lcR2));
}
`;
const NO_IBL_DIFFUSE = T.ShaderChunk.lights_fragment_maps.replace(
  "iblIrradiance += getIBLIrradiance( geometryNormal );",
  "",
);
type Mineral = {
  color: [number, number, number];
  roughness: number;
  wall?: [number, number, number, number];
  floor?: [number, number, number, number];
  look?: [number, number, number, number];
  env?: number;
  metalness?: number;
};
function mineral(
  name: string,
  o: Mineral,
  detail: T.Texture,
  lightMap: T.Texture,
) {
  const m = new T.MeshStandardMaterial({
    name,
    color: new T.Color().setRGB(...o.color),
    roughness: o.roughness,
    metalness: o.metalness ?? 0,
    lightMap,
    lightMapIntensity: court.lightmap.range,
    envMapIntensity: o.env ?? 0.5,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.lcDetail = { value: detail };
    s.uniforms.lcWall = {
      value: new T.Vector4(...(o.wall ?? [2.4, 1.2, 0.004, 0.5])),
    };
    s.uniforms.lcFloor = {
      value: new T.Vector4(...(o.floor ?? [2.4, 1.2, 1, 1])),
    };
    s.uniforms.lcLook = {
      value: new T.Vector4(...(o.look ?? [0.3, 0.2, 0.12, 0.9])),
    };
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vLcPos;\nvarying vec3 vLcNrm;",
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvLcPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvLcNrm = normalize(mat3(modelMatrix) * objectNormal);",
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\n" + MINERAL_PARS)
      .replace("#include <map_fragment>", MINERAL_MAP)
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (lcS.b - 0.5) * 0.22 + lcS.g * 0.3 + lcJoint * 0.4 - (lcS.r - 0.5) * lcLook.z, 0.06, 1.0);",
      )
      .replace(
        "#include <normal_fragment_maps>",
        "#include <normal_fragment_maps>\n" + MINERAL_BUMP,
      )
      .replace("#include <lights_fragment_maps>", NO_IBL_DIFFUSE);
  };
  return m;
}

const SKY_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;
const SKY_FRAGMENT = /* glsl */ `
uniform vec3 uZenith, uMid, uHorizon, uGround, uSun, uSunColor, uAir;
uniform float uFade;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
  col = mix(col, uZenith, smoothstep(0.12, 0.8, h));
  float sd = max(dot(d, normalize(uSun)), 0.0);
  col += uSunColor * (pow(sd, 5.0) * 0.3 + pow(sd, 48.0) * 1.2);
  vec2 cp = d.xz / (h + 0.16) * 1.15;
  float c = fbm(cp * vec2(1.0, 1.9) + vec2(2.3, 5.1));
  c = smoothstep(0.5, 0.78, c) * smoothstep(0.03, 0.3, h);
  vec3 cloud = mix(uHorizon * 1.05, vec3(1.35, 1.12, 0.95), smoothstep(0.0, 0.5, h));
  col = mix(col, cloud, c * 0.62);
  col = mix(col, uGround, smoothstep(0.0, -0.06, h));
  // Inside the Eclipse the sky dissolves into the interior air instead of switching off.
  if (uFade < 1.0) col = mix(uAir, col, uFade);
  gl_FragColor = vec4(col, 1.0);
}`;

export async function mount(
  host: HTMLElement,
  signal: AbortSignal,
  lost: () => void,
): Promise<Handle> {
  const start = performance.now(),
    canvas = document.createElement("canvas"),
    gl = canvas.getContext("webgl2", {
      antialias: false,
      powerPreference: "high-performance",
    });
  if (!gl) throw Error("WebGL unavailable");
  const compact = innerWidth < 800;
  const view = new URLSearchParams(location.search)
    .get("lcview")
    ?.split(",")
    .map(Number);
  const fixed = view?.length === 6 && view.every(Number.isFinite) ? view : null;
  // Diagnostic lens override for the debug camera only (?lcview=...&lcfov=...).
  const lens = fixed
    ? Number(new URLSearchParams(location.search).get("lcfov"))
    : 0;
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
  const haze = new T.Color().setRGB(
      court.sky.horizon[0] * 0.9,
      court.sky.horizon[1] * 0.9,
      court.sky.horizon[2] * 0.9,
    ),
    night = new T.Color("#141b1b"),
    air = haze.clone();
  scene.background = air;
  const fog = new T.FogExp2(air, 0.0032);
  const hallAir = new T.Color().setRGB(
      ...(gal.runtime.fog.color as [number, number, number]),
    ),
    hallFog = gal.runtime.fog.range;
  scene.fog = fog;
  const camera = new T.PerspectiveCamera(48, 1, 0.3, 1400);
  const sunDir = new T.Vector3().fromArray(court.sun.direction).normalize();
  const skyMaterial = new T.ShaderMaterial({
    uniforms: {
      uZenith: { value: new T.Vector3().fromArray(court.sky.zenith) },
      uMid: { value: new T.Vector3().fromArray(court.sky.mid) },
      uHorizon: { value: new T.Vector3().fromArray(court.sky.horizon) },
      uGround: { value: new T.Vector3().fromArray(court.sky.ground) },
      uSun: { value: sunDir },
      uSunColor: { value: new T.Vector3().fromArray(court.sun.color) },
      uAir: { value: new T.Vector3() },
      uFade: { value: 1 },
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
  // Reflection environment: the same sky over a warm mineral ground.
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
  const pmrem = new T.PMREMGenerator(renderer),
    environment = pmrem.fromScene(envScene, 0, 0.1, 2000);
  pmrem.dispose();
  extras.push(environment);
  scene.environment = environment.texture;
  scene.add(sky);
  const sun = new T.DirectionalLight(
    new T.Color().setRGB(
      court.sun.color[0],
      court.sun.color[1],
      court.sun.color[2],
    ),
    court.sun.strength,
  );
  const focus = new T.Vector3(-4, 0, 28);
  sun.position.copy(focus).addScaledVector(sunDir, 150);
  sun.target.position.copy(focus);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact ? 2048 : 4096);
  // Fit the shadow frustum to the whole site so the gallery roof also shades its interior.
  {
    const shadowCamera = sun.shadow.camera,
      fit = new T.Box3(),
      corner = new T.Vector3();
    shadowCamera.position.copy(sun.position);
    shadowCamera.lookAt(focus);
    shadowCamera.updateMatrixWorld();
    const inverse = shadowCamera.matrixWorld.clone().invert();
    for (const x of [-74, 34])
      for (const y of [0, 42])
        for (const z of [-78, 80])
          fit.expandByPoint(corner.set(x, y, z).applyMatrix4(inverse));
    Object.assign(shadowCamera, {
      left: fit.min.x,
      right: fit.max.x,
      bottom: fit.min.y,
      top: fit.max.y,
      near: Math.max(1, -fit.max.z - 5),
      far: -fit.min.z + 5,
    });
  }
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 2.2;
  scene.add(sun, sun.target);
  extras.push({ dispose: () => sun.shadow.dispose() });
  const hemi = new T.HemisphereLight("#dce7eb", "#82705b", 0.12);
  scene.add(hemi);
  const galleryLights: T.PointLight[] = [];
  for (const [x, y, z] of [
    [-8, 8, -29],
    [7, 8, -41],
    [-7, 8, -52],
    [0, 8, -66],
  ]) {
    const l = new T.PointLight("#ffe2b7", 180, 23, 2);
    l.position.set(x, y, z);
    scene.add(l);
    galleryLights.push(l);
  }
  let active = true,
    raf = 0;
  function release() {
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
  let lightMap: T.Texture;
  let eclipseAsset: Awaited<ReturnType<typeof loadEclipse>>;
  let galleryAsset: Awaited<ReturnType<typeof loadGallery>>;
  try {
    const [response, lm, ecl, sg] = await Promise.all([
      fetch(ASSET, { signal }),
      new T.TextureLoader().loadAsync(LIGHTMAP),
      loadEclipse(signal),
      loadGallery(signal),
    ]);
    lightMap = lm;
    textures.add(lightMap);
    eclipseAsset = ecl;
    textures.add(ecl.daylight);
    textures.add(ecl.light);
    galleryAsset = sg;
    textures.add(sg.daylight);
    textures.add(sg.light);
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
  lightMap.flipY = false;
  lightMap.colorSpace = T.SRGBColorSpace;
  lightMap.channel = 0;
  lightMap.anisotropy = 4;
  const detail = mineralDetail();
  detail.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  textures.add(detail);
  scene.add(asset.scene);

  // ---- The Light Court material library (exterior). Astra's interior keeps its own.
  const M = (name: string, o: Mineral) => mineral(name, o, detail, lightMap);
  const leafSource = [...mats].find((m) => m.name === "LC_Leaf") as
    T.MeshStandardMaterial | undefined;
  const glass = new T.MeshPhysicalMaterial({
    name: "LC_Glass",
    color: new T.Color().setRGB(0.035, 0.048, 0.048),
    roughness: 0.035,
    metalness: 0,
    ior: 1.56,
    clearcoat: 0.75,
    clearcoatRoughness: 0.035,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: T.DoubleSide,
    envMapIntensity: 1.45,
  });
  glass.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float lcNdotV = clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0);
float lcFresnel = pow(1.0 - lcNdotV, 2.8);
diffuseColor.a = mix(diffuseColor.a, 0.9, lcFresnel);
vec3 lcSpec = totalSpecular + (clearcoatSpecularDirect + clearcoatSpecularIndirect) * material.clearcoat;
outgoingLight = totalDiffuse + lcSpec / max(diffuseColor.a, 0.32);
#include <opaque_fragment>`,
    );
  };
  const library: Record<string, T.Material> = {
    LC_Stone: M("LC_Stone", {
      color: [0.66, 0.52, 0.36],
      roughness: 0.74,
      look: [0.3, 0.24, 0.12, 0.9],
    }),
    LC_Paving: M("LC_Paving", {
      color: [0.33, 0.275, 0.21],
      roughness: 0.36,
      wall: [2.4, 1.2, 0.0025, 0.25],
      floor: [2.4, 1.2, 1, 0.55],
      look: [0.2, 0.16, 0.2, 0.7],
      env: 0.55,
    }),
    LC_Oxide: M("LC_Oxide", {
      color: [0.44, 0.07, 0.025],
      roughness: 0.5,
      wall: [1.6, 3.2, 0.003, 0.3],
      look: [0.22, 0.22, 0.3, 1.1],
      metalness: 0.15,
    }),
    LC_Interior: M("LC_Interior", {
      color: [0.66, 0.54, 0.4],
      roughness: 0.8,
      wall: [3.6, 4.6, 0.001, 0.1],
      floor: [400, 400, 0, 0],
      look: [0.12, 0.08, 0, 0.3],
      env: 0.2,
    }),
    LC_InteriorFloor: M("LC_InteriorFloor", {
      color: [0.2, 0.165, 0.13],
      roughness: 0.35,
      floor: [1.2, 1.2, 0, 0.6],
      look: [0.2, 0.1, 0.1, 0.4],
      env: 0.6,
    }),
    LC_Gravel: M("LC_Gravel", {
      color: [0.36, 0.31, 0.25],
      roughness: 0.95,
      wall: [400, 400, 0.02, 1],
      floor: [400, 400, 0, 0],
      look: [0.5, 0, 0, 3.1],
      env: 0.1,
    }),
    LC_Boulder: M("LC_Boulder", {
      color: [0.56, 0.48, 0.38],
      roughness: 0.88,
      wall: [400, 400, 0.012, 0.9],
      floor: [400, 400, 0, 0],
      look: [0.55, 0, 0, 0.7],
      env: 0.2,
    }),
    LC_Lawn: M("LC_Lawn", {
      color: [0.14, 0.15, 0.06],
      roughness: 1,
      wall: [400, 400, 0.01, 0.4],
      floor: [400, 400, 0, 0],
      look: [0.6, 0, 0, 2.3],
      env: 0.1,
    }),
    LC_Bronze: new T.MeshStandardMaterial({
      name: "LC_Bronze",
      color: new T.Color().setRGB(0.16, 0.11, 0.07),
      metalness: 0.82,
      roughness: 0.4,
      envMapIntensity: 0.85,
    }),
    LC_Inlay: new T.MeshStandardMaterial({
      name: "LC_Inlay",
      color: new T.Color().setRGB(0.72, 0.5, 0.26),
      metalness: 1,
      roughness: 0.3,
      envMapIntensity: 1,
    }),
    LC_Glow: new T.MeshBasicMaterial({
      name: "LC_Glow",
      color: new T.Color().setRGB(2.15, 0.96, 0.28),
      fog: false,
    }),
    LC_Glass: glass,
    LC_Bark: new T.MeshStandardMaterial({
      name: "LC_Bark",
      color: new T.Color().setRGB(0.085, 0.062, 0.045),
      roughness: 0.92,
      envMapIntensity: 0.35,
    }),
    LC_Leaf: new T.MeshStandardMaterial({
      name: "LC_Leaf",
      map: leafSource?.map ?? null,
      emissiveMap: leafSource?.map ?? null,
      emissive: new T.Color().setRGB(0.1, 0.075, 0.02),
      color: new T.Color().setRGB(1, 0.95, 0.8),
      alphaTest: 0.42,
      side: T.DoubleSide,
      roughness: 0.62,
      envMapIntensity: 0.45,
    }),
    LC_Grass: new T.MeshStandardMaterial({
      name: "LC_Grass",
      color: new T.Color().setRGB(0.56, 0.46, 0.2),
      emissive: new T.Color().setRGB(0.06, 0.045, 0.012),
      side: T.DoubleSide,
      roughness: 0.8,
      envMapIntensity: 0.4,
    }),
  };
  Object.values(library).forEach((m) => mats.add(m));
  const unlit = new Set<T.Material>([library.LC_Glow, glass, library.LC_Inlay]);
  const legacyGlass = new T.MeshPhysicalMaterial({
    name: "Architectural_glass",
    color: 0x99aaa3,
    metalness: 0.12,
    roughness: 0.12,
    clearcoat: 1,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: T.DoubleSide,
    envMapIntensity: 0.045,
  });
  mats.add(legacyGlass);
  // Original small mineral grain for Astra's interior stone.
  const data = new Uint8Array(128 * 128 * 4);
  let seed = 73;
  for (let i = 0; i < 128 * 128; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = 210 + (seed % 35);
    data.set([v, v, v, 255], i * 4);
  }
  const grain = new T.DataTexture(data, 128, 128, T.RGBAFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(12, 12);
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  textures.add(grain);
  const changes: { o: T.Object3D; p: T.Vector3 }[][] = [[], [], []];
  asset.scene.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    const next = library[o.material.name];
    if (next) {
      o.material = next;
      o.castShadow = !unlit.has(next);
      o.receiveShadow = next !== library.LC_Glow;
      return;
    }
    o.castShadow = true;
    o.receiveShadow = true;
    const m = o.material;
    if (m.name === "Glass") {
      o.material = legacyGlass;
      o.castShadow = false;
    } else if (m instanceof T.MeshStandardMaterial) {
      // Interior materials were authored against a very low environment level.
      m.envMapIntensity = 0.035;
      if (m.name === "Travertine") m.color.set("#c6b9a4");
      if (m.name === "Limestone") m.color.set("#a69c84");
      if (m.name === "Travertine" || m.name === "Limestone") {
        m.bumpMap = grain;
        m.bumpScale = 0.008;
        m.roughness = 0.72;
        m.needsUpdate = true;
      }
    }
  });
  for (const [i, n] of [
    "Exhibit_Freight",
    "Exhibit_Hospitality",
    "Exhibit_Portal",
  ].entries()) {
    const g = asset.scene.getObjectByName(n);
    g?.children.forEach((o) => changes[i].push({ o, p: o.position.clone() }));
  }
  // Batch immobile architecture by material; exhibit children retain individual transforms.
  // Astra's legacy gallery blockout is batched apart: it stays only for the one exterior
  // reflection capture (so the approved court probe is unchanged), then the Shadow Gallery
  // replaces it.
  asset.scene.updateMatrixWorld(true);
  type Bucket = { list: T.BufferGeometry[]; cast: boolean; receive: boolean };
  const buckets = new Map<T.Material, Bucket>(),
    legacyBuckets = new Map<T.Material, Bucket>();
  const staticMeshes: T.Mesh[] = [];
  asset.scene.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    let parent: T.Object3D | null = o,
      legacy = false;
    while (parent) {
      if (parent.name.startsWith("Exhibit_")) return;
      legacy ||= LEGACY_GALLERY.test(parent.name);
      parent = parent.parent;
    }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const name of Object.keys(g.attributes))
      if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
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
    const target = legacy ? legacyBuckets : buckets;
    const bucket = target.get(o.material) || {
      list: [],
      cast: o.castShadow,
      receive: o.receiveShadow,
    };
    bucket.list.push(g);
    target.set(o.material, bucket);
    staticMeshes.push(o);
  });
  const legacyGallery = new T.Group();
  for (const [into, map] of [
    [scene, buckets],
    [legacyGallery, legacyBuckets],
  ] as const)
    for (const [material, bucket] of map) {
      const merged = mergeGeometries(bucket.list, false);
      if (!merged) {
        release();
        throw Error("Architecture batching failed");
      }
      geos.add(merged);
      const mesh = new T.Mesh(merged, material);
      mesh.castShadow = bucket.cast;
      mesh.receiveShadow = bucket.receive;
      into.add(mesh);
      bucket.list.forEach((g) => g.dispose());
    }
  scene.add(legacyGallery);
  staticMeshes.forEach((o) => o.removeFromParent());

  // The Shadow Gallery takes no direct sun: an unseen lid shades its skylight slot.
  const lidGeometry = new T.BoxGeometry(13, 0.2, 60),
    lidMaterial = new T.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
    }),
    lid = new T.Mesh(lidGeometry, lidMaterial);
  lid.position.set(0, 13.4, -43);
  lid.castShadow = true;
  scene.add(lid);
  geos.add(lidGeometry);
  mats.add(lidMaterial);

  // A chapter asset that breaks its contract (e.g. a stale GLB with unknown materials) throws
  // here, after the context exists: release it before failing over to the fallback.
  const built = <R>(make: () => R) => {
    try {
      return make();
    } catch (error) {
      release();
      throw error;
    }
  };
  // ---- The Eclipse: a baked mineral room inside the passage, lit by its own lightmaps.
  const eclipse = built(() =>
    createEclipse(eclipseAsset, (name, o) =>
      mineral(name, o, detail, eclipseAsset.daylight),
    ),
  );
  eclipse.materials.forEach((m) => mats.add(m));
  eclipse.geometry.forEach((g) => geos.add(g));
  scene.add(eclipse.group);

  // ---- The Shadow Gallery: a baked hall that replaces Astra's blockout around the exhibits.
  const gallery = built(() =>
    createGallery(galleryAsset, (name, o) =>
      mineral(name, o, detail, galleryAsset.daylight),
    ),
  );
  gallery.materials.forEach((m) => mats.add(m));
  gallery.geometry.forEach((g) => geos.add(g));
  scene.add(gallery.group);

  // ---- Image pipeline: HDR target, bloom on the warm light lines, filmic output.
  const target = new T.WebGLRenderTarget(4, 4, {
    type: T.HalfFloatType,
    samples: compact ? 2 : 4,
  });
  const composer = new EffectComposer(renderer, target),
    bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.14, 0.28, 1.32),
    output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(output);
  extras.push(target, composer, bloom, output);

  let current = 0,
    goal = 0,
    last = 0,
    frames = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const vals = [0, 0, 0],
    wanted = [0, 0, 0];
  const cpu: number[] = [],
    intervals: number[] = [];
  const a = new T.Vector3(),
    b = new T.Vector3(),
    look = new T.Vector3();
  function size() {
    const ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.25 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(host.clientWidth, host.clientHeight);
    composer.setPixelRatio(ratio);
    composer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.fov = lens > 0 ? lens : isPortrait() ? portrait.fov : 48;
    if (fixed) camera.clearViewOffset();
    else
      camera.setViewOffset(
        host.clientWidth,
        host.clientHeight,
        -host.clientWidth * (isPortrait() ? 0 : 0.16),
        0,
        host.clientWidth,
        host.clientHeight,
      );
    camera.updateProjectionMatrix();
    schedule();
  }
  function pose(p: number) {
    let k = 0;
    while (k < stops.length - 2 && p > stops[k + 1]) k++;
    let t = T.MathUtils.clamp((p - stops[k]) / (stops[k + 1] - stops[k]), 0, 1);
    t = t * t * (3 - 2 * t);
    a.fromArray(key(positions, portrait.positions, k));
    b.fromArray(key(positions, portrait.positions, k + 1));
    camera.position.lerpVectors(a, b, t);
    a.fromArray(key(targets, portrait.targets, k));
    b.fromArray(key(targets, portrait.targets, k + 1));
    look.lerpVectors(a, b, t);
    if (isPortrait() && !fixed) {
      const f = (i: number) => portrait.fovs[i] ?? portrait.fov;
      const fov = T.MathUtils.lerp(f(k), f(k + 1), t);
      if (Math.abs(camera.fov - fov) > 1e-4) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
    if (fixed) {
      camera.position.set(fixed[0], fixed[1], fixed[2]);
      look.set(fixed[3], fixed[4], fixed[5]);
    }
    camera.lookAt(look);
    eclipse.update(p);
    gallery.update(p);
    const dark = T.MathUtils.smoothstep(p, 0.25, 0.43);
    air.copy(haze).lerp(night, dark);
    fog.density = 0.0032 + dark * 0.0078;
    // The fog keeps its approved daylight haze through the court and the Eclipse; once the
    // visitor is through the gate (only the hall in view) it deepens to the hall's warm dark.
    fog.color
      .copy(haze)
      .lerp(hallAir, T.MathUtils.smoothstep(p, hallFog[0], hallFog[1]));
    const fade = 1 - T.MathUtils.smoothstep(p, 0.3, 0.4);
    skyMaterial.uniforms.uFade.value = fade;
    skyMaterial.uniforms.uAir.value.set(air.r, air.g, air.b);
    sky.visible = fade > 0;
    hemi.intensity = 0.12 + dark * 0.05;
    // The gallery wakes as the visitor enters; from the court the passage stays dark and warm.
    const inside = T.MathUtils.smoothstep(p, 0.14, 0.32);
    for (const l of galleryLights) l.intensity = 180 * inside;
    sun.intensity = court.sun.strength * (1 - dark) + 0.4 * dark;
    scene.environmentIntensity = 1 - dark * 0.8;
    renderer.toneMappingExposure = (0.62 + dark * 0.36) * eclipse.grade(p);
    bloom.strength = T.MathUtils.lerp(0.14, 0.08, dark);
    bloom.radius = T.MathUtils.lerp(0.28, 0.5, dark);
    bloom.threshold = T.MathUtils.lerp(1.32, 1.05, dark);
  }
  function draw(now: number) {
    raf = 0;
    if (!active) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    if (last && intervals.length < 1000) intervals.push(now - last);
    last = now;
    current = motion.matches
      ? goal
      : T.MathUtils.lerp(current, goal, 1 - Math.exp(-dt * 9));
    if (Math.abs(current - goal) < 0.0001) current = goal;
    pose(current);
    let moving = current !== goal;
    vals.forEach((v, i) => {
      vals[i] = motion.matches
        ? wanted[i]
        : T.MathUtils.lerp(v, wanted[i], 1 - Math.exp(-dt * 8));
      if (Math.abs(vals[i] - wanted[i]) < 0.001) vals[i] = wanted[i];
      moving ||= vals[i] !== wanted[i];
      changes[i].forEach(({ o, p }, j) => {
        o.position.copy(p);
        if (i === 0) o.position.z += j * vals[i] * 0.55;
        else if (i === 1) o.position.x += (j ? 1 : -1) * vals[i] * 0.7;
        else o.position.x += (j < 8 ? -1 : 1) * vals[i] * 0.7;
      });
    });
    const time = performance.now();
    renderer.info.reset();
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
      eclipseBytes: eclipseAsset.bytes,
      galleryBytes: galleryAsset.bytes,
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
    if (active && !raf && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function dispose() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    removeEventListener("resize", size);
    document.removeEventListener("visibilitychange", visibility);
    canvas.removeEventListener("webglcontextlost", contextLost);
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
    pose(0);
    const c = performance.now();
    await renderer.compileAsync(scene, camera);
    compileMs = performance.now() - c;
    signal.throwIfAborted();
    // Reflections of the real court: capture the lit scene once from inside it. The probe
    // records the exterior only, so the interior Eclipse room and Shadow Gallery are left out of
    // this one capture, which therefore matches the approved P2A probe exactly.
    eclipse.group.visible = false;
    gallery.group.visible = false;
    const capture = new T.PMREMGenerator(renderer),
      court3d = capture.fromScene(scene, 0, 0.5, 1400, {
        position: new T.Vector3(-3, 5, 24),
      });
    eclipse.group.visible = true;
    gallery.group.visible = true;
    extras.push(court3d);
    scene.environment = court3d.texture;
    // The legacy blockout has served the court probe; the Shadow Gallery replaces it.
    legacyGallery.removeFromParent();
    legacyGallery.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      o.geometry.dispose();
      geos.delete(o.geometry);
    });
    // Reflections of the hall itself, captured once from inside it with its light awake.
    pose(gal.runtime.probeAt);
    const hall = capture.fromScene(scene, 0, 0.3, 200, {
      position: new T.Vector3().fromArray(gal.runtime.probe),
    });
    capture.dispose();
    extras.push(hall);
    gallery.setProbe(hall.texture);
    pose(current);
    ready = performance.now() - start;
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", contextLost);
    signal.addEventListener("abort", dispose, { once: true });
    schedule();
    return {
      seek(p) {
        goal = T.MathUtils.clamp(p, 0, 1);
        if (motion.matches)
          goal = stops.reduce((x, y) =>
            Math.abs(y - goal) < Math.abs(x - goal) ? y : x,
          );
        schedule();
      },
      interact(i, on) {
        wanted[i] = on ? 1 : 0;
        schedule();
      },
      dispose,
    };
  } catch (e) {
    dispose();
    throw e;
  }
}
