"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { StudioPayload, StudioSolutionId } from "@/lib/cms/payloads";
import { BiText, Field, StatusBadge, type Pair } from "./fields";
import { AssetThumb, MediaPicker, type AssetOption } from "./media-picker";
import { MediaUpload } from "./media-upload";

export type StudioWorkOption = {
  id: string;
  slug: string;
  titleEn: string;
  titleVi: string;
  status: string;
  archived: boolean;
  evidenceStatus: string;
};

type ProjectEntry = StudioPayload["shared"]["evidence"]["projects"][number];
type OverrideMap = Pair<StudioPayload["text"]["evidence"]["projectOverrides"]>;

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Curates existing CMS Projects for the Private Studio Evidence Wall.
 * - References existing CMS works by ID (zero project duplication).
 * - Controls Studio visibility independently of Museum Gallery/Grand Hall visibility.
 * - Manages display order, Solution mappings, optional Studio-specific summary overrides,
 *   and optional Media Library images (validated before publish).
 */
export function StudioEvidenceCurator({
  projects,
  overrides,
  works,
  assets,
  solutions,
  onChangeProjects,
  onChangeOverrides,
}: {
  projects: ProjectEntry[];
  overrides: OverrideMap;
  works: StudioWorkOption[];
  assets: AssetOption[];
  solutions: Array<{ id: StudioSolutionId; title: string }>;
  onChangeProjects: (next: ProjectEntry[]) => void;
  onChangeOverrides: (next: OverrideMap) => void;
}) {
  const [addWorkId, setAddWorkId] = useState("");
  const [pickingFor, setPickingFor] = useState<string | null>(null);

  const workById = useMemo(() => new Map(works.map((w) => [w.id, w])), [works]);
  const assetById = useMemo(
    () => new Map(assets.map((a) => [a.id, a])),
    [assets],
  );
  const selectedIds = useMemo(
    () => new Set(projects.map((p) => p.workId)),
    [projects],
  );
  const availableToAdd = useMemo(
    () => works.filter((w) => !w.archived && !selectedIds.has(w.id)),
    [works, selectedIds],
  );

  const visibleUnpublished = projects.filter((p) => {
    if (!p.visible) return false;
    const w = workById.get(p.workId);
    return !w || w.archived || !["published", "changed"].includes(w.status);
  });

  function addProject() {
    if (!addWorkId || selectedIds.has(addWorkId)) return;
    const w = workById.get(addWorkId);
    const isPublished = w && ["published", "changed"].includes(w.status);
    onChangeProjects([
      ...projects,
      {
        workId: addWorkId,
        visible: Boolean(isPublished),
        solutions: [],
        mediaAssetId: null,
      },
    ]);
    setAddWorkId("");
  }

  function updateProject(index: number, patch: Partial<ProjectEntry>) {
    onChangeProjects(
      projects.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  function removeProject(index: number) {
    const target = projects[index];
    if (!target) return;
    onChangeProjects(projects.filter((_, i) => i !== index));
    if (
      overrides.en[target.workId] !== undefined ||
      overrides.vi[target.workId] !== undefined
    ) {
      const nextEn = { ...overrides.en };
      const nextVi = { ...overrides.vi };
      delete nextEn[target.workId];
      delete nextVi[target.workId];
      onChangeOverrides({ en: nextEn, vi: nextVi });
    }
    if (pickingFor === target.workId) setPickingFor(null);
  }

  function toggleSolution(index: number, solutionId: StudioSolutionId) {
    const entry = projects[index];
    if (!entry) return;
    const exists = entry.solutions.includes(solutionId);
    const nextSolutions = exists
      ? entry.solutions.filter((id) => id !== solutionId)
      : [...entry.solutions, solutionId];
    updateProject(index, { solutions: nextSolutions });
  }

  function setOverrideField(
    workId: string,
    field: "summary" | "mediaAlt" | "mediaCaption",
    value: Pair<string>,
  ) {
    const cleanField = (v: string) => (v.trim() ? v : undefined);
    const nextEnEntry = {
      ...(overrides.en[workId] ?? {}),
      [field]: cleanField(value.en),
    };
    const nextViEntry = {
      ...(overrides.vi[workId] ?? {}),
      [field]: cleanField(value.vi),
    };
    if (!nextEnEntry.summary) delete nextEnEntry.summary;
    if (!nextEnEntry.mediaAlt) delete nextEnEntry.mediaAlt;
    if (!nextEnEntry.mediaCaption) delete nextEnEntry.mediaCaption;
    if (!nextViEntry.summary) delete nextViEntry.summary;
    if (!nextViEntry.mediaAlt) delete nextViEntry.mediaAlt;
    if (!nextViEntry.mediaCaption) delete nextViEntry.mediaCaption;

    const nextEn = { ...overrides.en };
    const nextVi = { ...overrides.vi };
    if (Object.keys(nextEnEntry).length) nextEn[workId] = nextEnEntry;
    else delete nextEn[workId];
    if (Object.keys(nextViEntry).length) nextVi[workId] = nextViEntry;
    else delete nextVi[workId];
    onChangeOverrides({ en: nextEn, vi: nextVi });
  }

  return (
    <section className="a-card a-section">
      <h2>Curated Projects on the Evidence Wall</h2>
      <p className="a-sub">
        Select existing projects from the Projects module, control their Studio
        display order and visibility independently of the Museum Gallery, map
        them to commercial Solutions, and optionally assign an approved Studio
        preview image from the Media Library.
      </p>

      {visibleUnpublished.length > 0 ? (
        <p className="a-notice warn" style={{ marginBottom: 14 }}>
          {visibleUnpublished.length} visible{" "}
          {visibleUnpublished.length === 1 ? "project is" : "projects are"} not
          published in both languages (or archived). Publish{" "}
          {visibleUnpublished.length === 1 ? "it" : "them"} in{" "}
          <Link href="/admin/projects">Projects</Link> first, or turn off Studio
          visibility before publishing the Studio.
        </p>
      ) : null}

      <div
        className="a-actions"
        style={{ marginBottom: 16, alignItems: "flex-end" }}
      >
        <div style={{ flex: "1 1 260px" }}>
          <Field
            label="Add existing CMS project"
            hint="Projects are never duplicated — Studio references the authoritative record in Projects."
          >
            {(id, d) => (
              <select
                id={id}
                aria-describedby={d}
                className="a-select"
                value={addWorkId}
                onChange={(e) => setAddWorkId(e.target.value)}
              >
                <option value="">
                  {availableToAdd.length
                    ? "Choose a project to curate…"
                    : "All active projects are already curated"}
                </option>
                {availableToAdd.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.titleEn} (/{w.slug}) —{" "}
                    {["published", "changed"].includes(w.status)
                      ? "Published"
                      : "Not published"}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>
        <button
          type="button"
          className="a-btn"
          disabled={!addWorkId}
          onClick={addProject}
          style={{ marginBottom: 14 }}
        >
          + Add to Evidence Wall
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="a-notice">
          No projects are currently curated for the Studio Evidence Wall. Public
          visitors will see the Studio empty state below the BILLY architectural
          proof.
        </p>
      ) : (
        <div className="a-list">
          {projects.map((entry, idx) => {
            const work = workById.get(entry.workId);
            const asset = entry.mediaAssetId
              ? assetById.get(entry.mediaAssetId)
              : undefined;
            const ovEn = overrides.en[entry.workId];
            const ovVi = overrides.vi[entry.workId];
            const isPublished =
              work &&
              !work.archived &&
              ["published", "changed"].includes(work.status);
            const isPicking = pickingFor === entry.workId;

            return (
              <div
                key={entry.workId}
                className="a-group"
                data-studio-evidence-curator-item={work?.slug ?? entry.workId}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 16 }}>
                      {idx + 1}.{" "}
                      {work
                        ? work.titleEn
                        : `Missing project (${entry.workId})`}
                    </strong>{" "}
                    {work ? (
                      <>
                        <StatusBadge status={work.status} />{" "}
                        <span className="a-hint">
                          /{work.slug} ·{" "}
                          {work.evidenceStatus === "approval-pending"
                            ? "Approval-pending disclosure"
                            : "Documented"}
                        </span>
                      </>
                    ) : (
                      <StatusBadge status="archived" />
                    )}
                  </div>
                  <div className="a-row-tools">
                    <button
                      type="button"
                      className="a-btn ghost small"
                      disabled={idx === 0}
                      onClick={() =>
                        onChangeProjects(move(projects, idx, idx - 1))
                      }
                      aria-label={`Move project ${idx + 1} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="a-btn ghost small"
                      disabled={idx === projects.length - 1}
                      onClick={() =>
                        onChangeProjects(move(projects, idx, idx + 1))
                      }
                      aria-label={`Move project ${idx + 1} down`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="a-btn ghost small"
                      onClick={() => removeProject(idx)}
                      aria-label={`Remove project ${idx + 1} from Studio Evidence Wall`}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 16,
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={entry.visible}
                      onChange={(e) =>
                        updateProject(idx, { visible: e.target.checked })
                      }
                    />
                    Visible in Private Studio Evidence Wall
                  </label>
                  {work ? (
                    <Link
                      href={`/admin/projects/${work.id}`}
                      className="a-hint"
                    >
                      Edit core project record ↗
                    </Link>
                  ) : null}
                </div>

                {entry.visible && !isPublished ? (
                  <p className="a-notice warn" style={{ marginBottom: 12 }}>
                    This project is not published in both languages. Hide it
                    from Studio or publish the project before publishing Studio.
                  </p>
                ) : null}

                <fieldset className="a-fieldset a-field">
                  <legend className="a-label">
                    Mapped commercial Solutions
                  </legend>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px 16px",
                    }}
                  >
                    {solutions.map((sol) => (
                      <label
                        key={sol.id}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 13.5,
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={entry.solutions.includes(sol.id)}
                          onChange={() => toggleSolution(idx, sol.id)}
                        />
                        {sol.title}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <BiText
                  label="Studio-specific summary override (optional)"
                  hint="Leave both empty to inherit the project's published Museum summary automatically."
                  multiline
                  value={{
                    en: ovEn?.summary ?? "",
                    vi: ovVi?.summary ?? "",
                  }}
                  onChange={(v) => setOverrideField(entry.workId, "summary", v)}
                />

                <div className="a-field">
                  <span className="a-label">
                    Studio Evidence card image (optional Media Library asset)
                  </span>
                  {asset ? (
                    <div
                      className="a-grid"
                      style={{
                        gridTemplateColumns: "120px 1fr",
                        alignItems: "center",
                        marginBottom: 10,
                      }}
                    >
                      <div className="a-thumb" style={{ cursor: "default" }}>
                        <AssetThumb asset={asset} width={320} />
                      </div>
                      <div>
                        <b>{asset.label}</b>
                        <p className="a-hint">
                          {asset.width}×{asset.height} ·{" "}
                          <StatusBadge status={asset.state} /> ·{" "}
                          {asset.classification}
                        </p>
                        {asset.state !== "validated" ? (
                          <p className="a-notice warn" style={{ marginTop: 6 }}>
                            Approve this image in the{" "}
                            <Link href="/admin/media">Media Library</Link>{" "}
                            before publishing.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <p className="a-hint" style={{ marginBottom: 8 }}>
                      Using the project&apos;s own published visual
                      representation (or conceptual disclosure if
                      approval-pending).
                    </p>
                  )}

                  <div className="a-actions">
                    <button
                      type="button"
                      className="a-btn small"
                      onClick={() =>
                        setPickingFor(isPicking ? null : entry.workId)
                      }
                    >
                      {isPicking
                        ? "Close picker"
                        : asset
                          ? "Replace Studio image…"
                          : "Select from Media Library…"}
                    </button>
                    {entry.mediaAssetId ? (
                      <button
                        type="button"
                        className="a-btn small ghost"
                        onClick={() => {
                          updateProject(idx, { mediaAssetId: null });
                          setOverrideField(entry.workId, "mediaAlt", {
                            en: "",
                            vi: "",
                          });
                          setOverrideField(entry.workId, "mediaCaption", {
                            en: "",
                            vi: "",
                          });
                        }}
                      >
                        Clear Studio image
                      </button>
                    ) : null}
                  </div>

                  {isPicking ? (
                    <div className="a-grid" style={{ marginTop: 12 }}>
                      <MediaPicker
                        assets={assets}
                        selected={entry.mediaAssetId}
                        onSelect={(assetId) => {
                          updateProject(idx, { mediaAssetId: assetId });
                          setPickingFor(null);
                        }}
                      />
                      <details>
                        <summary
                          className="a-label"
                          style={{ cursor: "pointer" }}
                        >
                          Upload a new image to the Media Library
                        </summary>
                        <div style={{ marginTop: 10 }}>
                          <MediaUpload />
                        </div>
                      </details>
                    </div>
                  ) : null}
                </div>

                {entry.mediaAssetId ? (
                  <>
                    <BiText
                      label="Studio image alternative text (required when visible)"
                      multiline
                      value={{
                        en: ovEn?.mediaAlt ?? "",
                        vi: ovVi?.mediaAlt ?? "",
                      }}
                      onChange={(v) =>
                        setOverrideField(entry.workId, "mediaAlt", v)
                      }
                    />
                    <BiText
                      label="Studio image caption (optional)"
                      value={{
                        en: ovEn?.mediaCaption ?? "",
                        vi: ovVi?.mediaCaption ?? "",
                      }}
                      onChange={(v) =>
                        setOverrideField(entry.workId, "mediaCaption", v)
                      }
                    />
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
