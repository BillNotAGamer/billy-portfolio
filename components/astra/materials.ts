import * as T from "three";

/**
 * The Museum's material library (Phase 02 closure). Surfaces are CC0 scans
 * (assets-source/museum/external/manifest.json), derived by process_assets.py and laid in world
 * metres; author_museum.py renders the Cycles reference from the same files, sizes and tints.
 */
import { CUTOUTS, TEXTURES } from "./assets";
export { CUTOUTS, TEXTURES };
export type SurfaceName = (typeof TEXTURES)[number];
/** Colour (sRGB) and packed relief (R, G: normal; B: roughness) of one scanned surface. */
export type Scan = { color: T.Texture; relief: T.Texture };

const SURFACE_PARS = /* glsl */ `
uniform sampler2D lcColor, lcRelief;
uniform vec4 lcPanel; // width, height, bond, half joint (metres)
uniform vec4 lcLook;  // tiles per metre, relief, tone spread, joint darkness
varying vec3 vLcPos;
varying vec3 vLcNrm;
float lcHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;
// Dominant-axis projection in world metres. Every slab is cut from a different part of the block.
const SURFACE_MAP = /* glsl */ `
vec3 lcA = abs(normalize(vLcNrm));
vec3 lcDx = dFdx(vLcPos), lcDy = dFdy(vLcPos);
vec2 lcUv, lcGx, lcGy;
vec3 lcT = vec3(1.0, 0.0, 0.0), lcB = vec3(0.0, 1.0, 0.0);
float lcSide = 0.0;
if (lcA.y > lcA.x && lcA.y > lcA.z) {
  lcUv = vLcPos.xz; lcGx = lcDx.xz; lcGy = lcDy.xz; lcB = vec3(0.0, 0.0, 1.0); lcSide = 3.0;
} else if (lcA.x > lcA.z) {
  lcUv = vLcPos.zy; lcGx = lcDx.zy; lcGy = lcDy.zy; lcT = vec3(0.0, 0.0, 1.0); lcSide = 7.0;
} else {
  lcUv = vLcPos.xy; lcGx = lcDx.xy; lcGy = lcDy.xy;
}
vec2 lcQ = lcUv / lcPanel.xy;
lcQ.x += lcPanel.z * 0.5 * mod(floor(lcQ.y), 2.0);
vec2 lcF = fract(lcQ);
vec2 lcD = min(lcF, 1.0 - lcF) * lcPanel.xy;
float lcFoot = max(length(lcGx), length(lcGy)) + 1e-5;
float lcJoint = (1.0 - smoothstep(lcPanel.w, lcPanel.w + lcFoot, min(lcD.x, lcD.y))) * clamp(3.0 * lcPanel.w / lcFoot, 0.0, 1.0);
float lcSlab = lcHash(floor(lcQ) + lcSide);
vec2 lcCut = lcUv * lcLook.x + vec2(lcSlab * 7.31, lcSlab * 3.77);
vec3 lcC = textureGrad(lcColor, lcCut, lcGx * lcLook.x, lcGy * lcLook.x).rgb;
vec3 lcR = textureGrad(lcRelief, lcCut, lcGx * lcLook.x, lcGy * lcLook.x).rgb;
diffuseColor.rgb *= lcC * (1.0 + (lcSlab - 0.5) * 2.0 * lcLook.z) * (1.0 - lcLook.w * lcJoint);
`;
const SURFACE_NORMAL = /* glsl */ `
normal = normalize(normal + (viewMatrix * vec4(lcT * (lcR.x * 2.0 - 1.0) + lcB * (lcR.y * 2.0 - 1.0), 0.0)).xyz * lcLook.y);
`;
// Polished floors: the planar reflection (rendered once per frame for the whole floor plane, y=0),
// blurred by roughness through its mip chain and weighted by Fresnel. Joints stay matte.
const REFLECT_PARS = /* glsl */ `
uniform sampler2D lcRefl;
uniform float lcReflStrength;
varying vec4 vLcRefl;
`;
const REFLECT_APPLY = /* glsl */ `
{
  vec2 ruv = vLcRefl.xy / vLcRefl.w + normal.xz * 0.008;
  vec2 e = smoothstep(vec2(0.0), vec2(0.04), ruv) * smoothstep(vec2(1.0), vec2(0.96), ruv);
  float lod = clamp(roughnessFactor * 16.0, 0.0, 6.0);
  vec2 tx = exp2(lod) / vec2(textureSize(lcRefl, 0)) * 0.75;
  vec3 refl = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0);
    refl += min(textureLod(lcRefl, clamp(ruv + o * tx, 0.002, 0.998), lod).rgb, vec3(3.0)) * 0.25;
  }
  float ndv = clamp(dot(nonPerturbedNormal, normalize(vViewPosition)), 0.0, 1.0);
  float fres = 0.045 + 0.955 * pow(1.0 - ndv, 5.0);
  outgoingLight += refl * lcReflStrength * e.x * e.y * fres * (1.0 - 0.8 * lcJoint);
}
`;
// The lightmap carries diffuse sky/bounce light; image-based light only adds reflections.
const NO_IBL_DIFFUSE = T.ShaderChunk.lights_fragment_maps.replace(
  "iblIrradiance += getIBLIrradiance( geometryNormal );",
  "",
);
/** Inside the building, whatever lies beyond the sun's shadow volume is shaded, not sunlit. */
export const SHADED_BEYOND = T.ShaderChunk.shadowmap_pars_fragment.replaceAll(
  "float shadow = 1.0;",
  "float shadow = 0.0;",
);
export type Surface = {
  scan?: SurfaceName;
  /** Metres per texture tile. */
  size?: number;
  tint: [number, number, number];
  /** Multiplies the scanned roughness (absolute without a scan). */
  roughness: number;
  metalness?: number;
  relief?: number;
  /** Slabs: width, height, bond (0 stacked, 1 half), half joint in metres. */
  panel?: [number, number, number, number];
  spread?: number;
  joint?: number;
  env?: number;
  /** Strength of the planar floor reflection (floors at y = 0 only). */
  reflect?: number;
};
export type Reflection = {
  texture: { value: T.Texture | null };
  matrix: { value: T.Matrix4 };
};
export function surface(
  name: string,
  o: Surface,
  scans: Record<SurfaceName, Scan>,
  lightMap: T.Texture,
  range: number,
  reflection: Reflection,
  inside: boolean,
) {
  const m = new T.MeshStandardMaterial({
    name,
    color: new T.Color().setRGB(...o.tint),
    roughness: o.roughness,
    metalness: o.metalness ?? 0,
    lightMap,
    lightMapIntensity: range,
    envMapIntensity: o.env ?? 0.35,
  });
  // Light meets the outer face of every wall and slab: no leaks where they join.
  m.shadowSide = T.FrontSide;
  m.userData.env = o.env ?? 0.35;
  m.userData.reflect = o.reflect ?? 0;
  const scan = o.scan && scans[o.scan];
  m.onBeforeCompile = (s) => {
    const reflect = (o.reflect ?? 0) > 0;
    s.fragmentShader = s.fragmentShader.replace(
      "#include <lights_fragment_maps>",
      NO_IBL_DIFFUSE,
    );
    if (inside)
      s.fragmentShader = s.fragmentShader.replace(
        "#include <shadowmap_pars_fragment>",
        SHADED_BEYOND,
      );
    if (!scan) return;
    s.uniforms.lcColor = { value: scan.color };
    s.uniforms.lcRelief = { value: scan.relief };
    s.uniforms.lcPanel = {
      value: new T.Vector4(...(o.panel ?? [900, 900, 0, 0])),
    };
    s.uniforms.lcLook = {
      value: new T.Vector4(
        1 / (o.size ?? 2.4),
        o.relief ?? 0.8,
        o.spread ?? 0,
        o.joint ?? 0.45,
      ),
    };
    if (reflect) {
      s.uniforms.lcRefl = reflection.texture;
      s.uniforms.lcReflMatrix = reflection.matrix;
      s.uniforms.lcReflStrength = { value: o.reflect };
    }
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vLcPos;\nvarying vec3 vLcNrm;" +
          (reflect
            ? "\nuniform mat4 lcReflMatrix;\nvarying vec4 vLcRefl;"
            : ""),
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvLcPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvLcNrm = normalize(mat3(modelMatrix) * objectNormal);" +
          (reflect
            ? "\nvLcRefl = lcReflMatrix * modelMatrix * vec4(transformed, 1.0);"
            : ""),
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\n" + SURFACE_PARS + (reflect ? REFLECT_PARS : ""),
      )
      .replace("#include <map_fragment>", SURFACE_MAP)
      .replace(
        "#include <roughnessmap_fragment>",
        "float roughnessFactor = clamp(roughness * lcR.z + lcJoint * 0.3, 0.05, 1.0);",
      )
      .replace(
        "#include <normal_fragment_maps>",
        "#include <normal_fragment_maps>\n" + SURFACE_NORMAL,
      );
    if (reflect)
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        REFLECT_APPLY + "\n#include <opaque_fragment>",
      );
  };
  // Separate programs: plain, scanned, scanned and reflective.
  m.customProgramCacheKey = () =>
    (scan ? (o.reflect ? "lc-reflect" : "lc-scan") : "lc-plain") +
    (inside ? "-in" : "");
  return m;
}

const WALL_PANEL: Surface["panel"] = [3, 1.5, 0, 0.004];
/** The palette; author_museum.py holds the same scans, sizes and tints for the Cycles reference. */
export const SURFACES: Record<string, Surface> = {
  // Warm saw-cut limestone in large stacked slabs.
  BM_Stone: {
    scan: "stone",
    size: 2.6,
    tint: [1, 0.95, 0.93],
    roughness: 1,
    relief: 0.9,
    panel: WALL_PANEL,
    spread: 0.05,
    env: 0.18,
  },
  BM_Wall: {
    scan: "stone",
    size: 2.6,
    tint: [0.9, 0.93, 0.95],
    roughness: 0.95,
    relief: 0.6,
    panel: WALL_PANEL,
    spread: 0.05,
    env: 0.1,
  },
  // Court and threshold paving: polished stone laid half-bond, continuous through the mouth.
  BM_Paving: {
    scan: "floor",
    size: 2.4,
    tint: [0.5, 0.43, 0.375],
    roughness: 1,
    relief: 0.15,
    panel: [1.8, 0.9, 1, 0.003],
    spread: 0.06,
    joint: 0.5,
    env: 0,
    reflect: 0.95,
  },
  BM_Floor: {
    scan: "floor",
    size: 2.4,
    tint: [0.62, 0.53, 0.455],
    roughness: 0.7,
    relief: 0.1,
    panel: [2.4, 2.4, 0, 0.0025],
    spread: 0.07,
    joint: 0.5,
    env: 0,
    reflect: 1,
  },
  BM_Oxide: {
    scan: "oxide",
    size: 2.6,
    tint: [1, 1, 1],
    roughness: 1,
    relief: 0.5,
    env: 0.05,
  },
  // Dark architectural bronze soffits, recesses and fields.
  BM_Ceiling: {
    scan: "bronze",
    size: 2.4,
    tint: [1, 1, 1],
    roughness: 1,
    metalness: 0.5,
    relief: 0.06,
    env: 0.22,
  },
  BM_Dark: {
    scan: "floor",
    size: 2.4,
    tint: [0.2, 0.155, 0.12],
    roughness: 2.6,
    relief: 0,
    env: 0.15,
  },
  BM_Gravel: {
    scan: "pebble",
    size: 1.1,
    tint: [1, 1, 1],
    roughness: 1,
    relief: 1,
    env: 0.1,
  },
  BM_Lawn: {
    scan: "lawn",
    size: 1.6,
    tint: [1, 1, 1],
    roughness: 1,
    relief: 1,
    env: 0.1,
  },
  BM_Proxy: { tint: [0.46, 0.41, 0.35], roughness: 0.8, env: 0.2 },
  BM_Print: { tint: [0.45, 0.42, 0.38], roughness: 0.92, env: 0.05 },
};

// ---- The Signature Collection (Phase 03): carved stone and cast bronze.
// Triplanar scans in world metres (no seams on curved leaves), the collection's own light atlas, hall
// reflections projected onto the hall's walls, and the works' presentation lights as highlights on metal.
const SCULPT_PARS = /* glsl */ `
uniform sampler2D lcColor, lcRelief;
uniform vec4 lcLook; // tiles per metre, relief, contrast of the scan, how rough light reaches metal
varying vec3 vLcPos;
varying vec3 vLcNrm;
`;
const SCULPT_MAP = /* glsl */ `
vec3 lcN = normalize(vLcNrm);
vec3 lcW = pow(abs(lcN), vec3(5.0));
lcW /= lcW.x + lcW.y + lcW.z;
vec3 lcP = vLcPos * lcLook.x;
vec3 lcC = texture2D(lcColor, lcP.zy).rgb * lcW.x + texture2D(lcColor, lcP.xz).rgb * lcW.y + texture2D(lcColor, lcP.xy).rgb * lcW.z;
vec3 lcRx = texture2D(lcRelief, lcP.zy).rgb, lcRy = texture2D(lcRelief, lcP.xz).rgb, lcRz = texture2D(lcRelief, lcP.xy).rgb;
float lcRough = mix(textureLod(lcRelief, vec2(0.5), 12.0).z, lcRx.z * lcW.x + lcRy.z * lcW.y + lcRz.z * lcW.z, lcLook.z);
diffuseColor.rgb *= mix(textureLod(lcColor, vec2(0.5), 12.0).rgb, lcC, lcLook.z);
`;
const SCULPT_NORMAL = /* glsl */ `
vec3 lcBend = vec3(0.0, lcRx.y - 0.5, lcRx.x - 0.5) * lcW.x + vec3(lcRy.x - 0.5, 0.0, lcRy.y - 0.5) * lcW.y + vec3(lcRz.x - 0.5, lcRz.y - 0.5, 0.0) * lcW.z;
normal = normalize(normal + (viewMatrix * vec4(lcBend * 2.0 * lcLook.y, 0.0)).xyz);
`;
// Reflections dim where the bake says little light arrives (crevices, the lee of the stone).
const SCULPT_MAPS = NO_IBL_DIFFUSE.replace(
  "radiance += iblRadiance;",
  "radiance += iblRadiance * clamp(dot(lightMapIrradiance, vec3(0.45)), 0.22, 1.0);",
);
const SCULPT_BOX = T.ShaderChunk.envmap_physical_pars_fragment.replace(
  "reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );",
  `reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
