import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  parseCameraPath,
  sampleCameraPath,
  clampProgress,
  discreteProgress,
} from "../../lib/museum/camera-path";
describe("camera path trust boundary", () => {
  const good = () => ({
    version: 1,
    open: true,
    samples: [
      {
        progress: 0,
        position: [0, 1, 2],
        target: [0, 0, 0],
        mobile: [2, 3, 4],
        mobileTarget: [1, 0, 0],
      },
      {
        progress: 1,
        position: [10, 3, 4],
        target: [2, 0, 0],
        mobile: [4, 5, 6],
        mobileTarget: [3, 0, 0],
      },
    ],
  });
  it("interpolates pose and independent mobile target; clamps boundaries", () => {
    const p = parseCameraPath(good());
    expect(sampleCameraPath(p, 0.5).position).toEqual([5, 2, 3]);
    expect(sampleCameraPath(p, 0.5, true)).toEqual({
      position: [3, 4, 5],
      target: [2, 0, 0],
    });
    expect(sampleCameraPath(p, -1).position).toEqual([0, 1, 2]);
    expect(sampleCameraPath(p, 3).position).toEqual([10, 3, 4]);
  });
  it.each([
    null,
    {},
    { ...good(), version: 2 },
    { ...good(), open: false },
    { ...good(), samples: [good().samples[0]] },
    { ...good(), samples: [good().samples[1], good().samples[0]] },
    {
      ...good(),
      samples: good().samples.map((s) => ({ ...s, position: [NaN, 0, 0] })),
    },
    {
      ...good(),
      samples: good().samples.map((s) => ({ ...s, mobileTarget: undefined })),
    },
  ])("rejects malformed or unsafe input", (value) => {
    expect(() => parseCameraPath(value)).toThrow();
  });
  it("handles nonfinite input and discrete reduced-motion steps", () => {
    expect(clampProgress(NaN)).toBe(0);
    expect([0, 0.2, 0.5, 0.9].map(discreteProgress)).toEqual([0, 0.3, 0.57, 1]);
  });
  it.each(["lab1", "lab2"])(
    "loads the committed %s fixture end to end",
    (profile) => {
      const p = parseCameraPath(
        JSON.parse(
          readFileSync(
            `public/museum/camera/${profile}-reference.json`,
            "utf8",
          ),
        ),
      );
      expect(sampleCameraPath(p, 0).position).toEqual(p.samples[0].position);
      expect(sampleCameraPath(p, 1).target).toEqual(p.samples.at(-1)!.target);
      for (let i = 0; i <= 100; i++)
        expect(
          sampleCameraPath(p, i / 100, true).position.every(Number.isFinite),
        ).toBe(true);
    },
  );
});
