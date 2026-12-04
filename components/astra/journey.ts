import * as T from "three";
import museum from "../../assets-source/museum/museum.json";
import { BEATS, beatAt } from "./beats";

/**
 * The guided journey (museum.json): authored compositions ("keys") along scroll progress p.
 *
 * The camera's path is a centripetal Catmull-Rom curve through the key positions (unchanged since
 * Phase 02; author_museum.py mirrors it for clearance checks). Phase 06 (D47) directs the timing
 * along that path:
 *
 * - The camera comes to rest only at compositions ("rest stops": each beat, and both ends of the
 *   gallery's held stretch). Keys between two rest stops are waypoints that the camera passes
 *   through without slowing, so the Threshold is one continuous passage.
 * - Each span between rest stops has a pace: a composed arrival and intentional entry from the
 *   Light Court, continuous passages, deliberate exhibit focus in the Grand Hall, an even walk down
 *   the Gallery Wing, and a long, settling approach to the Maker's portrait.
 * - Within a span the camera moves at an even speed along the path's arc length, shaped by the
 *   pace's easing; it looks along a no-roll direction spline, so verticals stay vertical.
 *
 * Every composition is reached exactly. Pure: no DOM or WebGL.
 */
export type Key = {
  p: number;
  pos: number[];
  look: number[];
  shift: number;
  /** Lens rise: the level camera's frame is lifted by this fraction of its height (0 if absent). */
  rise?: number;
  fov: number;
};
export type Pose = {
  position: T.Vector3;
  quaternion: T.Quaternion;
  fov: number;
  shift: number;
  rise: number;
  /** Index of the key interval the pose lies in. */
  segment: number;
};

const { journey } = museum;
export const DESKTOP_KEYS = journey.keys as Key[];
export const PORTRAIT_MAX_WIDTH = journey.portrait.maxWidth;
export const BEAT_STOPS = BEATS.map((b) => b.p);
/** Where the camera comes to rest: every composition, and both ends of a held stretch. */
export const REST_STOPS = [
  ...new Set(
    BEATS.flatMap((b) => (b.until === undefined ? [b.p] : [b.p, b.until])),
  ),
].sort((a, b) => a - b);

/** Narrow viewports override individual key fields (journey.portrait.keys). */
export function keysFor(portrait: boolean): Key[] {
  const over = journey.portrait.keys as Record<string, Partial<Key>>;
  return DESKTOP_KEYS.map((k, i) =>
    portrait ? { ...k, ...over[String(i)] } : { ...k },
  );
}

/** Reduced motion: only the authored compositions, never the moves between them. */
export const snapToBeat = (p: number) => BEAT_STOPS[beatAt(p)];

// ---- Pacing -------------------------------------------------------------------------------------

export type Pace = "arrival" | "passage" | "focus" | "walk" | "reveal";
export const ease = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
/** Ramp share at each end of the corridor walk; the speed is even in between. */
const WALK_RAMP = 0.16;
/** Position along a span (0–1) for the share of its scroll travelled (0–1). Each starts and ends
 * at rest, so a composition is held around its scroll position. */
export const PACES: Record<Pace, (t: number) => number> = {
  // Leaving the court: a slow first step, an intentional entry.
  arrival: smoother,
  // Through the Threshold and the wing's doorway: one continuous movement.
  passage: ease,
  // From one work to the next: a deliberate turn and settle.
  focus: smoother,
  // Down the corridor at an even pace.
  walk: (t) => {
    const r = WALK_RAMP,
      v = 1 / (1 - r);
    if (t < r) return (v * t * t) / (2 * r);
    if (t > 1 - r) return 1 - (v * (1 - t) * (1 - t)) / (2 * r);
    return v * (t - r / 2);
  },
  // Toward the portrait: the camera arrives, then takes its time to settle.
  reveal: (t) => smoother(1 - Math.pow(Math.max(0, 1 - t), 1.6)),
};

export type Span = {
  from: number;
  to: number;
  pace: Pace;
  /** First and last key of the span (both rest stops; any between are waypoints). */
  keys: [number, number];
};
function paceOf(to: number): Pace {
  const beat = BEATS.find((b) => b.p === to);
  if (!beat) return "walk"; // the end of the gallery's held stretch
  if (beat.id === "threshold") return "arrival";
  if (beat.id.startsWith("exhibit-")) return "focus";
  if (beat.id === "maker") return "reveal";
  return "passage";
}
export const SPANS: Span[] = REST_STOPS.slice(0, -1).map((from, i) => {
  const to = REST_STOPS[i + 1];
  return {
    from,
    to,
    pace: paceOf(to),
    keys: [
      DESKTOP_KEYS.findIndex((k) => k.p === from),
      DESKTOP_KEYS.findIndex((k) => k.p === to),
    ],
  };
});

// ---- Curves -------------------------------------------------------------------------------------

// Centripetal Catmull-Rom on one coordinate (as three.js CatmullRomCurve3 'centripetal').
function nonuniform(
  x0: number,
  x1: number,
  x2: number,
  x3: number,
  dt0: number,
  dt1: number,
  dt2: number,
  t: number,
) {
  let t1 = (x1 - x0) / dt0 - (x2 - x0) / (dt0 + dt1) + (x2 - x1) / dt1;
  let t2 = (x2 - x1) / dt1 - (x3 - x1) / (dt1 + dt2) + (x3 - x2) / dt2;
  t1 *= dt1;
  t2 *= dt1;
  const c2 = -3 * x1 + 3 * x2 - 2 * t1 - t2,
    c3 = 2 * x1 - 2 * x2 + t1 + t2;
  return x1 + t1 * t + c2 * t * t + c3 * t * t * t;
}