vec3 lcFar = max((lcBoxMax - vLcPos) / reflectVec, (lcBoxMin - vLcPos) / reflectVec);
reflectVec = normalize(vLcPos + reflectVec * min(min(lcFar.x, lcFar.y), lcFar.z) - lcBoxEye);`,
);
export type Sculpture = {
  scan?: SurfaceName;
  size?: number;
  tint: [number, number, number];
  roughness: number;
  metal?: boolean;
  relief?: number;
  contrast?: number;
  /** Metal only: how much of the baked light a rough surface returns. */
  lit?: number;
  env: number;
};
export type Room = {
  min: T.Vector3;
  max: T.Vector3;
  eye: T.Vector3;
  /** Presentation lights (museum.json plan.exhibits), three to a work in the order A, B, C: position,
   * direction and cone, colour. */
  lights: { pos: T.Vector3; dir: T.Vector4; color: T.Vector3 }[];
};
export function sculpture(
  name: string,
  o: Sculpture,
  scans: Record<SurfaceName, Scan>,
  lightMap: T.Texture,
  range: number,
  room: Room,
) {
  const m = new T.MeshStandardMaterial({
    name,
    color: new T.Color().setRGB(...o.tint),
    roughness: o.roughness,
    metalness: o.metal ? 1 : 0,
    lightMap,
    lightMapIntensity: range,
    envMapIntensity: o.env,
  });
  m.shadowSide = T.FrontSide;
  m.userData.env = o.env;
  m.userData.reflect = 0;
  const scan = o.scan && scans[o.scan];
  const n = room.lights.length;
  m.onBeforeCompile = (s) => {
    s.uniforms.lcBoxMin = { value: room.min };
    s.uniforms.lcBoxMax = { value: room.max };
    s.uniforms.lcBoxEye = { value: room.eye };
    s.uniforms.lcLook = {
      value: new T.Vector4(
        1 / (o.size ?? 2),
        o.relief ?? 0.2,
        o.contrast ?? 1,
        o.lit ?? 0.5,
      ),
    };
    if (o.metal) {
      s.uniforms.lcKeyPos = { value: room.lights.map((l) => l.pos) };
      s.uniforms.lcKeyDir = { value: room.lights.map((l) => l.dir) };
      s.uniforms.lcKeyColor = { value: room.lights.map((l) => l.color) };
    }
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
      .replace(
        "#include <common>",
        "#include <common>\n" +
          SCULPT_PARS +
          "uniform vec3 lcBoxMin, lcBoxMax, lcBoxEye;\n" +
          (o.metal
            ? `uniform vec3 lcKeyPos[${n}], lcKeyColor[${n}];\nuniform vec4 lcKeyDir[${n}];\n`
            : ""),
      )
      .replace("#include <shadowmap_pars_fragment>", SHADED_BEYOND)
      .replace("#include <envmap_physical_pars_fragment>", SCULPT_BOX)
      .replace("#include <lights_fragment_maps>", SCULPT_MAPS);
    if (scan) {
      s.uniforms.lcColor = { value: scan.color };
      s.uniforms.lcRelief = { value: scan.relief };
      s.fragmentShader = s.fragmentShader
        .replace("#include <map_fragment>", SCULPT_MAP)
        .replace(
          "#include <roughnessmap_fragment>",
          "float roughnessFactor = clamp(roughness * lcRough, 0.05, 1.0);",
        )
        .replace(
          "#include <normal_fragment_maps>",
          "#include <normal_fragment_maps>\n" + SCULPT_NORMAL,
        );
    }
    if (o.metal)
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <lights_fragment_begin>",
          `#include <lights_fragment_begin>
