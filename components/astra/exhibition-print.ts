import type { GalleryImage, GalleryWork } from "../../lib/gallery/contract";
import { PLATE, PRINT, SHEET } from "./gallery-wing";

/**
 * The Editorial Exhibition Print: one template, composed from a project's data on a 2D canvas. The
 * picture leads; the caption keeps the museum's typography. Text in a texture is never the only
 * copy: the page carries the same words as HTML.
 */
export type PrintLabels = {
  role: string;
  year: string;
  imagePending: string;
  reserved: string;
  sample: string;
};
export type PrintFonts = { serif: string; sans: string };

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type Picture = {
  source: CanvasImageSource;
  width: number;
  height: number;
};

const PAPER = "#efe8da",
  INK = "#1d1a15",
  SOFT = "#5b5347",
  RULE = "#b7a88d";

/** Sheet layout in metres, origin at the sheet's top left. */
export const LAYOUT = {
  image: { x: 0.16, y: 0.16, w: SHEET.width - 0.32, h: 1.66 },
  title: { x: 0.16, y: 1.9, w: 1.36 },
  summary: { x: 1.66, y: 1.9, w: 1.0 },
  facts: { x: 2.77, y: 1.9, w: 0.51 },
  foot: 2.2,
} as const;

/** Source rectangle that fills a box, keeping the focus point in view. */
export function coverRect(
  iw: number,
  ih: number,
  bw: number,
  bh: number,
  [fx, fy]: [number, number],
) {
  const scale = Math.max(bw / iw, bh / ih),
    w = bw / scale,
    h = bh / scale;
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  return {
    x: clamp(fx * iw - w / 2, iw - w),
    y: clamp(fy * ih - h / 2, ih - h),
    w,
    h,
  };
}
/** A crop may take this much of a picture; beyond it the whole picture is shown on a field. */
export const MAX_CROP = 0.35;
export const cropLoss = (iw: number, ih: number, bw: number, bh: number) => {
  const a = iw / ih,
    b = bw / bh;
  return 1 - Math.min(a, b) / Math.max(a, b);
};

/** Breaks text into at most `max` lines of `width`; what does not fit ends in an ellipsis. */
export function wrapText(
  text: string,
  width: number,
  max: number,
  measure: (s: string) => number,
) {
  const words = text.split(/\s+/).filter(Boolean),
    lines: string[] = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (!line || measure(next) <= width) {
      line = next;
      continue;
    }
    if (lines.length === max - 1) {
      let rest = line;
      while (rest && measure(`${rest}…`) > width)
        rest = rest.includes(" ")
          ? rest.slice(0, rest.lastIndexOf(" "))
          : rest.slice(0, -1);
      return { lines: [...lines, `${rest}…`], complete: false };
    }
    lines.push(line);
    line = words[i];
  }
  if (line) lines.push(line);
  return { lines, complete: true };
}

function tracking(ctx: Ctx, em: number, px: number) {
  ctx.letterSpacing = `${(em * px).toFixed(2)}px`;
}

type Type = {
  family: string;
  size: number;
  weight?: number;
  color: string;
  leading?: number;
  track?: number;
  align?: CanvasTextAlign;
};
/** Sets text at (x, y = top of the first line) in metres; returns the y below it. */
function set(
  ctx: Ctx,
  k: number,
  text: string,
  x: number,
  y: number,
  width: number,
  max: number,
  t: Type,
) {
  const px = t.size * k,
    leading = t.size * (t.leading ?? 1.4);
  ctx.font = `${t.weight ?? 400} ${px.toFixed(2)}px ${t.family}`;
  ctx.fillStyle = t.color;
  ctx.textAlign = t.align ?? "left";
  ctx.textBaseline = "alphabetic";
  tracking(ctx, t.track ?? 0, px);
  const { lines } = wrapText(
    text,
    width * k,
    max,
    (s) => ctx.measureText(s).width,
  );
  lines.forEach((line, i) =>
    ctx.fillText(line, x * k, (y + t.size * 0.92 + i * leading) * k),
  );
  tracking(ctx, 0, px);
  return y + lines.length * leading;
}
const small = (f: PrintFonts, color: string): Type => ({
  family: f.sans,
  size: 0.036,
  weight: 600,
  color,
  track: 0.14,
});

/** Three grounds for code-drawn pictures, chosen by the project's identity, not its position. */
const GROUNDS = [
  { field: "#806446", deep: "#594430", line: "#f2c277", stone: "#e7d7b8" },
  { field: "#85503f", deep: "#5d372b", line: "#f3b184", stone: "#ecd2bd" },
  { field: "#63706a", deep: "#424d48", line: "#e6dcab", stone: "#d6dccf" },
];
export function groundOf(slug: string) {
  let h = 0;
  for (const c of slug) h = (h * 11 + c.charCodeAt(0)) % 997;
  return GROUNDS[h % GROUNDS.length];
}

