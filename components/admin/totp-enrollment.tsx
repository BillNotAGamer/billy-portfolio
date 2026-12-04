"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

/**
 * Authenticator enrolment: confirm the password, add the key to an authenticator app, prove it with
 * one code, and keep the recovery codes. Used at first sign-in and to replace a lost device.
 */
export function TotpEnrollment({ mode }: { mode: "first" | "replace" }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [setup, setSetup] = useState<{
    uri: string;
    secret: string;
    codes: string[];
  } | null>(null);
  const [code, setCode] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function start(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { data, error: err } = await authClient.twoFactor.enable({
      password,
      issuer: "Billy Museum",
    });
    setBusy(false);
    setPassword("");
    if (err || !data || data.method !== "totp") {
      setError(
        err?.status === 429
          ? "Too many attempts. Please wait and try again."
          : "The password is not correct.",
      );
      return;
    }
    const secret = new URL(data.totpURI).searchParams.get("secret") ?? "";
    setSetup({ uri: data.totpURI, secret, codes: data.backupCodes });
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: err } = await authClient.twoFactor.verifyTotp({ code });
    setBusy(false);
    if (err) {
      setError(
        "That code is not valid. Check that your device's clock is correct and try the next code.",
      );
      return;
    }
    router.push("/admin");
  }

  if (!setup)
    return (
      <form onSubmit={start}>
        <p className="a-hint">
          {mode === "first"
            ? "The museum's administration requires a second factor. Confirm your password to create the key for your authenticator app (for example 1Password, Bitwarden, Google Authenticator or Microsoft Authenticator)."
            : "Replacing the authenticator creates a new key and new recovery codes; the old ones stop working."}
        </p>
        <label className="a-field">
          <span className="a-label">Password</span>
          <input
            className="a-input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error ? (
          <p className="a-error" role="alert">
            {error}
          </p>
        ) : null}
        <button className="a-btn primary" disabled={busy || !password}>
          {busy ? "Preparing…" : "Create the key"}
        </button>
      </form>
    );

  return (
    <form onSubmit={verify}>
      <ol className="a-steps">
        <li>
          In your authenticator app, add an account and choose to enter a setup
          key.
        </li>
        <li>
          Account: “Billy Museum”. Key type: time-based, 6 digits, 30 seconds.
        </li>
        <li>
          Enter the key below, or open the link on a device whose authenticator
          app handles it.
        </li>
      </ol>
      <div>
        <span className="a-label">Setup key</span>
        <p className="a-secret" data-testid="totp-secret">
          {setup.secret.replace(/(.{4})/g, "$1 ").trim()}
        </p>
        <a className="a-hint" href={setup.uri}>
          Open in an authenticator app
        </a>
      </div>
      <div>
        <span className="a-label">
          Recovery codes — save them now, they are shown once
        </span>
        <div className="a-codes" data-testid="backup-codes">
          {setup.codes.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
      </div>
      <label className="a-check">
        <input
          type="checkbox"
          checked={saved}
          onChange={(e) => setSaved(e.target.checked)}
        />
        I have stored the recovery codes somewhere safe and private.
      </label>
      <label className="a-field">
        <span className="a-label">Code from the app</span>
        <input
          className="a-input a-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          value={code}
          onChange={(e) =>
            setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
        />
      </label>
      {error ? (
        <p className="a-error" role="alert">
          {error}
        </p>
      ) : null}
      <button
        className="a-btn primary"
        disabled={busy || !saved || code.length !== 6}
      >
        {busy ? "Checking…" : "Turn on two-factor sign-in"}
      </button>
    </form>
  );
}
