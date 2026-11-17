import * as THREE from "three";
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
const dir = "docs/phase-2a-s0-m0/evidence/final";
const data = JSON.parse(await readFile(`${dir}/results.json`));
const assembly = JSON.parse(
  await readFile("docs/phase-2a-s0-m0/evidence/verified-assembly.json"),
);
const safe = [];
const overlap = (a, b) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
for (const c of data.cases.filter((c) =>
  ["desktop", "native", "mobile", "mobile-vi"].includes(c.name),
)) {
  const bounds = JSON.parse(c.metrics.bounds),
    texts = c.metrics.textLineRects.filter((r) => r.text?.trim());
  const links = c.metrics.text.filter(
    (r) => r.rect.width && r.rect.height && r.rect.top >= 0 && r.text?.trim(),
  );
  const candidates = [];
  for (const b of bounds)
    for (const r of [...texts, ...links])
      if (overlap(b, r.rect))
        candidates.push({ mesh: b.name, text: r.text, rect: r.rect });
  safe.push({
    state: c.name,
    headline: c.metrics.headline,
    text_lines: texts,
    links,
    conservative_bbox_overlap_candidates: candidates,
    note: "Per-mesh projected vertex bounds include empty concavities; candidates require visual review. DOM text ranges include font ascent/descent, not pixel ink.",
  });
}
const native = data.cases.find((c) => c.name === "native");
const state = JSON.parse(native.metrics.scene);
const cam = new THREE.PerspectiveCamera(state.camera.fov, 1586 / 927, 0.1, 100);
cam.position.fromArray(state.camera.position);
cam.lookAt(...state.camera.target);
cam.setViewOffset(1379.82, 927, -475.8, 0, 1586, 927);
cam.updateMatrixWorld();
const voids = assembly.voids.map((v) => {
  const p = new THREE.Vector3(...v.center_y_up)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.08)
    .project(cam);
  return {
    ...v,
    screen: [(p.x + 1) * 793, 30 + (1 - p.y) * 463.5],
    inside_frustum: Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1,
  };
});
await writeFile(
  "docs/phase-2a-s0-m0/EDITORIAL_AND_VOIDS.json",
  JSON.stringify({ safe, voids }, null, 2),
);
const image = (await readFile(`${dir}/native.png`)).toString("base64");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1586, height: 1060 } });
await page.setContent(
  `<body style="margin:0;background:#eee4d3;font:18px Arial"><p>Annotated M0 diagnostic — actual Chrome source unchanged; circles are projected void centers.</p><div style="position:relative;width:1586px"><img style="width:100%" src="data:image/png;base64,${image}"><svg viewBox="0 0 1586 992" style="position:absolute;inset:0;width:100%;height:100%">${voids.map((v) => `<circle cx="${v.screen[0]}" cy="${v.screen[1]}" r="22" fill="#fff5df" stroke="#8f3926"/><text x="${v.screen[0] - 12}" y="${v.screen[1] + 6}">${v.id}</text>`).join("")}</svg></div>`,
);
await page.evaluate(() => document.images[0].decode());
await page.screenshot({ path: `${dir}/void-map.png`, fullPage: true });
await browser.close();
console.log(
  safe.map((s) => ({
    state: s.state,
    overlapCandidates: s.conservative_bbox_overlap_candidates.length,
  })),
);
console.log(
  voids.map((v) => ({ id: v.id, screen: v.screen, inside: v.inside_frustum })),
);
