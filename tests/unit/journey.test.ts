import { describe, expect, it } from "vitest";
import * as T from "three";
import museum from "../../assets-source/museum/museum.json";
import {
  BEAT_STOPS,
  DESKTOP_KEYS,
  PACES,
  REST_STOPS,
  SPANS,
  curvePoint,
  keysFor,
  sample,
  snapToBeat,
} from "../../components/astra/journey";

describe("museum.json journey contract", () => {
  it("keys run from 0 to 1 in order and every beat is an authored key", () => {
    const ps = DESKTOP_KEYS.map((k) => k.p);
    expect(ps[0]).toBe(0);
    expect(ps.at(-1)).toBe(1);
    for (let i = 1; i < ps.length; i++)
      expect(ps[i]).toBeGreaterThan(ps[i - 1]);
    for (const b of museum.beats) expect(ps).toContain(b.p);
  });
  it("five destinations in journey order, three exhibit positions, exactly five Maker spots", () => {
    const chapters = museum.beats.map((b) => b.chapter);
    expect([...new Set(chapters)]).toEqual([0, 1, 2, 3, 4]);
    expect(chapters).toEqual([...chapters].sort((a, b) => a - b));
    expect(museum.plan.exhibits).toHaveLength(3);
    expect(museum.plan.maker.spots).toHaveLength(5); // owner decision D11
  });
  it("narrow-viewport overrides reference real keys and keep every field finite", () => {
    const n = DESKTOP_KEYS.length;
    for (const i of Object.keys(museum.journey.portrait.keys))
      expect(Number(i)).toBeLessThan(n);
    for (const k of keysFor(true))
      for (const v of [...k.pos, ...k.look, k.fov, k.shift, k.rise ?? 0])
        expect(Number.isFinite(v)).toBe(true);
  });
});

