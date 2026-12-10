import { describe, expect, it } from "vitest";
import { getCaseStudy } from "../../content/case-studies";
import {
  getContent,
  getProjects,
  publicContact,
} from "../../content/portfolio";
import { getSignatureCollection } from "../../content/signature-collection";
import { projectGallery } from "../../lib/gallery/contract";
import { localRecord, localSource } from "../../lib/gallery/local";
import { repositoryBundle } from "../../lib/cms/bundle";
import {
  LOCALES,
  canonicalJson,
  digest,
  parsePayload,
  publishIssues,
} from "../../lib/cms/payloads";
import {
  seedGallery,
  seedProfile,
  seedSignature,
  seedStudio,
  seedWorks,
} from "../../lib/cms/seed";
import { publicMediaUrl, toMuseum } from "../../lib/cms/view";

/**
 * The database import must reproduce, word for word, what the accepted Phase 04 museum showed
 * (C-P09: parity before switching the read source).
 */
describe("repository import parity", () => {
  for (const locale of LOCALES) {
    const museum = toMuseum(repositoryBundle(locale), publicMediaUrl);

    it(`${locale}: the Gallery Wing projection is unchanged`, () => {
      expect(museum.gallery).toEqual(
        projectGallery(localRecord(), locale, localSource.variants),
      );
    });

    it(`${locale}: archive works keep their published fields and order`, () => {
      const before = getProjects(locale);
      expect(museum.works.map((w) => w.slug)).toEqual(
        before.map((p) => p.slug),
      );
      museum.works.forEach((w, i) => {
        const p = before[i];
        expect([w.index, w.title, w.category, w.summary, w.role]).toEqual([
          p.index,
          p.title,
          p.category,
          p.summary,
          p.scope,
        ]);
        expect(w.highlights).toEqual(p.highlights);
        expect(w.technologies).toEqual(p.technologies);
        expect(w.flagship).toBe(p.flagship ?? false);
        expect(w.evidenceStatus).toBe(p.evidence);
        expect(w.image?.kind).toBe("illustration");
        expect(w.image?.conceptual).toBe(true);
        expect([w.year, w.websiteUrl]).toEqual([null, null]);
      });
    });

    it(`${locale}: case studies keep every published sentence`, () => {
      for (const w of museum.works) {
        const { slug, evidenceId, interaction, ...study } = getCaseStudy(
          locale,
          w.slug as "freight-operations",
        );
        void slug;
        expect(w.image?.kind === "illustration" && w.image.key).toBe(
          evidenceId,
        );
        const { visual, ...rest } = interaction as typeof interaction & {
          visual?: string;
        };
        expect(w.caseStudy).toEqual({ ...study, interaction: rest });
        if (visual) expect(w.layout).toBe(`sequence-${visual}`);
      }
    });

    it(`${locale}: the Grand Hall, the Maker and the court keep their texts`, () => {
      const content = getContent(locale);
      const collection = getSignatureCollection(locale);
      expect(
        museum.signature.works.map((w) => [
          w.letter,
          w.slug,
          w.title,
          w.interpretation,
          w.connection,
        ]),
      ).toEqual(
        collection.works.map((w) => [
          w.letter,
          w.slug,
          w.title,
          w.interpretation,
          w.connection,
        ]),
      );
      expect([
        museum.signature.projectLabel,
        museum.signature.connectionLabel,
        museum.signature.disclaimer,
      ]).toEqual([
        collection.projectLabel,
        collection.connectionLabel,
        collection.disclaimer,
      ]);
      const m = museum.profile.maker;
      expect([
        m.name,
        m.positioning,
        m.biography,
        m.capabilities,
        m.philosophy,
        m.contactTitle,
        m.contactLabel,
      ]).toEqual([
        content.hero.title,
        content.hero.eyebrow,
        content.hero.body,
        content.contact.body,
        content.perspective.title,
        content.contact.title,
        content.hero.contact,
      ]);
      expect(m.principles).toEqual(
        content.perspective.principles.map((p) => p.title),
      );
      expect(museum.contact).toEqual({
        email: publicContact.email,
        github: publicContact.github,
        linkedin: publicContact.linkedin,
      });
      expect(museum.profile.lightCourt.statement).toBe(content.hero.statement);
      expect(museum.profile.archive.intro).toBe(content.hero.body);
      expect(museum.portrait).toBeNull();
    });
  }
});

describe("payload contract", () => {
  it("every imported item is valid and publishable in both languages", () => {
    for (const w of seedWorks())
      expect(publishIssues("work", w.payloads)).toEqual([]);
    expect(publishIssues("profile", seedProfile())).toEqual([]);
    expect(publishIssues("signature", seedSignature())).toEqual([]);
    expect(publishIssues("gallery", seedGallery())).toEqual([]);
    expect(publishIssues("studio", seedStudio())).toEqual([]);
  });

  it("refuses incomplete, mismatched or unknown content", () => {
    const [w] = seedWorks();
    const vi = structuredClone(w.payloads.vi);
    vi.text.title = "  ";
    vi.shared.technologies = ["Other"];
    const issues = publishIssues("work", { en: w.payloads.en, vi });
    expect(issues.map((i) => i.path)).toEqual(
      expect.arrayContaining(["text.title", "shared"]),
    );
    expect(publishIssues("work", { en: w.payloads.en })).toContainEqual(
      expect.objectContaining({ locale: "vi" }),
    );
    const extra = { ...w.payloads.en, secret: "x" };
    expect(parsePayload("work", extra).success).toBe(false);
    const unsafe = structuredClone(w.payloads.en);
    unsafe.shared.websiteUrl = "javascript:alert(1)";
    expect(parsePayload("work", unsafe).success).toBe(false);
    unsafe.shared.websiteUrl = "http://example.com";
    expect(parsePayload("work", unsafe).success).toBe(false);
  });

  it("normalises text and digests canonically", async () => {
    const [w] = seedWorks();
    const crlf = structuredClone(w.payloads.en);
    crlf.text.summary = "A\r\nB";
    const parsed = parsePayload("work", crlf);
    expect(parsed.success && parsed.data.text.summary).toBe("A\nB");
    expect(canonicalJson({ b: 1, a: [2, { d: null, c: "é" }] })).toBe(
      '{"a":[2,{"c":"é","d":null}],"b":1}',
    );
    const a = await digest("public-content-v1", { x: 1, y: 2 });
    expect(a).toBe(await digest("public-content-v1", { y: 2, x: 1 }));
    expect(a).not.toBe(await digest("draft-approval-v1", { x: 1, y: 2 }));
    expect(() => canonicalJson({ n: Number.NaN })).toThrow();
  });
});