export function curvePoint(points: number[][], k: number, t: number) {
  const n = points.length;
  const p1 = points[k],
    p2 = points[k + 1];
  const p0 = k > 0 ? points[k - 1] : p1.map((v, i) => 2 * v - p2[i]); // extrapolated
  const p3 = k + 2 < n ? points[k + 2] : p2.map((v, i) => 2 * v - p1[i]);
  const d = (a: number[], b: number[]) =>
    Math.pow(
      (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2,
      0.25,
    );
  let dt1 = d(p1, p2);
  if (dt1 < 1e-4) dt1 = 1;
  let dt0 = d(p0, p1),
    dt2 = d(p2, p3);
  if (dt0 < 1e-4) dt0 = dt1;
  if (dt2 < 1e-4) dt2 = dt1;
  return [0, 1, 2].map((i) =>
    nonuniform(p0[i], p1[i], p2[i], p3[i], dt0, dt1, dt2, t),
  );
}

/** Uniform Catmull-Rom on scalars (lens values), ends extrapolated: linear for a single interval. */
function scalar(values: number[], k: number, t: number) {
  const n = values.length;
  const v1 = values[k],
    v2 = values[k + 1];
  const v0 = k > 0 ? values[k - 1] : 2 * v1 - v2;
  const v3 = k + 2 < n ? values[k + 2] : 2 * v2 - v1;
  return (
    0.5 *
    (2 * v1 +
      (v2 - v0) * t +
      (2 * v0 - 5 * v1 + 4 * v2 - v3) * t * t +
      (3 * v1 - v0 - 3 * v2 + v3) * t * t * t)
  );
}

/** Cumulative arc length of each key interval, sampled finely, for an even speed along the path. */
const ARC_SAMPLES = 96;
type Arcs = { positions: number[][]; tables: Float64Array[] };
const arcCache = new WeakMap<Key[], Arcs>();
function arcs(keys: Key[]): Arcs {
  let a = arcCache.get(keys);
  if (a) return a;
  const positions = keys.map((k) => k.pos);
  const tables = keys.slice(0, -1).map((_, k) => {
    const table = new Float64Array(ARC_SAMPLES + 1);
    let prev = curvePoint(positions, k, 0);
    for (let i = 1; i <= ARC_SAMPLES; i++) {
      const p = curvePoint(positions, k, i / ARC_SAMPLES);
      table[i] =
        table[i - 1] +
        Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
      prev = p;
    }
    return table;
  });
  a = { positions, tables };
  arcCache.set(keys, a);
  return a;
}

/** The key interval and its curve parameter at a share u (0–1) of a span's length. */
function locate(keys: Key[], span: Span, u: number) {
  const { tables } = arcs(keys);
  const [first, last] = span.keys;
  let total = 0;
  for (let k = first; k < last; k++) total += tables[k][ARC_SAMPLES];
  if (total < 1e-6) {
    // A turn on the spot: the waypoints share the span evenly.
    const x = u * (last - first);
    const k = Math.min(last - 1, first + Math.floor(x));
    return { k, t: Math.min(1, x - (k - first)) };
  }
  let s = u * total;
  for (let k = first; k < last; k++) {
    const table = tables[k],
      length = table[ARC_SAMPLES];
    if (s <= length || k === last - 1) {
      s = Math.min(s, length);
      let lo = 0,
        hi = ARC_SAMPLES;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (table[mid] < s) lo = mid;
        else hi = mid;
      }
      const piece = table[hi] - table[lo];
      const t =
        (lo + (piece > 1e-9 ? (s - table[lo]) / piece : 0)) / ARC_SAMPLES;
      return { k, t };
    }
    s -= length;
  }
  return { k: last - 1, t: 1 };
}

const UP = new T.Vector3(0, 1, 0);
const m4 = new T.Matrix4();
const ORIGIN = new T.Vector3();
const toward = new T.Vector3();
const direction = (k: Key) => {
  const d = [k.look[0] - k.pos[0], k.look[1] - k.pos[1], k.look[2] - k.pos[2]];
  const l = Math.hypot(d[0], d[1], d[2]) || 1;
  return [d[0] / l, d[1] / l, d[2] / l];
};

/** Which span holds progress p (the last one holds p = 1). */
export function spanAt(p: number) {
  let j = 0;
  while (j < SPANS.length - 1 && p > SPANS[j].to) j++;
  return SPANS[j];
}

export function sample(keys: Key[], progress: number, out?: Pose): Pose {
  const p = T.MathUtils.clamp(Number.isFinite(progress) ? progress : 0, 0, 1);
  const span = spanAt(p);
  const share = T.MathUtils.clamp(
    (p - span.from) / (span.to - span.from),
    0,
    1,
  );
  const { k, t } = locate(keys, span, PACES[span.pace](share));
  const pose = out ?? {
    position: new T.Vector3(),
    quaternion: new T.Quaternion(),
    fov: 0,
    shift: 0,
    rise: 0,
    segment: 0,
  };
  pose.position.fromArray(curvePoint(arcs(keys).positions, k, t));
  // Orientation and lens: interpolated within the span only, so the camera never anticipates a
  // composition beyond the next rest stop.
  const [first, last] = span.keys;
  const local = keys.slice(first, last + 1);
  const d = curvePoint(local.map(direction), k - first, t);
  toward.set(d[0], d[1], d[2]).normalize();
  m4.lookAt(ORIGIN, toward, UP);
  pose.quaternion.setFromRotationMatrix(m4);
  pose.fov = scalar(
    local.map((x) => x.fov),
    k - first,
    t,
  );
  pose.shift = scalar(
    local.map((x) => x.shift),
    k - first,
    t,
  );
  pose.rise = scalar(
    local.map((x) => x.rise ?? 0),
    k - first,
    t,
  );
  pose.segment = k;
  return pose;
}
