"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  confirmSecondFactor,
  type ActionResult,
} from "@/app/(admin)/admin/actions";

/**
 * Workspace context: the session's CSRF token, status messages, and the second-factor step-up.
 * run() calls a Server Action; when the server asks for a fresh factor it opens the code dialog and
 * repeats the same call after a valid code (publishing, media approval and deletion, account changes).
 */
type Toast = { id: number; text: string; error?: boolean };
type Run = <T>(
  action: (csrf: string) => Promise<ActionResult<T>>,
  o?: { success?: string; refresh?: boolean },
) => Promise<ActionResult<T>>;

const Ctx = createContext<{
  csrf: string;
  /** Largest image this deployment accepts (lib/media/inspect.ts uploadMaxBytes). */
  uploadMaxBytes: number;
  run: Run;
  notify: (text: string, error?: boolean) => void;
} | null>(null);

export function useAdmin() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAdmin outside AdminProvider");
  return value;
}

export function AdminProvider({
  csrf,
  uploadMaxBytes,
  children,
}: {
  csrf: string;
  uploadMaxBytes: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<((ok: boolean) => void) | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const notify = useCallback((text: string, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, text, error: isError }]);
    setTimeout(
      () => setToasts((t) => t.filter((x) => x.id !== id)),
      isError ? 9000 : 4500,
    );
  }, []);

  const askForCode = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        pending.current = resolve;
        setCode("");
        setError("");
        dialog.current?.showModal();
      }),
    [],
  );

  const run: Run = useCallback(
    async (action, o = {}) => {
      let result = await action(csrf);
      if (!result.ok && result.code === "step_up_required") {
        if (!(await askForCode())) return result;
        result = await action(csrf);
      }
      if (!result.ok) {
        if (result.code === "unauthenticated") router.push("/admin/login");
        notify(result.message, true);
      } else {
        if (o.success) notify(o.success);
        if (o.refresh !== false) router.refresh();
      }
      return result;
    },
    [csrf, askForCode, notify, router],
  );

  async function submitCode(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = await confirmSecondFactor({ csrf, code });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    dialog.current?.close();
    pending.current?.(true);
    pending.current = null;
  }

  return (
    <Ctx.Provider value={{ csrf, uploadMaxBytes, run, notify }}>
      {children}
      <dialog
        ref={dialog}
        className="a-dialog"
        aria-labelledby="step-up-title"
        onClose={() => {
          pending.current?.(false);
          pending.current = null;
        }}
      >
        <form onSubmit={submitCode}>
          <p className="a-eyebrow">Confirm it is you</p>
          <h2 id="step-up-title">Authenticator code</h2>
          <p className="a-hint">
            Publishing, approving or deleting media and changing account
            security need a code from your authenticator app. It stays valid for
            five minutes.
          </p>
          <label className="a-field">
            <span className="a-label">Six-digit code</span>
            <input
              className="a-input a-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              value={code}
              aria-invalid={!!error}
              aria-describedby={error ? "step-up-error" : undefined}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          {error ? (
            <p className="a-error" id="step-up-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="a-actions" style={{ justifyContent: "flex-end" }}>
            <button
              type="button"
              className="a-btn ghost"
              onClick={() => dialog.current?.close()}
            >
              Cancel
            </button>
            <button
              className="a-btn primary"
              disabled={busy || code.length !== 6}
            >
              {busy ? "Checking…" : "Confirm"}
            </button>
          </div>
        </form>
      </dialog>
      <div className="a-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={"a-toast" + (t.error ? " error" : "")}>
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

/** A request token for one publish/unpublish click (idempotency, 1B/04 operation receipts). */
export function operationToken() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
