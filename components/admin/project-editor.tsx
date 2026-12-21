"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  archiveProject,
  deleteProject,
  unpublishProject,
} from "@/app/(admin)/admin/actions";
import { formatUtcDateTime } from "@/lib/admin/time";
import {
  CASE_STUDY_LAYOUTS,
  ILLUSTRATIONS,
  type CaseStudyNarrative,
  type WorkPayload,
} from "@/lib/cms/payloads";
import { operationToken, useAdmin } from "./admin-context";
import { BiAuto, BiList, BiText, Field, StringList, type Pair } from "./fields";
import { AssetThumb, MediaPicker, type AssetOption } from "./media-picker";
import { PublishBar } from "./publish-bar";

type Text = WorkPayload["text"];
type Shared = WorkPayload["shared"];

const TABS = [
  "Overview",
  "Exhibit details",
  "Representative image",
  "Case study",
  "Publication",
] as const;
const LAYOUT_LABEL: Record<Shared["caseStudyLayout"], string> = {
  standard: "Standard case study (from the exhibit details)",
  "cross-section": "Art-directed: operational cross-section",
  "sequence-hospitality": "Art-directed: decision sequence (hospitality)",
  "sequence-portal": "Art-directed: decision sequence (portal)",
};

/** An empty art-directed narrative of the chosen kind, to be written in both languages. */
function narrativeTemplate(
  kind: "cross-section" | "sequence",
): CaseStudyNarrative {
  const s = { eyebrow: "", title: "", body: "" };
  return {
    cover: { runningLabel: "", proposition: "", introduction: "" },
    navigation: [
      { id: "context", label: "" },
      { id: "experience", label: "" },
      { id: "system", label: "" },
      { id: "evidence", label: "" },
    ],
    context: { ...s, constraints: [""] },
    responsibility: { ...s, points: [""] },
    experience: { ...s },
    system: { ...s, decisions: [{ index: "D1", title: "", body: "" }] },
    outcomes: { eyebrow: "", title: "", qualifier: "", items: [""] },
    relatedLabel: "",
    relatedAction: "",
    interaction:
      kind === "cross-section"
        ? {
            kind: "cross-section",
            title: "",
            intro: "",
            controlLabel: "",
            modes: (["experience", "system", "evidence"] as const).map(
              (id) => ({
                id,
                label: "",
                kicker: "",
                title: "",
                body: "",
                annotation: "",
              }),
            ),
            layers: [
              { label: "", detail: "" },
              { label: "", detail: "" },
              { label: "", detail: "" },
              { label: "", detail: "" },
            ],
            disclaimer: "",
          }
        : {
            kind: "sequence",
            title: "",
            intro: "",
            controlLabel: "",
            signalLabels: ["", ""],
            steps: [{ label: "", title: "", body: "", signal: "" }],
            disclaimer: "",
          },
  };
}