float lcOpen = clamp(dot(texture2D(lightMap, vLightMapUv).rgb * lightMapIntensity, vec3(0.6)), 0.0, 1.0);
vec3 lcEye = normalize(cameraPosition - vLcPos);
vec3 lcFace = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
float lcA = material.roughness * material.roughness, lcA2 = lcA * lcA;
int lcSet = (vLcPos.x < -4.5 ? 0 : vLcPos.x > 4.5 ? 1 : 2) * 3;
for (int i = 0; i < 3; i++) {
  vec4 lcCone = lcKeyDir[lcSet + i];
  vec3 lcTo = lcKeyPos[lcSet + i] - vLcPos;
  float lcD2 = dot(lcTo, lcTo);
  lcTo /= sqrt(lcD2);
  vec3 lcH = normalize(lcTo + lcEye);
  float lcNl = clamp(dot(lcFace, lcTo), 0.0, 1.0), lcNh = clamp(dot(lcFace, lcH), 0.0, 1.0);
  float lcNv = clamp(dot(lcFace, lcEye), 0.05, 1.0);
  float lcD = lcA2 / (PI * pow2(lcNh * lcNh * (lcA2 - 1.0) + 1.0));
  float lcV = 0.5 / mix(2.0 * lcNl * lcNv, lcNl + lcNv, lcA);
  reflectedLight.directSpecular += diffuseColor.rgb * lcKeyColor[lcSet + i] * (lcNl * lcD * lcV * lcOpen / lcD2
    * smoothstep(lcCone.w, mix(lcCone.w, 1.0, 0.55), dot(lcTo, lcCone.xyz)));
}`,
        )
        // A rough metal also returns the light around it (the bake), tinted by its own colour.
        .replace(
          "#include <lights_fragment_end>",
          "#include <lights_fragment_end>\nreflectedLight.indirectSpecular += diffuseColor.rgb * lightMapIrradiance * RECIPROCAL_PI * lcLook.w;",
        );
  };
  m.customProgramCacheKey = () =>
    "lc-sculpt" + (scan ? "-scan" : "") + (o.metal ? "-metal" : "");
  return m;
}

/** The collection's finishes; author_museum.py holds the same scans, sizes and tints. */
export const SCULPTURES: Record<string, Sculpture> = {
  BM_SigStone: {
    scan: "stone",
    size: 2.2,
    tint: [0.98, 1.04, 1.11],
    roughness: 0.8,
    relief: 0.3,
    contrast: 0.75,
    env: 0.2,
  },
  BM_SigFine: {
    scan: "stone",
    size: 3.4,
    tint: [1.04, 1.11, 1.2],
    roughness: 0.7,
    relief: 0.14,
    contrast: 0.55,
    env: 0.24,
  },
  BM_SigSplit: {
    scan: "stone",
    size: 1.6,
    tint: [0.94, 0.98, 1.03],
    roughness: 1,
    relief: 0.9,
    env: 0.1,
  },
  BM_SigBronze: {
    scan: "bronze",
    size: 2.6,
    tint: [1.75, 1.5, 1.1],
    roughness: 0.72,
    metal: true,
    relief: 0.012,
    contrast: 0.35,
    lit: 0.3,
    env: 0.3,
  },
  BM_SigLining: {
    scan: "bronze",
    size: 3.2,
    tint: [4.6, 4.2, 3],
    roughness: 1,
    metal: true,
    relief: 0.02,
    contrast: 0.35,
    env: 0.4,
  },
  BM_SigBright: {
    // Polished: the bronze scan's mean only, so it shares the other bronzes' program.
    scan: "bronze",
    tint: [8.1, 7.3, 4.3],
    roughness: 0.85,
    metal: true,
    relief: 0,
    contrast: 0,
    env: 0.55,
  },
  BM_SigBase: {
    scan: "floor",
    size: 2.4,
    tint: [0.13, 0.105, 0.085],
    roughness: 1.6,
    relief: 0,
    env: 0.3,
  },
};

export const SKY_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;
// The graded golden-hour sky (upper hemisphere, gamma-encoded over uRange), a warm ground below.
export const SKY_FRAGMENT = /* glsl */ `
uniform sampler2D uSky;
uniform float uRange;
uniform vec3 uGround;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  vec2 uv = vec2(atan(d.z, d.x) / 6.28318531 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 1.57079633);
  vec3 c = pow(texture2D(uSky, vec2(uv.x, clamp(uv.y, 0.001, 0.999))).rgb, vec3(2.2)) * uRange;
  c = mix(c, uGround, smoothstep(0.0, -0.07, d.y));
  gl_FragColor = vec4(c, 1.0);
}`;

// The Maker's five beams: barely-there additive cones, brightest along their axis.
export const BEAM_VERTEX = /* glsl */ `
varying vec2 vUv;
varying float vFacing;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vFacing = abs(dot(n, normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}`;
export const BEAM_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uStrength;
varying vec2 vUv;
varying float vFacing;
void main() {
  float along = smoothstep(0.0, 0.15, vUv.y) * (1.0 - 0.7 * vUv.y);
  float a = uStrength * pow(vFacing, 3.0) * along;
  gl_FragColor = vec4(uColor * a, 1.0);
}`;

// Display grade (after tone mapping): the warm, high-contrast print of the approved concepts. The
// closure boards apply the same numbers to the Cycles reference.
export const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uLift: { value: new T.Vector3(0.006, 0.003, 0.002) },
    uGain: { value: new T.Vector3(1.0, 0.968, 0.958) },
    uSaturation: { value: 1.1 },
    uContrast: { value: 1.4 },
    uVignette: { value: 0.3 },
  },
  vertexShader: /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform vec3 uLift, uGain;
