/** Artwork-independent LAB1/LAB2 path contract. Three.js Y-up; Blender (x,z,-y). */
export type Vec3 = [number, number, number];
export type CameraSample = {
  progress: number;
  position: Vec3;
  target: Vec3;
  mobile?: Vec3;
  mobileTarget?: Vec3;
};
export type CameraPath = { version: 1; open: true; samples: CameraSample[] };
export type CameraProfile = "lab1" | "lab2";
export const cameraFixtures: Record<CameraProfile, string> = {
  lab1: "/museum/camera/lab1-reference.json",
  lab2: "/museum/camera/lab2-reference.json",
};
const vector = (v: unknown): v is Vec3 =>
  Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
export function parseCameraPath(value: unknown): CameraPath {
  const p = value as Partial<CameraPath> | null;
  if (
    !p ||
    p.version !== 1 ||
    p.open !== true ||
    !Array.isArray(p.samples) ||
    p.samples.length < 2 ||
    p.samples.length > 1000 ||
    p.samples.some(
      (s, i, all) =>
        !s ||
        !Number.isFinite(s.progress) ||
        !vector(s.position) ||
        !vector(s.target) ||
        (s.mobile !== undefined && !vector(s.mobile)) ||
        (s.mobileTarget !== undefined && !vector(s.mobileTarget)) ||
        (s.mobile === undefined) !== (s.mobileTarget === undefined) ||
        (i > 0 && s.progress <= all[i - 1].progress),
    ) ||
    p.samples[0].progress !== 0 ||
    p.samples.at(-1)!.progress !== 1
  )
    throw new Error("Invalid camera path");
  return p as CameraPath;
}
export function clampProgress(p: number) {
  return Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0;
}
/** A reference discrete alternative, not an approved production choreography. */
export function discreteProgress(p: number) {
  return p < 0.18 ? 0 : p < 0.4 ? 0.3 : p < 0.65 ? 0.57 : 1;
}
export function sampleCameraPath(
  path: CameraPath,
  value: number,
  mobile = false,
) {
  const p = clampProgress(value),
    rows = path.samples;
  let i = 0;
  while (i < rows.length - 2 && rows[i + 1].progress < p) i++;
  const a = rows[i],
    b = rows[i + 1];
  const t = (p - a.progress) / (b.progress - a.progress);
  const mix = (x: Vec3, y: Vec3): Vec3 =>
    x.map((v, j) => v + (y[j] - v) * t) as Vec3;
  return {
    position: mix(
      mobile ? (a.mobile ?? a.position) : a.position,
      mobile ? (b.mobile ?? b.position) : b.position,
    ),
    target: mix(
      mobile ? (a.mobileTarget ?? a.target) : a.target,
      mobile ? (b.mobileTarget ?? b.target) : b.target,
    ),
  };
}
