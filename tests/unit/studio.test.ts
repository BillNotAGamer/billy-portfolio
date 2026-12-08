import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STUDIO_CONTENT, getStudioContent } from "../../content/studio";
import { publicContact } from "../../content/portfolio";
import { repositoryBundle } from "../../lib/cms/bundle";
import { publicMediaUrl, toWorks } from "../../lib/cms/view";
import {
  STUDIO_OG_ARTWORK,
  expectedStudioArtworkFiles,
  studioAssetUrl,
  studioSrcSet,
} from "../../lib/studio/artwork";
import {
  readStudioPublicData,
  resolvePrimarySolutionForSlug,
  resolveStudioEvidence,
  studioCaseStudyInquiryHref,
} from "../../lib/studio/evidence";
import { buildStudioMailtoHref } from "../../lib/studio/inquiry";
import {
  MUSEUM_RETURN_STORAGE_KEY,
  consumeMuseumReturnState,
  saveMuseumReturnState,
} from "../../lib/studio/portal";
import { generateMetadata } from "../../app/(site)/[locale]/work-with-me/page";
import sitemap from "../../app/sitemap";

describe("The Private Studio commercial copy (EN & VI)", () => {
  it("preserves required commercial headlines, identity, and primary CTA", () => {
    const en = getStudioContent("en");
    const vi = getStudioContent("vi");

    expect(en.invitation.identity).toBe(
      "Independent Developer & Technical Consultant",
    );
    expect(en.invitation.headline).toBe(
      "Every built world begins with a conversation.",
    );
    expect(en.invitation.positioning).toBe(
      "I help ambitious businesses turn complex challenges into exceptional digital products.",
    );
    expect(en.invitation.primaryCta).toBe("Discuss a project");
    expect(en.conversation.title).toBe("Let's build what comes next.");

    expect(vi.invitation.headline).toBe(
      "Mỗi thế giới được kiến tạo đều bắt đầu từ một cuộc trò chuyện.",
    );
    expect(vi.invitation.primaryCta).toBe("Trao đổi về dự án");
    expect(vi.conversation.title).toBe("Hãy cùng xây dựng bước tiếp theo.");
  });

  it("maintains strict bilingual structural parity across all five chapters and disclosures", () => {
    const en = STUDIO_CONTENT.en;
    const vi = STUDIO_CONTENT.vi;

    expect(en.solutions.items).toHaveLength(5);
    expect(vi.solutions.items).toHaveLength(5);
    expect(en.solutions.items.map((i) => i.id)).toEqual(
      vi.solutions.items.map((i) => i.id),
    );
    for (let idx = 0; idx < en.solutions.items.length; idx += 1) {
      expect(en.solutions.items[idx].relevantTo.length).toBeGreaterThan(15);
      expect(vi.solutions.items[idx].relevantTo.length).toBeGreaterThan(15);
      expect(vi.solutions.items[idx].deliverables).toHaveLength(
        en.solutions.items[idx].deliverables.length,
      );
    }

    expect(en.method.stages).toHaveLength(5);
    expect(vi.method.stages).toHaveLength(5);
    expect(en.method.stages.map((s) => s.title)).toEqual([
      "Discover",
      "Architect",
      "Design & Build",
      "Validate",
      "Deliver",
    ]);

    expect(en.method.engagements.items).toHaveLength(3);
    expect(vi.method.engagements.items).toHaveLength(3);
    expect(en.method.engagements.items.map((e) => e.id)).toEqual(
      vi.method.engagements.items.map((e) => e.id),
    );

    expect(en.conversation.shareItems).toHaveLength(4);
    expect(vi.conversation.shareItems).toHaveLength(4);
    expect(en.invitation.capabilities).toHaveLength(5);
    expect(vi.invitation.capabilities).toHaveLength(5);
    expect(en.invitation.pillars).toHaveLength(3);
    expect(vi.invitation.pillars).toHaveLength(3);

    // Explicit §12 no-server-submission disclosure in both languages
    expect(en.conversation.composer.disclosure).toMatch(/does not submit/i);
    expect(en.conversation.composer.disclosure).toMatch(
      /send the message yourself/i,
    );
    expect(vi.conversation.composer.disclosure).toMatch(/không gửi tự động/i);
    expect(vi.conversation.composer.disclosure).toMatch(/nhấn gửi trực tiếp/i);
  });

  it("contains no unverifiable metrics, self-assigned seniority claims, fabricated clients, fixed prices, or guarantees", () => {
    const raw = JSON.stringify(STUDIO_CONTENT);
    for (const forbidden of [
      /\d+\s*%/,
      /\b(19|20)\d{2}\b/,
      /\$\s?\d+/,
      /\bUSD\b|\bVND\b/i,
      /uniwave/i,
      /kig\s+holding/i,
      /viet\s+han\s+spa/i,
      /award[- ]winning/i,
      /testimonial/i,
      /within\s+\d+\s*(hours?|days?|giờ|ngày)/i,
      /guaranteed/i,
      /\bsenior\s+technical\b/i,
      /\bsenior[- ]level\b/i,
      /\bwe are an agency\b/i,
    ]) {
      expect(raw).not.toMatch(forbidden);
    }
  });
});

