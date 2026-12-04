import { z } from "zod";

/**
 * Content payloads (one per item and locale), the shape stored in content_draft.payload and
 * content_release.public_payload. Drafts may be incomplete; publishIssues() decides whether a pair
 * of locale payloads may be published. Everything in a payload is public once published: private
 * notes, provenance and provider locators live in media_asset, never here.
 */

export const LOCALES = ["en", "vi"] as const;
export type Locale = (typeof LOCALES)[number];
export const SCHEMA_VERSION = 1;

/** Normalised text: NFC, LF line endings, no control characters except newline and tab. */
const clean = (max: number) =>
  z
    .string()
    .transform((s) => s.normalize("NFC").replace(/\r\n?/g, "\n"))
    .pipe(
      z
        .string()
        .max(max)
        .refine(
          (s) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s),
          {
            message: "contains control characters",
          },
        ),
    );
const line = (max: number) =>
  clean(max).refine((s) => !s.includes("\n"), { message: "must be one line" });
const lines = (max: number, count: number) => z.array(clean(max)).max(count);

const httpsUrl = z
  .string()
  .max(2048)
  .refine(
    (v) => {
      try {
        const u = new URL(v);
        return u.protocol === "https:" && !u.username && !u.password;
      } catch {
        return false;
      }
    },
    { message: "must be an https address" },
  );

// ---- Works ----------------------------------------------------------------------------------

/** Code-owned conceptual illustrations (T1). They are always presented as conceptual. */
export const ILLUSTRATIONS = {
  "freight-operational-plate": "Freight — conceptual operational plate",
  "hospitality-reservation-study": "Hospitality — conceptual reservation study",
  "portal-localization-study": "Portal — conceptual localisation study",
  "editorial-plate": "Generic conceptual editorial plate",
} as const;
export type IllustrationKey = keyof typeof ILLUSTRATIONS;

export const CASE_STUDY_LAYOUTS = [
  "standard",
  "cross-section",
  "sequence-hospitality",
  "sequence-portal",
] as const;

export const workImage = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("illustration"),
      key: z.enum(
        Object.keys(ILLUSTRATIONS) as [IllustrationKey, ...IllustrationKey[]],
      ),
    })
    .strict(),
  z
    .object({
      kind: z.literal("asset"),
      assetId: z.uuid(),
      /** Point (0–1 from the top left) that a crop keeps. */
      focus: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
    })
    .strict(),
]);

export const workShared = z
  .object({
    /** Archive order (1 = first). */
    order: z.int().min(1).max(999),
    technologies: z.array(line(60)).max(30),
    year: z
      .string()
      .regex(/^\d{4}( ?[–-] ?(\d{4}|present))?$/, "e.g. 2025 or 2024–2025")
      .nullable(),
    /** Only an owner-verified public address; nothing is shown when null. */
    websiteUrl: httpsUrl.nullable(),
    evidenceStatus: z.enum([
      "documented",
      "editorial",
      "illustration",
      "approval-pending",
    ]),
    flagship: z.boolean(),
    image: workImage.nullable(),
    /** Art direction of the case study page (source-controlled presentations). */
    caseStudyLayout: z.enum(CASE_STUDY_LAYOUTS),
  })
  .strict();

const imageCopy = z
  .object({
    label: line(120),
    title: line(200),
    alt: clean(600),
    caption: clean(1200),
    context: line(120).nullable(),
  })
  .strict();

const section = z.object({
  eyebrow: line(120),
  title: clean(300),
  body: clean(4000),
});
const interaction = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("cross-section"),
      title: line(200),
      intro: clean(1200),
      controlLabel: line(120),
      modes: z
        .array(
          z
            .object({
              id: z.enum(["experience", "system", "evidence"]),
              label: line(60),
              kicker: line(120),
              title: clean(300),
              body: clean(1200),
              annotation: clean(300),
            })
            .strict(),
        )
        .length(3),
      layers: z
        .array(z.object({ label: line(60), detail: line(200) }).strict())
        .max(8),
      disclaimer: clean(600),
    })
    .strict(),
  z
    .object({
      kind: z.literal("sequence"),
      title: line(200),
      intro: clean(1200),
      controlLabel: line(120),
      signalLabels: z.tuple([line(60), line(60)]),
      steps: z
        .array(
          z
            .object({
              label: line(60),
              title: clean(300),
              body: clean(1200),
              signal: line(200),
            })
            .strict(),
        )
        .min(1)
        .max(8),
      disclaimer: clean(600),
    })
    .strict(),
]);

