import { describe, expect, it } from "vitest";
import { STUDIO_CONTENT } from "../../content/studio";
import { repositoryBundle } from "../../lib/cms/bundle";
import {
  ITEM_KIND_OF,
  LOCALES,
  SINGLETONS,
  SOLUTION_IDS,
  mediaUses,
  parsePayload,
  publishIssues,
  type StudioPayload,
} from "../../lib/cms/payloads";
import { seedStudio } from "../../lib/cms/seed";
import { payloadKindOf } from "../../lib/cms/service";
import { applyStudioProposalV120 } from "../../lib/cms/studio-proposal";
import {
  previewMediaUrl,
  publicMediaUrl,
  toWorks,
  type Bundle,
} from "../../lib/cms/view";
import { jsonLd } from "../../lib/site";
import {
  projectStudioBundle,
  resolveStudioEvidence,
  toStudioContent,
} from "../../lib/studio/evidence";
import { buildStudioMailtoHref } from "../../lib/studio/inquiry";
import { generateMetadata as generateImmersiveMetadata } from "../../app/(site)/[locale]/studio/page";

const ASSET_UUID_1 = "11111111-1111-4111-8111-111111111111";
const ASSET_UUID_2 = "22222222-2222-4222-8222-222222222222";

describe("Private Studio CMS schema, seed parity & publishing rules (CURATOR-01)", () => {
  it("stores Private Studio as a zero-migration singleton under existing content_item kinds", () => {
    expect(SINGLETONS.studio).toBe("private-studio");
    expect(ITEM_KIND_OF.studio).toBe("profile");
    expect(
      payloadKindOf({ kind: "profile", internalKey: SINGLETONS.studio }),
    ).toBe("studio");
    expect(
      payloadKindOf({ kind: "profile", internalKey: SINGLETONS.profile }),
    ).toBe("profile");
  });

  it("seeds exact v1.1.0 bilingual commercial copy and passes publishIssues cleanly", () => {
    const seeded = seedStudio();
    expect(publishIssues("studio", seeded)).toEqual([]);

    for (const locale of LOCALES) {
      const merged = toStudioContent(locale, seeded[locale]);
      expect(merged).toEqual(STUDIO_CONTENT[locale]);
    }
  });

  it("rejects incomplete, mismatched, stray-override, missing-alt, or unknown-field payloads", () => {
    const seeded = seedStudio();

    // Missing VI locale
    expect(publishIssues("studio", { en: seeded.en })).toContainEqual(
      expect.objectContaining({ locale: "vi" }),
    );

    // Blank required headline
    const blankVi = structuredClone(seeded.vi);
    blankVi.text.invitation.headline = "   ";
    expect(
      publishIssues("studio", { en: seeded.en, vi: blankVi }),
    ).toContainEqual(
      expect.objectContaining({
        locale: "vi",
        path: "text.invitation.headline",
      }),
    );

    // Mismatched shared state across EN & VI
    const diffShared = structuredClone(seeded.vi);
    diffShared.shared.evidence.showBillyEntry = false;
    expect(
      publishIssues("studio", { en: seeded.en, vi: diffShared }),
    ).toContainEqual(
      expect.objectContaining({ locale: "both", path: "shared" }),
    );

    // Mismatched conversation shareItems length
    const fewerShare = structuredClone(seeded.vi);
    fewerShare.text.conversation.shareItems.pop();
    expect(
      publishIssues("studio", { en: seeded.en, vi: fewerShare }),
    ).toContainEqual(
      expect.objectContaining({
        locale: "both",
        path: "text.conversation.shareItems",
      }),
    );

    // One-sided summary override
    const oneSidedEn = structuredClone(seeded.en);
    oneSidedEn.text.evidence.projectOverrides["freight-operations"] = {
      summary: "Custom Studio summary in English only.",
    };
    expect(
      publishIssues("studio", { en: oneSidedEn, vi: seeded.vi }),
    ).toContainEqual(
      expect.objectContaining({
        locale: "vi",
        path: "text.evidence.projectOverrides.freight-operations.summary",
      }),
    );

    // Visible project with mediaAssetId requires EN & VI mediaAlt before publish
    const withMediaEn = structuredClone(seeded.en);
    const withMediaVi = structuredClone(seeded.vi);
    withMediaEn.shared.evidence.projects[0]!.mediaAssetId = ASSET_UUID_1;
    withMediaVi.shared.evidence.projects[0]!.mediaAssetId = ASSET_UUID_1;
    const mediaIssues = publishIssues("studio", {
      en: withMediaEn,
      vi: withMediaVi,
    });
    expect(mediaIssues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          locale: "en",
          path: "text.evidence.projectOverrides.freight-operations.mediaAlt",
        }),
        expect.objectContaining({
          locale: "vi",
          path: "text.evidence.projectOverrides.freight-operations.mediaAlt",
        }),
      ]),
    );

    // Adding EN + VI mediaAlt makes it publishable
    withMediaEn.text.evidence.projectOverrides["freight-operations"] = {
      mediaAlt: "Freight operations architectural overview",
    };
    withMediaVi.text.evidence.projectOverrides["freight-operations"] = {
      mediaAlt: "Tổng quan kiến trúc vận hành vận tải",
    };
    expect(
      publishIssues("studio", { en: withMediaEn, vi: withMediaVi }),
    ).toEqual([]);

    // Rejects unknown/unstructured fields (e.g. arbitrary HTML/CSS/camera injection)
    const injected = {
      ...seeded.en,
      rawHtml: "<script>alert(1)</script>",
    };
    expect(parsePayload("studio", injected).success).toBe(false);
    const injectedShared = structuredClone(seeded.en) as Record<
      string,
      unknown
    >;
    (injectedShared.shared as Record<string, unknown>).cameraPose = [0, 1, 2];
    expect(parsePayload("studio", injectedShared).success).toBe(false);
  });

  it("extracts Media Library uses for curated Studio Evidence projects", () => {
    const seeded = seedStudio();
    seeded.en.shared.evidence.projects[0]!.mediaAssetId = ASSET_UUID_1;
    seeded.en.shared.evidence.projects[2]!.mediaAssetId = ASSET_UUID_2;
    const uses = mediaUses(seeded.en);
    expect([...uses.entries()]).toEqual([
      ["evidence:freight-operations", ASSET_UUID_1],
      ["evidence:logistics-client-portal", ASSET_UUID_2],
    ]);
  });
});

