"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { initializeStudioContent } from "@/app/(admin)/admin/actions";
import { useAdmin } from "./admin-context";

/**
 * Idempotently seeds the Private Studio singleton draft from the v1.1.0 baseline
 * when an existing database has not yet initialized `private-studio`.
 */
export function StudioInitButton() {
  const { run } = useAdmin();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      className="a-btn primary"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const res = await run((csrf) => initializeStudioContent({ csrf }), {
          success:
            "Private Studio draft initialized from the v1.1.0 baseline. Review and publish when ready.",
        });
        setBusy(false);
        if (res.ok) router.refresh();
      }}
    >
      {busy ? "Initializing…" : "Initialize Private Studio draft"}
    </button>
  );
}