uniform float uSaturation, uContrast, uVignette;
varying vec2 vUv;
float h(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  c = c * uGain + uLift * (1.0 - c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSaturation);
  c = mix(c, c * c * (3.0 - 2.0 * c), uContrast - 1.0);
  vec2 d = vUv - 0.5;
  c *= 1.0 - uVignette * dot(d, d);
  c += (h(gl_FragCoord.xy) - 0.5) / 160.0; // dither: the sky's long gradients must not band
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`,
};

// Cut-out foliage: light reaches the far side of a thin leaf (Cycles' translucent lobe).
const LEAF_DIRECT = /* glsl */ `
#include <lights_physical_pars_fragment>
void lcLeafDirect( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  float back = saturate( dot( - geometryNormal, directLight.direction ) );
  reflectedLight.directDiffuse += back * LC_THROUGH * directLight.color * BRDF_Lambert( material.diffuseColor );
}
#undef RE_Direct
#define RE_Direct lcLeafDirect
`;
export function foliage(
  name: string,
  map: T.Texture,
  through: number,
  env: number,
) {
  const m = new T.MeshStandardMaterial({
    name,
    map,
    alphaTest: 0.4,
    alphaToCoverage: true,
    side: T.DoubleSide,
    roughness: 0.62,
    envMapIntensity: env,
  });
  m.userData.env = env;
  m.onBeforeCompile = (s) => {
    // Thin blades and leaves keep their coverage as the mips shrink.
    s.fragmentShader = s.fragmentShader.replace(
      "#include <alphatest_fragment>",
      `vec2 lcTx = vMapUv * vec2(textureSize(map, 0));
vec2 lcTa = dFdx(lcTx), lcTb = dFdy(lcTx);
diffuseColor.a *= 1.0 + max(0.0, 0.5 * log2(max(dot(lcTa, lcTa), dot(lcTb, lcTb)))) * 0.38;
#include <alphatest_fragment>`,
    );
    s.fragmentShader = s.fragmentShader.replace(
      "#include <lights_physical_pars_fragment>",
      `#define LC_THROUGH ${through.toFixed(3)}\n` + LEAF_DIRECT,
    );
  };
  m.customProgramCacheKey = () => "lc-leaf" + through;
  return m;
}

