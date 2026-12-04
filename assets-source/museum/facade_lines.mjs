// The Light Court facade as linework, for the loading composition ("The Museum Awakens", D46).
//
// Derived from the approved building, not drawn by hand: the feature edges of the exported
// architecture (public/museum/architecture/museum.glb) are seen from the journey's arrival camera
// (museum.json journey.keys[0], and its narrow-screen override), hidden lines are removed with a
// software depth buffer, and the visible runs are written as SVG path data in the camera's own
// frame. At the reveal the drawing therefore lies on the rendered facade.
//
//   node assets-source/museum/facade_lines.mjs      â†’ components/astra/facade-lines.ts
//
// Coordinates: x right, y down, in thousandths of half the viewport height, origin at the frame's
// centre (a vertical-field camera keeps its height whatever the width). No dependencies.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const GLB = path.join(root, "public/museum/architecture/museum.glb");
const OUT = path.join(root, "components/astra/facade-lines.ts");
const museum = JSON.parse(
  fs
    .readFileSync(path.join(root, "assets-source/museum/museum.json"), "utf8")
    .replace(/^ï»¿/, ""),
);

// ---- GLB ------------------------------------------------------------------------------------------
const bytes = fs.readFileSync(GLB);
const glbHash = createHash("sha256").update(bytes).digest("hex");
const jsonLength = bytes.readUInt32LE(12);
const gltf = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString("utf8"));
const binStart = 20 + jsonLength + 8;
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function accessor(i) {
  const a = gltf.accessors[i];
  const view = gltf.bufferViews[a.bufferView];
  const n = COMPONENTS[a.type];
  const offset = binStart + (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const stride = view.byteStride ?? 0;
  const size = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }[a.componentType];
  const read = {
    5126: (o) => bytes.readFloatLE(o),
    5125: (o) => bytes.readUInt32LE(o),
    5123: (o) => bytes.readUInt16LE(o),
    5121: (o) => bytes.readUInt8(o),
  }[a.componentType];
  const out = new Float64Array(a.count * n);
  for (let k = 0; k < a.count; k++)
    for (let c = 0; c < n; c++)
      out[k * n + c] = read(offset + k * (stride || n * size) + c * size);
  return out;
}
/** World-space triangles of the named nodes (the export bakes transforms into the vertices). */
function triangles(names) {
  const tris = [];
  for (const node of gltf.nodes) {
    if (node.mesh === undefined || !names.has(node.name)) continue;
    if (node.translation || node.rotation || node.scale || node.matrix)
      throw new Error(`unexpected node transform on ${node.name}`);
    for (const p of gltf.meshes[node.mesh].primitives) {
      const pos = accessor(p.attributes.POSITION);
      const idx =
        p.indices !== undefined
          ? accessor(p.indices)
          : Float64Array.from({ length: pos.length / 3 }, (_, i) => i);
      for (let t = 0; t < idx.length; t += 3) {
        const v = [0, 1, 2].map((j) => {
          const k = idx[t + j] * 3;
          return [pos[k], pos[k + 1], pos[k + 2]];
        });
        tris.push(v);
      }
    }
  }
  return tris;
}

// Stone, walls, ground and bronze occlude; glass frames are drawn but never hide anything.
const OCCLUDERS = new Set(["BM_ExtStatic", "BM_MetalExt", "BM_IntStatic"]);
const DRAWN = {
  structure: new Set(["BM_ExtStatic"]),
  bronze: new Set(["BM_MetalExt"]),
  glass: new Set(["BM_Glazing", "BM_GlazingBridge"]),
};

