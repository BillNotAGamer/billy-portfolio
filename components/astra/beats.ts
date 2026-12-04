import museum from "../../assets-source/museum/museum.json";

/**
 * The journey's compositions (museum.json), without three.js: shared by the page and the renderer.
 * A beat holds at one scroll position, or along a stretch of it (the gallery's corridor).
 */
export type Beat = { id: string; chapter: number; p: number; until?: number };
export const BEATS: Beat[] = museum.beats;
export const GALLERY_BEAT = BEATS.findIndex((b) => b.id === "gallery");

/** Scroll progress from p to the beat (0 anywhere along the stretch it holds). */
export const distanceTo = (b: Beat, p: number) =>
  Math.max(b.p - p, p - (b.until ?? b.p), 0);

export const beatAt = (p: number) =>
  BEATS.reduce(
    (best, b, i) => (distanceTo(b, p) < distanceTo(BEATS[best], p) ? i : best),
    0,
  );
