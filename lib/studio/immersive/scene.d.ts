import type { Point, Pose } from "./navigation";
export type SceneStats = {
  gpu: string | null;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  estimatedBytes: number;
  geometryFetchMs: number;
  decodeMs: number;
  glassProbeMs: number;
  glassProbeTarget: { width: number; height: number; bytes: number };
};
export type SceneHandle = {
  resize(): boolean;
  draw(pose: Pose): void;
  project(position: Point): { x: number; y: number; visible: boolean };
  stats(): SceneStats;
};
export function mountStudio(
  canvas: HTMLCanvasElement,
  profile: "mobile" | "desktop",
  signal: AbortSignal,
  onLost: () => void,
): Promise<SceneHandle>;