// ---- Camera ---------------------------------------------------------------------------------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
function camera(key) {
  const forward = norm(sub(key.look, key.pos));
  const right = norm(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const f = 1 / Math.tan((key.fov * Math.PI) / 360);
  const near = 0.3;
  /** Camera space: x right, y up, z forward (distance). */
  const view = (p) => {
    const d = sub(p, key.pos);
    return [dot(d, right), dot(d, up), dot(d, forward)];
  };
  /** Height-normalized screen units: u right, v down; the lens rise lowers the horizon. */
  const screen = (c) => [
    (c[0] / c[2]) * f,
    -(c[1] / c[2]) * f + 2 * (key.rise ?? 0),
  ];
  return { view, screen, near };
}

// ---- Depth buffer ---------------------------------------------------------------------------------
const W = 2400,
  H = 1000,
  U = 2.4; // u âˆˆ [-U, U], v âˆˆ [-1, 1]
const px = (u) => ((u + U) / (2 * U)) * W;
const py = (v) => ((v + 1) / 2) * H;
function clipNear(poly, near) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const ina = a[2] >= near,
      inb = b[2] >= near;
    if (ina) out.push(a);
    if (ina !== inb) {
      const t = (near - a[2]) / (b[2] - a[2]);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), near]);
    }
  }
  return out;
}
function depthBuffer(cam, tris) {
  const z = new Float32Array(W * H).fill(Infinity);
  for (const tri of tris) {
    const poly = clipNear(tri.map(cam.view), cam.near);
    if (poly.length < 3) continue;
    // Screen position and 1/z (linear in screen space) per vertex.
    const s = poly.map((c) => {
      const [u, v] = cam.screen(c);
      return [px(u), py(v), 1 / c[2]];
    });
    for (let k = 1; k + 1 < s.length; k++) raster(z, s[0], s[k], s[k + 1]);
  }
  return z;
}
function raster(z, a, b, c) {
  const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
  const maxX = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
  const maxY = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-9 || minX > maxX || minY > maxY) return;
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const X = x + 0.5,
        Y = y + 0.5;
      const w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area;
      const w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
      const depth = 1 / (w0 * a[2] + w1 * b[2] + w2 * c[2]);
      const i = y * W + x;
      if (depth < z[i]) z[i] = depth;
    }
}

// ---- Feature edges --------------------------------------------------------------------------------
const key = (p) => p.map((v) => Math.round(v * 1000)).join(",");
function featureEdges(tris) {
  const edges = new Map();
  for (const tri of tris) {
    const n = norm(cross(sub(tri[1], tri[0]), sub(tri[2], tri[0])));
    if (!Number.isFinite(n[0])) continue;
    for (let i = 0; i < 3; i++) {
      const a = tri[i],
        b = tri[(i + 1) % 3];
      const ka = key(a),
        kb = key(b);
      if (ka === kb) continue;
      const k = ka < kb ? ka + "|" + kb : kb + "|" + ka;
      const e = edges.get(k) ?? { a, b, normals: [] };
      e.normals.push(n);
      edges.set(k, e);
    }
  }
  const out = [];
  for (const e of edges.values()) {
    const [n0, n1] = e.normals;
    // Boundaries, creases sharper than 20Â°, and any edge shared by more than two faces.
    if (e.normals.length !== 2 || dot(n0, n1) < Math.cos((20 * Math.PI) / 180))
      out.push([e.a, e.b]);
  }
  return out;
}

/** The visible parts of each edge, as screen polylines. */
function visibleRuns(cam, zbuf, edges) {
  const runs = [];
  for (const [a, b] of edges) {
    let ca = cam.view(a),
      cb = cam.view(b);
    if (ca[2] < cam.near && cb[2] < cam.near) continue;
    if (ca[2] < cam.near || cb[2] < cam.near) {
      const t = (cam.near - ca[2]) / (cb[2] - ca[2]);
      const m = [
        ca[0] + t * (cb[0] - ca[0]),
        ca[1] + t * (cb[1] - ca[1]),
        cam.near,
      ];
      if (ca[2] < cam.near) ca = m;
      else cb = m;
    }
    const sa = cam.screen(ca),
      sb = cam.screen(cb);
    const pixels = Math.hypot(px(sb[0]) - px(sa[0]), py(sb[1]) - py(sa[1]));
    if (pixels < 2) continue;
    const steps = Math.ceil(pixels / 1.5);
    let run = null;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Perspective-correct point on the edge.
      const c = [
        ca[0] + t * (cb[0] - ca[0]),
        ca[1] + t * (cb[1] - ca[1]),
        ca[2] + t * (cb[2] - ca[2]),
      ];
      const [u, v] = cam.screen(c);
      const x = Math.floor(px(u)),
        y = Math.floor(py(v));
      let visible = false;
      if (x >= 0 && y >= 0 && x < W && y < H) {
        // Nearest surface around the sample: an edge is visible if nothing lies clearly in front.
        let nearest = Infinity;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const X = x + dx,
              Y = y + dy;
            if (X >= 0 && Y >= 0 && X < W && Y < H)
              nearest = Math.max(Math.min(nearest, zbuf[Y * W + X]), 0);
          }
        let farthest = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const X = x + dx,
              Y = y + dy;
            if (X >= 0 && Y >= 0 && X < W && Y < H)
              farthest = Math.max(farthest, Math.min(zbuf[Y * W + X], 1e9));
          }
        visible =
          c[2] <= Math.max(nearest, Math.min(farthest, c[2])) * 1.004 + 0.05;
      }
      if (visible) {
        if (!run) {
          run = [[u, v]];
          runs.push(run);
        } else run[1] = [u, v];
      } else run = null;
    }
  }
  return runs.filter((r) => r.length === 2);
}