export function ProjectEditor({
  itemId,
  initial,
  versions,
  slug: initialSlug,
  everReleased,
  status,
  archived,
  assets,
  releases,
  placements,
}: {
  itemId: string;
  initial: Pair<WorkPayload>;
  versions: { en: number; vi: number };
  slug: string;
  everReleased: boolean;
  status: string;
  archived: boolean;
  assets: AssetOption[];
  releases: { number: number; locale: string; publishedAt: string }[];
  placements: string[];
}) {
  const router = useRouter();
  const { run } = useAdmin();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [shared, setShared] = useState<Shared>(initial.en.shared);
  const [text, setText] = useState<Pair<Text>>({
    en: initial.en.text,
    vi: initial.vi.text,
  });
  const [slug, setSlug] = useState(initialSlug);
  const [source, setSource] = useState<"none" | "illustration" | "asset">(
    initial.en.shared.image?.kind ?? "none",
  );
  const original = useMemo(
    () =>
      JSON.stringify([
        initial.en.shared,
        initial.en.text,
        initial.vi.text,
        initialSlug,
      ]),
    [initial, initialSlug],
  );
  const dirty = JSON.stringify([shared, text.en, text.vi, slug]) !== original;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const both = <K extends keyof Text>(key: K): Pair<Text[K]> => ({
    en: text.en[key],
    vi: text.vi[key],
  });
  const setBoth = <K extends keyof Text>(key: K, v: Pair<Text[K]>) =>
    setText({
      en: { ...text.en, [key]: v.en },
      vi: { ...text.vi, [key]: v.vi },
    });
  const detail = <K extends keyof Text["detail"]>(
    key: K,
  ): Pair<Text["detail"][K]> => ({
    en: text.en.detail[key],
    vi: text.vi.detail[key],
  });
  const setDetail = <K extends keyof Text["detail"]>(
    key: K,
    v: Pair<Text["detail"][K]>,
  ) =>
    setText({
      en: { ...text.en, detail: { ...text.en.detail, [key]: v.en } },
      vi: { ...text.vi, detail: { ...text.vi.detail, [key]: v.vi } },
    });
  const payloads = () => ({
    en: { ...initial.en, shared, text: text.en },
    vi: { ...initial.vi, shared, text: text.vi },
  });
  const imageCopy = (l: "en" | "vi") =>
    text[l].imageCopy ?? {
      label: "",
      title: "",
      alt: "",
      caption: "",
      context: null,
    };

  return (
    <>
      <div className="a-tabs" role="tablist" aria-label="Project sections">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            type="button"
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" ? (
        <div className="a-grid">
          <section className="a-card">
            <h2>Identity</h2>
            <p className="a-sub">
              Language-independent facts. Leave the year and website empty
              unless they are verified.
            </p>
            <div className="a-grid cols-2">
              <Field
                label="Address (slug)"
                hint={
                  everReleased
                    ? "Published projects keep their address so links keep working."
                    : `/en/work/${slug || "…"}`
                }
              >
                {(id, d) => (
                  <input
                    id={id}
                    aria-describedby={d}
                    className="a-input"
                    value={slug}
                    disabled={everReleased}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                  />
                )}
              </Field>
              <Field label="Archive order" hint="1 is shown first.">
                {(id, d) => (
                  <input
                    id={id}
                    aria-describedby={d}
                    type="number"
                    min={1}
                    max={999}
                    className="a-input"
                    value={shared.order}
                    onChange={(e) =>
                      setShared({
                        ...shared,
                        order: Math.max(
                          1,
                          Math.min(999, Number(e.target.value) || 1),
                        ),
                      })
                    }
                  />
                )}
              </Field>
              <Field label="Year (optional)" hint="e.g. 2025 or 2024–2025">
                {(id, d) => (
                  <input
                    id={id}
                    aria-describedby={d}
                    className="a-input"
                    value={shared.year ?? ""}
                    onChange={(e) =>
                      setShared({
                        ...shared,
                        year: e.target.value.trim() || null,
                      })
                    }
                  />
                )}
              </Field>
              <Field
                label="Public website (optional, verified)"
                hint="https only. Shown only when filled in."
              >
                {(id, d) => (
                  <input
                    id={id}
                    aria-describedby={d}
                    type="url"
                    className="a-input"
                    value={shared.websiteUrl ?? ""}
                    onChange={(e) =>
                      setShared({
                        ...shared,
                        websiteUrl: e.target.value.trim() || null,
                      })
                    }
                  />
                )}
              </Field>
              <Field label="Evidence status">
                {(id) => (
                  <select
                    id={id}
                    className="a-select"
                    value={shared.evidenceStatus}
                    onChange={(e) =>
                      setShared({
                        ...shared,
                        evidenceStatus: e.target
                          .value as Shared["evidenceStatus"],
                      })
                    }
                  >
                    <option value="approval-pending">Approval pending</option>
                    <option value="documented">Documented</option>
                    <option value="editorial">Editorial</option>
                    <option value="illustration">Illustration</option>
                  </select>
                )}
              </Field>
              <label className="a-check" style={{ alignSelf: "end" }}>
                <input
                  type="checkbox"
                  checked={shared.flagship}
                  onChange={(e) =>
                    setShared({ ...shared, flagship: e.target.checked })
                  }
                />{" "}
                Flagship project
              </label>
            </div>
            <div style={{ marginTop: 14 }}>
              <StringList
                label="Technologies"
                value={shared.technologies}
                onChange={(technologies) =>
                  setShared({ ...shared, technologies })
                }
                hint="Product names, shown the same in both languages."
              />
            </div>
          </section>
          <section className="a-card">
            <h2>Exhibit summary</h2>
            <p className="a-sub">
              What the print, the archive and the case study cover show.
            </p>
            <BiText
              label="Title"
              value={both("title")}
              onChange={(v) => setBoth("title", v)}
            />
            <BiText
              label="Category"
              value={both("category")}
              onChange={(v) => setBoth("category", v)}
            />
            <BiText
              label="Summary"
              multiline
              value={both("summary")}
              onChange={(v) => setBoth("summary", v)}
            />
            <BiText
              label="Professional role (optional)"
              value={{ en: text.en.role ?? "", vi: text.vi.role ?? "" }}
              onChange={(v) =>
                setBoth("role", {
                  en: v.en.trim() ? v.en : null,
                  vi: v.vi.trim() ? v.vi : null,
                })
              }
            />
            <BiList
              label="Capabilities"
              value={detail("capabilities")}
              onChange={(v) => setDetail("capabilities", v)}
            />
          </section>
        </div>
      ) : null}

      {tab === "Exhibit details" ? (
        <section className="a-card">
          <h2>Project details</h2>
          <p className="a-sub">
            The panels beside the artwork in the Gallery Wing, and the standard
            case study. Only published facts.
          </p>
          <div className="a-grid">
            <BiText
              label="Business context"
              multiline
              value={detail("context")}
              onChange={(v) => setDetail("context", v)}
            />
            <BiList
              label="Challenges"
              multiline
              value={detail("challenge")}
              onChange={(v) => setDetail("challenge", v)}
            />
            <BiList
              label="Technical solution"
              multiline
              value={detail("solution")}
              onChange={(v) => setDetail("solution", v)}
            />
            <BiAuto
              label="Architecture decisions"
              value={detail("architecture")}
              onChange={(v) =>
                setDetail(
                  "architecture",
                  v as Pair<Text["detail"]["architecture"]>,
                )
              }
            />
            {text.en.detail.architecture.length === 0 ? (
              <button
                type="button"
                className="a-btn small"
                onClick={() =>
                  setDetail("architecture", {
                    en: [{ title: "", body: "" }],
                    vi: [{ title: "", body: "" }],
                  })
                }
              >
                + Add architecture decision
              </button>
            ) : null}
            <BiList
              label="Infrastructure"
              multiline
              value={detail("infrastructure")}
              onChange={(v) => setDetail("infrastructure", v)}
            />
            <BiList
              label="Optimisation"
              multiline
              value={detail("optimization")}
              onChange={(v) => setDetail("optimization", v)}
            />
            <BiText
              label="What the record does not claim (optional)"
              multiline
              value={{
                en: text.en.detail.limits ?? "",
                vi: text.vi.detail.limits ?? "",
              }}
              onChange={(v) =>
                setDetail("limits", {
                  en: v.en.trim() ? v.en : null,
                  vi: v.vi.trim() ? v.vi : null,
                })
              }
            />
          </div>
        </section>
      ) : null}

      {tab === "Representative image" ? (
        <section className="a-card">
          <h2>Representative image</h2>
          <p className="a-sub">
            The picture on the exhibition print and in the case study.
            Conceptual images are always labelled as such.
          </p>
          <div
            className="a-actions"
            role="radiogroup"
            aria-label="Image source"
          >
            {(["none", "illustration", "asset"] as const).map((k) => {
              const current = source;
              return (
                <label
                  key={k}
                  className="a-check a-btn small"
                  style={{ fontWeight: current === k ? 700 : 400 }}
                >
                  <input
                    type="radio"
                    name="image-source"
                    checked={current === k}
                    onChange={() => {
                      // The source opens its controls; a library image is set once one is chosen.
                      setSource(k);
                      setShared({
                        ...shared,
                        image:
                          k === "none"
                            ? null
                            : k === "illustration"
                              ? shared.image?.kind === "illustration"
                                ? shared.image
                                : {
                                    kind: "illustration",
                                    key: "editorial-plate",
                                  }
                              : shared.image?.kind === "asset"
                                ? shared.image
                                : null,
                      });
                    }}
                  />
                  {k === "none"
                    ? "No image"
                    : k === "illustration"
                      ? "Conceptual illustration (code-drawn)"
                      : "Library image"}
                </label>
              );
            })}
          </div>
          <hr className="a-divider" />
          {shared.image?.kind === "illustration" ? (
            <Field label="Illustration">
              {(id) => (
                <select
                  id={id}
                  className="a-select"
                  value={
                    shared.image?.kind === "illustration"
                      ? shared.image.key
                      : ""
                  }
                  onChange={(e) =>
                    setShared({
                      ...shared,
                      image: {
                        kind: "illustration",
                        key: e.target.value as keyof typeof ILLUSTRATIONS,
                      },
                    })
                  }
                >
                  {Object.entries(ILLUSTRATIONS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          ) : null}
          {shared.image?.kind === "asset" ? (
            <div className="a-grid cols-2">
              <div>
                <span className="a-label">Focus point</span>
                <p className="a-hint">
                  The part of a wide picture that a crop keeps.
                </p>
                {(["x", "y"] as const).map((axis, i) => (
                  <Field
                    key={axis}
                    label={axis === "x" ? "Horizontal" : "Vertical"}
                  >
                    {(id) => (
                      <input
                        id={id}
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(
                          (shared.image?.kind === "asset"
                            ? shared.image.focus[i]
                            : 0.5) * 100,
                        )}
                        onChange={(e) => {
                          if (shared.image?.kind !== "asset") return;
                          const focus = [...shared.image.focus] as [
                            number,
                            number,
                          ];
                          focus[i] = Number(e.target.value) / 100;
                          setShared({
                            ...shared,
                            image: { ...shared.image, focus },
                          });
                        }}
                      />
                    )}
                  </Field>
                ))}
              </div>
              <div className="a-thumb" style={{ cursor: "default" }}>
                {(() => {
                  const a = assets.find(
                    (x) =>
                      shared.image?.kind === "asset" &&
                      x.id === shared.image.assetId,
                  );
                  return a ? (
                    <AssetThumb asset={a} width={768} />
                  ) : (
                    <p className="a-hint">Choose an image below.</p>
                  );
                })()}
              </div>
            </div>
          ) : null}
          {source === "asset" ? (
            <div style={{ marginTop: 14 }}>
              <span className="a-label">Choose from the library</span>
              <div style={{ marginTop: 12 }}>
                <MediaPicker
                  assets={assets}
                  selected={
                    shared.image?.kind === "asset" ? shared.image.assetId : null
                  }
                  filter={(a) => a.classification !== "owner-identity"}
                  onSelect={(assetId) =>
                    setShared({
                      ...shared,
                      image: {
                        kind: "asset",
                        assetId,
                        focus:
                          shared.image?.kind === "asset"
                            ? shared.image.focus
                            : [0.5, 0.5],
                      },
                    })
                  }
                />
              </div>
            </div>
          ) : null}
          {shared.image ? (
            <>
              <hr className="a-divider" />
              <h3>Caption and description</h3>
              <BiText
                label="Label"
                value={{ en: imageCopy("en").label, vi: imageCopy("vi").label }}
                onChange={(v) =>
                  setBoth("imageCopy", {
                    en: { ...imageCopy("en"), label: v.en },
                    vi: { ...imageCopy("vi"), label: v.vi },
                  })
                }
              />
              <BiText
                label="Title"
                value={{ en: imageCopy("en").title, vi: imageCopy("vi").title }}
                onChange={(v) =>
                  setBoth("imageCopy", {
                    en: { ...imageCopy("en"), title: v.en },
                    vi: { ...imageCopy("vi"), title: v.vi },
                  })
                }
              />
              <BiText
                label="Alternative text"
                multiline
                hint="What the image shows, for people who cannot see it."
                value={{ en: imageCopy("en").alt, vi: imageCopy("vi").alt }}
                onChange={(v) =>
                  setBoth("imageCopy", {
                    en: { ...imageCopy("en"), alt: v.en },
                    vi: { ...imageCopy("vi"), alt: v.vi },
                  })
                }
              />
              <BiText
                label="Caption"
                multiline
                value={{
                  en: imageCopy("en").caption,
                  vi: imageCopy("vi").caption,
                }}
                onChange={(v) =>
                  setBoth("imageCopy", {
                    en: { ...imageCopy("en"), caption: v.en },
                    vi: { ...imageCopy("vi"), caption: v.vi },
                  })
                }
              />
              <BiText
                label="Context line (optional)"
                value={{
                  en: imageCopy("en").context ?? "",
                  vi: imageCopy("vi").context ?? "",
                }}
                onChange={(v) =>
                  setBoth("imageCopy", {
                    en: {
                      ...imageCopy("en"),
                      context: v.en.trim() ? v.en : null,
                    },
                    vi: {
                      ...imageCopy("vi"),
                      context: v.vi.trim() ? v.vi : null,
                    },
                  })
                }
              />
            </>
          ) : null}
        </section>
      ) : null}

      {tab === "Case study" ? (
        <section className="a-card">
          <h2>Case study</h2>
          <p className="a-sub">
            The page at /en/work/{slug} and /vi/work/{slug}.
          </p>
          <Field
            label="Presentation"
            hint="Art-directed layouts belong to the three founding projects; new projects use the standard layout."
          >
            {(id, d) => (
              <select
                id={id}
                aria-describedby={d}
                className="a-select"
                value={shared.caseStudyLayout}
                onChange={(e) => {
                  const layout = e.target.value as Shared["caseStudyLayout"];
                  setShared({ ...shared, caseStudyLayout: layout });
                  const want =
                    layout === "cross-section"
                      ? "cross-section"
                      : layout === "standard"
                        ? null
                        : "sequence";
                  if (!want)
                    setText({
                      en: { ...text.en, caseStudy: null },
                      vi: { ...text.vi, caseStudy: null },
                    });
                  else if (
                    !text.en.caseStudy ||
                    text.en.caseStudy.interaction.kind !== want
                  )
                    setText({
                      en: { ...text.en, caseStudy: narrativeTemplate(want) },
                      vi: { ...text.vi, caseStudy: narrativeTemplate(want) },
                    });
                }}
              >
                {CASE_STUDY_LAYOUTS.map((l) => (
                  <option key={l} value={l}>
                    {LAYOUT_LABEL[l]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <hr className="a-divider" />
          {text.en.caseStudy ? (
            <BiAuto
              label="Case study"
              value={{ en: text.en.caseStudy, vi: text.vi.caseStudy }}
              fixedArrays={["Navigation", "Modes", "Signal labels"]}
              onChange={(v) =>
                setBoth("caseStudy", v as Pair<Text["caseStudy"]>)
              }
            />
          ) : (
            <p className="a-notice">
              The standard case study is composed from the exhibit summary and
              details; nothing else to write here.
            </p>
          )}
        </section>
      ) : null}

      {tab === "Publication" ? (
        <div className="a-grid cols-2">
          <section className="a-card">
            <h2>Visibility</h2>
            <p className="a-sub">
              {placements.length
                ? `Placed in: ${placements.join(", ")}.`
                : "Not placed in the Gallery Wing or the Grand Hall; visitors find it in the Archive once published."}
            </p>
            <div className="a-actions">
              <button
                type="button"
                className="a-btn danger"
                disabled={!["published", "changed"].includes(status)}
                onClick={async () => {
                  if (
                    !confirm(
                      "Unpublish this project in both languages? Its Gallery Wing position is removed too.",
                    )
                  )
                    return;
                  await run(
                    (csrf) =>
                      unpublishProject({
                        csrf,
                        itemId,
                        operationId: operationToken(),
                      }),
                    { success: "Unpublished. Visitors no longer see it." },
                  );
                }}
              >
                Unpublish
              </button>
              <button
                type="button"
                className="a-btn"
                disabled={["published", "changed"].includes(status)}
                onClick={() =>
                  run(
                    (csrf) =>
                      archiveProject({ csrf, itemId, archive: !archived }),
                    {
                      success: archived
                        ? "Restored from the archive."
                        : "Archived.",
                    },
                  )
                }
              >
                {archived ? "Restore from archive" : "Archive"}
              </button>
              {!everReleased ? (
                <button
                  type="button"
                  className="a-btn danger"
                  onClick={async () => {
                    if (
                      !confirm(
                        "Delete this never-published project permanently?",
                      )
                    )
                      return;
                    const r = await run(
                      (csrf) => deleteProject({ csrf, itemId }),
                      { success: "Deleted.", refresh: false },
                    );
                    if (r.ok) router.push("/admin/projects");
                  }}
                >
                  Delete permanently
                </button>
              ) : null}
            </div>
          </section>
          <section className="a-card">
            <h2>Release history</h2>
            <p className="a-sub">
              Every publication is kept; releases are never edited.
            </p>
            {releases.length ? (
              <ul className="a-audit">
                {releases.slice(0, 12).map((r) => (
                  <li key={`${r.locale}-${r.number}`}>
                    <time dateTime={r.publishedAt}>
                      {formatUtcDateTime(r.publishedAt)}
                    </time>
                    <span>
                      Release {r.number} · {r.locale.toUpperCase()}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="a-hint">Not published yet.</p>
            )}
          </section>
        </div>
      ) : null}

      {archived ? (
        <p className="a-notice warn" style={{ marginTop: 20 }}>
          This project is archived. Restore it to edit or publish it.
        </p>
      ) : (
        <PublishBar
          itemId={itemId}
          versions={versions}
          status={status}
          dirty={dirty}
          payloads={payloads}
          slug={everReleased ? undefined : slug}
          previewHref={`/admin/preview/en/work/${itemId}`}
          canRevert={everReleased}
        />
      )}
    </>
  );
}
