import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import museum from "../../assets-source/museum/museum.json";
import { BEATS, GALLERY_BEAT, beatAt } from "../../components/astra/beats";
import {
  BAYS,
  FRAME,
  PRINT,
  createWalk,
  pickBay,
  stageFor,
  viewpoint,
  type Stance,
} from "../../components/astra/gallery-wing";
import {
  MAX_CROP,
  coverRect,
  cropLoss,
  groundOf,
  wrapText,
} from "../../components/astra/exhibition-print";
import { keysFor, sample, snapToBeat } from "../../components/astra/journey";

/** World positions of one material's vertices in the museum GLB. */
function verticesOf(material: string) {
  const b = fs.readFileSync(
    path.resolve(__dirname, "../../public/museum/architecture/museum.glb"),
  );
  const length = b.readUInt32LE(12),
    json = JSON.parse(b.toString("utf8", 20, 20 + length)),
    bin = 20 + length + 8;
  const out: number[][] = [];
  for (const node of json.nodes) {
    if (node.mesh === undefined) continue;
    for (const p of json.meshes[node.mesh].primitives) {
      if (json.materials[p.material].name !== material) continue;
      expect(
        node.rotation ?? node.translation ?? node.scale ?? null,
      ).toBeNull();
      const a = json.accessors[p.attributes.POSITION],
        v = json.bufferViews[a.bufferView];
      const start = bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
      for (let i = 0; i < a.count; i++)
        out.push(
          [0, 4, 8].map((o) =>
            b.readFloatLE(start + i * (v.byteStride ?? 12) + o),
          ),
        );
    }
  }
  return out;
}

describe("Gallery bays", () => {
  it("stand where the architecture hangs its eight prints", () => {
    const prints = verticesOf("BM_Print");
    for (const bay of BAYS) {
      const face = prints.filter(
        ([x, , z]) =>
          Math.abs(x - bay.face) < 0.002 &&
          Math.abs(z - bay.z) < PRINT.width / 2 + 0.01,
      );
      expect(face.length, bay.id).toBeGreaterThanOrEqual(4);
      const ys = face.map((v) => v[1]),
        zs = face.map((v) => v[2]);
      expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(PRINT.height, 2);
      expect(Math.max(...zs) - Math.min(...zs)).toBeCloseTo(PRINT.width, 2);
      expect((Math.max(...ys) + Math.min(...ys)) / 2).toBeCloseTo(bay.y, 2);
    }
    expect(prints.length).toBeGreaterThanOrEqual(8 * 4);
  });
  it("alternate left and right along four rows toward the Maker", () => {
    expect(BAYS.map((b) => b.side)).toEqual([-1, 1, -1, 1, -1, 1, -1, 1]);
    const z = BAYS.map((b) => b.z);
    expect([...z].sort((a, b) => b - a)).toEqual(z);
    expect(new Set(z).size).toBe(4);
  });
});

describe("Corridor", () => {
  for (const portrait of [false, true])
    it(`is one straight line facing the Maker (${portrait ? "mobile" : "desktop"})`, () => {
      const keys = keysFor(portrait),
        { p, until } = BEATS[GALLERY_BEAT];
      const first = sample(keys, p);
      let z = first.position.z;
      for (let i = 0; i <= 200; i++) {
        const pose = sample(keys, p + ((until! - p) * i) / 200);
        expect(pose.position.x).toBeCloseTo(
          museum.plan.maker.portrait.center[0],
          6,
        );
        expect(pose.position.y).toBeCloseTo(1.7, 6);
        // The same direction throughout: straight down the axis, never toward a wall.
        expect(pose.quaternion.angleTo(first.quaternion)).toBeLessThan(1e-6);
        expect(Math.abs(pose.quaternion.y)).toBeLessThan(1e-6);
        expect(pose.position.z).toBeLessThanOrEqual(z + 1e-9);
        z = pose.position.z;
      }
    });
  it("belongs to the gallery from end to end, also with reduced motion", () => {
    const { p, until } = BEATS[GALLERY_BEAT];
    for (let i = 0; i <= 50; i++) {
      const at = p + ((until! - p) * i) / 50;
      expect(beatAt(at)).toBe(GALLERY_BEAT);
      expect(snapToBeat(at)).toBe(p);
    }
    expect(beatAt(1)).toBe(BEATS.length - 1);
    expect(beatAt(0)).toBe(0);
  });
  it("is walked slowly: below the hall's average pace", () => {
    const { p, until } = BEATS[GALLERY_BEAT];
    const keys = keysFor(false);
    const speed = (a: number, b: number) =>
      sample(keys, a).position.distanceTo(sample(keys, b).position) /
      ((b - a) * museum.journey.scroll);
    const hall = BEATS.filter((b) => b.chapter === 2).map((b) => b.p);
    const paces = hall.slice(1).map((b, i) => speed(hall[i], b));
    expect(speed(p, until!)).toBeLessThan(
      paces.reduce((a, b) => a + b) / paces.length,
    );
  });
});

