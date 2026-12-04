import { describe, expect, it } from "vitest";
import { getCaseStudy } from "../../content/case-studies";
import { getProjects, locales } from "../../content/portfolio";
import {
  BAY_IDS,
  pickVariant,
  projectGallery,
  type GalleryRecord,
  type GalleryWorkRecord,
} from "../../lib/gallery/contract";
import { localRecord, localSource } from "../../lib/gallery/local";
import { sampleRecord } from "../../lib/gallery/sample";

const view = (record: GalleryRecord, locale: "en" | "vi" = "en") =>
  projectGallery(record, locale, localSource.variants);
const slugs = (record: GalleryRecord) => view(record).bays.map((b) => b.slug);

describe("Gallery placements", () => {
  it("has eight stable bays in walking order, whatever the data says", () => {
    for (const n of [0, 1, 3, 8, 12]) {
      const v = view(sampleRecord(n));
      expect(v.bays.map((b) => b.id)).toEqual([...BAY_IDS]);
      expect(v.bays.filter((b) => b.slug)).toHaveLength(Math.min(n, 8));
      expect(v.works).toHaveLength(n);
    }
  });
  it("keeps projects beyond the eight bays in the published list only", () => {
    const v = view(sampleRecord(12));
    const hung = new Set(v.bays.map((b) => b.slug));
    expect(v.works.filter((w) => !hung.has(w.slug))).toHaveLength(4);
  });
  it("lets a curator select, replace and reorder without touching the projects", () => {
    const record = sampleRecord(4);
    const [a, b, c, d] = record.works.map((w) => w.id);
    record.placements = [
      { bay: "bay-08", workId: a },
      { bay: "bay-02", workId: d },
    ];
    expect(slugs(record)).toEqual([null, d, null, null, null, null, null, a]);
    record.placements = [{ bay: "bay-02", workId: c }];
    expect(slugs(record)[1]).toBe(c);
    expect(slugs(record).filter(Boolean)).toEqual([c]);
    expect(view(record).works.map((w) => w.slug)).toEqual([a, b, c, d]);
  });
  it("is deterministic when placements collide, and leaves the rest empty", () => {
    const record = sampleRecord(3);
    const [a, b, c] = record.works.map((w) => w.id);
    record.placements = [
      { bay: "bay-02", workId: a },
      { bay: "bay-01", workId: a }, // one bay per project: the first bay in walking order
      { bay: "bay-02", workId: b }, // one project per bay: the first placement still free
      { bay: "bay-03", workId: "unknown" },
      { bay: "bay-09" as never, workId: c },
    ];
    expect(slugs(record)).toEqual([a, b, null, null, null, null, null, null]);
  });
  it("shows only what is published in the visitor's language", () => {
    const record = sampleRecord(3);
    record.works[0].publication = { en: "published", vi: "draft" };
    record.works[1].publication = { en: "unpublished", vi: "published" };
    delete record.works[2].translations.vi;
    expect(view(record, "en").works.map((w) => w.slug)).toEqual([
      record.works[0].slug,
      record.works[2].slug,
    ]);
    expect(view(record, "vi").works.map((w) => w.slug)).toEqual([
      record.works[1].slug,
    ]);
    // An unpublished work leaves its bay empty; nothing moves up to fill it.
    expect(view(record, "en").bays[1].slug).toBeNull();
    expect(view(record, "en").bays[2].slug).toBe(record.works[2].slug);
  });
});

