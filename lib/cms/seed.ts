import { getCaseStudy, type CaseStudyRecord } from "../../content/case-studies";
import {
  getContent,
  getProjects,
  publicContact,
  type Project,
} from "../../content/portfolio";
import { getPublicEvidenceById } from "../../content/project-evidence";
import { getSignatureCollection } from "../../content/signature-collection";
import {
  LOCALES,
  SCHEMA_VERSION,
  type CaseStudyNarrative,
  type GalleryPayload,
  type Locale,
  type ProfilePayload,
  type SignaturePayload,
  type WorkPayload,
} from "./payloads";

/**
 * The verified repository content (content/*.ts) as content payloads: the source of the one-time
 * import into the database and of the explicit offline "repository" source. Every sentence below is
 * already published in the repository, except where marked as new interface text.
 */

/** Which published contribution points describe infrastructure (indexes into responsibility.points). */
const INFRASTRUCTURE: Record<Project["slug"], number[]> = {
  "freight-operations": [1, 2],
  "hospitality-platform": [1, 2, 3],
  "logistics-client-portal": [2, 3],
};
const LAYOUT: Record<
  Project["slug"],
  WorkPayload["shared"]["caseStudyLayout"]
> = {
  "freight-operations": "cross-section",
  "hospitality-platform": "sequence-hospitality",
  "logistics-client-portal": "sequence-portal",
};

/** Museum texts that lived in components/astra/museum.tsx and gallery-panels.tsx. */
const MUSEUM_TEXT: Record<
  Locale,
  {
    court: { title: string; enter: string };
    threshold: { title: string; line: string };
    hall: { title: string; intro: string };
    archiveTitle: string;
    gallery: { heading: string; intro: string };
    /** New in Phase 05 (the portrait's alternative text), written from the owner's brief. */
    portraitAlt: string;
  }
> = {
  en: {
    court: { title: "Worlds, built with purpose.", enter: "Enter the museum" },
    threshold: {
      title: "A quieter kind of light.",
      line: "Through the threshold.",
    },
    hall: {
      title: "The architecture of systems.",
      intro: "Three perspectives on built digital worlds.",
    },
    archiveTitle: "Built worlds. Real work.",
    gallery: {
      heading: "Selected projects, bay by bay.",
      intro: "Walk the corridor, or step up to a work.",
    },
    portraitAlt:
      "Portrait of Billy Tran in a humorous Mona Lisa-inspired style, painted in a Renaissance palette.",
  },
  vi: {
    court: {
      title: "Những thế giới được xây dựng.",
      enter: "Bước vào bảo tàng",
    },
    threshold: { title: "Ánh sáng nhường chỗ.", line: "Đi qua ngưỡng cửa." },
    hall: {
      title: "Kiến trúc của hệ thống.",
      intro: "Ba góc nhìn về những sản phẩm số.",
    },
    archiveTitle: "Các hệ thống đã xây dựng.",
    gallery: {
      heading: "Dự án chọn lọc, từng gian một.",
      intro: "Đi dọc hành lang, hoặc bước đến trước một tác phẩm.",
    },
    portraitAlt:
      "Chân dung Billy Tran theo phong cách hài hước lấy cảm hứng từ Mona Lisa, với bảng màu thời Phục Hưng.",
  },
};

/** The curator's placements of Phase 04 and the Grand Hall's exhibits of Phase 03. */
export const SEED_BAYS: Record<string, Project["slug"]> = {
  "bay-01": "freight-operations",
  "bay-04": "hospitality-platform",
  "bay-05": "logistics-client-portal",
};
export const SEED_SIGNATURE: Record<string, Project["slug"]> = {
  "exhibit-a": "freight-operations",
  "exhibit-b": "hospitality-platform",
  "exhibit-c": "logistics-client-portal",
};

function narrative(study: CaseStudyRecord): CaseStudyNarrative {
  const { interaction } = study;
  return {
    cover: { ...study.cover },
    navigation: study.navigation.map((n) => ({
      id: n.id as CaseStudyNarrative["navigation"][number]["id"],
      label: n.label,
    })),
    context: { ...study.context, constraints: [...study.context.constraints] },
    responsibility: {
      ...study.responsibility,
      points: [...study.responsibility.points],
    },
    experience: { ...study.experience },
    system: {
      ...study.system,
      decisions: study.system.decisions.map((d) => ({ ...d })),
    },
    outcomes: { ...study.outcomes, items: [...study.outcomes.items] },
    relatedLabel: study.relatedLabel,
    relatedAction: study.relatedAction,
    interaction:
      interaction.kind === "cross-section"
        ? {
            kind: "cross-section",
            title: interaction.title,
            intro: interaction.intro,
            controlLabel: interaction.controlLabel,
            modes: interaction.modes.map((m) => ({ ...m })),
            layers: interaction.layers.map((l) => ({ ...l })),
            disclaimer: interaction.disclaimer,
          }
        : {
            kind: "sequence",
            title: interaction.title,
            intro: interaction.intro,
            controlLabel: interaction.controlLabel,
            signalLabels: [...interaction.signalLabels],
            steps: interaction.steps.map((s) => ({ ...s })),
            disclaimer: interaction.disclaimer,
          },
  };
}