describe("guided camera choreography", () => {
  for (const portrait of [false, true]) {
    const keys = keysFor(portrait);
    it(`settles exactly on each composition (${portrait ? "mobile" : "desktop"})`, () => {
      const m = new T.Matrix4(),
        q = new T.Quaternion();
      for (const k of keys.filter((x) => REST_STOPS.includes(x.p))) {
        const pose = sample(keys, k.p);
        expect(
          pose.position.distanceTo(new T.Vector3().fromArray(k.pos)),
        ).toBeLessThan(1e-6);
        m.lookAt(
          new T.Vector3().fromArray(k.pos),
          new T.Vector3().fromArray(k.look),
          new T.Vector3(0, 1, 0),
        );
        q.setFromRotationMatrix(m);
        expect(pose.quaternion.angleTo(q)).toBeLessThan(1e-6);
        expect(pose.fov).toBeCloseTo(k.fov, 6);
        expect(pose.shift).toBeCloseTo(k.shift, 6);
        expect(pose.rise).toBeCloseTo(k.rise ?? 0, 6);
      }
    });
    it(`passes through every waypoint without stopping (${portrait ? "mobile" : "desktop"})`, () => {
      const waypoints = keys.filter((x) => !REST_STOPS.includes(x.p));
      expect(waypoints.length).toBeGreaterThanOrEqual(3);
      for (const w of waypoints) {
        const span = SPANS.find((s) => s.from < w.p && w.p < s.to)!;
        // The pose nearest the waypoint lies on it, and the camera is moving there.
        let best = Infinity,
          at = span.from;
        for (let i = 0; i <= 4000; i++) {
          const p = span.from + ((span.to - span.from) * i) / 4000;
          const d = sample(keys, p).position.distanceTo(
            new T.Vector3().fromArray(w.pos),
          );
          if (d < best) [best, at] = [d, p];
        }
        expect(best).toBeLessThan(0.02);
        const step = (span.to - span.from) / 400;
        const speed =
          sample(keys, at + step).position.distanceTo(
            sample(keys, at - step).position,
          ) /
          (2 * step);
        const average =
          sample(keys, span.to).position.distanceTo(
            sample(keys, span.from).position,
          ) /
          (span.to - span.from);
        expect(speed).toBeGreaterThan(0.5 * average);
      }
    });
    it(`comes to rest at each composition and walks the corridor evenly (${portrait ? "mobile" : "desktop"})`, () => {
      const speed = (p: number, h = 1e-4) =>
        sample(keys, Math.min(1, p + h)).position.distanceTo(
          sample(keys, Math.max(0, p - h)).position,
        ) /
        (Math.min(1, p + h) - Math.max(0, p - h));
      for (const s of SPANS) {
        const mid = speed((s.from + s.to) / 2);
        expect(speed(s.from + 1e-4)).toBeLessThan(0.05 * mid);
        expect(speed(s.to - 1e-4)).toBeLessThan(0.05 * mid);
      }
      const walk = SPANS.find((s) => s.pace === "walk")!;
      const speeds = [0.25, 0.4, 0.5, 0.6, 0.75].map((x) =>
        speed(walk.from + x * (walk.to - walk.from)),
      );
      expect(Math.max(...speeds) / Math.min(...speeds)).toBeLessThan(1.05);
    });
    it(`keeps the horizon level between compositions (${portrait ? "mobile" : "desktop"})`, () => {
      const up = new T.Vector3(),
        right = new T.Vector3();
      for (let i = 0; i <= 1000; i++) {
        const pose = sample(keys, i / 1000);
        right.set(1, 0, 0).applyQuaternion(pose.quaternion);
        up.set(0, 1, 0).applyQuaternion(pose.quaternion);
        expect(Math.abs(right.y)).toBeLessThan(1e-9);
        expect(up.y).toBeGreaterThan(0);
      }
    });
    it(`moves continuously without jumps or abrupt turns (${portrait ? "mobile" : "desktop"})`, () => {
      const steps = 4000;
      let prev = sample(keys, 0);
      let worstMove = 0,
        worstTurn = 0;
      for (let i = 1; i <= steps; i++) {
        const pose = sample(keys, i / steps);
        worstMove = Math.max(
          worstMove,
          pose.position.distanceTo(prev.position),
        );
        worstTurn = Math.max(
          worstTurn,
          pose.quaternion.angleTo(prev.quaternion),
        );
        prev = pose;
      }
      // At 4,000 samples, no step moves more than 0.2 m or turns more than 1.5 degrees.
      expect(worstMove).toBeLessThan(0.2);
      expect(T.MathUtils.radToDeg(worstTurn)).toBeLessThan(1.5);
    });
  }
  it("raises the lens instead of pitching the camera, so verticals stay vertical", () => {
    const raised = DESKTOP_KEYS.filter((k) => (k.rise ?? 0) > 0);
    expect(raised.length).toBeGreaterThanOrEqual(5);
    for (const k of raised) expect(k.look[1]).toBe(k.pos[1]);
  });
  it("clamps progress and handles non-finite input", () => {
    const keys = keysFor(false);
    const at = (p: number, pos: number[]) =>
      expect(
        sample(keys, p).position.distanceTo(new T.Vector3().fromArray(pos)),
      ).toBeLessThan(1e-9);
    at(-3, keys[0].pos);
    at(9, keys.at(-1)!.pos);
    at(NaN, keys[0].pos);
  });
  it("paces each span from rest to rest", () => {
    expect(SPANS.map((s) => s.pace)).toEqual([
      "arrival",
      "passage",
      "focus",
      "focus",
      "focus",
      "passage",
      "walk",
      "reveal",
    ]);
    for (const ease of Object.values(PACES)) {
      expect(ease(0)).toBeCloseTo(0, 12);
      expect(ease(1)).toBeCloseTo(1, 12);
      for (let t = 0; t < 1; t += 0.01)
        expect(ease(t + 0.01)).toBeGreaterThanOrEqual(ease(t) - 1e-12);
    }
  });
  it("reduced motion reaches only the authored compositions", () => {
    for (let p = 0; p <= 1; p += 0.01)
      expect(BEAT_STOPS).toContain(snapToBeat(p));
    expect(snapToBeat(0.34)).toBe(0.3571);
  });
  it("the curve passes through its control points", () => {
    const pts = [
      [0, 0, 0],
      [4, 1, 0],
      [5, 1, -6],
      [9, 2, -8],
    ];
    for (let k = 0; k < pts.length - 1; k++) {
      expect(curvePoint(pts, k, 0)).toEqual(pts[k]);
      curvePoint(pts, k, 1).forEach((v, i) =>
        expect(v).toBeCloseTo(pts[k + 1][i], 9),
      );
    }
  });
});
