import * as THREE from "three";

const SIZE = 512;

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + 1289) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x: number, y: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const sx = x - ix,
    sy = y - iy;
  const u = sx * sx * (3 - 2 * sx),
    v = sy * sy * (3 - 2 * sy);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), u),
    THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), u),
    v,
  );
}

function fieldTexture(data: Uint8ClampedArray, color = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(SIZE, SIZE);
  image.data.set(data);
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.32, 0.32);
  texture.anisotropy = 4;
  return texture;
}

/** Independent, owned limestone albedo, pore relief and roughness. No scanned assets. */
export function mineralFields() {
  const albedo = new Uint8ClampedArray(SIZE * SIZE * 4);
  const roughness = new Uint8ClampedArray(albedo.length);
  const normal = new Uint8ClampedArray(albedo.length);
  const height = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const i = (y * SIZE + x) * 4;
      const cloud = noise(x / 95, y / 95);
      const strata = noise(x / 125 + noise(x / 60, y / 90), y / 12);
      const aggregate = noise(x / 2.4, y / 2.4);
      const fine = hash(x, y);
      const tone = 224 + cloud * 12 + strata * 4 + (fine - 0.5) * 3;
      albedo.set([tone + 4, tone + 1, tone - 6, 255], i);
      const r = 180 + noise(x / 21, y / 21) * 45 + aggregate * 20;
      roughness.set([r, r, r, 255], i);
      height[y * SIZE + x] = aggregate * 0.7 + strata * 0.18 + fine * 0.12;
    }
  const h = (x: number, y: number) =>
    height[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const n = new THREE.Vector3(
        (h(x - 1, y) - h(x + 1, y)) * 1.4,
        (h(x, y - 1) - h(x, y + 1)) * 1.4,
        1,
      ).normalize();
      normal.set(
        [
          (n.x * 0.5 + 0.5) * 255,
          (n.y * 0.5 + 0.5) * 255,
          (n.z * 0.5 + 0.5) * 255,
          255,
        ],
        (y * SIZE + x) * 4,
      );
    }
  const brushed = new Uint8ClampedArray(albedo.length);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const r = 160 + noise(x / 140, y / 8) * 45 + hash(x, y) * 8;
      brushed.set([r, r, r, 255], (y * SIZE + x) * 4);
    }
  return {
    albedo: fieldTexture(albedo, true),
    roughness: fieldTexture(roughness),
    normal: fieldTexture(normal),
    brushed: fieldTexture(brushed),
  };
}

/** Small original studio field: broad warm window and narrow cool reflector. */
export function studioField() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#c4b6a1");
  sky.addColorStop(0.42, "#77756f");
  sky.addColorStop(0.6, "#242923");
  sky.addColorStop(1, "#7d705c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);
  const window = ctx.createLinearGradient(100, 0, 320, 0);
  window.addColorStop(0, "#777165");
  window.addColorStop(0.18, "#eee5d4");
  window.addColorStop(0.6, "#fff8ed");
  window.addColorStop(1, "#8a8477");
  ctx.fillStyle = window;
  ctx.fillRect(100, 44, 220, 270);
  ctx.fillStyle = "#d2dfdd";
  ctx.fillRect(690, 70, 24, 285);
  ctx.fillStyle = "#9ba5a0";
  ctx.fillRect(750, 70, 18, 285);
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Scoped r187 PCF sample refinement; no global ShaderChunk mutation. */
export function softenShadow(material: THREE.Material) {
  material.onBeforeCompile = (shader) => {
    const original = THREE.ShaderChunk.shadowmap_pars_fragment;
    const pattern =
      /shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy[\s\S]+?\) \* 0\.2;/;
    if (!pattern.test(original))
      throw new Error("Review shadow adapter for installed Three version");
    const refined = original.replace(
      pattern,
      `shadow = 0.0;
      for ( int i = 0; i < 24; i ++ ) {
        shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 24, phi ) * radius, shadowCoord.z ) );
      }
      shadow /= 24.0;`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <shadowmap_pars_fragment>",
      refined,
    );
  };
  material.customProgramCacheKey = () => "billy-r187-pcf24-v1";
}

export const LIGHTING = {
  a: {
    name: "Warm editorial daylight",
    key: [-3, 11, 10],
    intensity: 3.2,
    hemisphere: 0.75,
    fill: 0.55,
    environment: 0.5,
    exposure: 1.05,
    radius: 28,
    shadowOpacity: 0.38,
  },
  b: {
    name: "Architectural grazing light",
    key: [6, 10, 8],
    intensity: 4.2,
    hemisphere: 0.42,
    fill: 0.3,
    environment: 0.4,
    exposure: 1.04,
    radius: 20,
    shadowOpacity: 0.46,
  },
} as const;
