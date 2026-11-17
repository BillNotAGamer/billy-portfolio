import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
const dir = "docs/phase-2a-s0-ld1/evidence";
const paths = {
  reference:
    "docs/museum-foundation/references/visual-v1/concepts/01_arrival_editorial_sculptural.png",
  cycles: `${dir}/cycles-studio-beauty.png`,
  chrome: `${dir}/chrome-native.png`,
};
const urls = {};
for (const [k, p] of Object.entries(paths))
  urls[k] = "data:image/png;base64," + (await readFile(p)).toString("base64");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({
  viewport: { width: 1800, height: 800 },
  deviceScaleFactor: 1,
});
const labels = {
  reference: "A — Approved concept / artistic target",
  cycles: "B — Cycles / same geometry, no DOM type",
  chrome: "C — Unmodified P1 / actual Chrome",
};
const style =
  "<style>body{margin:0;background:#ede4d5;color:#302a21;font:16px Arial}h1{font-size:23px;margin:18px}p{margin:12px 18px}section{position:relative}img{display:block;width:100%}.row{display:flex}.panel{width:33.333%}.caption{padding:12px;font-size:15px;line-height:1.4}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.circle{fill:#fff7e8;stroke:#923a27;stroke-width:4}.number{font:bold 28px Arial;fill:#742814;text-anchor:middle;dominant-baseline:central}</style>";
await page.setContent(
  `${style}<h1>LD1 — Matched asset projection; different rendering conditions</h1><p>Cycles: physical cove + area lights + indirect bounces + AgX. Chrome: P1 shadows/environment + ACES. No pixel-perfect or engine-only claim.</p><div class="row">${Object.keys(
    urls,
  )
    .map(
      (k) =>
        `<section class="panel"><p>${labels[k]}</p><img src="${urls[k]}"></section>`,
    )
    .join(
      "",
    )}</div><p>Raw images preserved separately. Verdict B: core art direction remains the dominant bottleneck; no browser experiment.</p>`,
);
await page.evaluate(() =>
  Promise.all(Array.from(document.images, (i) => i.decode())),
);
await page.screenshot({ path: `${dir}/three-way.png`, fullPage: true });
// Native-size unfiltered crops, not a new camera or retouched source image.
await page.setViewportSize({ width: 1815, height: 730 });
await page.setContent(
  `${style}<h1>LD1 — Material crops / raw pixels at 1:1</h1><p>Same image-coordinate crop x945,y170,w605,h650; not registered identical surfaces in generated art.</p><div class="row">${Object.keys(
    urls,
  )
    .map(
      (k) =>
        `<section style="width:605px;flex-shrink:0"><p>${labels[k]}</p><div style="width:605px;height:650px;overflow:hidden"><img style="width:1586px;max-width:none;transform:translate(-945px,-170px)" src="${urls[k]}"></div></section>`,
    )
    .join("")}</div>`,
);
await page.evaluate(() =>
  Promise.all(Array.from(document.images, (i) => i.decode())),
);
await page.screenshot({
  path: `${dir}/material-comparison.png`,
  fullPage: true,
});
await page.setViewportSize({ width: 1600, height: 850 });
const circles = [
  [975, 355],
  [1240, 530],
  [1030, 840],
];
await page.setContent(
  `${style}<h1>LD1 — Annotated discrepancy map (diagnostic sheet; originals unchanged)</h1><div class="row">${["reference", "chrome"].map((k) => `<section style="width:50%"><p>${labels[k]}</p><section><img src="${urls[k]}"><svg viewBox="0 0 1586 992">${circles.map(([x, y], i) => `<circle class="circle" cx="${x}" cy="${y}" r="25"/><text class="number" x="${x}" y="${y}">${i + 1}</text>`).join("")}</svg></section></section>`).join("")}</div><div class="caption"><b>1. Dominant form:</b> target interpenetrating architecture versus a broad blank crown and regular opening. <b>2. Layer relationships:</b> target deep red interfaces/glass envelope versus thin tie and parallel rear strips. <b>3. Ground/light:</b> target atmospheric, reflected architectural space versus mostly projected shadow over paper. Cycles improves3 and optical response in2, but leaves1 and the designed relationships in2 intact.</div>`,
);
await page.evaluate(() =>
  Promise.all(Array.from(document.images, (i) => i.decode())),
);
await page.screenshot({ path: `${dir}/discrepancy-map.png`, fullPage: true });
const setup = JSON.parse(await readFile(`${dir}/studio-setup.json`, "utf8"));
// Portable lighting plan from actual scene coordinates; this is not Blender GUI evidence.
const plan = setup.lights
  .map((l) => {
    const [x, y, z] = l.design_y_up_position;
    return `<g><rect x="${400 + x * 20 - 18}" y="${300 - z * 20 - 8}" width="36" height="16" fill="#c79b58"/><line x1="${400 + x * 20}" y1="${300 - z * 20}" x2="400" y2="300" stroke="#8c7150"/><text x="${400 + x * 20 + 22}" y="${300 - z * 20}" font-size="13">${l.name.replace("LD1_", "")} / ${l.power_w}W / height${y}</text></g>`;
  })
  .join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="650"><rect width="1000" height="650" fill="#eee4d2"/><text x="30" y="35" font-family="Arial" font-size="20">LD1 actual scene lighting plan / design Y-up coordinates</text><rect x="290" y="250" width="230" height="105" fill="#d4c6ad" stroke="#66543c"/><text x="320" y="300">P1 unchanged asset</text>${plan}<text x="30" y="590">Area lights; physical warm cove; world strength0.16; AgX Medium High Contrast.</text><text x="30" y="620">Derived from bpy scene data, not a Blender UI screenshot. Material inputs and links in studio-setup.json.</text></svg>`;
await writeFile(`${dir}/lighting-plan.svg`, svg);
await page.setContent(
  `${style}<h1>LD1 — Actual Cycles setup evidence</h1><div class="row"><section style="width:55%"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"></section><section style="width:45%"><p>Material inputs preserved from P1 native source</p><pre style="white-space:pre-wrap;font-size:14px">${setup.materials
    .map((m) => {
      const bs = m.nodes.find((n) => n.type === "ShaderNodeBsdfPrincipled");
      return JSON.stringify(
        {
          material: m.name,
          inputs: bs?.inputs,
          maps: m.nodes
            .filter((n) => n.image)
            .map((n) => ({ name: n.image, size: n.image_size })),
          links: m.links.length,
        },
        null,
        2,
      );
    })
    .join("\n")}</pre></section></div>`,
);
await page.evaluate(() =>
  Promise.all(Array.from(document.images, (i) => i.decode())),
);
await page.screenshot({ path: `${dir}/setup-evidence.png`, fullPage: true });
await browser.close();
console.log(
  "LD1 comparison, material crops, annotated map and actual setup sheet written.",
);
