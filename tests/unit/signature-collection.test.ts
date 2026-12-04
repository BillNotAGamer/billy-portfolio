import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import museum from "../../assets-source/museum/museum.json";
import { SCULPTURES, TEXTURES } from "../../components/astra/materials";
import { getProjects, locales } from "../../content/portfolio";
import { getSignatureCollection } from "../../content/signature-collection";

const assets = path.resolve(__dirname, "../../public/museum/architecture");

/** The JSON chunk of a GLB. */
function glb(file: string) {
  const b = fs.readFileSync(path.join(assets, file));
  expect(b.toString("ascii", 0, 4)).toBe("glTF");
  return JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
}

describe("Signature Collection content", () => {
  it("every work names its project, in both languages, in exhibit order", () => {
    for (const locale of locales) {
      const { works, disclaimer } = getSignatureCollection(locale);
      expect(works.map((w) => w.letter)).toEqual(["A", "B", "C"]);
      expect(works.map((w) => w.slug)).toEqual(
        getProjects(locale).map((p) => p.slug),
      );
      for (const w of works)
        for (const text of [w.title, w.interpretation, w.connection])
          expect(text.length).toBeGreaterThan(8);
      expect(disclaimer.length).toBeGreaterThan(20);
    }
  });
  it("claims no metric and no unsupported result", () => {
    for (const locale of locales)
      for (const w of getSignatureCollection(locale).works)
        expect(w.interpretation + w.connection).not.toMatch(
          /\d|%|percent|faster|revenue|scale|phần trăm/i,
        );
  });
  it("the museum's three positions carry the same works", () => {
    expect(museum.plan.exhibits.map((e) => e.work)).toEqual(
      getSignatureCollection("en").works.map((w) => w.title),
    );
  });
});

describe("Signature Collection assets", () => {
  const json = glb("museum.glb");
  const named = (n: string) =>
    json.nodes.filter((o: { name: string }) => o.name === n);
  const names = (node: { mesh: number }) =>
    json.meshes[node.mesh].primitives.map(
      (p: { material: number }) => json.materials[p.material].name,
    ) as string[];
  it("the sculptures replace the proxies, with finishes the renderer knows", () => {
    const used = ["BM_Signature", "BM_SignatureSheet"].flatMap((n) => {
      expect(named(n)).toHaveLength(1);
      return names(named(n)[0]);
    });
    for (const m of used) expect(Object.keys(SCULPTURES)).toContain(m);
    expect(new Set(used)).toEqual(new Set(Object.keys(SCULPTURES)));
    expect(new Set(names(named("BM_SignatureGlass")[0]))).toEqual(
      new Set(["BM_GlassClear", "BM_GlassWarm"]),
    );
  });
  it("stays within its geometry and light-atlas budget", () => {
    let triangles = 0;
    for (const n of ["BM_Signature", "BM_SignatureSheet", "BM_SignatureGlass"])
      for (const p of json.meshes[named(n)[0].mesh].primitives)
        triangles += json.accessors[p.indices].count / 3;
    expect(triangles).toBeLessThan(40000);
    const atlas = path.join(assets, museum.lightmap.collection.file);
    expect(fs.statSync(atlas).size).toBeLessThan(300000);
  });
  it("every scanned finish uses a texture the museum already loads", () => {
    for (const s of Object.values(SCULPTURES))
      if (s.scan) expect(TEXTURES).toContain(s.scan);
  });
  it("each work has a plinth and presentation lights of its own", () => {
    for (const e of museum.plan.exhibits) {
      expect(e.radius).toBeLessThan(3.2);
      expect(e.lights.length).toBeGreaterThanOrEqual(2);
      for (const l of e.lights)
        for (const v of [...l.pos, ...l.target, l.angle, l.power])
          expect(Number.isFinite(v)).toBe(true);
    }
  });
});
