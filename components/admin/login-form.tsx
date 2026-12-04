"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import { signInFailureMessage } from "@/lib/auth/policy";

type Step = "password" | "totp" | "backup";

/** Password, then the authenticator code (or a recovery code). Errors stay generic. */
export function LoginForm({ reason }: { reason?: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const failure = (status?: number, retry?: string | null) =>
    signInFailureMessage(step, status, retry);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (step === "password") {
        const { data, error: err } = await authClient.signIn.email({
          email,
          password,
          rememberMe: false,
        });
        if (err) {
          setError(failure(err.status));
          return;
        }
        setPassword("");
        if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
          setStep("totp");
          return;
        }
        router.push("/admin/security-setup");
        return;
      }
      const { error: err } =
        step === "totp"
          ? await authClient.twoFactor.verifyTotp({ code: code.trim() })
          : await authClient.twoFactor.verifyBackupCode({ code: code.trim() });
      if (err) {
        setError(failure(err.status));
        return;
      }
      router.push("/admin");
    } catch {
      setError(failure());
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="a-card">
      <p className="a-eyebrow">BILLY · The Museum of Built Worlds</p>
      <h1>
        {step === "password"
          ? "Sign in"
          : step === "totp"
            ? "Authenticator code"
            : "Recovery code"}
      </h1>
      <p className="a-hint">
        {step === "password"
          ? "Private administration of the museum. There is no public registration."
          : step === "totp"
            ? "Enter the six-digit code from your authenticator app."
            : "Enter one of your saved recovery codes. Each code works once; your other sessions will end."}
      </p>
      {reason === "idle" ? (
        <p className="a-notice info" style={{ marginTop: 14 }}>
          Your session ended after 30 minutes without activity.
        </p>
      ) : null}
      <form onSubmit={submit} noValidate>
        {step === "password" ? (
          <>
            <label className="a-field">
              <span className="a-label">E-mail address</span>
              <input
                className="a-input"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
              />
            </label>
            <label className="a-field">
              <span className="a-label">Password</span>
              <input
                className="a-input"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!error}
              />
            </label>
          </>
        ) : (
          <label className="a-field">
            <span className="a-label">
              {step === "totp" ? "Six-digit code" : "Recovery code"}
            </span>
            <input
              className="a-input a-code"
              inputMode={step === "totp" ? "numeric" : "text"}
              autoComplete="one-time-code"
              autoFocus
              required
              value={code}
              onChange={(e) =>
                setCode(
                  step === "totp"
                    ? e.target.value.replace(/\D/g, "").slice(0, 6)
                    : e.target.value,
                )
              }
              aria-invalid={!!error}
            />
          </label>
        )}
        {error ? (
          <p className="a-error" role="alert">
            {error}
          </p>
        ) : null}
        <button className="a-btn primary" disabled={busy}>
          {busy ? "Checking…" : step === "password" ? "Continue" : "Sign in"}
        </button>
        {step !== "password" ? (
          <button
            type="button"
            className="a-btn ghost small"
            onClick={() => {
              setStep(step === "totp" ? "backup" : "totp");
              setCode("");
              setError("");
            }}
          >
            {step === "totp"
              ? "Use a recovery code instead"
              : "Use the authenticator app instead"}
          </button>
        ) : null}
      </form>
    </div>
  );
}
