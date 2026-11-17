import * as THREE from "three";

type Sample = { progress: number; position: number[]; target: number[] };
export type LabHandle = {
  progress: (value: number) => void;
  expand: (value: boolean) => void;
  dispose: () => void;
};
/** LAB1 owns one renderer; native scroll supplies targets, RAF exists only while settling. */
export async function mountJourney(
  host: HTMLDivElement,
  signal: AbortSignal,
  fallback: () => void,
): Promise<LabHandle> {
  const response = await fetch(
    "/prototype-assets/museum-lab1/camera-path.json",
    { signal },
  );
  if (!response.ok) throw new Error("Path unavailable");
  const path = (await response.json()) as {
    version: number;
    open: boolean;
    samples: Sample[];
  };
  if (
    path.version !== 1 ||
    !path.open ||
    path.samples.length < 2 ||
    path.samples.length > 1000 ||
    path.samples.some(
      (s, i) =>
        !Number.isFinite(s.progress) ||
        s.position.length !== 3 ||
        s.target.length !== 3 ||
        ![...s.position, ...s.target].every(Number.isFinite) ||
        (i > 0 && s.progress <= path.samples[i - 1].progress),
    )
  )
    throw new Error("Invalid camera path");
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 800 ? 1.25 : 1.5),
  );
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e8dfce");
  scene.fog = new THREE.Fog("#e8dfce", 22, 70);
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  const geometries = new Set<THREE.BufferGeometry>(),
    materials = new Set<THREE.Material>();
  const mat = (color: string, metalness = 0, roughness = 0.8) => {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    materials.add(m);
    return m;
  };
  const stone = mat("#d4c6ad"),
    pale = mat("#e5dac6"),
    dark = mat("#302e29", 0.65, 0.4),
    oxide = mat("#923f2c", 0.25, 0.54),
    seam = mat("#b99c65", 0.7, 0.42);
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
  ) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geometries.add(geo);
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    scene.add(o);
    return o;
  };
  box(0, -0.25, -12, 22, 0.5, 76, stone);
  // Asymmetric solid walls/skylight reveals. The camera corridor remains x∈[-4,4].
  box(-7, 4, -10, 2, 8, 54, pale);
  box(7, 4, -17, 2, 8, 40, pale);
  box(4.8, 4, 7, 1.2, 8, 7, stone);
  box(-4.7, 4, -3, 1.3, 8, 6, stone);
  box(4.8, 4, -11, 1.2, 8, 5, pale);
  box(-5, 4, -21, 1, 8, 6, dark);
  // Reveal baffle: corridor passes its right edge; sampled path is clearance-audited.
  box(-2.9, 3.8, -14, 6.2, 7.6, 0.5, pale);
  for (let i = 0; i < 9; i++) {
    box(-5.85, 3.8, 10 - i * 5, 0.04, 7.6, 0.09, seam);
    box(0, 7.8, 10 - i * 5, 13, 0.18, 0.4, stone);
  }
  // Recessed exhibit alcove and a solid architectural datum.
  box(0, 4, -32, 14, 8, 1.2, stone);
  box(0, 0.28, -28, 6, 0.56, 4, dark);
  const artifact = new THREE.Group();
  artifact.position.set(0, 0.6, -28);
  scene.add(artifact);
  const shape = new THREE.Shape();
  shape.moveTo(-2, 0);
  shape.lineTo(2, 0);
  shape.lineTo(2, 4.7);
  shape.lineTo(0.8, 5.1);
  shape.lineTo(-2, 4.4);
  shape.closePath();
  for (let i = 0; i < 5; i++) {
    const hole = new THREE.Path();
    hole.moveTo(-1.65, 0.55 + i * 0.72);
    hole.lineTo(-1.65, 0.9 + i * 0.72);
    hole.lineTo(1.65, 0.9 + i * 0.72);
    hole.lineTo(1.65, 0.55 + i * 0.72);
    hole.closePath();
    shape.holes.push(hole);
  }
  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.25,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 2,
    steps: 1,
  });
  geometries.add(bodyGeo);
  const body = new THREE.Mesh(bodyGeo, dark);
  body.castShadow = true;
  body.receiveShadow = true;
  artifact.add(body);
  const layers: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const geo = new THREE.BoxGeometry(3.15, 0.14, 0.82);
    geometries.add(geo);
    const o = new THREE.Mesh(geo, i === 2 ? oxide : seam);
    o.position.set(0, 0.72 + i * 0.72, 0.5);
    o.castShadow = true;
    artifact.add(o);
    layers.push(o);
  }
  const rodGeo = new THREE.CylinderGeometry(0.035, 0.035, 3.8, 12);
  geometries.add(rodGeo);
  for (const x of [-1.42, 1.42]) {
    const o = new THREE.Mesh(rodGeo, seam);
    o.position.set(x, 2.4, 1.46);
    artifact.add(o);
  }
  scene.add(new THREE.HemisphereLight("#fff3db", "#605443", 1.5));
  const key = new THREE.DirectionalLight("#fff0d4", 4);
  key.position.set(-4, 13, 10);
  key.target.position.set(0, 0, -13);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -16;
  key.shadow.camera.right = 16;
  key.shadow.camera.top = 35;
  key.shadow.camera.bottom = -35;
  key.shadow.camera.far = 90;
  key.shadow.normalBias = 0.035;
  scene.add(key, key.target);
  const lamp = new THREE.PointLight("#f5c58e", 70, 24, 2);
  lamp.position.set(0, 6, -25);
  scene.add(lamp);
  host.appendChild(renderer.domElement);
  let target = 0,
    current = 0,
    expansion = 0,
    desiredExpansion = 0,
    raf = 0,
    disposed = false,
    last = 0,
    renders = 0;
  const frameIntervals: number[] = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pose = (p: number) => {
    const a = path.samples;
    let i = 0;
    while (i < a.length - 2 && a[i + 1].progress < p) i++;
    const t = THREE.MathUtils.clamp(
      (p - a[i].progress) / (a[i + 1].progress - a[i].progress),
      0,
      1,
    );
    const pos = new THREE.Vector3()
      .fromArray(a[i].position)
      .lerp(new THREE.Vector3().fromArray(a[i + 1].position), t);
    const look = new THREE.Vector3()
      .fromArray(a[i].target)
      .lerp(new THREE.Vector3().fromArray(a[i + 1].target), t);
    camera.position.copy(pos);
    camera.lookAt(look);
  };
  const draw = (now = performance.now()) => {
    raf = 0;
    if (disposed) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    if (last) {
      frameIntervals.push(now - last);
      if (frameIntervals.length > 120) frameIntervals.shift();
    }
    last = now;
    const blend = reduced.matches ? 1 : 1 - Math.exp(-dt * 13);
    current += (target - current) * blend;
    expansion += (desiredExpansion - expansion) * blend;
    if (Math.abs(target - current) < 0.0001) current = target;
    if (Math.abs(desiredExpansion - expansion) < 0.0001)
      expansion = desiredExpansion;
    pose(current);
    layers.forEach((o, i) => {
      o.position.z = 0.5 + expansion * (0.65 + i * 0.28);
      o.position.x = expansion * ((i % 2 ? 1 : -1) * 0.25);
    });
    const started = performance.now();
    renderer.render(scene, camera);
    renders++;
    host.dataset.labProgress = current.toFixed(4);
    host.dataset.labMetrics = JSON.stringify({
      progress: current,
      target,
      renders,
      camera: camera.position.toArray(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
      dpr: renderer.getPixelRatio(),
      cpuSubmissionMs: performance.now() - started,
      rafIntervalsMs: frameIntervals.slice(-120),
      expanded: expansion,
    });
    if (current !== target || expansion !== desiredExpansion) schedule();
    else last = 0;
  };
  const schedule = () => {
    if (!disposed && !raf && !document.hidden)
      raf = requestAnimationFrame(draw);
  };
  const resize = () => {
    const r = host.getBoundingClientRect();
    renderer.setSize(r.width, r.height);
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth < 800 ? 1.25 : 1.5),
    );
    camera.aspect = r.width / r.height;
    camera.fov = innerWidth < 800 ? 54 : 44;
    camera.setViewOffset(
      r.width,
      r.height,
      -r.width * (innerWidth < 800 ? 0.03 : 0.16),
      0,
      r.width,
      r.height,
    );
    camera.updateProjectionMatrix();
    schedule();
  };
  const lost = (e: Event) => {
    e.preventDefault();
    fallback();
    dispose();
  };
  const visibility = () => {
    last = 0;
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else schedule();
  };
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    reduced.removeEventListener("change", schedule);
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    key.shadow.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    host.dataset.labDisposed = "true";
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  renderer.domElement.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", visibility);
  reduced.addEventListener("change", schedule);
  resize();
  return {
    progress: (value) => {
      const p = THREE.MathUtils.clamp(value, 0, 1);
      target = reduced.matches ? (p < 0.25 ? 0 : p < 0.75 ? 0.5 : 1) : p;
      schedule();
    },
    expand: (value) => {
      desiredExpansion = value ? 1 : 0;
      schedule();
    },
    dispose,
  };
}
