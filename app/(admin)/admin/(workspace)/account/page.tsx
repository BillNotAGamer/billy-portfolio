import { desc, eq } from "drizzle-orm";
import { AccountSecurity } from "@/components/admin/account-security";
import { database } from "@/lib/db/client";
import { authSession } from "@/lib/db/schema";
import { requireOwnerPage } from "@/lib/auth/owner";
import { sessionDeadline } from "@/lib/auth/policy";

export const metadata = { title: "Account & Security" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const owner = await requireOwnerPage();
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Account &amp; Security</p>
          <h1>{owner.name}</h1>
          <p className="a-lede">
            The museum has one administrator. There is no registration; a lost
            account is recovered from the command line with database access (npm
            run owner:recover).
          </p>
        </div>
      </header>
      <dl className="a-kv a-card" style={{ marginBottom: 16 }}>
        <dt>E-mail</dt>
        <dd>{owner.email}</dd>
        <dt>This session ends</dt>
        <dd>
          {owner.sessionExpiresAt.toLocaleString("en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
          })}{" "}
          at the latest
        </dd>
      </dl>
      <AccountSecurity
        currentSessionId={owner.sessionId}
        sessions={(
          await database()
            .select({
              id: authSession.id,
              createdAt: authSession.createdAt,
              expiresAt: authSession.expiresAt,
              userAgent: authSession.userAgent,
            })
            .from(authSession)
            .where(eq(authSession.userId, owner.userId))
            .orderBy(desc(authSession.createdAt))
        ).map((s) => ({
          ...s,
          createdAt: s.createdAt.toISOString(),
          // The enforced end (12 h from the start at most), not Better Auth's stored day.
          expiresAt: sessionDeadline(s).toISOString(),
        }))}
      />
    </>
  );
}