/** The art-directed case study (the existing Phase 1.2 narrative), optional for new works. */
export const caseStudy = z
  .object({
    cover: z
      .object({
        runningLabel: line(120),
        proposition: clean(300),
        introduction: clean(1200),
      })
      .strict(),
    navigation: z
      .array(
        z
          .object({
            id: z.enum(["context", "experience", "system", "evidence"]),
            label: line(60),
          })
          .strict(),
      )
      .length(4),
    context: section.extend({ constraints: lines(600, 12) }).strict(),
    responsibility: section.extend({ points: lines(300, 12) }).strict(),
    experience: section.strict(),
    system: section
      .extend({
        decisions: z
          .array(
            z
              .object({ index: line(12), title: line(200), body: clean(2000) })
              .strict(),
          )
          .max(12),
      })
      .strict(),
    outcomes: z
      .object({
        eyebrow: line(120),
        title: clean(300),
        qualifier: clean(1200),
        items: lines(600, 12),
      })
      .strict(),
    relatedLabel: line(120),
    relatedAction: line(200),
    interaction,
  })
  .strict();
export type CaseStudyNarrative = z.output<typeof caseStudy>;

export const workText = z
  .object({
    title: line(200),
    category: line(120),
    summary: clean(1200),
    /** Professional role / contribution scope, where available. */
    role: line(200).nullable(),
    detail: z
      .object({
        context: clean(4000),
        challenge: lines(600, 12),
        solution: lines(2000, 12),
        capabilities: lines(300, 20),
        architecture: z
          .array(z.object({ title: line(200), body: clean(2000) }).strict())
          .max(12),
        infrastructure: lines(600, 12),
        optimization: lines(600, 12),
        /** What the published record does not claim, if anything needs saying. */
        limits: clean(1200).nullable(),
      })
      .strict(),
    imageCopy: imageCopy.nullable(),
    caseStudy: caseStudy.nullable(),
  })
  .strict();

// ---- Museum profile: Light Court, Threshold, archive and The Maker ---------------------------------

export const profileShared = z
  .object({
    portrait: z.object({ assetId: z.uuid() }).strict().nullable(),
    contact: z
      .object({
        email: z.email().max(254),
        github: httpsUrl,
        linkedin: httpsUrl,
      })
      .strict(),
  })
  .strict();

export const profileText = z
  .object({
    lightCourt: z
      .object({
        title: line(200),
        statement: clean(600),
        enterLabel: line(80),
        /** Phase 06 (D49): the professional identity above the hero statement. */
        identity: line(200).optional(),
      })
      .strict(),
    threshold: z.object({ title: line(200), line: clean(600) }).strict(),
    archive: z.object({ title: line(200), intro: clean(1200) }).strict(),
    maker: z
      .object({
        name: line(120),
        positioning: line(200),
        biography: clean(2000),
        capabilities: clean(2000),
        philosophy: clean(600),
        principles: lines(200, 8),
        contactTitle: clean(300),
        contactLabel: line(80),
        portraitAlt: clean(600),
        /** Phase 06 (D49): the Maker's statement, beside the portrait. */
        statement: clean(300).optional(),
        /** Phase 06 (D49): capabilities as named disciplines, each with one line. */
        capabilityList: z
          .array(z.object({ title: line(80), body: clean(400) }).strict())
          .max(8)
          .optional(),
      })
      .strict(),
  })
  .strict();

// ---- Exhibitions: the Grand Hall (three signature works) and the Gallery Wing (eight bays) --------

export const SIGNATURE_SLOTS = ["exhibit-a", "exhibit-b", "exhibit-c"] as const;
export const BAY_SLOTS = [
  "bay-01",
  "bay-02",
  "bay-03",
  "bay-04",
  "bay-05",
  "bay-06",
  "bay-07",
  "bay-08",
] as const;