describe("Studio published evidence mapping, case-study links & resilience", () => {
  it("maps published CMS works cleanly without inventing unpublished clients or broken links", () => {
    const bundle = repositoryBundle("en");
    const works = toWorks(bundle, publicMediaUrl);
    const evidence = resolveStudioEvidence("en", works, "ready");

    expect(evidence.status).toBe("ready");
    expect(evidence.works.map((w) => w.slug)).toEqual([
      "freight-operations",
      "hospitality-platform",
      "logistics-client-portal",
    ]);
    for (const work of evidence.works) {
      expect(work.evidenceStatus).toBe("approval-pending");
    }
    const publishedHrefs = new Set([
      "/en",
      ...evidence.works.map((w) => `/en/work/${w.slug}`),
    ]);
    for (const links of Object.values(evidence.bySolution)) {
      for (const link of links) {
        expect(publishedHrefs.has(link.href)).toBe(true);
      }
    }
  });

  it("builds contextual case-study inquiry URLs without inventing unmapped relationships", () => {
    expect(resolvePrimarySolutionForSlug("freight-operations")).toBe(
      "business-operations-automation",
    );
    expect(resolvePrimarySolutionForSlug("hospitality-platform")).toBe(
      "digital-brand-experiences",
    );
    expect(resolvePrimarySolutionForSlug("unknown-future-project")).toBeNull();

    expect(studioCaseStudyInquiryHref("en", "freight-operations")).toBe(
      "/en/work-with-me?topic=business-operations-automation&ref=freight-operations#conversation",
    );
    expect(studioCaseStudyInquiryHref("vi", "unknown-future-project")).toBe(
      "/vi/work-with-me?ref=unknown-future-project#conversation",
    );
  });

  it("handles empty published work lists gracefully without failing", () => {
    const evidence = resolveStudioEvidence("vi", [], "ready");
    expect(evidence.status).toBe("empty");
    expect(evidence.works).toEqual([]);
    expect(evidence.bySolution["digital-brand-experiences"]).toEqual([
      expect.objectContaining({ kind: "museum", href: "/vi" }),
    ]);
    expect(evidence.bySolution["business-operations-automation"]).toEqual([]);
  });

  it("degrades safely to unavailable evidence when CMS reader throws, preserving verified contact channels", async () => {
    const result = await readStudioPublicData("en", undefined, async () => {
      throw new Error("simulated database disconnect");
    });

    expect(result.evidence.status).toBe("unavailable");
    expect(result.evidence.works).toEqual([]);
    expect(result.contact.email).toBe(publicContact.email);
    expect(result.contact.github).toBe(publicContact.github);
    expect(result.contact.linkedin).toBe(publicContact.linkedin);
  });
});

describe("Studio mailto inquiry draft builder & Museum return state", () => {
  it("constructs RFC-safe mailto links with encoded subject and body", () => {
    const href = buildStudioMailtoHref({
      email: publicContact.email,
      topic: "Custom Software Platforms",
      model: "End-to-End Product Development",
      context: "Bilingual operational platform & client portal.",
      constraints: "Q3 target; existing PostgreSQL database.",
      copy: STUDIO_CONTENT.en.conversation.composer,
    });

    expect(href.startsWith(`mailto:${publicContact.email}?subject=`)).toBe(
      true,
    );
    expect(href).not.toMatch(/[\r\n]/);
    const decoded = decodeURIComponent(href);
    expect(decoded).toContain("Custom Software Platforms");
    expect(decoded).toContain("End-to-End Product Development");
    expect(decoded).toContain(
      "Bilingual operational platform & client portal.",
    );
    expect(decoded).toContain("Q3 target; existing PostgreSQL database.");
  });

  it("clamps oversized free-text inputs cleanly", () => {
    const huge = "x".repeat(4000);
    const href = buildStudioMailtoHref({
      email: publicContact.email,
      topic: "Tư Vấn Kỹ Thuật & Kiến Trúc",
      model: "Tư Vấn Kỹ Thuật & Kiến Trúc",
      context: huge,
      constraints: huge,
      copy: STUDIO_CONTENT.vi.conversation.composer,
    });
    expect(href.length).toBeLessThan(3500);
  });

  it("saves and consumes Museum return state once per locale without persisting stale state", () => {
    window.sessionStorage.clear();
    saveMuseumReturnState({ locale: "en", beat: 7, p: 1 });
    expect(consumeMuseumReturnState("vi")).toBeNull();

    saveMuseumReturnState({ locale: "en", beat: 7, p: 0.99 });
    const first = consumeMuseumReturnState("en");
    expect(first).toMatchObject({ locale: "en", beat: 7, p: 0.99 });
    expect(consumeMuseumReturnState("en")).toBeNull();

    // Expired token is ignored cleanly
    window.sessionStorage.setItem(
      MUSEUM_RETURN_STORAGE_KEY,
      JSON.stringify({
        locale: "en",
        beat: 7,
        p: 1,
        ts: Date.now() - 3600_000,
      }),
    );
    expect(consumeMuseumReturnState("en")).toBeNull();
  });
});