// ---- Output ---------------------------------------------------------------------------------------
const q = (v) => Math.round(v * 1000);
function pathData(runs, bounds) {
  const kept = runs
    .map(([a, b]) => [
      [q(a[0]), q(a[1])],
      [q(b[0]), q(b[1])],
    ])
    .filter(
      ([a, b]) =>
        Math.hypot(b[0] - a[0], b[1] - a[1]) >= 6 &&
        [a, b].some(
          (p) =>
            Math.abs(p[0]) <= bounds.u * 1000 && p[1] >= -1000 && p[1] <= 1000,
        ),
    );
  // Draw from the ground up, and outward from the axis: the facade rises as it is drawn.
  kept.sort((r, s) => {
    const level = (x) => -Math.max(x[0][1], x[1][1]);
    return level(r) - level(s) || Math.abs(r[0][0]) - Math.abs(s[0][0]);
  });
  // Merge runs that continue one another into polylines.
  const out = [];
  let last = null;
  for (const [a, b] of kept) {
    if (last && last[0] === a[0] && last[1] === a[1])
      out.push(`L${b[0]} ${b[1]}`);
    else out.push(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
    last = b;
  }
  return { d: out.join(""), segments: kept.length };
}

function variant(keyOverride, bounds) {
  const k = { ...museum.journey.keys[0], ...keyOverride };
  const cam = camera(k);
  const zbuf = depthBuffer(cam, triangles(OCCLUDERS));
  const result = {
    key: { pos: k.pos, look: k.look, fov: k.fov, rise: k.rise ?? 0 },
  };
  for (const [group, names] of Object.entries(DRAWN))
    result[group] = pathData(
      visibleRuns(cam, zbuf, featureEdges(triangles(names))),
      bounds,
    );
  return result;
}

const desktop = variant({}, { u: 2.2 });
// Narrow screens include landscape phones (journey.portrait.maxWidth), so both cover wide frames.
const portrait = variant(museum.journey.portrait.keys["0"], { u: 2.2 });
const groups = Object.keys(DRAWN);
const body = (v) =>
  `{\n    key: ${JSON.stringify(v.key)},\n` +
  groups.map((g) => `    ${g}: ${JSON.stringify(v[g].d)},`).join("\n") +
  "\n  }";
const file = `// Generated by assets-source/museum/facade_lines.mjs â€” do not edit by hand.
// The Light Court facade seen from the arrival camera: visible feature edges of museum.glb
// (sha256 ${glbHash}).
// Units: thousandths of half the viewport height; origin at the frame's centre; y down.

export const FACADE_SOURCE_SHA256 = "${glbHash}";
export const FACADE_GROUPS = ${JSON.stringify(groups)} as const;
export const FACADE = {
  desktop: ${body(desktop)},
  portrait: ${body(portrait)},
} as const;
`;
fs.writeFileSync(OUT, file);
const report = (v) =>
  Object.fromEntries(
    groups.map((g) => [g, `${v[g].segments} runs, ${v[g].d.length} chars`]),
  );
console.log(
  JSON.stringify(
    {
      out: path.relative(root, OUT),
      bytes: Buffer.byteLength(file),
      desktop: report(desktop),
      portrait: report(portrait),
    },
    null,
    1,
  ),
);