const signatureWork = z
  .object({
    title: line(200),
    interpretation: clean(1200),
    connection: clean(2000),
  })
  .strict();
export const signatureText = z
  .object({
    title: line(200),
    intro: clean(600),
    projectLabel: line(60),
    connectionLabel: line(120),
    disclaimer: clean(600),
    works: z
      .object({
        "exhibit-a": signatureWork,
        "exhibit-b": signatureWork,
        "exhibit-c": signatureWork,
      })
      .strict(),
  })
  .strict();
export const galleryText = z
  .object({ heading: line(200), intro: clean(600) })
  .strict();
const noShared = z.object({}).strict();

// ---- Envelopes --------------------------------------------------------------------------------

const envelope = <K extends string, S extends z.ZodType, T extends z.ZodType>(
  kind: K,
  shared: S,
  text: T,
) =>
  z
    .object({
      schemaVersion: z.literal(SCHEMA_VERSION),
      kind: z.literal(kind),
      locale: z.enum(LOCALES),
      shared,
      text,
    })
    .strict();

export const PAYLOADS = {
  work: envelope("work", workShared, workText),
  profile: envelope("profile", profileShared, profileText),
  signature: envelope("signature", noShared, signatureText),
  gallery: envelope("gallery", noShared, galleryText),
} as const;
export type PayloadKind = keyof typeof PAYLOADS;
export type Payload<K extends PayloadKind> = z.output<(typeof PAYLOADS)[K]>;
export type WorkPayload = Payload<"work">;
export type ProfilePayload = Payload<"profile">;
export type SignaturePayload = Payload<"signature">;
export type GalleryPayload = Payload<"gallery">;
export type AnyPayload =
  WorkPayload | ProfilePayload | SignaturePayload | GalleryPayload;

/** Which content_item kind stores a payload kind. */
export const ITEM_KIND_OF: Record<
  PayloadKind,
  "work" | "profile" | "exhibition"
> = {
  work: "work",
  profile: "profile",
  signature: "exhibition",
  gallery: "exhibition",
};
/** Internal keys of the singleton items. */
export const SINGLETONS = {
  profile: "museum-profile",
  signature: "exhibition:signature-collection",
  gallery: "exhibition:gallery-wing",
} as const;

export function parsePayload<K extends PayloadKind>(kind: K, value: unknown) {
  return PAYLOADS[kind].safeParse(value) as z.ZodSafeParseResult<Payload<K>>;
}

/** Media assets a payload refers to, by use key (one asset per use key). */
export function mediaUses(payload: AnyPayload): Map<string, string> {
  const uses = new Map<string, string>();
  if (payload.kind === "work" && payload.shared.image?.kind === "asset")
    uses.set("representative", payload.shared.image.assetId);
  if (payload.kind === "profile" && payload.shared.portrait)
    uses.set("maker-portrait", payload.shared.portrait.assetId);
  return uses;
}

// ---- Publication rules --------------------------------------------------------------------------

export type Issue = { locale: Locale | "both"; path: string; message: string };

const blank = (v: unknown) => typeof v === "string" && v.trim() === "";
/** Every string reachable in `value`, with its dotted path. */
function strings(value: unknown, path: string, out: [string, string][]) {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value))
    value.forEach((v, i) => strings(v, `${path}.${i}`, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value))
      strings(v, path ? `${path}.${k}` : k, out);
  return out;
}

/**
 * Whether the two locale payloads of one item may be published together: both present, valid,
 * complete (no empty text) and sharing identical language-independent fields.
 */
