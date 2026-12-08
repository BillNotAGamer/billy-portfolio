import spec from "./spatial.json";

export type Point = [number, number, number];
export type Destination =
  | "the-arrival"
  | "the-creation-table"
  | "the-evidence-wall"
  | "the-craft"
  | "the-conversation";
export type Node = Destination | "overview";
export type Pose = {
  position: Point;
  target: Point;
  portraitFov: number;
  landscapeFov: number;
  near: number;
  far: number;
};
export type JourneyState = {
  phase: "portal" | "entering" | "overview" | "moving" | "focused";
  node: Node;
  destination?: Node;
};
export const anchors = spec.anchors as Array<
  (typeof spec.anchors)[number] & { id: Destination; threePos: Point }
>;
const sectionToNode = new Map<string, Destination>(
  anchors.map((anchor) => [anchor.commercialSectionId, anchor.id]),
);

export function requestedNode(hash: string): Node | null {
  const id = hash.replace(/^#/, "");
  if (id === "overview") return id;
  return (
    anchors.find((anchor) => anchor.id === id)?.id ??
    sectionToNode.get(id) ??
    null
  );
}

export function sectionOf(node: Node) {
  return anchors.find((anchor) => anchor.id === node)?.commercialSectionId;
}

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Point, b: Point, t: number) =>
  a.map((value, axis) => lerp(value, b[axis], t)) as Point;
const distance = (a: Point, b: Point) =>
  Math.hypot(...a.map((value, axis) => value - b[axis]));

export function cameraPose(id: Node | "portal"): Pose {
  const camera = spec.cameras[id];
  return {
    position: camera.threePos as Point,
    target: camera.threeTarget as Point,
    portraitFov: camera.fovMobileDeg,
    landscapeFov: camera.fovDesktopDeg,
    near: camera.near,
    far: camera.far,
  };
}

// Centripetal interpolation on the accepted entrance centreline, matching the R2 preview.
function sampleEntrance(points: Point[], progress: number): Point {
  const scaled = clamp(progress) * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(scaled));
  const t = scaled - i;
  const p1 = points[i];
  const p2 = points[i + 1];
  const p0 = points[i - 1] ?? mix(p2, p1, 2);
  const p3 = points[i + 2] ?? mix(p1, p2, 2);
  const d1 = Math.sqrt(distance(p1, p2)) || 1;
  const d0 = Math.sqrt(distance(p0, p1)) || d1;
  const d2 = Math.sqrt(distance(p2, p3)) || d1;
  return p1.map((v, axis) => {
    const w = p2[axis];
    const a =
      ((v - p0[axis]) / d0 - (w - p0[axis]) / (d0 + d1) + (w - v) / d1) * d1;
    const b =
      ((w - v) / d1 - (p3[axis] - v) / (d1 + d2) + (p3[axis] - w) / d2) * d1;
    return (
      v +
      a * t +
      (3 * (w - v) - 2 * a - b) * t ** 2 +
      (2 * (v - w) + a + b) * t ** 3
    );
  }) as Point;
}

const entrancePositions = spec.entrance.map(
  (waypoint) => waypoint.threePos as Point,
);
const entranceTargets = spec.entrance.map(
  (waypoint) => waypoint.threeTarget as Point,
);

export function entrancePose(progress: number): Pose {
  const t = clamp(progress);
  const first = cameraPose("portal");
  const last = cameraPose("overview");
  return {
    ...first,
    position: sampleEntrance(entrancePositions, t),
    target: sampleEntrance(entranceTargets, t),
    portraitFov: lerp(first.portraitFov, last.portraitFov, t),
    landscapeFov: lerp(first.landscapeFov, last.landscapeFov, t),
  };
}

export function graphPath(from: Node, to: Node): Point[] | null {
  const edge = spec.edges.find(
    (edge) =>
      (edge.from === from && edge.to === to) ||
      (edge.from === to && edge.to === from),
  );
  if (!edge) return null;
  const points = edge.waypointsThree as Point[];
  return edge.from === from ? points : [...points].reverse();
}

