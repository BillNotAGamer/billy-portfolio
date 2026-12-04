"use client";

import { useState, type ReactNode } from "react";
import {
  publishContent,
  revertContent,
  saveContent,
  type ActionResult,
} from "@/app/(admin)/admin/actions";
import type { Issue } from "@/lib/cms/payloads";
import { IssueList, StatusBadge } from "./fields";
import { operationToken, useAdmin } from "./admin-context";

/**
 * The sticky save/publish bar shared by every editor: save the draft (both languages), open the
 * draft preview, publish (after a fresh second factor), or return the draft to what is published.
 */
export function PublishBar({
  itemId,
  versions,
  status,
  dirty,
  payloads,
  slug,
  slots,
  previewHref,
  canRevert,
  extra,
}: {
  itemId: string;
  versions: { en: number; vi: number };
  status: string;
  dirty: boolean;
  payloads: () => { en: unknown; vi: unknown };
  slug?: string;
  slots?: Record<string, string | null>;
  previewHref?: string;
  canRevert: boolean;
  extra?: ReactNode;
}) {
  const { run } = useAdmin();
  const [busy, setBusy] = useState<string | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const act = async <T,>(
    what: string,
    fn: (csrf: string) => Promise<ActionResult<T>>,
    success: string,
  ) => {
    setBusy(what);
    const result = await run(fn, { success });
    setBusy(null);
    setIssues(!result.ok && result.issues ? result.issues : []);
    return result;
  };
  return (
    <>
      {issues.length ? (
        <div style={{ marginTop: 20 }}>
          <IssueList issues={issues} />
        </div>
      ) : null}
      <div className="a-savebar">
        <div className="a-state">
          <StatusBadge status={dirty ? "changed" : status} />{" "}
          {dirty
            ? "Unsaved edits in this window"
            : status === "changed"
              ? "Saved draft differs from the published version"
              : status === "published"
                ? "The draft matches what visitors see"
                : null}
        </div>
        <div className="a-actions">
          {extra}
          {previewHref ? (
            <a
              className="a-btn"
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              aria-disabled={dirty}
            >
              Preview draft ↗
            </a>
          ) : null}
          {canRevert ? (
            <button
              type="button"
              className="a-btn ghost"
              disabled={!!busy || status !== "changed"}
              onClick={() => {
                if (
                  confirm(
                    "Discard the saved draft and return to the published version?",
                  )
                )
                  act(
                    "revert",
                    (csrf) =>
                      revertContent({ csrf, itemId, expected: versions }),
                    "The draft now matches the published version.",
                  );
              }}
            >
              Discard draft
            </button>
          ) : null}
          <button
            type="button"
            className="a-btn"
            disabled={!!busy || !dirty}
            onClick={() =>
              act(
                "save",
                (csrf) =>
                  saveContent({
                    csrf,
                    itemId,
                    expected: versions,
                    payloads: payloads(),
                    slug,
                    slots,
                  }),
                "Draft saved. Visitors still see the published version.",
              )
            }
          >
            {busy === "save" ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            className="a-btn accent"
            disabled={!!busy || dirty}
            title={dirty ? "Save the draft first" : undefined}
            onClick={() =>
              act(
                "publish",
                (csrf) =>
                  publishContent({
                    csrf,
                    itemId,
                    expected: versions,
                    operationId: operationToken(),
                  }),
                "Published. Visitors see it on their next visit.",
              )
            }
          >
            {busy === "publish" ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>
    </>
  );
}
