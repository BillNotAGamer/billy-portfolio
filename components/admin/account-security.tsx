"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { endSession } from "@/app/(admin)/admin/actions";
import { authClient } from "@/lib/auth/client";
import { useAdmin } from "./admin-context";
import { TotpEnrollment } from "./totp-enrollment";

export type SessionRow = {
  id: string;
  createdAt: string;
  expiresAt: string;
  userAgent: string | null;
};

/**
 * Password, authenticator, recovery codes and sessions. Each change asks for the current password
 * (Better Auth's own re-authentication), and every change is written to the audit trail.
 */
export function AccountSecurity({
  currentSessionId,
  sessions,
}: {
  currentSessionId: string;
  sessions: SessionRow[];
}) {
  const router = useRouter();
  const { notify, run } = useAdmin();
  const [codes, setCodes] = useState<string[] | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadSessions = () => router.refresh();

  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next = String(form.get("next"));
    if (next !== String(form.get("repeat")))
      return notify("The new passwords differ.", true);
    if (next.length < 12)
      return notify("The new password needs at least 12 characters.", true);
    setBusy(true);
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get("current")),
      newPassword: next,
      revokeOtherSessions: true,
    });
    setBusy(false);
    if (error)
      return notify(
        error.status === 429
          ? "Too many attempts; please wait."
          : "The current password is not correct.",
        true,
      );
    (e.target as HTMLFormElement).reset();
    notify("Password changed. Every other session has ended.");
    void loadSessions();
  }

  async function regenerate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setBusy(true);
    const { data, error } = await authClient.twoFactor.generateBackupCodes({
      password,
    });
    setBusy(false);
    if (error || !data) return notify("The password is not correct.", true);
    (e.target as HTMLFormElement).reset();
    setCodes(data.backupCodes);
  }

  return (
    <div className="a-grid cols-2">
      <section className="a-card">
        <h2>Password</h2>
        <p className="a-sub">
          At least 12 characters. Changing it ends every other session.
        </p>
        <form onSubmit={changePassword} className="a-grid">
          <label className="a-field">
            <span className="a-label">Current password</span>
            <input
              className="a-input"
              type="password"
              name="current"
              autoComplete="current-password"
              required
            />
          </label>
          <label className="a-field">
            <span className="a-label">New password</span>
            <input
              className="a-input"
              type="password"
              name="next"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <label className="a-field">
            <span className="a-label">Repeat the new password</span>
            <input
              className="a-input"
              type="password"
              name="repeat"
              autoComplete="new-password"
              required
            />
          </label>
          <div>
            <button className="a-btn primary" disabled={busy}>
              Change password
            </button>
          </div>
        </form>
      </section>
      <section className="a-card">
        <h2>Two-factor sign-in</h2>
        <p className="a-sub">
          <span className="a-badge ok">On</span> An authenticator code is
          required at every sign-in and before publishing.
        </p>
        <h3 style={{ marginTop: 10 }}>Recovery codes</h3>
        <p className="a-hint">
          Ten single-use codes for when your authenticator is unavailable. New
          codes replace the old ones.
        </p>
        {codes ? (
          <div style={{ marginTop: 10 }}>
            <div className="a-codes" data-testid="new-backup-codes">
              {codes.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            <p className="a-notice warn" style={{ marginTop: 8 }}>
              Store these now; they will not be shown again.
            </p>
          </div>
        ) : (
          <form
            onSubmit={regenerate}
            className="a-actions"
            style={{ marginTop: 10 }}
          >
            <input
              className="a-input"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Current password"
              required
              style={{ maxWidth: 240 }}
            />
            <button className="a-btn" disabled={busy}>
              Generate new codes
            </button>
          </form>
        )}
        <hr className="a-divider" />
        <h3>Replace the authenticator</h3>
        {replacing ? (
          <div style={{ display: "grid", gap: 14, marginTop: 10 }}>
            <TotpEnrollment mode="replace" />
          </div>
        ) : (
          <button
            type="button"
            className="a-btn"
            style={{ marginTop: 10 }}
            onClick={() => setReplacing(true)}
          >
            Set up a new device…
          </button>
        )}
      </section>
      <section className="a-card" style={{ gridColumn: "1 / -1" }}>
        <h2>Sessions</h2>
        <p className="a-sub">
          Sessions end after 30 minutes without activity and at most 12 hours
          after signing in.
        </p>
        <div className="a-table-wrap">
          <table className="a-table">
            <thead>
              <tr>
                <th scope="col">Started</th>
                <th scope="col">Ends</th>
                <th scope="col">Browser</th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>
                    {new Date(s.createdAt).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td>
                    {new Date(s.expiresAt).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td>
                    <small>{(s.userAgent ?? "Unknown").slice(0, 80)}</small>
                  </td>
                  <td>
                    {s.id === currentSessionId ? (
                      <span className="a-badge ok">This session</span>
                    ) : (
                      <button
                        className="a-btn small danger"
                        onClick={() =>
                          run((csrf) => endSession({ csrf, sessionId: s.id }), {
                            success: "Session ended.",
                          })
                        }
                      >
                        End
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="a-actions" style={{ marginTop: 12 }}>
          <button
            className="a-btn"
            onClick={async () => {
              await authClient.revokeOtherSessions();
              notify("Every other session has ended.");
              void loadSessions();
            }}
          >
            End all other sessions
          </button>
          <button
            className="a-btn danger"
            onClick={async () => {
              await authClient.revokeSessions();
              router.push("/admin/login");
              router.refresh();
            }}
          >
            Sign out everywhere
          </button>
        </div>
      </section>
    </div>
  );
}
