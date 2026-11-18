import * as THREE from "three";
import {
  cameraFixtures,
  clampProgress,
  discreteProgress,
  parseCameraPath,
  sampleCameraPath,
  type CameraProfile,
} from "@/lib/museum/camera-path";
export type PreviewHandle = {
  progress: (p: number) => void;
  dispose: () => void;
};
/** Extracted LAB settling/lifecycle patterns; diagnostic helpers own no museum artwork. */
export async function mountCameraPreview(
  host: HTMLDivElement,
  profile: CameraProfile,
  signal: AbortSignal,
  fallback: () => void,
): Promise<PreviewHandle> {
  const response = await fetch(cameraFixtures[profile], { signal });
  if (!response.ok) throw new Error("Camera fixture unavailable");
  const path = parseCameraPath(await response.json());
  signal.throwIfAborted();
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e8dfce");
  const camera = new THREE.PerspectiveCamera(
    profile === "lab1" ? 44 : 48,
    1,
    0.1,
    180,
  );
  const grid = new THREE.GridHelper(100, 20, "#726c60", "#aaa18e");
  const axes = new THREE.AxesHelper(6);
  scene.add(grid, axes);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false,
    raf = 0,
    current = 0,
    target = 0,
    last = 0,
    renders = 0,
    mobile = false;
  const started = performance.now();
  function schedule() {
    if (!disposed && !raf && !document.hidden)
      raf = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    raf = 0;
    if (disposed) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    current +=
      (target - current) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 11));
    if (Math.abs(target - current) < 0.0001) current = target;
    const pose = sampleCameraPath(path, current, mobile);
    camera.position.fromArray(pose.position);
    camera.lookAt(new THREE.Vector3().fromArray(pose.target));
    renderer.render(scene, camera);
    host.dataset.metrics = JSON.stringify({
      progress: current,
      target,
      position: pose.position,
      lookAt: pose.target,
      renders: ++renders,
      dpr: renderer.getPixelRatio(),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      readyMs: performance.now() - started,
    });
    if (current !== target) schedule();
    else last = 0;
  }
  function resize() {
    if (disposed) return;
    const r = host.getBoundingClientRect();
    mobile = innerWidth <= 800;
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
    renderer.setSize(Math.max(r.width, 1), Math.max(r.height, 1));
    camera.aspect = r.width / Math.max(r.height, 1);
    camera.updateProjectionMatrix();
    schedule();
  }
  const observer = new ResizeObserver(resize);
  function visibility() {
    last = 0;
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else schedule();
  }
  function motion() {
    target = reduced.matches ? discreteProgress(target) : target;
    schedule();
  }
  function lost(e: Event) {
    e.preventDefault();
    dispose();
    fallback();
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    reduced.removeEventListener("change", motion);
    signal.removeEventListener("abort", dispose);
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    grid.dispose();
    axes.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    host.dataset.disposed = "true";
  }
  signal.addEventListener("abort", dispose, { once: true });
  try {
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", motion);
    host.appendChild(renderer.domElement);
    observer.observe(host);
    resize();
    signal.throwIfAborted();
  } catch (error) {
    dispose();
    throw error;
  }
  return {
    progress: (p) => {
      target = reduced.matches
        ? discreteProgress(clampProgress(p))
        : clampProgress(p);
      schedule();
    },
    dispose,
  };
}
