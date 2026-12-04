"use client";

import { previewMediaUrl } from "@/lib/cms/view";
import { StatusBadge } from "./fields";

export type AssetOption = {
  id: string;
  label: string;
  state: string;
  classification: string;
  width: number | null;
  height: number | null;
};

const CLASS_LABEL: Record<string, string> = {
  "real-project-media": "Project media",
  "conceptual-editorial-illustration": "Conceptual",
  "owner-identity": "Owner portrait",
};

export function AssetThumb({
  asset,
  width = 320,
}: {
  asset: AssetOption;
  width?: number;
}) {
  const w = asset.width ? Math.min(width, asset.width) : width;
  return (
    <div className="a-frame">
      {/* eslint-disable-next-line @next/next/no-img-element -- authenticated preview, never optimised */}
      <img
        src={previewMediaUrl(
          asset.id,
          asset.width && asset.width < 320 ? asset.width : w,
        )}
        alt=""
        loading="lazy"
      />
    </div>
  );
}

/** Choose one library image (approved or awaiting review); rejected and deleted ones never appear. */
export function MediaPicker({
  assets,
  selected,
  onSelect,
  filter,
}: {
  assets: AssetOption[];
  selected: string | null;
  onSelect: (id: string) => void;
  filter?: (a: AssetOption) => boolean;
}) {
  const list = assets.filter(
    (a) =>
      ["validated", "quarantined"].includes(a.state) && (!filter || filter(a)),
  );
  if (!list.length)
    return (
      <p className="a-notice">
        No images in the library yet. Upload one in the Media Library first.
      </p>
    );
  return (
    <div className="a-media-grid" role="listbox" aria-label="Library images">
      {list.map((a) => (
        <button
          type="button"
          key={a.id}
          className="a-thumb"
          role="option"
          aria-selected={selected === a.id}
          onClick={() => onSelect(a.id)}
        >
          <AssetThumb asset={a} />
          <span>
            <b style={{ display: "block", fontSize: 13.5 }}>{a.label}</b>
            <span className="a-meta">
              {CLASS_LABEL[a.classification] ?? a.classification} · {a.width}×
              {a.height}
            </span>
          </span>
          <StatusBadge status={a.state} />
        </button>
      ))}
    </div>
  );
}

export { CLASS_LABEL };