export type SeedWork = {
  slug: Project["slug"];
  payloads: Record<Locale, WorkPayload>;
};

export function seedWorks(): SeedWork[] {
  return getProjects("en").map(({ slug }) => {
    const payloads = {} as Record<Locale, WorkPayload>;
    for (const locale of LOCALES) {
      const project = getProjects(locale).find((p) => p.slug === slug)!;
      const study = getCaseStudy(locale, slug);
      const evidence = getPublicEvidenceById(study.evidenceId, locale);
      payloads[locale] = {
        schemaVersion: SCHEMA_VERSION,
        kind: "work",
        locale,
        shared: {
          order: Number(project.index),
          technologies: [...project.technologies],
          year: null,
          websiteUrl: null,
          evidenceStatus: project.evidence,
          flagship: project.flagship ?? false,
          image:
            evidence && evidence.media.kind === "illustration"
              ? {
                  kind: "illustration",
                  key: study.evidenceId as
                    | "freight-operational-plate"
                    | "hospitality-reservation-study"
                    | "portal-localization-study",
                }
              : null,
          caseStudyLayout: LAYOUT[slug],
        },
        text: {
          title: project.title,
          category: project.category,
          summary: project.summary,
          role: project.scope,
          detail: {
            context: study.context.body,
            challenge: [...study.context.constraints],
            solution: [study.responsibility.body, study.system.body],
            capabilities: [...project.highlights],
            architecture: study.system.decisions.map(({ title, body }) => ({
              title,
              body,
            })),
            infrastructure: INFRASTRUCTURE[slug].map(
              (i) => study.responsibility.points[i],
            ),
            optimization: [],
            limits: study.outcomes.qualifier,
          },
          imageCopy: evidence
            ? {
                label: evidence.copy.label,
                title: evidence.copy.title,
                alt: evidence.copy.alt,
                caption: evidence.copy.caption,
                context: evidence.copy.context ?? null,
              }
            : null,
          caseStudy: narrative(study),
        },
      };
    }
    return { slug, payloads };
  });
}

export function seedProfile(): Record<Locale, ProfilePayload> {
  const out = {} as Record<Locale, ProfilePayload>;
  for (const locale of LOCALES) {
    const content = getContent(locale);
    const t = MUSEUM_TEXT[locale];
    out[locale] = {
      schemaVersion: SCHEMA_VERSION,
      kind: "profile",
      locale,
      shared: {
        portrait: null,
        contact: {
          email: publicContact.email,
          github: publicContact.github,
          linkedin: publicContact.linkedin,
        },
      },
      text: {
        lightCourt: {
          title: t.court.title,
          statement: content.hero.statement,
          enterLabel: t.court.enter,
        },
        threshold: { title: t.threshold.title, line: t.threshold.line },
        archive: { title: t.archiveTitle, intro: content.hero.body },
        maker: {
          name: content.hero.title,
          positioning: content.hero.eyebrow,
          biography: content.hero.body,
          capabilities: content.contact.body,
          philosophy: content.perspective.title,
          principles: content.perspective.principles.map((p) => p.title),
          contactTitle: content.contact.title,
          contactLabel: content.hero.contact,
          portraitAlt: t.portraitAlt,
        },
      },
    };
  }
  return out;
}

export function seedSignature(): Record<Locale, SignaturePayload> {
  const out = {} as Record<Locale, SignaturePayload>;
  for (const locale of LOCALES) {
    const c = getSignatureCollection(locale);
    const t = MUSEUM_TEXT[locale];
    const work = (slug: Project["slug"]) => {
      const w = c.works.find((x) => x.slug === slug)!;
      return {
        title: w.title,
        interpretation: w.interpretation,
        connection: w.connection,
      };
    };
    out[locale] = {
      schemaVersion: SCHEMA_VERSION,
      kind: "signature",
      locale,
      shared: {},
      text: {
        title: t.hall.title,
        intro: t.hall.intro,
        projectLabel: c.projectLabel,
        connectionLabel: c.connectionLabel,
        disclaimer: c.disclaimer,
        works: {
          "exhibit-a": work(SEED_SIGNATURE["exhibit-a"]),
          "exhibit-b": work(SEED_SIGNATURE["exhibit-b"]),
          "exhibit-c": work(SEED_SIGNATURE["exhibit-c"]),
        },
      },
    };
  }
  return out;
}

export function seedGallery(): Record<Locale, GalleryPayload> {
  const out = {} as Record<Locale, GalleryPayload>;
  for (const locale of LOCALES)
    out[locale] = {
      schemaVersion: SCHEMA_VERSION,
      kind: "gallery",
      locale,
      shared: {},
      text: { ...MUSEUM_TEXT[locale].gallery },
    };
  return out;
}