export function cameraMove(from: Node, to: Node) {
  const path = graphPath(from, to);
  if (!path) return null;
  const a = cameraPose(from);
  const b = cameraPose(to);
  const lengths = path
    .slice(1)
    .map((point, index) => distance(path[index], point));
  const length = lengths.reduce((total, part) => total + part, 0);
  if (!length) return null;
  const ease = (x: number) => x * x * (3 - 2 * x);
  return {
    duration: Math.min(1750, Math.max(780, 600 + length * 190)),
    sample(progress: number): Pose {
      const t = clamp(progress);
      let remaining = t * length;
      let index = 0;
      while (index < lengths.length - 1 && remaining > lengths[index])
        remaining -= lengths[index++];
      // Ease within every verified segment. Position never cuts a corner outside the graph.
      const position = mix(
        path[index],
        path[index + 1],
        ease(clamp(remaining / lengths[index])),
      );
      const orientation = ease(t);
      return {
        position,
        target: mix(a.target, b.target, orientation),
        portraitFov: lerp(a.portraitFov, b.portraitFov, orientation),
        landscapeFov: lerp(a.landscapeFov, b.landscapeFov, orientation),
        near: lerp(a.near, b.near, orientation),
        far: lerp(a.far, b.far, orientation),
      };
    },
  };
}

export class StudioJourney {
  state: JourneyState = { phase: "portal", node: "overview" };
  pose = cameraPose("portal");
  private frame = 0;
  private pending?: Node;
  private disposed = false;
  private frameClock = 0;

  constructor(
    private readonly paint: (pose: Pose) => void,
    private readonly change: (state: JourneyState) => void,
    private readonly reduce: () => boolean,
  ) {}

  scroll(progress: number) {
    if (
      this.disposed ||
      this.state.phase === "focused" ||
      this.state.phase === "moving"
    )
      return;
    const phase =
      progress >= 0.998 ? "overview" : progress > 0.002 ? "entering" : "portal";
    if (this.reduce() && phase === "entering") return;
    this.render(entrancePose(phase === "overview" ? 1 : progress));
    if (phase !== this.state.phase) this.publish({ phase, node: "overview" });
  }

  focus(to: Node, immediate = false) {
    if (this.disposed) return;
    if (this.state.phase === "moving") {
      this.pending = to === this.state.destination ? undefined : to;
      return;
    }
    if (this.state.phase === "portal" || this.state.phase === "entering")
      this.scroll(1);
    if (this.state.node === to) return;
    const move = cameraMove(this.state.node, to);
    if (!move) return;
    const arrive = () => {
      this.render(cameraPose(to));
      const queued = this.pending;
      this.pending = undefined;
      const state: JourneyState = {
        phase: to === "overview" ? "overview" : "focused",
        node: to,
      };
      if (queued && queued !== to) {
        this.state = state;
        this.focus(queued);
      } else this.publish(state);
    };
    if (immediate || this.reduce()) return arrive();
    this.publish({ phase: "moving", node: this.state.node, destination: to });
    let time = 0;
    let previous = 0;
    let clock = this.frameClock;
    const tick = (now: number) => {
      if (this.disposed) return;
      if (clock !== this.frameClock || document.hidden) previous = 0;
      clock = this.frameClock;
      time += previous ? now - previous : 0;
      previous = now;
      if (time >= move.duration) return arrive();
      this.render(move.sample(time / move.duration));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private render(pose: Pose) {
    this.pose = pose;
    this.paint(pose);
  }

  private publish(state: JourneyState) {
    this.state = state;
    this.change(state);
  }

  resetFrameClock() {
    this.frameClock += 1;
  }

  dispose() {
    this.disposed = true;
    this.pending = undefined;
    cancelAnimationFrame(this.frame);
  }
}