/** A scanned object with its own UVs (boulders, bark). */
export function scanned(name: string, scan: Scan, env: number) {
  const m = new T.MeshStandardMaterial({
    name,
    map: scan.color,
    normalMap: scan.relief,
    roughness: 0.9,
    envMapIntensity: env,
  });
  m.userData.env = env;
  m.onBeforeCompile = (s) => {
    // The packed relief carries roughness in B: rebuild the normal's z.
    s.fragmentShader = s.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      T.ShaderChunk.normal_fragment_maps.replace(
        "mapN.xy *= normalScale;",
        "mapN.z = sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) );\n\tmapN.xy *= normalScale;",
      ),
    );
  };
  m.customProgramCacheKey = () => "lc-scanned";
  return m;
}

// Neutral placeholder canvas: a toned ground, lit by the five-spot pool. Not the portrait.
export function placeholderCanvas() {
  const w = 256,
    h = 372,
    data = new Uint8Array(w * h * 4);
  let seed = 4242;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w - 0.5,
        v = j / h - 0.55;
      const glow = Math.exp(-(u * u) / 0.09 - (v * v) / 0.16);
      const grain = 0.94 + rand() * 0.06;
      const k = (j * w + i) * 4;
      data[k] = (58 + 52 * glow) * grain;
      data[k + 1] = (50 + 42 * glow) * grain;
      data[k + 2] = (36 + 26 * glow) * grain;
      data[k + 3] = 255;
    }
  const t = new T.DataTexture(data, w, h, T.RGBAFormat);
  t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

