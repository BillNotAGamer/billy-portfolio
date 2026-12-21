"use client";

import Link from "next/link";

/**
 * Narrowly scoped operational error boundary for `/admin/projects` (HOTFIX-01B2 APP-06).
 * Preserves operational observability (digest) without exposing database URLs, secrets,
 * stack traces, or private draft payloads.
 */
export default function ProjectsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="a-card" role="alert">
      <p className="a-eyebrow">Projects · Operational error</p>
      <h1>Unable to load project workspace</h1>
      <p className="a-lede">
        The workspace could not complete this request due to a server or
        database error. No content was modified.
      </p>
      {error.digest ? (
        <p className="a-hint">Reference digest: {error.digest}</p>
      ) : null}
      <div className="a-actions" style={{ marginTop: 16 }}>
        <button type="button" className="a-btn primary" onClick={() => reset()}>
          Try again
        </button>
        <Link className="a-btn ghost" href="/admin">
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