describe("Pointing at a bay", () => {
  const all = () => true;
  const toward = (id: string, from: [number, number, number], dy = 0) => {
    const b = BAYS.find((x) => x.id === id)!;
    return [b.face - from[0], b.y + dy - from[1], b.z - from[2]] as const;
  };
  it("finds the frame and the plate on both walls", () => {
    const eye: [number, number, number] = [9, 1.7, -70];
    for (const id of ["bay-03", "bay-04", "bay-05", "bay-06"] as const) {
      expect(pickBay(eye, toward(id, eye), all)).toBe(id);
      const b = BAYS.find((x) => x.id === id)!;
      expect(
        pickBay(
          eye,
          [b.face - eye[0], b.plate.y - eye[1], b.plate.z - eye[2]],
          all,
        ),
      ).toBe(id);
    }
  });
  it("ignores empty bays, bare wall, the corridor's end and what lies behind", () => {
    const eye: [number, number, number] = [9, 1.7, -70];
    expect(
      pickBay(eye, toward("bay-03", eye), (b) => b.id !== "bay-03"),
    ).toBeNull();
    expect(pickBay(eye, toward("bay-03", eye, 3), all)).toBeNull();
    expect(pickBay(eye, [0, 0, -1], all)).toBeNull();
    const b = toward("bay-01", eye);
    expect(pickBay(eye, [-b[0], -b[1], -b[2]], all)).toBeNull();
  });
  it("does not look around a pilaster or through the wall beside the portal", () => {
    // From close beside the wall, the neighbouring niche's reveal hides its frame.
    const beside: [number, number, number] = [2.2, 1.7, -78];
    expect(pickBay(beside, toward("bay-05", beside), all)).toBeNull();
    const hall: [number, number, number] = [10, 1.7, -55];
    expect(pickBay(hall, toward("bay-01", hall), all)).toBeNull();
    expect(pickBay(hall, toward("bay-05", hall), all)).toBe("bay-05");
  });
});

describe("Standing before a work", () => {
  const sizes = [
    [320, 568],
    [360, 740],
    [390, 844],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ] as const;
  it("keeps the visitor inside the corridor, level and square to the picture", () => {
    for (const bay of BAYS)
      for (const [w, h] of sizes)
        for (const mode of ["art", "details"] as const) {
          const s = viewpoint(bay.id, mode, w, h);
          expect(s.x).toBeGreaterThan(museum.plan.gallery.x[0] + 0.6);
          expect(s.x).toBeLessThan(museum.plan.gallery.x[1] - 0.6);
          expect(s.z).toBe(bay.z);
          expect(s.y).toBeCloseTo(1.7, 6);
          expect(s.pitch).toBe(0);
          expect(s.yaw).toBeCloseTo((-bay.side * Math.PI) / 2, 9);
          expect(s.fov).toBeLessThan(80);
        }
  });
  it("fits the whole frame into the free stage, centred", () => {
    for (const bay of BAYS)
      for (const [w, h] of sizes)
        for (const mode of ["art", "details"] as const) {
          const s = viewpoint(bay.id, mode, w, h),
            stage = stageFor(mode, w, h);
          const distance = Math.abs(bay.face - s.x);
          const scale = h / (2 * distance * Math.tan((s.fov * Math.PI) / 360));
          const cx = w / 2 + s.shift * w,
            cy = h / 2 + s.rise * h - (bay.y - s.y) * scale;
          const halfW = (FRAME.width / 2) * scale,
            halfH = (FRAME.height / 2) * scale;
          const label = `${bay.id} ${mode} ${w}x${h}`;
          expect(cx - halfW, label).toBeGreaterThanOrEqual(stage.left - 1);
          expect(cx + halfW, label).toBeLessThanOrEqual(w - stage.right + 1);
          expect(cy - halfH, label).toBeGreaterThanOrEqual(stage.top - 1);
          expect(cy + halfH, label).toBeLessThanOrEqual(h - stage.bottom + 1);
        }
  });
});

