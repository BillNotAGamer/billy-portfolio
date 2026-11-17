import * as THREE from "three";

// Original paper field corresponding to the prototype CSS radial gradient.
// P1 renders it opaquely so physical glass can sample a real scene background.
// This contains no concept-image pixels, external assets or content data.
export function paperBackdrop(host: HTMLDivElement, exposure: number) {
  const size = 256;
  const pixels = new Float32Array(size * size * 4);
  const texture = new THREE.DataTexture(
    pixels,
    size,
    size,
    THREE.RGBAFormat,
    THREE.FloatType,
  );
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.flipY = true;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  // Invert the installed r187 ACES fit, keeping the background scene-linear.
  // An sRGB background bypasses tone mapping but its transmitted sample does not:
  // that double treatment creates a pale rectangle in otherwise clear glass.
  const inputInverse = new THREE.Matrix3()
    .set(
      0.59719,
      0.35458,
      0.04823,
      0.076,
      0.90834,
      0.01566,
      0.0284,
      0.13383,
      0.83777,
    )
    .invert();
  const outputInverse = new THREE.Matrix3()
    .set(
      1.60475,
      -0.53108,
      -0.07367,
      -0.10208,
      1.10813,
      -0.00605,
      -0.00327,
      -0.07276,
      1.07602,
    )
    .invert();
  const color = new THREE.Color();
  const vector = new THREE.Vector3();
  function inverseFit(value: number) {
    const a = 1 - 0.983729 * value,
      b = 0.0245786 - 0.432951 * value,
      c = -0.000090537 - 0.238081 * value;
    return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  }
  let last = "";
  return {
    texture,
    update() {
      const rect = host.getBoundingClientRect();
      const main = host.closest("main")?.getBoundingClientRect() ?? rect;
      const x = rect.left - main.left,
        y = rect.top - main.top;
      const key = [
        rect.width,
        rect.height,
        main.width,
        main.height,
        x,
        y,
      ].join();
      if (key === last) return;
      last = key;
      const stops = [
        [240, 230, 214],
        [232, 221, 202],
        [212, 198, 178],
      ];
      const rx = main.width * 0.66 * Math.SQRT2;
      const ry = main.height * 0.7 * Math.SQRT2;
      for (let py = 0; py < size; py++)
        for (let px = 0; px < size; px++) {
          const dx =
            (x + (px / (size - 1)) * rect.width - main.width * 0.34) / rx;
          const dy =
            (y + (py / (size - 1)) * rect.height - main.height * 0.3) / ry;
          const t = Math.min(1, Math.hypot(dx, dy));
          const index = t <= 0.58 ? 0 : 1;
          const blend = index === 0 ? t / 0.58 : (t - 0.58) / 0.42;
          const rgb = stops[index].map(
            (v, c) => (v * (1 - blend) + stops[index + 1][c] * blend) / 255,
          );
          color.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
          vector.set(color.r, color.g, color.b).applyMatrix3(outputInverse);
          vector
            .set(
              inverseFit(vector.x),
              inverseFit(vector.y),
              inverseFit(vector.z),
            )
            .applyMatrix3(inputInverse)
            .multiplyScalar(0.6 / exposure);
          const i = (py * size + px) * 4;
          pixels[i] = vector.x;
          pixels[i + 1] = vector.y;
          pixels[i + 2] = vector.z;
          pixels[i + 3] = 1;
        }
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}