type Box = { x: number; y: number; w: number; h: number };
function field(ctx: Ctx, k: number, b: Box, slug: string) {
  const g = groundOf(slug);
  const wash = ctx.createLinearGradient(
    b.x * k,
    b.y * k,
    (b.x + b.w) * k,
    (b.y + b.h) * k,
  );
  wash.addColorStop(0, g.field);
  wash.addColorStop(1, g.deep);
  ctx.fillStyle = wash;
  ctx.fillRect(b.x * k, b.y * k, b.w * k, b.h * k);
  return g;
}

/** An approved conceptual illustration: its steps as stacked planes crossed by one bright line. */
function drawIllustration(
  ctx: Ctx,
  k: number,
  b: Box,
  image: GalleryImage,
  slug: string,
  f: PrintFonts,
) {
  const g = field(ctx, k, b, slug);
  const steps = image.title.split("→").map((s) => s.trim());
  const n = steps.length;
  const cx = b.x + b.w * 0.27,
    top = b.y + b.h * 0.27,
    gap = (b.h * 0.5) / Math.max(1, n - 1);
  const rx = 0.6,
    ry = 0.2,
    thick = 0.075;
  const centre = (i: number) => ({ x: cx + i * 0.06, y: top + i * gap });
  const face = (points: [number, number][], fill: string, alpha: number) => {
    ctx.beginPath();
    points.forEach(([x, y], i) =>
      i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k),
    );
    ctx.closePath();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 0.004 * k;
    ctx.strokeStyle = g.stone;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  // Slabs from the last step up, so that the first lies on top; the line passes through them all.
  for (let i = n - 1; i >= 0; i--) {
    const { x, y } = centre(i);
    face(
      [
        [x - rx, y],
        [x, y + ry],
        [x, y + ry + thick],
        [x - rx, y + thick],
      ],
      g.deep,
      0.9,
    );
    face(
      [
        [x + rx, y],
        [x, y + ry],
        [x, y + ry + thick],
        [x + rx, y + thick],
      ],
      g.field,
      0.95,
    );
    face(
      [
        [x - rx, y],
        [x, y - ry],
        [x + rx, y],
        [x, y + ry],
      ],
      g.stone,
      0.5,
    );
  }
  ctx.strokeStyle = g.line;
  ctx.lineWidth = 0.014 * k;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const c = centre(i);
    if (i === 0) ctx.moveTo((c.x - 0.02) * k, (c.y - ry * 1.4) * k);
    ctx.lineTo(c.x * k, c.y * k);
  }
  ctx.stroke();
  steps.forEach((step, i) => {
    const c = centre(i),
      tx = b.x + b.w * 0.56;
    ctx.fillStyle = g.line;
    ctx.beginPath();
    ctx.arc(c.x * k, c.y * k, 0.02 * k, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = g.stone;
    ctx.lineWidth = 0.003 * k;
    ctx.beginPath();
    ctx.moveTo((c.x + rx + 0.03) * k, c.y * k);
    ctx.lineTo((tx - 0.05) * k, c.y * k);
    ctx.stroke();
    ctx.globalAlpha = 1;
    set(ctx, k, step, tx, c.y - 0.072, b.w * 0.42, 1, {
      family: f.serif,
      size: 0.122,
      color: "#fbf3e2",
    });
  });
  set(
    ctx,
    k,
    image.label.toUpperCase(),
    b.x + 0.1,
    b.y + 0.09,
    2.4,
    1,
    small(f, g.stone),
  );
}

function drawPending(
  ctx: Ctx,
  k: number,
  b: Box,
  work: GalleryWork,
  labels: PrintLabels,
  f: PrintFonts,
) {
  const g = field(ctx, k, b, work.slug);
  ctx.strokeStyle = g.line;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 0.006 * k;
  ctx.beginPath();
  ctx.moveTo((b.x + 0.2) * k, (b.y + b.h - 0.32) * k);
  ctx.lineTo((b.x + b.w - 0.2) * k, (b.y + b.h - 0.32) * k);
  ctx.stroke();
  ctx.globalAlpha = 1;
  set(ctx, k, work.title, b.x + 0.2, b.y + 0.28, b.w - 0.5, 3, {
    family: f.serif,
    size: 0.25,
    leading: 1.08,
    color: "#f1e7d3",
  });
  set(
    ctx,
    k,
    labels.imagePending.toUpperCase(),
    b.x + 0.2,
    b.y + b.h - 0.24,
    b.w - 0.4,
    1,
    small(f, g.stone),
  );
}

function drawPicture(
  ctx: Ctx,
  k: number,
  b: Box,
  p: Picture,
  focus: [number, number],
  slug: string,
) {
  ctx.imageSmoothingQuality = "high";
  if (cropLoss(p.width, p.height, b.w, b.h) <= MAX_CROP) {
    const s = coverRect(p.width, p.height, b.w, b.h, focus);
    ctx.drawImage(
      p.source,
      s.x,
      s.y,
      s.w,
      s.h,
      b.x * k,
      b.y * k,
      b.w * k,
      b.h * k,
    );
    return;
  }
  field(ctx, k, b, slug);
  const pad = 0.08,
    scale = Math.min((b.w - 2 * pad) / p.width, (b.h - 2 * pad) / p.height);
  const w = p.width * scale,
    h = p.height * scale;
  ctx.drawImage(
    p.source,
    (b.x + (b.w - w) / 2) * k,
    (b.y + (b.h - h) / 2) * k,
    w * k,
    h * k,
  );
}

