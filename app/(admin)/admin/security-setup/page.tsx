import { redirect } from "next/navigation";
import { TotpEnrollment } from "@/components/admin/totp-enrollment";
import { requireOwnerPage } from "@/lib/auth/owner";

export const metadata = { title: "Set up two-factor sign-in" };
export const dynamic = "force-dynamic";

/** The only page available until an authenticator is enrolled. */
export default async function SecuritySetupPage() {
  const owner = await requireOwnerPage({ setup: true });
  if (owner.twoFactorEnabled) redirect("/admin");
  return (
    <main className="a-auth">
      <div className="a-card" style={{ width: "min(560px, 100%)" }}>
        <p className="a-eyebrow">Account security</p>
        <h1>Set up two-factor sign-in</h1>
        <div style={{ display: "grid", gap: 16, marginTop: 12 }}>
          <TotpEnrollment mode="first" />
        </div>
      </div>
    </main>
  );
}