describe("The walk between corridor and work", () => {
  const start: Stance = {
    x: 9,
    y: 1.7,
    z: -70,
    yaw: 0,
    pitch: 0,
    fov: 50,
    shift: 0,
    rise: 0.06,
  };
  const goal = viewpoint("bay-04", "art", 1440, 900);
  it("starts at once, never overshoots, and arrives exactly", () => {
    const walk = createWalk(start);
    walk.goal = goal;
    walk.step(1 / 60);
    expect(walk.value.x).not.toBe(start.x);
    let t = 0,
      before = walk.value.x;
    while (!walk.step(1 / 60) && t++ < 1000) {
      expect(walk.value.x).toBeGreaterThanOrEqual(before - 1e-9);
      expect(walk.value.x).toBeLessThanOrEqual(goal.x + 1e-6);
      before = walk.value.x;
    }
    expect(walk.value).toEqual(goal);
    expect(t / 60).toBeLessThan(5);
  });
  it("turns back in mid-step without a jump, to exactly where it started", () => {
    const walk = createWalk(start);
    walk.goal = goal;
    for (let i = 0; i < 25; i++) walk.step(1 / 60);
    const velocityBefore = { ...walk.value };
    walk.step(1 / 60);
    const stepBefore = walk.value.x - velocityBefore.x;
    walk.goal = { ...start };
    const here = walk.value.x;
    walk.step(1 / 60);
    // Momentum carries over: the next step differs from the last by little.
    expect(Math.abs(walk.value.x - here - stepBefore)).toBeLessThan(0.02);
    for (let i = 0; i < 1000 && !walk.step(1 / 60); i++);
    expect(walk.value).toEqual(start);
  });
  it("is independent of the frame rate, and immediate when motion is reduced", () => {
    const run = (dt: number) => {
      const walk = createWalk(start);
      walk.goal = goal;
      for (let t = 0; t < 0.8 - 1e-9; t += dt) walk.step(dt);
      return walk.value.x;
    };
    expect(run(1 / 120)).toBeCloseTo(run(1 / 30), 6);
    const still = createWalk(start);
    still.goal = goal;
    expect(still.step(1 / 60, true)).toBe(true);
    expect(still.value).toEqual(goal);
  });
});

describe("Exhibition print layout", () => {
  const measure = (s: string) => s.length * 10;
  it("wraps, and ends with an ellipsis only when text does not fit", () => {
    expect(wrapText("one two three", 70, 3, measure)).toEqual({
      lines: ["one two", "three"],
      complete: true,
    });
    const cut = wrapText("one two three four five", 70, 2, measure);
    expect(cut.complete).toBe(false);
    expect(cut.lines).toHaveLength(2);
    expect(cut.lines[1].endsWith("…")).toBe(true);
    for (const l of cut.lines) expect(measure(l)).toBeLessThanOrEqual(70);
    expect(wrapText("", 70, 2, measure).lines).toEqual([]);
  });
  it("fills the picture area around the focus point, without leaving the image", () => {
    const s = coverRect(1600, 1600, 3, 1.5, [0.5, 0]);
    expect(s).toEqual({ x: 0, y: 0, w: 1600, h: 800 });
    for (const focus of [
      [0, 0],
      [1, 1],
      [0.3, 0.9],
    ] as [number, number][]) {
      const r = coverRect(900, 1600, 3, 1.66, focus);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(900 + 1e-6);
      expect(r.y + r.h).toBeLessThanOrEqual(1600 + 1e-6);
      expect(r.w / r.h).toBeCloseTo(3 / 1.66, 6);
    }
  });
  it("crops wide screenshots and shows tall ones whole", () => {
    expect(cropLoss(16, 9, 3.12, 1.66)).toBeLessThan(MAX_CROP);
    expect(cropLoss(4, 3, 3.12, 1.66)).toBeLessThan(MAX_CROP);
    expect(cropLoss(9, 16, 3.12, 1.66)).toBeGreaterThan(MAX_CROP);
  });
  it("gives a project the same ground wherever it hangs", () => {
    expect(groundOf("freight-operations")).toBe(groundOf("freight-operations"));
    expect(
      new Set(
        [
          "freight-operations",
          "hospitality-platform",
          "logistics-client-portal",
        ].map(groundOf),
      ).size,
    ).toBe(3);
  });
});