/** The whole sheet (mat and print) of one project, `k` pixels per metre. */
export function drawPrint(
  ctx: Ctx,
  k: number,
  work: GalleryWork,
  picture: Picture | null,
  labels: PrintLabels,
  f: PrintFonts,
) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, SHEET.width * k, SHEET.height * k);
  const b = LAYOUT.image;
  if (work.image?.kind === "illustration")
    drawIllustration(ctx, k, b, work.image, work.slug, f);
  else if (work.image && picture)
    drawPicture(ctx, k, b, picture, work.image.focus, work.slug);
  else drawPending(ctx, k, b, work, labels, f);

  // Caption: the project's name, its summary, its facts.
  const t = LAYOUT.title;
  set(ctx, k, work.category.toUpperCase(), t.x, t.y, t.w, 1, small(f, SOFT));
  ctx.font = `400 ${(0.112 * k).toFixed(2)}px ${f.serif}`;
  const roomy = wrapText(
    work.title,
    t.w * k,
    2,
    (s) => ctx.measureText(s).width,
  ).complete;
  set(ctx, k, work.title, t.x, t.y + 0.062, t.w, roomy ? 2 : 3, {
    family: f.serif,
    size: roomy ? 0.112 : 0.082,
    leading: 1.08,
    color: INK,
  });
  const s = LAYOUT.summary;
  set(ctx, k, work.summary, s.x, s.y, s.w, 5, {
    family: f.sans,
    size: 0.045,
    leading: 1.4,
    color: INK,
  });
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 0.003 * k;
  for (const x of [s.x - 0.065, LAYOUT.facts.x - 0.06]) {
    ctx.beginPath();
    ctx.moveTo(x * k, s.y * k);
    ctx.lineTo(x * k, LAYOUT.foot * k);
    ctx.stroke();
  }
  let y: number = LAYOUT.facts.y;
  const facts: [string, string | null][] = [
    [labels.year, work.year],
    [labels.role, work.role],
  ];
  for (const [label, value] of facts) {
    if (!value) continue;
    y = set(ctx, k, label.toUpperCase(), LAYOUT.facts.x, y, LAYOUT.facts.w, 1, {
      ...small(f, SOFT),
      size: 0.03,
    });
    y = set(ctx, k, value, LAYOUT.facts.x, y + 0.006, LAYOUT.facts.w, 4, {
      family: f.sans,
      size: 0.039,
      leading: 1.36,
      color: INK,
    });
    y += 0.025;
  }
  if (work.sample)
    set(ctx, k, labels.sample.toUpperCase(), b.x + b.w, b.y - 0.085, 1.2, 1, {
      ...small(f, SOFT),
      size: 0.03,
      align: "right",
    });
}

/** What an unassigned bay says, on the plain print the architecture already holds. */
export function drawReserved(
  ctx: Ctx,
  k: number,
  labels: PrintLabels,
  f: PrintFonts,
) {
  ctx.clearRect(0, 0, PRINT.width * k, PRINT.height * k);
  set(ctx, k, "BILLY", PRINT.width / 2 + 0.03, 0.76, 2, 1, {
    family: f.sans,
    size: 0.1,
    color: "rgba(24, 19, 13, 0.6)",
    track: 0.3,
    align: "center",
  });
  set(ctx, k, labels.reserved, PRINT.width / 2, 0.93, 2.4, 1, {
    family: f.serif,
    size: 0.1,
    color: "rgba(24, 19, 13, 0.62)",
    align: "center",
  });
}

/** One title plate: the bay's number and the project's name, as if engraved. */
export function drawPlate(
  ctx: Ctx,
  k: number,
  top: number,
  number: string,
  work: GalleryWork,
  f: PrintFonts,
) {
  ctx.save();
  ctx.translate(0, top * k);
  set(ctx, k, number, 0.07, 0.119, 0.2, 1, {
    family: f.sans,
    size: 0.056,
    weight: 600,
    color: "#e9cf9f",
    track: 0.1,
  });
  ctx.font = `400 ${(0.085 * k).toFixed(2)}px ${f.serif}`;
  const width = PLATE.width - 0.34;
  const one = wrapText(
    work.title,
    width * k,
    1,
    (s) => ctx.measureText(s).width,
  ).complete;
  set(ctx, k, work.title, 0.27, one ? 0.092 : 0.045, width, one ? 1 : 2, {
    family: f.serif,
    size: one ? 0.085 : 0.075,
    leading: 1.2,
    color: "#f3e3c4",
  });
  ctx.restore();
}