describe("Studio public projection, Evidence Wall curation & safety boundaries", () => {
  it("applies custom Solution ordering and commercial copy edits across both EN and VI", () => {
    const seeded = seedStudio();
    const reversedOrder = [...SOLUTION_IDS].reverse();
    seeded.en.shared.solutionOrder = reversedOrder;
    seeded.en.text.invitation.headline =
      "Custom published Studio headline — EN.";
    seeded.vi.shared.solutionOrder = reversedOrder;
    seeded.vi.text.invitation.headline = "Tiêu đề Studio đã xuất bản — VI.";

    const enContent = toStudioContent("en", seeded.en);
    const viContent = toStudioContent("vi", seeded.vi);

    expect(enContent.invitation.headline).toBe(
      "Custom published Studio headline — EN.",
    );
    expect(viContent.invitation.headline).toBe(
      "Tiêu đề Studio đã xuất bản — VI.",
    );
    expect(enContent.solutions.items.map((i) => i.id)).toEqual(reversedOrder);
    expect(viContent.solutions.items.map((i) => i.id)).toEqual(reversedOrder);
    // Fixed architectural alt text stays code-controlled
    expect(enContent.invitation.heroAltDesktop).toBe(
      STUDIO_CONTENT.en.invitation.heroAltDesktop,
    );
  });

  it("honors Studio visibility, ordering, solution mapping, summary override, and approved media independently of Museum works", () => {
    const bundle = repositoryBundle("en");
    const studio = structuredClone(bundle.studio!) as StudioPayload;

    // Reverse project order, hide hospitality-platform from Studio only,
    // add a dangling/unpublished project ID marked visible (must be filtered out!),
    // remap freight-operations to a single solution, and attach approved media + override.
    studio.shared.evidence.showBillyEntry = false;
    studio.shared.evidence.projects = [
      {
        workId: "logistics-client-portal",
        visible: true,
        solutions: ["digital-product-reinvention"],
        mediaAssetId: ASSET_UUID_1,
      },
      {
        workId: "unpublished-draft-work-id",
        visible: true,
        solutions: ["custom-software-platforms"],
        mediaAssetId: null,
      },
      {
        workId: "hospitality-platform",
        visible: false,
        solutions: ["digital-brand-experiences"],
        mediaAssetId: null,
      },
      {
        workId: "freight-operations",
        visible: true,
        solutions: ["technical-consulting-architecture"],
        mediaAssetId: null,
      },
    ];
    studio.text.evidence.projectOverrides["logistics-client-portal"] = {
      summary: "Curated Studio summary for the client portal.",
      mediaAlt: "Approved client portal interface view",
      mediaCaption: "Validated Studio media caption",
    };

    const customBundle: Bundle = {
      ...bundle,
      studio,
      media: {
        ...bundle.media,
        "studio:evidence:logistics-client-portal": {
          ref: "pub-ref-portal-01",
          width: 1280,
          height: 800,
          classification: "conceptual-editorial-illustration",
        },
      },
    };

    const projected = projectStudioBundle("en", customBundle, publicMediaUrl);
    expect(projected.source).toBe("cms");
    expect(projected.evidence.showBillyEntry).toBe(false);
    expect(projected.evidence.status).toBe("ready");

    // Exact curated order, hidden hospitality omitted, unpublished ID never leaked!
    expect(projected.evidence.works.map((w) => w.slug)).toEqual([
      "logistics-client-portal",
      "freight-operations",
    ]);

    // Summary override & truthful conceptual classification preserved on curated media
    const portal = projected.evidence.works[0]!;
    expect(portal.studioSummary).toBe(
      "Curated Studio summary for the client portal.",
    );
    expect(portal.studioMedia).toMatchObject({
      width: 1280,
      height: 800,
      alt: "Approved client portal interface view",
      caption: "Validated Studio media caption",
      conceptual: true,
    });
    expect(portal.studioMedia?.variants[0]?.url).toMatch(
      /^\/media\/p\/pub-ref-portal-01\/\d+\.webp$/,
    );

    // Draft preview uses authenticated previewMediaUrl
    const draftPreview = projectStudioBundle(
      "en",
      customBundle,
      previewMediaUrl,
    );
    expect(
      draftPreview.evidence.works[0]?.studioMedia?.variants[0]?.url,
    ).toMatch(/^\/admin\/media\/preview\/pub-ref-portal-01\/\d+\.webp$/);

    // Dynamic solution links reflect Studio curation only (BILLY hidden, hospitality hidden)
    expect(projected.evidence.bySolution["digital-brand-experiences"]).toEqual(
      [],
    );
    expect(
      projected.evidence.bySolution["digital-product-reinvention"].map(
        (l) => l.slug,
      ),
    ).toEqual(["logistics-client-portal"]);
    expect(
      projected.evidence.bySolution["technical-consulting-architecture"].map(
        (l) => l.slug,
      ),
    ).toEqual(["freight-operations"]);
  });

  it("handles empty curated Studio Evidence cleanly and falls back cleanly when bundle.studio is null", () => {
    const bundle = repositoryBundle("vi");
    const works = toWorks(bundle, publicMediaUrl);

    // Empty curated Studio (all projects hidden) -> status "empty" without crashing
    const emptyStudio = structuredClone(bundle.studio!) as StudioPayload;
    emptyStudio.shared.evidence.projects =
      emptyStudio.shared.evidence.projects.map((p) => ({
        ...p,
        visible: false,
      }));
    const emptyEvidence = resolveStudioEvidence(
      "vi",
      works,
      "ready",
      undefined,
      {
        studio: emptyStudio,
      },
    );
    expect(emptyEvidence.status).toBe("empty");
    expect(emptyEvidence.works).toEqual([]);

    // Backward-compatible fallback when database has not yet seeded `private-studio`
    const preBootstrapBundle: Bundle = { ...bundle, studio: null };
    const fallback = projectStudioBundle(
      "vi",
      preBootstrapBundle,
      publicMediaUrl,
    );
    expect(fallback.source).toBe("fallback");
    expect(fallback.copy).toEqual(STUDIO_CONTENT.vi);
    expect(fallback.evidence.status).toBe("ready");
    expect(fallback.evidence.works).toHaveLength(3);
  });

  it("CU-01: supports Owner-editable Evidence status labels while remaining backward-compatible with legacy payloads", () => {
    const seeded = seedStudio();

    // Legacy payload without CU-01 optional label fields still parses and falls back cleanly
    const legacyEn = structuredClone(seeded.en);
    const legacyVi = structuredClone(seeded.vi);
    delete legacyEn.text.evidence.approvalPendingLabel;
    delete legacyEn.text.evidence.documentedLabel;
    delete legacyEn.text.evidence.openMuseumLabel;
    delete legacyVi.text.evidence.approvalPendingLabel;
    delete legacyVi.text.evidence.documentedLabel;
    delete legacyVi.text.evidence.openMuseumLabel;
    expect(parsePayload("studio", legacyEn).success).toBe(true);
    expect(publishIssues("studio", { en: legacyEn, vi: legacyVi })).toEqual([]);
    expect(
      toStudioContent("vi", legacyVi).evidence.labels.approvalPending,
    ).toBe(STUDIO_CONTENT.vi.evidence.labels.approvalPending);

    // One-sided override is rejected before publish
    const oneSided = structuredClone(legacyEn);
    oneSided.text.evidence.approvalPendingLabel = "Anonymized case study";
    expect(
      publishIssues("studio", { en: oneSided, vi: legacyVi }),
    ).toContainEqual(
      expect.objectContaining({
        locale: "vi",
        path: "text.evidence.approvalPendingLabel",
      }),
    );

    // Paired EN & VI custom labels publish cleanly and project into copy without altering underlying evidenceStatus
    const customEn = structuredClone(seeded.en);
    const customVi = structuredClone(seeded.vi);
    customEn.text.evidence.approvalPendingLabel = "Anonymized case study";
    customVi.text.evidence.approvalPendingLabel = "Hồ sơ dự án ẩn danh";
    customEn.text.evidence.documentedLabel = "Published case study";
    customVi.text.evidence.documentedLabel = "Hồ sơ dự án công khai";
    expect(publishIssues("studio", { en: customEn, vi: customVi })).toEqual([]);
    expect(
      toStudioContent("en", customEn).evidence.labels.approvalPending,
    ).toBe("Anonymized case study");
    expect(
      toStudioContent("vi", customVi).evidence.labels.approvalPending,
    ).toBe("Hồ sơ dự án ẩn danh");
  });

  it("CURATOR-02 proposal produces publishable EN/VI copy, preserves curated shared settings, and avoids forbidden claims", () => {
    const seeded = seedStudio();
    seeded.en.shared.solutionOrder = [...SOLUTION_IDS].reverse();
    seeded.vi.shared.solutionOrder = [...SOLUTION_IDS].reverse();
    seeded.en.shared.evidence.projects[0]!.visible = false;
    seeded.vi.shared.evidence.projects[0]!.visible = false;

    const proposed = {
      en: applyStudioProposalV120(seeded.en),
      vi: applyStudioProposalV120(seeded.vi),
    };
    expect(publishIssues("studio", proposed)).toEqual([]);
    expect(proposed.en.shared).toEqual(seeded.en.shared);
    expect(proposed.vi.shared).toEqual(seeded.vi.shared);
    expect(proposed.en.text.evidence.title).toBe(
      "Capability demonstrated through real-world work.",
    );
    expect(proposed.vi.text.evidence.title).toBe(
      "Năng lực được chứng minh bằng những công trình thực tế.",
    );
    expect(proposed.vi.text.evidence.approvalPendingLabel).toBe(
      "Hồ sơ dự án ẩn danh",
    );
    expect(STUDIO_CONTENT.vi.evidence.labels.approvalPending).toContain(
      "Đang chờ duyệt",
    );

    const raw = JSON.stringify(proposed);
    for (const forbidden of [
      /\d+\s*%/,
      /\$\s?\d+/,
      /\bUSD\b|\bVND\b/i,
      /uniwave/i,
      /kig\s+holding/i,
      /viet\s+han\s+spa/i,
      /award[- ]winning/i,
      /testimonial/i,
      /guaranteed/i,
      /Đang chờ duyệt danh tính/,
    ]) {
      expect(raw).not.toMatch(forbidden);
    }
  });

  it("prevents script breakout in JSON-LD and CRLF/URI injection in mailto links from Owner-editable strings", () => {
    const adversarial = '</script><script>alert("xss")</script><!--';
    const serialized = jsonLd({
      "@context": "https://schema.org",
      name: adversarial,
      description: `${adversarial} & "quotes"`,
    });
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
    expect(JSON.parse(serialized)).toMatchObject({ name: adversarial });

    const seeded = seedStudio();
    const enCopy = toStudioContent("en", seeded.en);
    const mailto = buildStudioMailtoHref({
      email: "billy@example.com",
      topic: `Custom</script>\r\nBcc:evil@example.com`,
      model: "Advisory\nCc:evil@example.com",
      context: `Line 1\r\n<img onerror=alert(1)>`,
      constraints: "Q4 & <test>",
      copy: enCopy.conversation.composer,
    });
    expect(mailto.startsWith("mailto:billy@example.com?subject=")).toBe(true);
    expect(mailto).not.toMatch(/[\r\n<>"']/);
    expect(decodeURIComponent(mailto)).not.toContain("\r");
  });

  it("R0.2: preserves Immersive Studio canonical -> /work-with-me and noindex policy under BILLY_INDEXING=on and off", async () => {
    const prev = process.env.BILLY_INDEXING;
    try {
      delete process.env.BILLY_INDEXING;
      const enOff = await generateImmersiveMetadata({
        params: Promise.resolve({ locale: "en" }),
      });
      expect(enOff.alternates?.canonical).toBe("/en/work-with-me");
      expect(enOff.alternates?.languages).toMatchObject({
        en: "/en/studio",
        vi: "/vi/studio",
        "x-default": "/en/studio",
      });
      expect(enOff.robots).toEqual({ index: false, follow: false });

      process.env.BILLY_INDEXING = "on";
      const viOn = await generateImmersiveMetadata({
        params: Promise.resolve({ locale: "vi" }),
      });
      expect(viOn.alternates?.canonical).toBe("/vi/work-with-me");
      expect(viOn.robots).toEqual({ index: false, follow: true });
      expect(viOn.description).toBe(STUDIO_CONTENT.vi.meta.description);
    } finally {
      if (prev === undefined) delete process.env.BILLY_INDEXING;
      else process.env.BILLY_INDEXING = prev;
    }
  });
});
