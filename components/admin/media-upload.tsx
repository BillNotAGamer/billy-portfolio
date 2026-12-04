"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useAdmin } from "./admin-context";

type Classification =
  "real-project-media" | "conceptual-editorial-illustration" | "owner-identity";

/**
 * Uploads one image to the private library. The server checks the bytes (JPEG, PNG or WebP; at most
 * 10 MiB or the deployment's smaller limit, 8,000 px and 16 MP) and stores it unpublished until the
 * owner approves it. A file over the limit is refused here first, with a clear message, because a host
 * may otherwise reject the request before the application can answer.
 */
export function MediaUpload({
  fixedClassification,
  onUploaded,
}: {
  fixedClassification?: Classification;
  onUploaded?: (id: string) => void;
}) {
  const router = useRouter();
  const { csrf, notify, uploadMaxBytes } = useAdmin();
  const limit = `${Math.round((uploadMaxBytes / 1024 / 1024) * 10) / 10} MiB`;
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.current) return;
    const file = new FormData(form.current).get("file");
    if (file instanceof File && file.size > uploadMaxBytes) {
      setError(`Images may be at most ${limit}. Nothing was uploaded.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/admin/api/media", {
        method: "POST",
        body: new FormData(form.current),
        headers: { "x-billy-csrf": csrf },
        credentials: "same-origin",
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        asset?: { id: string };
      };
      if (!response.ok || !body.ok || !body.asset) {
        setError(body.message ?? "The upload failed. Nothing was stored.");
        return;
      }
      form.current.reset();
      notify(
        "Uploaded. Review its rights and redaction before it can be published.",
      );
      onUploaded?.(body.asset.id);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      ref={form}
      onSubmit={submit}
      className="a-grid"
      aria-label="Upload an image"
    >
      <label className="a-field">
        <span className="a-label">Image file</span>
        <input
          className="a-input"
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp"
          required
        />
        <span className="a-hint">
          JPEG, PNG or WebP · at most {limit}, 8,000 px per side, 16 megapixels.
        </span>
      </label>
      <label className="a-field">
        <span className="a-label">Label (private)</span>
        <input
          className="a-input"
          name="label"
          required
          maxLength={200}
          placeholder="e.g. Freight workspace — job list"
        />
      </label>
      {fixedClassification ? (
        <input
          type="hidden"
          name="classification"
          value={fixedClassification}
        />
      ) : (
        <label className="a-field">
          <span className="a-label">What is it?</span>
          <select
            className="a-select"
            name="classification"
            required
            defaultValue=""
          >
            <option value="" disabled>
              Choose…
            </option>
            <option value="real-project-media">
              Real project media (screenshot or photograph)
            </option>
            <option value="conceptual-editorial-illustration">
              Conceptual illustration
            </option>
            <option value="owner-identity">
              Owner portrait or identity image
            </option>
          </select>
        </label>
      )}
      <label className="a-field">
        <span className="a-label">Source and rights (private)</span>
        <input
          className="a-input"
          name="source"
          required
          maxLength={600}
          placeholder="Who made it; who may publish it"
        />
      </label>
      <label className="a-field">
        <span className="a-label">Notes (private, optional)</span>
        <textarea className="a-textarea" name="notes" maxLength={1200} />
      </label>
      {error ? (
        <p className="a-error" role="alert">
          {error}
        </p>
      ) : null}
      <div>
        <button className="a-btn primary" disabled={busy}>
          {busy ? "Uploading…" : "Upload privately"}
        </button>
      </div>
    </form>
  );
}