// Coated solar glazing (F0 about 0.16): it tints what lies behind it and mirrors sky and court. The
// probe is re-centred per pixel (a sphere of `radius` metres), so walls and trees reflect in place.
export function architecturalGlass(
  name: string,
  opacity: number,
  env: number,
  centre: T.Vector3,
  radius: number,
  /** Sculpture glass: its refractive index, tint, and the glow of its edge-lit foot. */
  o: { ior?: number; tint?: [number, number, number]; veil?: number } = {},
) {
  const glass = new T.MeshPhysicalMaterial({
    name,
    color: new T.Color().setRGB(...(o.tint ?? [0.012, 0.011, 0.01])),
    roughness: 0.02,
    metalness: 0,
    ior: o.ior ?? 2.333,
    transparent: true,
    opacity,
    depthWrite: false,
    side: T.DoubleSide,
    envMapIntensity: env,
    specularColor: new T.Color().setRGB(1, 0.9, 0.78),
  });
  glass.userData.env = env;
  const probe = new T.Vector4(centre.x, centre.y, centre.z, radius);
  glass.onBeforeCompile = (s) => {
    s.uniforms.lcProbe = { value: probe };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLcPos;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvLcPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vLcPos;\nuniform vec4 lcProbe;",
      )
      .replace(
        "#include <envmap_physical_pars_fragment>",
        T.ShaderChunk.envmap_physical_pars_fragment.replace(
          "reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );",
          `reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
vec3 lcRel = vLcPos - lcProbe.xyz;
float lcHalf = dot(lcRel, reflectVec);
float lcGap = dot(lcRel, lcRel) - lcProbe.w * lcProbe.w;
reflectVec = normalize(lcRel + reflectVec * (sqrt(max(lcHalf * lcHalf - lcGap, 0.0)) - lcHalf));`,
        ),
      )
      .replace(
        "#include <opaque_fragment>",
        `float lcNdotV = clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0);
diffuseColor.a = mix(diffuseColor.a, 0.96, pow(1.0 - lcNdotV, 4.0));
outgoingLight = totalDiffuse + totalSpecular / max(diffuseColor.a, 0.25);
` +
          (o.veil
            ? `float lcVeil = 1.0 - smoothstep(0.1, 3.6, vLcPos.y);
diffuseColor.a = mix(diffuseColor.a, max(diffuseColor.a, 0.22), lcVeil);
outgoingLight += vec3(1.0, 0.8, 0.56) * ${o.veil.toFixed(3)} * lcVeil / max(diffuseColor.a, 0.25);
`
            : "") +
          `#include <opaque_fragment>`,
      );
  };
  if (o.veil) {
    glass.customProgramCacheKey = () => "lc-veil" + o.veil;
    glass.forceSinglePass = true; // single flat panes
  }
  return glass;
}
