"use client";

import { useState } from "react";
import {
  deleteMedia,
  reconcileLibrary,
  replaceMedia,
  reviewMedia,
  updateMedia,
} from "@/app/(admin)/admin/actions";
import { formatUtcDateTime } from "@/lib/admin/time";
import { previewMediaUrl } from "@/lib/cms/view";
import { useAdmin } from "./admin-context";
import { Field, StatusBadge } from "./fields";
import { AssetThumb, CLASS_LABEL, type AssetOption } from "./media-picker";
import { MediaUpload } from "./media-upload";

export type LibraryAsset = AssetOption & {
  bytes: number | null;
  mime: string | null;
  rightsStatus: string;
  redactionState: string;
  source: string;
  notes: string;
  createdAt: string;
  draftUses: number;
  liveUses: number;
  deletionPending: boolean;
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "quarantined", label: "Awaiting review" },
  { key: "validated", label: "Approved" },
  { key: "rejected", label: "Rejected" },
] as const;

export function MediaLibrary({ assets }: { assets: LibraryAsset[] }) {
  const { run } = useAdmin();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [selected, setSelected] = useState<string | null>(
    assets[0]?.id ?? null,
  );
  const [busy, setBusy] = useState(false);
  const shown = assets.filter((a) => filter === "all" || a.state === filter);
  const asset = assets.find((a) => a.id === selected);
  const [edit, setEdit] = useState<{
    id: string;
    label: string;
    source: string;
    notes: string;
    classification: string;
  } | null>(null);
  const [rights, setRights] = useState<{
    rightsStatus: string;
    redactionState: string;
  }>({ rightsStatus: "reviewed", redactionState: "not-required" });
  const [replacement, setReplacement] = useState("");
  const editing =
    edit && asset && edit.id === asset.id
      ? edit
      : asset
        ? {
            id: asset.id,
            label: asset.label,
            source: asset.source,
            notes: asset.notes,
            classification: asset.classification,
          }
        : null;

  const act = async (fn: Parameters<typeof run>[0], success: string) => {
    setBusy(true);
    const r = await run(fn, { success });
    setBusy(false);
    return r;
  };

  return (
    <div className="a-split">
      <div className="a-grid">
        <section className="a-card">
          <div className="a-head" style={{ marginBottom: 12 }}>
            <div
              className="a-tabs"
              role="tablist"
              aria-label="Filter"
              style={{ margin: 0, border: 0 }}
            >
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  type="button"
                  aria-selected={filter === f.key}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label} (
                  {
                    assets.filter((a) => f.key === "all" || a.state === f.key)
                      .length
                  }
                  )
                </button>
              ))}
            </div>
            <button
              type="button"
              className="a-btn small ghost"
              disabled={busy}
              onClick={() =>
                act(
                  (csrf) => reconcileLibrary({ csrf }),
                  "Library checked against the provider.",
                )
              }
              title="Finish interrupted deletions and remove orphaned uploads of this application"
            >
              Check storage
            </button>
          </div>
          {shown.length ? (
            <div className="a-media-grid">
              {shown.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className="a-thumb"
                  aria-pressed={a.id === selected}
                  onClick={() => setSelected(a.id)}
                >
                  <AssetThumb asset={a} />
                  <span>
                    <b style={{ display: "block", fontSize: 13.5 }}>
                      {a.label}
                    </b>
                    <span className="a-meta">
                      {CLASS_LABEL[a.classification]} ·{" "}
                      {a.liveUses
                        ? "published"
                        : a.draftUses
                          ? "in drafts"
                          : "unused"}
                    </span>
                  </span>
                  <StatusBadge
                    status={a.deletionPending ? "revoked" : a.state}
                  />
                </button>
              ))}
            </div>
          ) : (
            <p className="a-hint">No images here.</p>
          )}
        </section>
        <section className="a-card">
          <h2>Upload</h2>
          <p className="a-sub">
            Originals are stored privately. Visitors only ever receive resized
            WebP copies of approved, published images.
          </p>
          <MediaUpload onUploaded={(id) => setSelected(id)} />
        </section>
      </div>
      {asset && editing ? (
        <aside className="a-card a-split-aside" aria-label="Selected image">
          <div className="a-preview">
            {/* eslint-disable-next-line @next/next/no-img-element -- authenticated preview */}
            <img
              src={previewMediaUrl(
                asset.id,
                Math.min(1024, asset.width ?? 1024),
              )}
              alt={`Preview of ${asset.label}`}
            />
          </div>
          <h2 style={{ marginTop: 14 }}>{asset.label}</h2>
          <p className="a-sub">
            <StatusBadge status={asset.state} />{" "}
            {asset.classification === "conceptual-editorial-illustration" ? (
              <span className="a-badge conceptual">Conceptual</span>
            ) : null}
          </p>
          <dl className="a-kv">
            <dt>Size</dt>
            <dd>
              {asset.width}×{asset.height} ·{" "}
              {asset.mime?.replace("image/", "").toUpperCase()} ·{" "}
              {asset.bytes ? `${Math.round(asset.bytes / 1024)} KiB` : ""}
            </dd>
            <dt>Rights</dt>
            <dd>{asset.rightsStatus}</dd>
            <dt>Redaction</dt>
            <dd>{asset.redactionState}</dd>
            <dt>Used by</dt>
            <dd>
              {asset.liveUses} published · {asset.draftUses} draft
            </dd>
            <dt>Uploaded</dt>
            <dd>
              <time dateTime={asset.createdAt}>
                {formatUtcDateTime(asset.createdAt)}
              </time>
            </dd>
          </dl>
          {asset.state !== "validated" ? (
            <>
              <hr className="a-divider" />
              <h3>Review</h3>
              <p className="a-hint" style={{ marginBottom: 8 }}>
                Only approved images can be published. Confirm the rights and
                that nothing confidential is visible.
              </p>
              <Field label="Rights">
                {(id) => (
                  <select
                    id={id}
                    className="a-select"
                    value={rights.rightsStatus}
                    onChange={(e) =>
                      setRights({ ...rights, rightsStatus: e.target.value })
                    }
                  >
                    <option value="reviewed">
                      Reviewed — may be published
                    </option>
                    <option value="restricted">Restricted</option>
                    <option value="unknown">Unknown</option>
                  </select>
                )}
              </Field>
              <Field label="Redaction">
                {(id) => (
                  <select
                    id={id}
                    className="a-select"
                    value={rights.redactionState}
                    onChange={(e) =>
                      setRights({ ...rights, redactionState: e.target.value })
                    }
                  >
                    <option value="not-required">
                      Not required — nothing confidential
                    </option>
                    <option value="verified">
                      Verified — confidential details removed
                    </option>
                    <option value="pending">Pending</option>
                  </select>
                )}
              </Field>
              <div className="a-actions" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="a-btn accent"
                  disabled={busy}
                  onClick={() =>
                    act(
                      (csrf) =>
                        reviewMedia({
                          csrf,
                          assetId: asset.id,
                          decision: "validate",
                          rightsStatus: rights.rightsStatus as "reviewed",
                          redactionState: rights.redactionState as "verified",
                        }),
                      "Approved for publication.",
                    )
                  }
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="a-btn danger"
                  disabled={busy}
                  onClick={() =>
                    act(
                      (csrf) =>
                        reviewMedia({
                          csrf,
                          assetId: asset.id,
                          decision: "reject",
                          rightsStatus: rights.rightsStatus as "reviewed",
                          redactionState: rights.redactionState as "verified",
                        }),
                      "Rejected; it can no longer be used.",
                    )
                  }
                >
                  Reject
                </button>
              </div>
            </>
          ) : null}
          <hr className="a-divider" />
          <h3>Details (private)</h3>
          <Field label="Label">
            {(id) => (
              <input
                id={id}
                className="a-input"
                value={editing.label}
                onChange={(e) => setEdit({ ...editing, label: e.target.value })}
              />
            )}
          </Field>
          <Field label="Kind">
            {(id) => (
              <select
                id={id}
                className="a-select"
                value={editing.classification}
                onChange={(e) =>
                  setEdit({ ...editing, classification: e.target.value })
                }
              >
                {Object.entries(CLASS_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Source and rights">
            {(id) => (
              <input
                id={id}
                className="a-input"
                value={editing.source}
                onChange={(e) =>
                  setEdit({ ...editing, source: e.target.value })
                }
              />
            )}
          </Field>
          <Field label="Notes">
            {(id) => (
              <textarea
                id={id}
                className="a-textarea"
                value={editing.notes}
                onChange={(e) => setEdit({ ...editing, notes: e.target.value })}
              />
            )}
          </Field>
          <div className="a-actions" style={{ marginTop: 10 }}>
            <button
              type="button"
              className="a-btn"
              disabled={busy}
              onClick={() =>
                act(
                  (csrf) =>
                    updateMedia({
                      csrf,
                      assetId: asset.id,
                      label: editing.label,
                      source: editing.source,
                      notes: editing.notes,
                      classification:
                        editing.classification as "real-project-media",
                    }),
                  "Details saved.",
                )
              }
            >
              Save details
            </button>
          </div>
          <hr className="a-divider" />
          <h3>Replace</h3>
          <p className="a-hint">
            Swaps this image for another one in every draft. Published pages
            change only when you publish those drafts.
          </p>
          <div className="a-actions" style={{ marginTop: 8 }}>
            <select
              className="a-select"
              aria-label="Replacement image"
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              style={{ maxWidth: 260 }}
            >
              <option value="">Choose another image…</option>
              {assets
                .filter(
                  (a) =>
                    a.id !== asset.id &&
                    ["quarantined", "validated"].includes(a.state),
                )
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
            </select>
            <button
              type="button"
              className="a-btn"
              disabled={busy || !replacement || asset.draftUses === 0}
              onClick={() =>
                act(
                  (csrf) =>
                    replaceMedia({ csrf, fromId: asset.id, toId: replacement }),
                  "Replaced in drafts.",
                )
              }
            >
              Replace in drafts
            </button>
          </div>
          <hr className="a-divider" />
          <button
            type="button"
            className="a-btn danger"
            disabled={busy || asset.draftUses > 0 || asset.liveUses > 0}
            title={
              asset.draftUses || asset.liveUses
                ? "Used by a draft or a published page"
                : undefined
            }
            onClick={() => {
              if (
                confirm(
                  `Delete “${asset.label}” permanently? The stored file is removed.`,
                )
              )
                act(
                  (csrf) => deleteMedia({ csrf, assetId: asset.id }),
                  "Deleted.",
                ).then((r) => r.ok && setSelected(null));
            }}
          >
            Delete image
          </button>
          {asset.draftUses || asset.liveUses ? (
            <p className="a-hint" style={{ marginTop: 6 }}>
              In use — remove it from every draft and publish those changes
              before deleting.
            </p>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
