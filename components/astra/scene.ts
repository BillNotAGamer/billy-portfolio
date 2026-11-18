import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";
export type Handle = {
  seek: (p: number) => void;
  interact: (i: number, on: boolean) => void;
  dispose: () => void;
};
import journey from "@/assets-source/astra/journey.json";
const { positions, targets, stops } = journey;
export async function mount(
  host: HTMLElement,
  signal: AbortSignal,
  lost: () => void,
): Promise<Handle> {
  const start = performance.now(),
    canvas = document.createElement("canvas"),
    gl = canvas.getContext("webgl2", { antialias: true });
  if (!gl) throw Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    antialias: true,
  });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color("#d9cfb9");
  scene.fog = new T.FogExp2("#d9cfb9", 0.004);
  const camera = new T.PerspectiveCamera(48, 1, 0.1, 200);
  const sky = new Sky();
  sky.scale.setScalar(190);
  sky.material.uniforms.turbidity.value = 3.5;
  sky.material.uniforms.rayleigh.value = 1.2;
  sky.material.uniforms.sunPosition.value.set(-25, 35, 22);
  sky.material.uniforms.cloudCoverage.value = 0.28;
  sky.material.uniforms.showSunDisc.value = false;
  const envScene = new T.Scene();
  envScene.add(sky);
  const pmrem = new T.PMREMGenerator(renderer),
    environment = pmrem.fromScene(envScene, 0.05, 0.1, 300);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.035;
  scene.add(sky);
  pmrem.dispose();
  const sun = new T.DirectionalLight("#fff1d1", 3.7);
  sun.position.set(-25, 35, 22);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -45,
    right: 45,
    top: 45,
    bottom: -45,
    near: 0.1,
    far: 130,
  });
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.0001;
  scene.add(sun, sun.target);
  const hemi = new T.HemisphereLight("#dce7eb", "#82705b", 1.3);
  scene.add(hemi);
  const fill = new T.DirectionalLight("#dce9fa", 0.22);
  fill.position.set(20, 12, -20);
  scene.add(fill);
  const lights: T.Light[] = [];
  for (const [x, y, z] of [
    [-8, 8, -29],
    [7, 8, -41],
    [-7, 8, -52],
    [0, 8, -66],
    [0, 4, -8],
  ]) {
    const l = new T.PointLight("#ffe2b7", 180, 23, 2);
    l.position.set(x, y, z);
    scene.add(l);
    lights.push(l);
  }
  let bytes: ArrayBuffer;
  let asset: Awaited<ReturnType<GLTFLoader["parseAsync"]>>;
  try {
    const response = await fetch("/museum/astra/museum.glb", { signal });
    if (!response.ok) throw Error("Museum unavailable");
    bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    asset = await new GLTFLoader().parseAsync(bytes, "");
    if (signal.aborted) {
      const abandonedTextures = new Set<T.Texture>();
      asset.scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          for (const value of Object.values(m))
            if (value instanceof T.Texture) abandonedTextures.add(value);
          m.dispose();
        }
      });
      abandonedTextures.forEach((t) => t.dispose());
      signal.throwIfAborted();
    }
  } catch (error) {
    sky.geometry.dispose();
    sky.material.dispose();
    environment.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    host.dataset.disposed = "true";
    throw error;
  }
  scene.add(asset.scene);
  const geos = new Set<T.BufferGeometry>(),
    mats = new Set<T.Material>(),
    textures = new Set<T.Texture>();
  const glazing = new T.MeshPhysicalMaterial({
    name: "Architectural_glass",
    color: 0x99aaa3,
    metalness: 0.12,
    roughness: 0.12,
    clearcoat: 1,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: T.DoubleSide,
    envMapIntensity: 1.3,
  });
  mats.add(glazing);
  const changes: { o: T.Object3D; p: T.Vector3 }[][] = [[], [], []];
  asset.scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      geos.add(o.geometry);
      if (!Array.isArray(o.material) && o.material.name === "Glass") {
        mats.add(o.material);
        o.material = glazing;
        o.castShadow = false;
      }
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) {
        mats.add(m);
        for (const v of Object.values(m))
          if (v instanceof T.Texture) textures.add(v);
        if (m instanceof T.MeshStandardMaterial) {
          if (m.name === "Glass") {
            m.transparent = true;
            m.opacity = 0.32;
            m.depthWrite = false;
            m.side = T.DoubleSide;
            m.envMapIntensity = 1.7;
          }
          if (m.name === "Travertine") m.color.set("#c6b9a4");
          if (m.name === "Limestone") m.color.set("#a69c84");
        }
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
  // Original small mineral grain, no image-reference runtime use.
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
  for (const m of mats)
    if (
      m instanceof T.MeshStandardMaterial &&
      ["Travertine", "Limestone"].includes(m.name)
    ) {
      m.bumpMap = grain;
      m.bumpScale = 0.008;
      m.roughness = 0.72;
      m.needsUpdate = true;
    }
  // Batch immobile architecture by material; exhibit children retain individual transforms.
  asset.scene.updateMatrixWorld(true);
  const buckets = new Map<T.Material, T.BufferGeometry[]>();
  const staticMeshes: T.Mesh[] = [];
  asset.scene.traverse((o) => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    let parent: T.Object3D | null = o;
    while (parent) {
      if (parent.name.startsWith("Exhibit_")) return;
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
    const list = buckets.get(o.material) || [];
    list.push(g);
    buckets.set(o.material, list);
    staticMeshes.push(o);
  });
  for (const [material, list] of buckets) {
    const merged = mergeGeometries(list, false);
    if (!merged) throw Error("Architecture batching failed");
    geos.add(merged);
    const mesh = new T.Mesh(merged, material);
    mesh.castShadow = material !== glazing;
    mesh.receiveShadow = true;
    scene.add(mesh);
    list.forEach((g) => g.dispose());
  }
  staticMeshes.forEach((o) => o.removeFromParent());
  let active = true,
    raf = 0,
    current = 0,
    target = 0,
    last = 0,
    frames = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const vals = [0, 0, 0],
    wanted = [0, 0, 0];
  const cpu: number[] = [],
    intervals: number[] = [];
  function size() {
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth < 800 ? 1.25 : 1.5),
    );
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.fov = innerWidth < 800 ? 58 : 48;
    camera.setViewOffset(
      host.clientWidth,
      host.clientHeight,
      -host.clientWidth * (innerWidth < 800 ? 0 : 0.16),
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
    const a = new T.Vector3(...positions[k]),
      b = new T.Vector3(...positions[k + 1]);
    camera.position.lerpVectors(a, b, t);
    if (innerWidth < 800 && p < 0.25) {
      camera.position.x += 6 * (1 - p / 0.25);
      camera.position.z += 7 * (1 - p / 0.25);
    }
    const look = new T.Vector3(...targets[k]).lerp(
      new T.Vector3(...targets[k + 1]),
      t,
    );
    if (innerWidth < 800 && p < 0.25) look.y -= 3 * (1 - p / 0.25);
    camera.lookAt(look);
    const dark = T.MathUtils.smoothstep(p, 0.25, 0.43);
    scene.background = new T.Color("#d9cfb9").lerp(
      new T.Color("#141b1b"),
      dark,
    );
    scene.fog = new T.FogExp2(scene.background, 0.004 + dark * 0.007);
    sky.visible = p < 0.38;
    hemi.intensity = 0.65 - dark * 0.48;
    sun.intensity = 3.7 - dark * 3.3;
    scene.environmentIntensity = 0.035 - dark * 0.028;
    renderer.toneMappingExposure = 1.05 + dark * 0.12;
  }
  function draw(now: number) {
    raf = 0;
    if (!active) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    if (last && intervals.length < 1000) intervals.push(now - last);
    last = now;
    current = motion.matches
      ? target
      : T.MathUtils.lerp(current, target, 1 - Math.exp(-dt * 9));
    if (Math.abs(current - target) < 0.0001) current = target;
    pose(current);
    let moving = current !== target;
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
    renderer.render(scene, camera);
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
    sky.geometry.dispose();
    sky.material.dispose();
    environment.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    host.dataset.disposed = "true";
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
    ready = performance.now() - start;
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", contextLost);
    signal.addEventListener("abort", dispose, { once: true });
    schedule();
    return {
      seek(p) {
        target = T.MathUtils.clamp(p, 0, 1);
        if (motion.matches)
          target = stops.reduce((a, b) =>
            Math.abs(b - target) < Math.abs(a - target) ? b : a,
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
