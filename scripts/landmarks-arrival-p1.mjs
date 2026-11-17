import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
const raw = await readFile(
  "public/prototype-assets/arrival-p1/g1-locked-clay.glb",
);
const gltf = await new GLTFLoader().parseAsync(
  raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
  "",
);
const group = new THREE.Group();
group.rotation.y = -0.08;
group.add(gltf.scene);
group.updateMatrixWorld(true);
const w = 1586,
  h = 992,
  hostH = 927,
  top = 30;
const camera = new THREE.PerspectiveCamera(30, w / hostH, 0.1, 100);
camera.position.set(-12.5, 8, 17);
camera.lookAt(0, 3.5, 0);
camera.setViewOffset(w * 0.87, hostH, -w * 0.3, 0, w, hostH);
camera.updateMatrixWorld();
const objects = [];
gltf.scene.traverse((ob) => {
  if (!ob.isMesh) return;
  const a = ob.geometry.attributes.position;
  const bounds = {
    left: Infinity,
    right: -Infinity,
    top: Infinity,
    bottom: -Infinity,
  };
  for (let i = 0; i < a.count; i++) {
    const p = new THREE.Vector3()
      .fromBufferAttribute(a, i)
      .applyMatrix4(ob.matrixWorld)
      .project(camera);
    const x = ((p.x + 1) * w) / 2,
      y = top + ((1 - p.y) * hostH) / 2;
    bounds.left = Math.min(bounds.left, x);
    bounds.right = Math.max(bounds.right, x);
    bounds.top = Math.min(bounds.top, y);
    bounds.bottom = Math.max(bounds.bottom, y);
  }
  objects.push({
    name: ob.name,
    screenBounds: bounds,
    normalized: {
      left: bounds.left / w,
      right: bounds.right / w,
      top: bounds.top / h,
      bottom: bounds.bottom / h,
    },
  });
});
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h } });
await page.goto("http://127.0.0.1:3210/prototype/arrival/en?asset=p1");
await page.waitForSelector('[data-blender-status="ready"]');
const headline = await page.locator("h1").evaluate((h) => {
  const cs = getComputedStyle(h),
    c = document.createElement("canvas").getContext("2d");
  c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  c.letterSpacing = cs.letterSpacing;
  const text = c.measureText(h.textContent),
    r = h.getBoundingClientRect();
  return {
    element: r.toJSON(),
    glyphXEstimate: {
      left: r.left - text.actualBoundingBoxLeft,
      right: r.left + text.actualBoundingBoxRight,
    },
    method:
      "Canvas actualBoundingBox with computed font/letter-spacing; estimated ink bounds, not pixel segmentation",
  };
});
await browser.close();
await writeFile(
  "docs/phase-2a-s0-p1/GEOMETRY_LANDMARKS.json",
  JSON.stringify(
    {
      viewport: [w, h],
      hostHeight: hostH,
      hostTop: top,
      method:
        "Project every exported clay-mesh vertex using the unchanged browser camera. Bounds include occluded vertices, not visible-pixel segmentation.",
      headline,
      objects,
    },
    null,
    2,
  ),
);
console.log(headline);