export function publishIssues(
  kind: PayloadKind,
  payloads: Partial<Record<Locale, unknown>>,
): Issue[] {
  const issues: Issue[] = [];
  const parsed: Partial<Record<Locale, AnyPayload>> = {};
  for (const locale of LOCALES) {
    const value = payloads[locale];
    if (!value) {
      issues.push({
        locale,
        path: "",
        message: "The text in this language is missing.",
      });
      continue;
    }
    const result = parsePayload(kind, value);
    if (!result.success) {
      for (const i of result.error.issues)
        issues.push({ locale, path: i.path.join("."), message: i.message });
      continue;
    }
    if (result.data.locale !== locale)
      issues.push({
        locale,
        path: "locale",
        message: "The payload belongs to another language.",
      });
    parsed[locale] = result.data;
    for (const [path, v] of strings(result.data.text, "text", []))
      if (blank(v)) issues.push({ locale, path, message: "Required." });
    if (result.data.kind === "work") {
      const w = result.data;
      if (w.shared.image && !w.text.imageCopy)
        issues.push({
          locale,
          path: "text.imageCopy",
          message:
            "The representative image needs a label, title, alternative text and caption.",
        });
      if (
        (w.shared.caseStudyLayout === "standard") !==
        (w.text.caseStudy === null)
      )
        issues.push({
          locale,
          path: "text.caseStudy",
          message:
            w.text.caseStudy === null
              ? "This layout needs the art-directed case study text."
              : "The standard layout does not use the art-directed case study text.",
        });
      const want =
        w.shared.caseStudyLayout === "cross-section"
          ? "cross-section"
          : w.shared.caseStudyLayout.startsWith("sequence")
            ? "sequence"
            : null;
      if (
        want &&
        w.text.caseStudy &&
        w.text.caseStudy.interaction.kind !== want
      )
        issues.push({
          locale,
          path: "text.caseStudy.interaction",
          message: `The ${w.shared.caseStudyLayout} layout needs a ${want} interaction.`,
        });
      if (w.text.detail.capabilities.length === 0)
        issues.push({
          locale,
          path: "text.detail.capabilities",
          message: "List at least one capability.",
        });
      if (w.shared.technologies.length === 0)
        issues.push({
          locale: "both",
          path: "shared.technologies",
          message: "List at least one technology.",
        });
    }
  }
  // Optional profile entries (Phase 06) appear in both languages or in neither, item for item.
  if (parsed.en?.kind === "profile" && parsed.vi?.kind === "profile") {
    const en = parsed.en.text,
      vi = parsed.vi.text;
    const entries: [string, unknown, unknown][] = [
      [
        "text.lightCourt.identity",
        en.lightCourt.identity,
        vi.lightCourt.identity,
      ],
      ["text.maker.statement", en.maker.statement, vi.maker.statement],
      [
        "text.maker.capabilityList",
        en.maker.capabilityList?.length,
        vi.maker.capabilityList?.length,
      ],
    ];
    for (const [path, a, b] of entries)
      if (
        (a === undefined) !== (b === undefined) ||
        (typeof a === "number" && a !== b)
      )
        issues.push({
          locale: "both",
          path,
          message: "English and Vietnamese need the same entries here.",
        });
  }
  if (
    parsed.en &&
    parsed.vi &&
    canonicalJson(parsed.en.shared) !== canonicalJson(parsed.vi.shared)
  )
    issues.push({
      locale: "both",
      path: "shared",
      message:
        "Language-independent fields differ between English and Vietnamese.",
    });
  // Report a shared problem once.
  const seen = new Set<string>();
  return issues.filter((i) => {
    const key =
      i.locale === "both"
        ? `both:${i.path}:${i.message}`
        : `${i.locale}:${i.path}:${i.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ---- Canonical JSON and digests (1C/04: museum-c14n-v1, simplified) ----------------------------

/** Sorted keys, no whitespace, NFC strings, safe integers or finite numbers only. */
export function canonicalJson(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value.normalize("NFC"));
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (typeof value === "object") {
    const keys = Object.keys(value as object)
      .filter((k) => (value as Record<string, unknown>)[k] !== undefined)
      .sort();
    for (const k of keys)
      if (k === "__proto__" || k === "constructor" || k === "prototype")
        throw new Error("reserved key");
    return `{${keys
      .map(
        (k) =>
          `${JSON.stringify(k)}:${canonicalJson((value as Record<string, unknown>)[k])}`,
      )
      .join(",")}}`;
  }
  throw new Error(`unsupported value: ${typeof value}`);
}

export async function digest(domain: string, value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(`${domain}\n${canonicalJson(value)}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
