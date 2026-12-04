import museum from "../../assets-source/museum/museum.json";
import { BAY_IDS, type BayId } from "../../lib/gallery/contract";

/**
 * The Gallery Wing as the visitor meets it: where each bay hangs its print, what a pointer hits, and
 * where one stands to look at it. Pure numbers (no DOM, no three.js), in the museum's metres. The
 * sizes repeat author_museum.py; tests/unit/gallery-wing.test.ts checks them against the GLB.
 */
const { x: WALL_X, z: WING_Z, bays: ROWS } = museum.plan.gallery;
const NICHE = { width: 6.4, depth: 0.75, height: 6.2, reveal: 0.12 };
/** Outer bronze frame; the mat inside it; the plain print the bake knows. */
export const FRAME = { width: 3.6, height: 2.5 };
export const SHEET = { width: 3.44, height: 2.34 };
export const PRINT = { width: 3.0, height: 1.9 };
const PRINT_Y = 2.75;
/** Distance of the print's face and of the title plate's face from the niche's back wall. */
const PRINT_DEPTH = 0.132,
  PLATE_DEPTH = 0.05;
export const PLATE = { width: 1.5, height: 0.28 };
const PLATE_Y = 1.14;
/** How far the frame's top and the picture light, and the plate's foot, lie from the floor. */
const LIGHT_TOP = 4.32,
  PLATE_FOOT = 0.94;
const EYE = 1.7;

export type Side = -1 | 1;
export type Bay = {
  id: BayId;
  index: number;
  /** -1: on the left (west), facing +x. 1: on the right (east), facing -x. */
  side: Side;
  z: number;
  /** x of the print's face, and of the title plate's. */
  face: number;
  plateFace: number;
  /** Direction that reads as "right" for someone facing the print, along z. */
  right: Side;
  y: number;
  plate: { y: number; z: number };
};

export const BAYS: Bay[] = BAY_IDS.map((id, index) => {
  const side: Side = index % 2 === 0 ? -1 : 1;
  const wall = side < 0 ? WALL_X[0] : WALL_X[1];
  const back = wall + side * NICHE.depth;
  const z = ROWS[index >> 1];
  return {
    id,
    index,
    side,
    z,
    face: back - side * PRINT_DEPTH,
    plateFace: back - side * PLATE_DEPTH,
    right: side < 0 ? -1 : 1,
    y: PRINT_Y,
    // The plate starts at the frame's lower edge on the -z side of both walls.
    plate: { y: PLATE_Y, z: z - FRAME.width / 2 + PLATE.width / 2 },
  };
});
export const bayOf = (id: BayId) => BAYS[BAY_IDS.indexOf(id)];

type Vec = readonly [number, number, number];

/** The bay whose frame or plate a ray meets first, seen through its niche and the wing's portal. */
export function pickBay(
  origin: Vec,
  dir: Vec,
  occupied: (bay: Bay) => boolean,
): BayId | null {
  const [ox, oy, oz] = origin,
    [dx, dy, dz] = dir;
  let best: { id: BayId; t: number } | null = null;
  for (const bay of BAYS) {
    if (dx * bay.side <= 1e-4 || !occupied(bay)) continue;
    const t = (bay.face - ox) / dx;
    if (t <= 0 || (best && t >= best.t)) continue;
    const y = oy + dy * t,
      z = oz + dz * t;
    const onFrame =
      Math.abs(z - bay.z) <= FRAME.width / 2 &&
      Math.abs(y - bay.y) <= FRAME.height / 2;
    const onPlate =
      Math.abs(z - bay.plate.z) <= PLATE.width / 2 &&
      Math.abs(y - bay.plate.y) <= PLATE.height / 2;
    if (!onFrame && !onPlate) continue;
    // Through the niche's opening, past its neighbours' pilasters.
    const wall = bay.side < 0 ? WALL_X[0] : WALL_X[1];
    const open = (wall - bay.side * NICHE.reveal - ox) / dx;
    if (
      open > 0 &&
      (Math.abs(oz + dz * open - bay.z) > NICHE.width / 2 ||
        oy + dy * open > NICHE.height)
    )
      continue;
    // From outside, only through the portal (6 m wide, 5 m high).
    if (oz > WING_Z[0]) {
      const gate = (WING_Z[0] - oz) / dz;
      const gx = ox + dx * gate;
      if (!(gate > 0) || gx < 6 || gx > 12 || oy + dy * gate > 5) continue;
    }
    best = { id: bay.id, t };
  }
  return best?.id ?? null;
}

/** A camera stance. Level; yaw turns to the left when positive (three.js, YXZ). */
export type Stance = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  fov: number;
  shift: number;
  rise: number;
};