describe("Accepted STUDIO-03A-R1 runtime artwork integrity (STUDIO-03C)", () => {
  const artworkDir = path.resolve(process.cwd(), "public", "studio", "artwork");

  it("ships only the exact 46 accepted Studio runtime derivatives on disk (including R01 entrance)", () => {
    const expected = expectedStudioArtworkFiles().sort();
    expect(expected).toHaveLength(46);

    const onDisk = readdirSync(artworkDir).sort();
    expect(onDisk).toEqual(expected);

    for (const file of expected) {
      const fullPath = path.join(artworkDir, file);
      expect(existsSync(fullPath)).toBe(true);
      expect(statSync(fullPath).size).toBeGreaterThan(2048);
    }

    expect(onDisk.filter((f) => f.startsWith("studio-entrance-"))).toHaveLength(
      8,
    );
    expect(onDisk.some((f) => f.includes("grand-perspective"))).toBe(false);
    expect(onDisk.includes("desktop-hero-480w.webp")).toBe(false);
  });

  it("formats versioned srcset entries and points OG artwork to a verified R1 derivative", () => {
    expect(studioSrcSet("desktop-hero", "avif")).toContain(
      "/studio/artwork/desktop-hero-1920w.avif",
    );
    expect(studioSrcSet("studio-entrance", "avif")).toContain(
      "/studio/artwork/studio-entrance-1280w.avif",
    );
    expect(studioAssetUrl("desktop-hero", 1280, "webp")).toContain(
      STUDIO_OG_ARTWORK.url,
    );
    expect(
      existsSync(
        path.resolve(process.cwd(), "public", STUDIO_OG_ARTWORK.url.slice(1)),
      ),
    ).toBe(true);
  });
});

describe("Studio public metadata, indexing policy, and sitemap integration", () => {
  it("generates locale-specific canonical, hreflang, OG artwork, and respects BILLY_INDEXING", async () => {
    const prev = process.env.BILLY_INDEXING;
    try {
      delete process.env.BILLY_INDEXING;
      const enMeta = await generateMetadata({
        params: Promise.resolve({ locale: "en" }),
      });
      expect(enMeta.alternates?.canonical).toMatch(/\/en\/work-with-me$/);
      expect(enMeta.alternates?.languages).toMatchObject({
        en: expect.stringMatching(/\/en\/work-with-me$/),
        vi: expect.stringMatching(/\/vi\/work-with-me$/),
        "x-default": expect.stringMatching(/\/en\/work-with-me$/),
      });
      expect(enMeta.robots).toMatchObject({ index: false, follow: false });
      const images = enMeta.openGraph?.images;
      const firstImage = Array.isArray(images) ? images[0] : images;
      expect(
        typeof firstImage === "object" && firstImage && "url" in firstImage
          ? String(firstImage.url)
          : String(firstImage),
      ).toContain(STUDIO_OG_ARTWORK.url);

      process.env.BILLY_INDEXING = "on";
      const viMeta = await generateMetadata({
        params: Promise.resolve({ locale: "vi" }),
      });
      expect(viMeta.alternates?.canonical).toMatch(/\/vi\/work-with-me$/);
      expect(viMeta.robots).toMatchObject({ index: true, follow: true });
    } finally {
      if (prev === undefined) delete process.env.BILLY_INDEXING;
      else process.env.BILLY_INDEXING = prev;
    }
  });

  it("includes both /en/work-with-me and /vi/work-with-me in sitemap()", async () => {
    const prev = process.env.BILLY_CONTENT_SOURCE;
    process.env.BILLY_CONTENT_SOURCE = "repository";
    try {
      const entries = await sitemap();
      const urls = entries.map((e) => e.url);
      expect(urls).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/\/en\/work-with-me$/),
          expect.stringMatching(/\/vi\/work-with-me$/),
        ]),
      );
      const enEntry = entries.find((e) => e.url.endsWith("/en/work-with-me"));
      expect(enEntry?.alternates?.languages).toMatchObject({
        en: expect.stringMatching(/\/en\/work-with-me$/),
        vi: expect.stringMatching(/\/vi\/work-with-me$/),
      });
    } finally {
      if (prev === undefined) delete process.env.BILLY_CONTENT_SOURCE;
      else process.env.BILLY_CONTENT_SOURCE = prev;
    }
  });
});
