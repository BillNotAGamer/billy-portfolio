/**
 * Bounded, sanitized diagnostics for CMS content-contract and projection boundaries (HOTFIX-01B2).
 * Records only structural identifiers and error codes — never raw JSONB payloads, draft text,
 * credentials, session tokens, or private client information.
 */
export type ContentDiagnostic = {
  boundary:
    | "cms.listItems"
    | "cms.getEditable"
    | "cms.workDrafts"
    | "cms.readBundle"
    | "renderer.crossSection"
    | "renderer.decisionSequence";
  code: string;
  itemId?: string;
  kind?: string;
  locale?: string;
  count?: number;
};

export function reportContentDiagnostic(entry: ContentDiagnostic): void {
  const safe: Record<string, string | number> = {
    event: "billy.content.diagnostic",
    boundary: entry.boundary,
    code: entry.code,
  };
  if (entry.itemId) safe.itemId = entry.itemId;
  if (entry.kind) safe.kind = entry.kind;
  if (entry.locale) safe.locale = entry.locale;
  if (typeof entry.count === "number" && Number.isFinite(entry.count)) {
    safe.count = entry.count;
  }
  console.warn(JSON.stringify(safe));
}
