import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import museum from "../../assets-source/museum/museum.json";
import { CUTOUTS, SURFACES, TEXTURES } from "../../components/astra/materials";

const root = path.resolve(__dirname, "../..");
const source = path.join(root, "assets-source/museum/external");
const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));

describe("Museum landscape and surface assets", () => {
  const runtime = read(path.join(source, "runtime-manifest.json")).files as {
    file: string;
    bytes: number;
    from: string[];
  }[];
  it("every texture the renderer loads exists and is recorded with its source", () => {
    const files = [
      ...TEXTURES.flatMap((n) => [`tex/${n}_c.webp`, `tex/${n}_n.webp`]),
      ...CUTOUTS.map((n) => `tex/${n}.webp`),
      museum.skyMap.file,
    ].map((f) => `public/museum/architecture/${f}`);
    for (const f of files) {
      const entry = runtime.find((r) => r.file === f);
      expect(entry, f).toBeDefined();
      expect(fs.statSync(path.join(root, f)).size).toBe(entry!.bytes);
    }
    expect(runtime.map((r) => r.file).sort()).toEqual(files.sort());
  });
  it("every source is CC0 with a download URL, and nothing heavy reaches the browser", () => {
    const manifest = read(path.join(source, "manifest.json"));
    const text = JSON.stringify(manifest);
    for (const id of new Set(runtime.flatMap((r) => r.from)))
      expect(text).toContain(id);
    for (const a of manifest.assets) {
      expect(a.license).toMatch(/CC0/);
      for (const f of a.files) expect(f.url).toMatch(/^https:\/\//);
    }
    expect(runtime.reduce((n, r) => n + r.bytes, 0)).toBeLessThan(3.5e6);
  });
  it("every scanned surface names a known scan", () => {
    for (const s of Object.values(SURFACES))
      if (s.scan) expect(TEXTURES).toContain(s.scan);
  });
});
