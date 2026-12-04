"use client";

import { useState } from "react";
import { refreshPublicPages } from "@/app/(admin)/admin/actions";
import { useAdmin } from "./admin-context";

export function RefreshPublicButton() {
  const { run } = useAdmin();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="a-btn"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await run((csrf) => refreshPublicPages({ csrf }), {
          success: "Public pages will be rebuilt on their next visit.",
        });
        setBusy(false);
      }}
    >
      {busy ? "Refreshing…" : "Refresh public pages"}
    </button>
  );
}