export type ViewMode = "art" | "details";
/** From this width the project details stand on both sides of the artwork; below, under it. */
export const SIDES_MIN_WIDTH = 1100;
export const PHONE_MAX_WIDTH = 800;

/** The part of the viewport the artwork may fill, in CSS pixels (museum.module.css). */
export function stageFor(mode: ViewMode, w: number, h: number) {
  const phone = w < PHONE_MAX_WIDTH;
  if (mode === "details")
    return w >= SIDES_MIN_WIDTH
      ? {
          left: Math.min(0.265 * w, 420),
          right: Math.min(0.285 * w, 440),
          top: 92,
          bottom: 110,
        }
      : { left: 14, right: 14, top: phone ? 108 : 134, bottom: 0.57 * h };
  return phone
    ? { left: 14, right: 14, top: 112, bottom: Math.max(300, 0.43 * h) }
    : { left: 0.07 * w, right: 0.09 * w, top: 76, bottom: 164 };
}

/** Standing squarely in front of a bay, at the distance that fills the stage with it. */
export function viewpoint(
  id: BayId,
  mode: ViewMode,
  w: number,
  h: number,
): Stance {
  const bay = bayOf(id);
  const stage = stageFor(mode, w, h);
  const roomW = Math.max(40, w - stage.left - stage.right),
    roomH = Math.max(40, h - stage.top - stage.bottom);
  // With room to spare the picture light and the title plate belong to the view.
  const whole = mode === "art" && w >= PHONE_MAX_WIDTH;
  const bottom = whole ? PLATE_FOOT : bay.y - FRAME.height / 2 - 0.06,
    top = whole ? LIGHT_TOP : bay.y + FRAME.height / 2 + 0.06;
  const scale = Math.min(roomW / (FRAME.width + 0.1), roomH / (top - bottom));
  const visible = h / scale;
  let fov = w < h ? 50 : 40;
  let distance = visible / 2 / Math.tan((fov * Math.PI) / 360);
  // The corridor is 14 m wide: a narrow screen opens the lens rather than step through a wall.
  const far = 12;
  if (distance > far) {
    distance = far;
    fov = (Math.atan(visible / 2 / far) * 360) / Math.PI;
  }
  distance = Math.max(distance, 2.4);
  const cx = stage.left + roomW / 2,
    cy = stage.top + roomH / 2;
  return {
    x: bay.face - bay.side * distance,
    y: EYE,
    z: bay.z,
    yaw: (-bay.side * Math.PI) / 2,
    pitch: 0,
    fov,
    shift: (cx - w / 2) / w,
    // A risen lens: the camera stays level and the frame lifts, so the print keeps its right angles.
    rise: (cy - h / 2 + ((bottom + top) / 2 - EYE) * scale) / h,
  };
}

const FIELDS = ["x", "y", "z", "yaw", "pitch", "fov", "shift", "rise"] as const;
/** Less than about half a pixel at viewing distance (metres, radians, degrees, frame fractions). */
const STILL: Stance = {
  x: 1.5e-3,
  y: 1.5e-3,
  z: 1.5e-3,
  yaw: 4e-4,
  pitch: 4e-4,
  fov: 1e-2,
  shift: 4e-4,
  rise: 4e-4,
};

/**
 * Moves a stance toward a goal that may change at any moment, as a critically damped spring: it
 * starts at once, never jumps or overshoots, and an interruption keeps its momentum.
 */
export function createWalk(start: Stance, pace = 3.4) {
  const value = { ...start },
    velocity = Object.fromEntries(FIELDS.map((f) => [f, 0])) as Stance;
  return {
    value,
    goal: { ...start },
    /** Advances by dt seconds; true once it stands exactly at the goal. */
    step(dt: number, instant = false) {
      const goal = this.goal;
      let still = true;
      for (const f of FIELDS) {
        const offset = value[f] - goal[f];
        if (instant) {
          value[f] = goal[f];
          velocity[f] = 0;
          continue;
        }
        const drive = velocity[f] + pace * offset,
          decay = Math.exp(-pace * dt);
        value[f] = goal[f] + (offset + drive * dt) * decay;
        velocity[f] = (velocity[f] - pace * drive * dt) * decay;
        if (
          Math.abs(value[f] - goal[f]) > STILL[f] ||
          Math.abs(velocity[f]) > STILL[f] * pace
        )
          still = false;
      }
      if (still) {
        Object.assign(value, goal);
        for (const f of FIELDS) velocity[f] = 0;
      }
      return still;
    },
  };
}
export type Walk = ReturnType<typeof createWalk>;
