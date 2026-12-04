"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createProject } from "@/app/(admin)/admin/actions";
import { useAdmin } from "./admin-context";

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Creates a draft project (both languages) and opens its editor. */
export function NewProject({ open }: { open?: boolean }) {
  const router = useRouter();
  const { run } = useAdmin();
  const dialog = useRef<HTMLDialogElement>(null);
  const [en, setEn] = useState("");
  const [vi, setVi] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const result = await run(
      (csrf) => createProject({ csrf, slug, title: { en, vi } }),
      { success: "Draft project created.", refresh: false },
    );
    setBusy(false);
    if (result.ok) {
      dialog.current?.close();
      router.push(`/admin/projects/${result.data}`);
    }
  }
  return (
    <>
      <button
        className="a-btn primary"
        onClick={() => dialog.current?.showModal()}
      >
        New project
      </button>
      <dialog
        ref={dialog}
        className="a-dialog"
        aria-labelledby="new-project-title"
      >
        <form onSubmit={submit}>
          <p className="a-eyebrow">New draft</p>
          <h2 id="new-project-title">Create a project</h2>
          <p className="a-hint">
            It stays a private draft until you publish it. Write only verified
            facts.
          </p>
          <label className="a-field">
            <span className="a-label">
              <span>
                <span className="a-lang">EN</span> Title
              </span>
            </span>
            <input
              className="a-input"
              required
              value={en}
              onChange={(e) => {
                setEn(e.target.value);
                if (!touched) setSlug(slugify(e.target.value));
              }}
            />
          </label>
          <label className="a-field">
            <span className="a-label">
              <span>
                <span className="a-lang">VI</span> Title
              </span>
            </span>
            <input
              className="a-input"
              required
              lang="vi"
              value={vi}
              onChange={(e) => setVi(e.target.value)}
            />
          </label>
          <label className="a-field">
            <span className="a-label">Address</span>
            <input
              className="a-input"
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={slug}
              onChange={(e) => {
                setTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
            />
            <span className="a-hint">
              /en/work/{slug || "…"} — lowercase letters, digits and hyphens.
            </span>
          </label>
          <div className="a-actions" style={{ justifyContent: "flex-end" }}>
            <button
              type="button"
              className="a-btn ghost"
              onClick={() => dialog.current?.close()}
            >
              Cancel
            </button>
            <button className="a-btn primary" disabled={busy}>
              {busy ? "Creating…" : "Create draft"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
