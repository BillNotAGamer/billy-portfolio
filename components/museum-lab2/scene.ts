import * as THREE from "three";
import { buildMuseum } from "./architecture";
type Sample = {
  progress: number;
  position: number[];
  mobile: number[];
  mobileTarget: number[];
  target: number[];
};
export type Phase = "exterior" | "entrance" | "eclipse" | "gallery";
export type LivingHandle = {
  progress: (p: number) => void;
  dispose: () => void;
};
/** LAB1 lifecycle/settling pattern, one renderer and one contiguous world. */
export async function mountLiving(
  host: HTMLDivElement,
  signal: AbortSignal,
  fallback: () => void,
  onPhase: (phase: Phase) => void,
): Promise<LivingHandle> {
  const response = await fetch(
    "/prototype-assets/museum-lab2/journey-polish.json",
    {
      signal,
    },
  );
  if (!response.ok) throw Error("Journey unavailable");
  const path = (await response.json()) as {
    version: number;
    open: boolean;
    samples: Sample[];
  };
  if (
    path.version !== 1 ||
    !path.open ||
    !Array.isArray(path.samples) ||
    path.samples.length < 2 ||
    path.samples.length > 1000 ||
    path.samples.some(
      (s, i) =>
        !Number.isFinite(s.progress) ||
        ![s.position, s.mobile, s.target, s.mobileTarget].every(
          (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite),
        ) ||
        (i > 0 && s.progress <= path.samples[i - 1].progress),
    ) ||
    path.samples[0].progress !== 0 ||
    path.samples.at(-1)!.progress !== 1
  )
    throw Error("Invalid journey");
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e9dfce");
  scene.fog = new THREE.Fog("#e9dfce", 50, 170);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 180);
  const kit = buildMuseum();
  scene.add(kit.exterior, kit.threshold, kit.gallery);
  const hemi = new THREE.HemisphereLight("#fff1da", "#383e45", 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff0d5", 3.2);
  sun.position.set(-15, 27, -6);
  sun.target.position.set(0, 0, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -27,
    right: 27,
    top: 50,
    bottom: -50,
    near: 1,
    far: 140,
  });
  sun.shadow.normalBias = 0.025;
  scene.add(sun, sun.target);
  const hallFill = new THREE.DirectionalLight("#c3ced0", 0);
  hallFill.position.set(0, 9, -24);
  hallFill.target.position.set(0, 0, -40);
  scene.add(hallFill, hallFill.target);
  let disposed = false,
    raf = 0,
    current = 0,
    target = 0,
    last = 0,
    renders = 0,
    mobile = innerWidth <= 800,
    lastPhase: Phase = "exterior";
  const intervals: number[] = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const started = performance.now();
  let firstReadyMs = 0,
    firstSubmissionMs = 0;
  let preparationMs = 0,
    viewportWidth = innerWidth,
    viewportHeight = innerHeight;
  const bgLight = new THREE.Color("#e9dfce"),
    bgDark = new THREE.Color("#11191d");
  const vPosition = new THREE.Vector3(),
    vTarget = new THREE.Vector3();
  const smooth = (a: number, b: number, p: number) =>
    THREE.MathUtils.smoothstep(p, a, b);
  const pose = (p: number) => {
    const a = path.samples;
    let i = 0;
    while (i < a.length - 2 && a[i + 1].progress < p) i++;
    const t = THREE.MathUtils.clamp(
      (p - a[i].progress) / (a[i + 1].progress - a[i].progress),
      0,
      1,
    );
    const key = mobile ? "mobile" : "position";
    vPosition
      .fromArray(a[i][key])
      .lerp(new THREE.Vector3().fromArray(a[i + 1][key]), t);
    vTarget
      .fromArray(mobile ? a[i].mobileTarget : a[i].target)
      .lerp(
        new THREE.Vector3().fromArray(
          mobile ? a[i + 1].mobileTarget : a[i + 1].target,
        ),
        t,
      );
    camera.position.copy(vPosition);
    camera.lookAt(vTarget);
    camera.fov = mobile
      ? 54 + 18 * smooth(0.7, 1, p)
      : 48 + 8 * smooth(0.7, 1, p);
    camera.setViewOffset(
      viewportWidth,
      viewportHeight,
      -viewportWidth * (mobile ? 0.015 : 0.13) * (1 - smooth(0.65, 1, p)),
      0,
      viewportWidth,
      viewportHeight,
    );
    camera.updateProjectionMatrix();
  };
  const phaseFor = (p: number): Phase =>
    p < 0.22
      ? "exterior"
      : p < 0.48
        ? "entrance"
        : p < 0.7
          ? "eclipse"
          : "gallery";
  function schedule() {
    if (!disposed && !raf && !document.hidden)
      raf = requestAnimationFrame(draw);
  }
  function draw(now = performance.now()) {
    raf = 0;
    if (disposed) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    if (last) {
      intervals.push(now - last);
      if (intervals.length > 120) intervals.shift();
    }
    last = now;
    current +=
      (target - current) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 11));
    if (Math.abs(target - current) < 0.0001) current = target;
    pose(current);
    const shade = smooth(0.4, 0.66, current);
    hemi.intensity = THREE.MathUtils.lerp(0.9, 0.5, shade);
    hallFill.intensity = 1.4 * shade;
    sun.intensity = THREE.MathUtils.lerp(3.2, 0.08, shade);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.05, 1.15, shade);
    (scene.background as THREE.Color).lerpColors(bgLight, bgDark, shade);
    scene.fog!.color.copy(scene.background as THREE.Color);
    kit.exterior.visible = current < 0.75;
    kit.gallery.visible = current > 0.35;
    const phase = phaseFor(current);
    if (phase !== lastPhase) {
      lastPhase = phase;
      onPhase(phase);
    }
    const cpu = performance.now();
    renderer.render(scene, camera);
    renders++;
    if (renders === 1) {
      firstReadyMs = performance.now() - started;
      firstSubmissionMs = performance.now() - cpu;
    }
    host.dataset.livingProgress = current.toFixed(4);
    host.dataset.livingMetrics = JSON.stringify({
      progress: current,
      target,
      phase,
      camera: camera.position.toArray(),
      lookAt: vTarget.toArray(),
      fov: camera.fov,
      mobile,
      dpr: renderer.getPixelRatio(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
      renders,
      preparationMs,
      readyMs: firstReadyMs,
      firstSubmissionMs,
      cpuSubmissionMs: performance.now() - cpu,
      rafIntervalsMs: intervals.slice(-120),
      activeGroups: {
        exterior: kit.exterior.visible,
        threshold: true,
        gallery: kit.gallery.visible,
      },
      residentGroups: 3,
    });
    if (current !== target) schedule();
    else last = 0;
  }
  const resize = () => {
    if (disposed) return;
    const r = host.getBoundingClientRect();
    viewportWidth = r.width;
    viewportHeight = r.height;
    mobile = innerWidth <= 800;
    renderer.setSize(r.width, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
    camera.aspect = r.width / r.height;
    camera.clearViewOffset();
    camera.setViewOffset(
      r.width,
      r.height,
      -r.width * (mobile ? 0.015 : 0.13) * (1 - smooth(0.65, 1, current)),
      0,
      r.width,
      r.height,
    );
    camera.updateProjectionMatrix();
    kit.setMobile(mobile);
    schedule();
  };
  const observer = new ResizeObserver(resize);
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
    kit.geometries.forEach((g) => g.dispose());
    kit.materials.forEach((m) => m.dispose());
    sun.shadow.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    host.dataset.livingDisposed = "true";
  }
  try {
    pose(0);
    const r = host.getBoundingClientRect();
    renderer.setSize(r.width, r.height);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    const prep = performance.now();
    await renderer.compileAsync(scene, camera);
    kit.gallery.visible = false;
    await renderer.compileAsync(scene, camera);
    kit.gallery.visible = true;
    preparationMs = performance.now() - prep;
    if (signal.aborted) {
      dispose();
      throw new DOMException("Aborted", "AbortError");
    }
    host.appendChild(renderer.domElement);
    observer.observe(host);
    renderer.domElement.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", schedule);
    resize();
  } catch (e) {
    dispose();
    throw e;
  }
  return {
    progress: (p) => {
      const value = THREE.MathUtils.clamp(p, 0, 1);
      target = reduced.matches
        ? value < 0.18
          ? 0
          : value < 0.4
            ? 0.3
            : value < 0.65
              ? 0.57
              : 1
        : value;
      schedule();
    },
    dispose,
  };
}
