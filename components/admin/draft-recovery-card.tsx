import Link from "next/link";
import type { DraftDataIssue } from "@/lib/cms/service";

/**
 * Shared Owner-only recovery view rendered when `getEditable()` returns a malformed or incomplete
 * draft record (HOTFIX-01C F-01). Keeps the rest of the Admin workspace accessible and never leaks
 * raw JSONB payloads.
 */
export function DraftRecoveryCard({
  itemId,
  internalKey,
  dataIssue,
  everReleased,
  releaseCount,
  backHref,
  backLabel,
}: {
  itemId: string;
  internalKey: string;
  dataIssue: DraftDataIssue;
  everReleased: boolean;
  releaseCount: number;
  backHref: string;
  backLabel: string;
}) {
  return (
    <section className="a-card" role="status">
      <h2>Draft recovery required</h2>
      <p className="a-notice warn">{dataIssue.summary}</p>
      <p className="a-sub" style={{ marginTop: 12 }}>
        Record identifier: <code>{itemId}</code> · Internal key:{" "}
        <code>{internalKey}</code> · Affected locale(s):{" "}
        {dataIssue.invalidLocales.map((l) => l.toUpperCase()).join(", ")}.
      </p>
      <p className="a-hint" style={{ marginTop: 8 }}>
        This record has been isolated so the rest of the workspace remains
        accessible.
        {everReleased
          ? ` ${releaseCount} immutable published release record(s) remain intact.`
          : " This item has never been published to visitors."}
      </p>
      <div className="a-actions" style={{ marginTop: 16 }}>
        <Link className="a-btn ghost" href={backHref}>
          {backLabel}
        </Link>
      </div>
    </section>
  );
}
