import museum from "../../assets-source/museum/museum.json";

/**
 * The museum's runtime files (public/museum/architecture), without three.js: shared by the page,
 * which asks the browser to start fetching them with the HTML, and by the renderer (scene.ts),
 * which uses them. URLs carry the build's content version (next.config.ts), so browsers and the
 * CDN may keep them for a year and a re-exported building is never served stale.
 */
export const ARCHITECTURE = "/museum/architecture/";
const VERSION = process.env.NEXT_PUBLIC_MUSEUM_ASSETS ?? "";
export const museumAsset = (file: string) =>
  ARCHITECTURE + file + (VERSION ? `?v=${VERSION}` : "");

/** Scanned surfaces (colour + relief each) and alpha cutouts used by the materials. */
export const TEXTURES = [
  "stone",
  "floor",
  "oxide",
  "bronze",
  "pebble",
  "lawn",
  "bark",
  "boulder",
] as const;
export const CUTOUTS = ["leaf", "grass", "shrub"] as const;

const { lightmap: LIGHTMAP, skyMap: SKYMAP } = museum;
export const MUSEUM_FILES = {
  model: "museum.glb",
  lightmaps: {
    exterior: LIGHTMAP.exterior.file,
    interior: LIGHTMAP.interior.file,
    collection: LIGHTMAP.collection.file,
  },
  sky: SKYMAP.file,
  surfaces: TEXTURES.flatMap((n) => [`tex/${n}_c.webp`, `tex/${n}_n.webp`]),
  cutouts: CUTOUTS.map((n) => `tex/${n}.webp`),
};

/**
 * Everything the first frame needs, in the way the renderer requests it: the model, sky and
 * surfaces through fetch(), the lightmaps as images (three.js TextureLoader). The Gallery Wing's
 * prints and the Maker's portrait are not here: they load on the way to them.
 */
export function firstFrameFiles(): { href: string; as: "fetch" | "image" }[] {
  const f = MUSEUM_FILES;
  return [
    { href: museumAsset(f.model), as: "fetch" },
    ...Object.values(f.lightmaps).map((file) => ({
      href: museumAsset(file),
      as: "image" as const,
    })),
    { href: museumAsset(f.sky), as: "fetch" },
    ...[...f.surfaces, ...f.cutouts].map((file) => ({
      href: museumAsset(file),
      as: "fetch" as const,
    })),
  ];
}
