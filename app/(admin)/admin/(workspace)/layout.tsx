import type { ReactNode } from "react";
import Link from "next/link";
import { AdminProvider } from "@/components/admin/admin-context";
import { AdminNav } from "@/components/admin/shell";
import { requireOwnerPage } from "@/lib/auth/owner";
import { uploadMaxBytes } from "@/lib/media/inspect";

/** Every workspace page: the signed-in owner with an enrolled authenticator, or a redirect. */
export default async function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const owner = await requireOwnerPage();
  return (
    <AdminProvider csrf={owner.csrf} uploadMaxBytes={uploadMaxBytes()}>
      <div className="a-shell">
        <AdminNav
          ownerName={owner.name}
          expiresAt={owner.sessionExpiresAt.toISOString()}
        />
        <main className="a-main" id="main">
          {owner.recoveryUsedAt ? (
            <p
              className="a-notice warn"
              role="alert"
              style={{ marginBottom: 20 }}
            >
              You signed in with a recovery code and every other session has
              ended. Generate new recovery codes (and set up your authenticator
              again if you lost it) in{" "}
              <Link href="/admin/account">Account &amp; Security</Link>.
            </p>
          ) : null}
          {children}
        </main>
      </div>
    </AdminProvider>
  );
}
