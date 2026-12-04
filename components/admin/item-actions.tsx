"use client";

import { useState } from "react";
import { publishContent, unpublishProject } from "@/app/(admin)/admin/actions";
import { operationToken, useAdmin } from "./admin-context";

/** Publish / unpublish from the Publishing overview (same checks as in each editor). */
export function ItemActions({
  itemId,
  versions,
  status,
  canUnpublish,
}: {
  itemId: string;
  versions: { en: number; vi: number };
  status: string;
  canUnpublish: boolean;
}) {
  const { run } = useAdmin();
  const [busy, setBusy] = useState(false);
  const live = status === "published" || status === "changed";
  return (
    <div className="a-actions">
      {status !== "published" ? (
        <button
          type="button"
          className="a-btn small accent"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await run(
              (csrf) =>
                publishContent({
                  csrf,
                  itemId,
                  expected: versions,
                  operationId: operationToken(),
                }),
              { success: "Published." },
            );
            setBusy(false);
          }}
        >
          Publish
        </button>
      ) : null}
      {canUnpublish && live ? (
        <button
          type="button"
          className="a-btn small danger"
          disabled={busy}
          onClick={async () => {
            if (
              !confirm(
                "Unpublish in both languages? A Gallery Wing position is removed too.",
              )
            )
              return;
            setBusy(true);
            await run(
              (csrf) =>
                unpublishProject({
                  csrf,
                  itemId,
                  operationId: operationToken(),
                }),
              { success: "Unpublished." },
            );
            setBusy(false);
          }}
        >
          Unpublish
        </button>
      ) : null}
    </div>
  );
}