describe("Gallery public projection", () => {
  const raster = (
    over: Partial<GalleryWorkRecord["media"][number]>,
  ): GalleryWorkRecord["media"][number] => ({
    id: "m",
    classification: "real-project-media",
    publication: "approved",
    review: { content: "approved", redaction: "verified" },
    asset: {
      kind: "raster",
      provider: "local",
      path: "/a.webp",
      width: 1600,
      height: 900,
    },
    copy: { en: { label: "L", title: "T", alt: "A", caption: "C" } },
    ...over,
  });
  const imageOf = (
    media: GalleryWorkRecord["media"],
    variants = localSource.variants,
  ) => {
    const record = sampleRecord(1);
    record.works[0].media = media;
    return projectGallery(record, "en", variants).works[0].image;
  };
  it("never publishes pending, rejected, unredacted or untranslated media", () => {
    expect(imageOf([raster({})])?.kind).toBe("raster");
    for (const media of [
      raster({ publication: "pending-review" }),
      raster({ publication: "rejected" }),
      raster({ publication: "conceptual" }), // a photograph is not a concept
      raster({ review: { content: "pending", redaction: "verified" } }),
      raster({ review: { content: "approved", redaction: "pending" } }),
      raster({ copy: {} }),
    ])
      expect(imageOf([media])).toBeNull();
    // The next eligible item represents the project instead.
    expect(
      imageOf([raster({ publication: "rejected" }), raster({ id: "n" })])?.kind,
    ).toBe("raster");
  });
  it("delivers only same-origin paths and https", () => {
    for (const url of [
      "javascript:alert(1)",
      "data:image/png;base64,AA",
      "//elsewhere.example/a.webp",
      "/\\elsewhere.example/a.webp",
      "http://elsewhere.example/a.webp",
      "https://user:secret@elsewhere.example/a.webp",
      "a.webp",
    ])
      expect(imageOf([raster({})], () => [{ url, width: 800 }])).toBeNull();
    const record = sampleRecord(1);
    for (const [url, shown] of [
      ["https://example.com/", "https://example.com/"],
      ["http://example.com/", null],
      ["javascript:alert(1)", null],
      ["https://a:b@example.com/", null],
    ] as const) {
      record.works[0].websiteUrl = url;
      expect(view(record).works[0].websiteUrl).toBe(shown);
    }
  });
  it("chooses the lightest variant that fills the print", () => {
    const image = imageOf([raster({})], () => [
      { url: "/w1600", width: 1600 },
      { url: "/w400", width: 400 },
      { url: "/w800", width: 800 },
    ]);
    if (image?.kind !== "raster") throw Error("expected a raster");
    const pick = (n: number) => pickVariant(image.variants, n).url;
    expect([pick(300), pick(500), pick(800), pick(1200), pick(9000)]).toEqual([
      "/w400",
      "/w800",
      "/w800",
      "/w1600",
      "/w1600",
    ]);
  });
  it("carries no private field to the browser", () => {
    const allowed = new Set(
      (
        "locale bays id slug works title category summary role year technologies websiteUrl " +
        "caseStudyHref image label alt caption conceptual kind width height focus variants url " +
        "sample detail context challenge solution capabilities architecture body infrastructure limits"
      ).split(" "),
    );
    const keys = (v: unknown): string[] =>
      Array.isArray(v)
        ? v.flatMap(keys)
        : v && typeof v === "object"
          ? Object.entries(v).flatMap(([k, x]) => [k, ...keys(x)])
          : [];
    for (const record of [localRecord(), sampleRecord(12)])
      for (const locale of locales)
        for (const k of keys(view(record, locale)))
          expect(allowed.has(k), k).toBe(true);
  });
});

describe("The verified local records", () => {
  it("repeat the published portfolio and case studies word for word, in both languages", () => {
    for (const locale of locales) {
      const v = view(localRecord(), locale);
      expect(v.works.map((w) => w.slug)).toEqual(
        getProjects(locale).map((p) => p.slug),
      );
      for (const w of v.works) {
        const p = getProjects(locale).find((x) => x.slug === w.slug)!,
          c = getCaseStudy(locale, p.slug);
        expect([w.title, w.category, w.summary, w.role]).toEqual([
          p.title,
          p.category,
          p.summary,
          p.scope,
        ]);
        expect(w.technologies).toEqual(p.technologies);
        expect(w.detail.context).toBe(c.context.body);
        expect(w.detail.challenge).toEqual(c.context.constraints);
        expect(w.detail.solution).toEqual([
          c.responsibility.body,
          c.system.body,
        ]);
        expect(w.detail.capabilities).toEqual(p.highlights);
        expect(w.detail.architecture.map((a) => a.body)).toEqual(
          c.system.decisions.map((d) => d.body),
        );
        for (const t of w.detail.infrastructure)
          expect(c.responsibility.points).toContain(t);
        expect(w.detail.limits).toBe(c.outcomes.qualifier);
        expect(w.caseStudyHref).toBe(`/${locale}/work/${w.slug}`);
      }
    }
  });
  it("claim no year, address or photograph that has not been published", () => {
    for (const locale of locales)
      for (const w of view(localRecord(), locale).works) {
        expect([w.year, w.websiteUrl, w.sample]).toEqual([null, null, false]);
        expect(w.image?.kind).toBe("illustration");
        expect(w.image?.conceptual).toBe(true);
        expect(w.image?.alt.length).toBeGreaterThan(20);
      }
  });
});

describe("Sample records", () => {
  it("say that they are samples, in both languages, and have no case study", () => {
    for (const locale of locales)
      for (const w of view(sampleRecord(12), locale).works.slice(3)) {
        expect(w.sample).toBe(true);
        expect(w.title).toMatch(/sample|mẫu/i);
        expect(w.summary).toMatch(/not describe a project|không mô tả dự án/);
        expect(w.caseStudyHref).toBeNull();
      }
  });
});
