"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  Locale,
  StudioPayload,
  StudioSolutionId,
} from "@/lib/cms/payloads";
import { BiList, BiText, StatusBadge, type Pair } from "./fields";
import type { AssetOption } from "./media-picker";
import { PublishBar } from "./publish-bar";
import {
  StudioEvidenceCurator,
  type StudioWorkOption,
} from "./studio-evidence-curator";

export type StudioTab =
  | "overview"
  | "arrival"
  | "solutions"
  | "evidence"
  | "craft"
  | "conversation"
  | "settings";

const TABS: Array<{ id: StudioTab; label: string }> = [
  { id: "overview", label: "Overview & Preview" },
  { id: "arrival", label: "01 · The Arrival" },
  { id: "solutions", label: "02 · The Creation Table" },
  { id: "evidence", label: "03 · The Evidence Wall" },
  { id: "craft", label: "04 · The Craft" },
  { id: "conversation", label: "05 · The Conversation" },
  { id: "settings", label: "Settings & SEO" },
];

type StudioText = StudioPayload["text"];

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function StudioEditor({
  itemId,
  initial,
  versions,
  status,
  releaseNumber,
  publishedAt,
  initialTab,
  works,
  assets,
  contact,
}: {
  itemId: string;
  initial: Pair<StudioPayload>;
  versions: { en: number; vi: number };
  status: string;
  releaseNumber: number | null;
  publishedAt: string | null;
  initialTab: StudioTab;
  works: StudioWorkOption[];
  assets: AssetOption[];
  contact: { email: string; github: string; linkedin: string };
}) {
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [previewLocale, setPreviewLocale] = useState<Locale>("en");
  const [shared, setShared] = useState<StudioPayload["shared"]>(
    initial.en.shared,
  );
  const [text, setText] = useState<Pair<StudioText>>({
    en: initial.en.text,
    vi: initial.vi.text,
  });

  const baselineJson = useMemo(
    () =>
      JSON.stringify([
        initial.en.shared,
        { en: initial.en.text, vi: initial.vi.text },
      ]),
    [initial],
  );
  const dirty = JSON.stringify([shared, text]) !== baselineJson;

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const workById = useMemo(() => new Map(works.map((w) => [w.id, w])), [works]);

  // Ordered solutions by `shared.solutionOrder`, preserving stable IDs.
  const orderedSolutions = useMemo(() => {
    const enMap = new Map(text.en.solutions.items.map((i) => [i.id, i]));
    const viMap = new Map(text.vi.solutions.items.map((i) => [i.id, i]));
    return shared.solutionOrder
      .map((id) => ({ id, en: enMap.get(id)!, vi: viMap.get(id)! }))
      .filter((x) => x.en && x.vi);
  }, [shared.solutionOrder, text.en.solutions.items, text.vi.solutions.items]);

  const solutionOptions = useMemo(
    () =>
      orderedSolutions.map((s) => ({
        id: s.id,
        title: s.en.title || s.id,
      })),
    [orderedSolutions],
  );

  const visibleCuratedCount = shared.evidence.projects.filter(
    (p) => p.visible,
  ).length;

  function patchSection<K extends keyof StudioText>(
    section: K,
    updater: (cur: StudioText[K], locale: Locale) => StudioText[K],
  ) {
    setText((prev) => ({
      en: { ...prev.en, [section]: updater(prev.en[section], "en") },
      vi: { ...prev.vi, [section]: updater(prev.vi[section], "vi") },
    }));
  }

  function setSolutionField<
    K extends keyof StudioText["solutions"]["items"][number],
  >(
    id: StudioSolutionId,
    field: K,
    val: Pair<StudioText["solutions"]["items"][number][K]>,
  ) {
    patchSection("solutions", (cur, locale) => ({
      ...cur,
      items: cur.items.map((item) =>
        item.id === id ? { ...item, [field]: val[locale] } : item,
      ),
    }));
  }

  function setStageField<
    K extends keyof StudioText["method"]["stages"][number],
  >(
    id: StudioText["method"]["stages"][number]["id"],
    field: K,
    val: Pair<StudioText["method"]["stages"][number][K]>,
  ) {
    patchSection("method", (cur, locale) => ({
      ...cur,
      stages: cur.stages.map((s) =>
        s.id === id ? { ...s, [field]: val[locale] } : s,
      ),
    }));
  }

  function setEngagementField<
    K extends keyof StudioText["method"]["engagements"]["items"][number],
  >(
    id: StudioText["method"]["engagements"]["items"][number]["id"],
    field: K,
    val: Pair<StudioText["method"]["engagements"]["items"][number][K]>,
  ) {
    patchSection("method", (cur, locale) => ({
      ...cur,
      engagements: {
        ...cur.engagements,
        items: cur.engagements.items.map((m) =>
          m.id === id ? { ...m, [field]: val[locale] } : m,
        ),
      },
    }));
  }

  function toggleBillySolution(id: StudioSolutionId) {
    const exists = shared.evidence.billySolutions.includes(id);
    setShared({
      ...shared,
      evidence: {
        ...shared.evidence,
        billySolutions: exists
          ? shared.evidence.billySolutions.filter((x) => x !== id)
          : [...shared.evidence.billySolutions, id],
      },
    });
  }

  const previewText = text[previewLocale];

  return (
    <>
      <nav
        className="a-tabs"
        role="tablist"
        aria-label="Private Studio sections"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            aria-current={tab === item.id ? "page" : undefined}
            className="a-btn ghost small"
            style={{
              border: "none",
              borderRadius: 0,
              borderBottom:
                tab === item.id
                  ? "2px solid var(--bronze)"
                  : "2px solid transparent",
              color: tab === item.id ? "var(--ink)" : "var(--muted)",
              background: "transparent",
            }}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* ==================== OVERVIEW & PREVIEW ==================== */}
      {tab === "overview" ? (
        <>
          <div className="a-grid cols-3">
            <div className="a-card a-stat">
              <b>
                <StatusBadge status={dirty ? "changed" : status} />
              </b>
              <span>
                {releaseNumber
                  ? `Live release No. ${releaseNumber}${
                      publishedAt
                        ? ` · ${new Date(publishedAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}`
                        : ""
                    }`
                  : "Not yet published to visitors"}
              </span>
            </div>
            <div className="a-card a-stat">
              <b>{visibleCuratedCount}</b>
              <span>
                visible Evidence projects ({shared.evidence.projects.length}{" "}
                curated)
              </span>
            </div>
            <div className="a-card a-stat">
              <b>2</b>
              <span>
                synchronized public surfaces (Immersive 3D &amp; Editorial)
              </span>
            </div>
          </div>

          <section className="a-card a-section">
            <h2>Authenticated Draft Previews</h2>
            <p className="a-sub">
              Save your draft first, then open either public Studio presentation
              in authenticated Draft Preview mode (never visible to visitors or
              search engines).
            </p>
            <div className="a-actions">
              <a
                className="a-btn"
                href="/admin/preview/en/work-with-me"
                target="_blank"
                rel="noreferrer"
                aria-disabled={dirty}
              >
                Editorial Draft (EN) ↗
              </a>
              <a
                className="a-btn"
                href="/admin/preview/vi/work-with-me"
                target="_blank"
                rel="noreferrer"
                aria-disabled={dirty}
              >
                Editorial Draft (VI) ↗
              </a>
              <a
                className="a-btn"
                href="/admin/preview/en/studio"
                target="_blank"
                rel="noreferrer"
                aria-disabled={dirty}
              >
                Immersive 3D Draft (EN) ↗
              </a>
              <a
                className="a-btn"
                href="/admin/preview/vi/studio"
                target="_blank"
                rel="noreferrer"
                aria-disabled={dirty}
              >
                Immersive 3D Draft (VI) ↗
              </a>
            </div>
          </section>

          <section className="a-card a-section">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div>
                <h2>Live Draft Summary Preview</h2>
                <p className="a-sub" style={{ marginBottom: 0 }}>
                  Inspect your current unsaved/saved edits across all five
                  Studio destinations in English or Vietnamese.
                </p>
              </div>
              <div className="a-actions">
                <button
                  type="button"
                  className={`a-btn small ${previewLocale === "en" ? "primary" : ""}`}
                  onClick={() => setPreviewLocale("en")}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={`a-btn small ${previewLocale === "vi" ? "primary" : ""}`}
                  onClick={() => setPreviewLocale("vi")}
                >
                  VI
                </button>
              </div>
            </div>

            <div className="a-grid cols-2">
              <div className="a-group">
                <p className="a-eyebrow">{previewText.invitation.eyebrow}</p>
                <h3>{previewText.invitation.headline}</h3>
                <p className="a-hint" style={{ marginTop: 6 }}>
                  {previewText.invitation.identity}
                </p>
                <p style={{ marginTop: 8 }}>
                  {previewText.invitation.positioning}
                </p>
                <p className="a-hint" style={{ marginTop: 8 }}>
                  CTA: <b>{previewText.invitation.primaryCta}</b> ·{" "}
                  {previewText.invitation.pillars.join(" ")}
                </p>
              </div>

              <div className="a-group">
                <p className="a-eyebrow">{previewText.solutions.eyebrow}</p>
                <h3>{previewText.solutions.title}</h3>
                <ol style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                  {orderedSolutions.map((sol) => (
                    <li key={sol.id} style={{ marginBottom: 4 }}>
                      <b>{sol[previewLocale].number}</b> ·{" "}
                      {sol[previewLocale].title}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="a-group">
                <p className="a-eyebrow">{previewText.evidence.eyebrow}</p>
                <h3>{previewText.evidence.title}</h3>
                <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                  {shared.evidence.showBillyEntry ? (
                    <li>
                      <b>{previewText.evidence.billyEntry.index}</b> ·{" "}
                      {previewText.evidence.billyEntry.title} (Live proof)
                    </li>
                  ) : (
                    <li className="a-hint">BILLY live proof hidden</li>
                  )}
                  {shared.evidence.projects
                    .filter((p) => p.visible)
                    .map((p) => {
                      const w = workById.get(p.workId);
                      return (
                        <li key={p.workId}>
                          {w
                            ? previewLocale === "vi"
                              ? w.titleVi
                              : w.titleEn
                            : p.workId}{" "}
                          <span className="a-hint">
                            ({p.solutions.length} solution
                            {p.solutions.length === 1 ? "" : "s"})
                          </span>
                        </li>
                      );
                    })}
                </ul>
              </div>

              <div className="a-group">
                <p className="a-eyebrow">{previewText.conversation.eyebrow}</p>
                <h3>{previewText.conversation.title}</h3>
                <p style={{ marginTop: 6 }}>{previewText.conversation.intro}</p>
                <p className="a-hint" style={{ marginTop: 8 }}>
                  Contact channel (from The Maker): <b>{contact.email}</b>
                </p>
              </div>
            </div>
          </section>
        </>
      ) : null}

      {/* ==================== 01 · THE ARRIVAL ==================== */}
      {tab === "arrival" ? (
        <section className="a-card">
          <h2>01 · The Arrival</h2>
          <p className="a-sub">
            The opening positioning, hero headline, narrative manifesto,
            capability strip, primary calls to action, and three pillars.
          </p>
          <BiText
            label="Chapter eyebrow"
            value={{
              en: text.en.invitation.eyebrow,
              vi: text.vi.invitation.eyebrow,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                eyebrow: v[l],
              }))
            }
          />
          <BiText
            label="Professional identity line"
            value={{
              en: text.en.invitation.identity,
              vi: text.vi.invitation.identity,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                identity: v[l],
              }))
            }
          />
          <BiText
            label="Hero headline"
            hint="Also displayed on the bronze portal loading threshold."
            value={{
              en: text.en.invitation.headline,
              vi: text.vi.invitation.headline,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                headline: v[l],
              }))
            }
          />
          <BiText
            label="Positioning statement"
            multiline
            value={{
              en: text.en.invitation.positioning,
              vi: text.vi.invitation.positioning,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                positioning: v[l],
              }))
            }
          />
          <BiText
            label="Opening narrative manifesto"
            multiline
            value={{
              en: text.en.invitation.narrative,
              vi: text.vi.invitation.narrative,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                narrative: v[l],
              }))
            }
          />
          <BiList
            label="Capabilities strip"
            max={8}
            value={{
              en: text.en.invitation.capabilities,
              vi: text.vi.invitation.capabilities,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                capabilities: v[l],
              }))
            }
          />
          <BiText
            label="Primary CTA button"
            value={{
              en: text.en.invitation.primaryCta,
              vi: text.vi.invitation.primaryCta,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                primaryCta: v[l],
              }))
            }
          />
          <BiText
            label="Secondary CTA link"
            value={{
              en: text.en.invitation.secondaryCta,
              vi: text.vi.invitation.secondaryCta,
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                secondaryCta: v[l],
              }))
            }
          />
          <BiList
            label="Three guiding pillars"
            fixed
            value={{
              en: [...text.en.invitation.pillars],
              vi: [...text.vi.invitation.pillars],
            }}
            onChange={(v) =>
              patchSection("invitation", (cur, l) => ({
                ...cur,
                pillars: [v[l][0] ?? "", v[l][1] ?? "", v[l][2] ?? ""],
              }))
            }
          />
        </section>
      ) : null}

      {/* ==================== 02 · THE CREATION TABLE ==================== */}
      {tab === "solutions" ? (
        <>
          <section className="a-card">
            <h2>02 · The Creation Table — Solutions Introduction</h2>
            <p className="a-sub">
              Section framing and honesty note above the five commercial
              solution pillars. Stable solution IDs are preserved so deep links
              (?topic=...) never break.
            </p>
            <BiText
              label="Section eyebrow"
              value={{
                en: text.en.solutions.eyebrow,
                vi: text.vi.solutions.eyebrow,
              }}
              onChange={(v) =>
                patchSection("solutions", (cur, l) => ({
                  ...cur,
                  eyebrow: v[l],
                }))
              }
            />
            <BiText
              label="Section title"
              value={{
                en: text.en.solutions.title,
                vi: text.vi.solutions.title,
              }}
              onChange={(v) =>
                patchSection("solutions", (cur, l) => ({
                  ...cur,
                  title: v[l],
                }))
              }
            />
            <BiText
              label="Section introduction"
              multiline
              value={{
                en: text.en.solutions.intro,
                vi: text.vi.solutions.intro,
              }}
              onChange={(v) =>
                patchSection("solutions", (cur, l) => ({
                  ...cur,
                  intro: v[l],
                }))
              }
            />
            <BiText
              label="Editorial honesty note"
              multiline
              value={{
                en: text.en.solutions.note,
                vi: text.vi.solutions.note,
              }}
              onChange={(v) =>
                patchSection("solutions", (cur, l) => ({
                  ...cur,
                  note: v[l],
                }))
              }
            />
            <BiText
              label="Unlinked solution disclosure"
              hint="Shown when a solution currently has no public case studies linked."
              multiline
              value={{
                en: text.en.solutions.noPublishedLink,
                vi: text.vi.solutions.noPublishedLink,
              }}
              onChange={(v) =>
                patchSection("solutions", (cur, l) => ({
                  ...cur,
                  noPublishedLink: v[l],
                }))
              }
            />
          </section>

          {orderedSolutions.map((sol, idx) => (
            <section className="a-card a-section" key={sol.id}>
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
                  <h2>
                    {sol.en.number} · {sol.en.title}
                  </h2>
                  <p className="a-hint">
                    Stable key: <code>{sol.id}</code>
                  </p>
                </div>
                <div className="a-row-tools">
                  <button
                    type="button"
                    className="a-btn ghost small"
                    disabled={idx === 0}
                    onClick={() =>
                      setShared({
                        ...shared,
                        solutionOrder: move(shared.solutionOrder, idx, idx - 1),
                      })
                    }
                    aria-label={`Move solution ${idx + 1} up`}
                  >
                    ↑ Up
                  </button>
                  <button
                    type="button"
                    className="a-btn ghost small"
                    disabled={idx === orderedSolutions.length - 1}
                    onClick={() =>
                      setShared({
                        ...shared,
                        solutionOrder: move(shared.solutionOrder, idx, idx + 1),
                      })
                    }
                    aria-label={`Move solution ${idx + 1} down`}
                  >
                    ↓ Down
                  </button>
                </div>
              </div>

              <BiText
                label="Display number"
                value={{ en: sol.en.number, vi: sol.vi.number }}
                onChange={(v) => setSolutionField(sol.id, "number", v)}
              />
              <BiText
                label="Solution title"
                value={{ en: sol.en.title, vi: sol.vi.title }}
                onChange={(v) => setSolutionField(sol.id, "title", v)}
              />
              <BiText
                label="Tagline"
                multiline
                value={{ en: sol.en.tagline, vi: sol.vi.tagline }}
                onChange={(v) => setSolutionField(sol.id, "tagline", v)}
              />
              <BiText
                label="Relevant to"
                multiline
                value={{ en: sol.en.relevantTo, vi: sol.vi.relevantTo }}
                onChange={(v) => setSolutionField(sol.id, "relevantTo", v)}
              />
              <BiText
                label="Business challenge"
                multiline
                value={{ en: sol.en.challenge, vi: sol.vi.challenge }}
                onChange={(v) => setSolutionField(sol.id, "challenge", v)}
              />
              <BiText
                label="When appropriate"
                multiline
                value={{
                  en: sol.en.whenAppropriate,
                  vi: sol.vi.whenAppropriate,
                }}
                onChange={(v) => setSolutionField(sol.id, "whenAppropriate", v)}
              />
              <BiText
                label="Approach"
                multiline
                value={{ en: sol.en.approach, vi: sol.vi.approach }}
                onChange={(v) => setSolutionField(sol.id, "approach", v)}
              />
              <BiList
                label="Typical deliverables"
                max={12}
                value={{ en: sol.en.deliverables, vi: sol.vi.deliverables }}
                onChange={(v) => setSolutionField(sol.id, "deliverables", v)}
              />
            </section>
          ))}
        </>
      ) : null}

      {/* ==================== 03 · THE EVIDENCE WALL ==================== */}
      {tab === "evidence" ? (
        <>
          <section className="a-card">
            <h2>03 · The Evidence Wall — Framing &amp; BILLY Live Proof</h2>
            <p className="a-sub">
              Section headings, BILLY self-proof card, and truthful fallback
              disclosures.
            </p>
            <BiText
              label="Section eyebrow"
              value={{
                en: text.en.evidence.eyebrow,
                vi: text.vi.evidence.eyebrow,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  eyebrow: v[l],
                }))
              }
            />
            <BiText
              label="Section title"
              value={{
                en: text.en.evidence.title,
                vi: text.vi.evidence.title,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({ ...cur, title: v[l] }))
              }
            />
            <BiText
              label="Section introduction"
              multiline
              value={{
                en: text.en.evidence.intro,
                vi: text.vi.evidence.intro,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({ ...cur, intro: v[l] }))
              }
            />
            <BiText
              label="Architectural plate caption"
              value={{
                en: text.en.evidence.plateCaption,
                vi: text.vi.evidence.plateCaption,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  plateCaption: v[l],
                }))
              }
            />

            <hr className="a-divider" />
            <h3>BILLY Live Architectural Proof Entry</h3>
            <div style={{ margin: "10px 0 14px" }}>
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
                  checked={shared.evidence.showBillyEntry}
                  onChange={(e) =>
                    setShared({
                      ...shared,
                      evidence: {
                        ...shared.evidence,
                        showBillyEntry: e.target.checked,
                      },
                    })
                  }
                />
                Display BILLY live architectural proof on the Evidence Wall
              </label>
            </div>
            <fieldset className="a-fieldset a-field">
              <legend className="a-label">
                Solutions evidenced by BILLY itself
              </legend>
              <div
                style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px" }}
              >
                {solutionOptions.map((sol) => (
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
                      checked={shared.evidence.billySolutions.includes(sol.id)}
                      onChange={() => toggleBillySolution(sol.id)}
                    />
                    {sol.title}
                  </label>
                ))}
              </div>
            </fieldset>

            <BiText
              label="BILLY proof index"
              value={{
                en: text.en.evidence.billyEntry.index,
                vi: text.vi.evidence.billyEntry.index,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, index: v[l] },
                }))
              }
            />
            <BiText
              label="BILLY proof category"
              value={{
                en: text.en.evidence.billyEntry.category,
                vi: text.vi.evidence.billyEntry.category,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, category: v[l] },
                }))
              }
            />
            <BiText
              label="BILLY proof title"
              value={{
                en: text.en.evidence.billyEntry.title,
                vi: text.vi.evidence.billyEntry.title,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, title: v[l] },
                }))
              }
            />
            <BiText
              label="BILLY proof summary"
              multiline
              value={{
                en: text.en.evidence.billyEntry.summary,
                vi: text.vi.evidence.billyEntry.summary,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, summary: v[l] },
                }))
              }
            />
            <BiList
              label="BILLY proof highlights"
              max={6}
              multiline
              value={{
                en: text.en.evidence.billyEntry.highlights,
                vi: text.vi.evidence.billyEntry.highlights,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, highlights: v[l] },
                }))
              }
            />
            <BiText
              label="BILLY proof CTA"
              value={{
                en: text.en.evidence.billyEntry.cta,
                vi: text.vi.evidence.billyEntry.cta,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, cta: v[l] },
                }))
              }
            />
            <BiText
              label="BILLY proof badge"
              value={{
                en: text.en.evidence.billyEntry.badge,
                vi: text.vi.evidence.billyEntry.badge,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  billyEntry: { ...cur.billyEntry, badge: v[l] },
                }))
              }
            />

            <hr className="a-divider" />
            <h3>Archive Section Labels &amp; Disclosures</h3>
            <BiText
              label="Published works subheading"
              value={{
                en: text.en.evidence.publishedWorksHeading,
                vi: text.vi.evidence.publishedWorksHeading,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  publishedWorksHeading: v[l],
                }))
              }
            />
            <BiText
              label="Case study link label"
              value={{
                en: text.en.evidence.readCaseStudy,
                vi: text.vi.evidence.readCaseStudy,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  readCaseStudy: v[l],
                }))
              }
            />
            <BiText
              label="Anonymized / approval-pending badge label"
              hint="Shown on projects whose underlying Projects CMS status is approval-pending. Keep wording truthful — never imply pending client approval has been granted."
              value={{
                en: text.en.evidence.approvalPendingLabel ?? "",
                vi: text.vi.evidence.approvalPendingLabel ?? "",
              }}
              onChange={(v) => {
                const clear = !v.en.trim() && !v.vi.trim();
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  approvalPendingLabel: clear ? undefined : v[l],
                }));
              }}
            />
            <BiText
              label="Documented project badge label"
              hint="Shown on projects whose underlying Projects CMS status is documented."
              value={{
                en: text.en.evidence.documentedLabel ?? "",
                vi: text.vi.evidence.documentedLabel ?? "",
              }}
              onChange={(v) => {
                const clear = !v.en.trim() && !v.vi.trim();
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  documentedLabel: clear ? undefined : v[l],
                }));
              }}
            />
            <BiText
              label="Conceptual / anonymized visual disclosure note"
              hint="Displayed whenever a project is approval-pending or uses a conceptual illustration from the Media Library."
              multiline
              value={{
                en: text.en.evidence.conceptualVisualNote,
                vi: text.vi.evidence.conceptualVisualNote,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  conceptualVisualNote: v[l],
                }))
              }
            />
            <BiText
              label="Mapped-solutions label"
              value={{
                en: text.en.evidence.mappedToLabel,
                vi: text.vi.evidence.mappedToLabel,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  mappedToLabel: v[l],
                }))
              }
            />
            <BiText
              label="Empty state heading"
              value={{
                en: text.en.evidence.emptyState.title,
                vi: text.vi.evidence.emptyState.title,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  emptyState: { ...cur.emptyState, title: v[l] },
                }))
              }
            />
            <BiText
              label="Empty state explanation"
              multiline
              value={{
                en: text.en.evidence.emptyState.body,
                vi: text.vi.evidence.emptyState.body,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  emptyState: { ...cur.emptyState, body: v[l] },
                }))
              }
            />
            <BiText
              label="Unavailable state heading"
              value={{
                en: text.en.evidence.unavailableState.title,
                vi: text.vi.evidence.unavailableState.title,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  unavailableState: { ...cur.unavailableState, title: v[l] },
                }))
              }
            />
            <BiText
              label="Unavailable state explanation"
              multiline
              value={{
                en: text.en.evidence.unavailableState.body,
                vi: text.vi.evidence.unavailableState.body,
              }}
              onChange={(v) =>
                patchSection("evidence", (cur, l) => ({
                  ...cur,
                  unavailableState: { ...cur.unavailableState, body: v[l] },
                }))
              }
            />
          </section>

          <StudioEvidenceCurator
            projects={shared.evidence.projects}
            overrides={{
              en: text.en.evidence.projectOverrides,
              vi: text.vi.evidence.projectOverrides,
            }}
            works={works}
            assets={assets}
            solutions={solutionOptions}
            onChangeProjects={(projects) =>
              setShared({
                ...shared,
                evidence: { ...shared.evidence, projects },
              })
            }
            onChangeOverrides={(next) =>
              patchSection("evidence", (cur, l) => ({
                ...cur,
                projectOverrides: next[l],
              }))
            }
          />
        </>
      ) : null}

      {/* ==================== 04 · THE CRAFT ==================== */}
      {tab === "craft" ? (
        <>
          <section className="a-card">
            <h2>04 · The Craft — Method &amp; AI Discipline</h2>
            <p className="a-sub">
              The five-stage delivery process and engineering-discipline note.
            </p>
            <BiText
              label="Section eyebrow"
              value={{
                en: text.en.method.eyebrow,
                vi: text.vi.method.eyebrow,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({ ...cur, eyebrow: v[l] }))
              }
            />
            <BiText
              label="Section title"
              value={{ en: text.en.method.title, vi: text.vi.method.title }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({ ...cur, title: v[l] }))
              }
            />
            <BiText
              label="Section introduction"
              multiline
              value={{ en: text.en.method.intro, vi: text.vi.method.intro }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({ ...cur, intro: v[l] }))
              }
            />
            <BiText
              label="Architectural plate caption"
              value={{
                en: text.en.method.plateCaption,
                vi: text.vi.method.plateCaption,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  plateCaption: v[l],
                }))
              }
            />
            <BiText
              label="AI discipline heading"
              value={{
                en: text.en.method.aiDisciplineTitle,
                vi: text.vi.method.aiDisciplineTitle,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  aiDisciplineTitle: v[l],
                }))
              }
            />
            <BiText
              label="AI discipline explanation"
              multiline
              value={{
                en: text.en.method.aiDisciplineBody,
                vi: text.vi.method.aiDisciplineBody,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  aiDisciplineBody: v[l],
                }))
              }
            />
          </section>

          {text.en.method.stages.map((stageEn, idx) => {
            const stageVi = text.vi.method.stages[idx]!;
            return (
              <section className="a-card a-section" key={stageEn.id}>
                <h2>
                  Stage {stageEn.number} · {stageEn.title}
                </h2>
                <BiText
                  label="Stage number"
                  value={{ en: stageEn.number, vi: stageVi.number }}
                  onChange={(v) => setStageField(stageEn.id, "number", v)}
                />
                <BiText
                  label="Stage title"
                  value={{ en: stageEn.title, vi: stageVi.title }}
                  onChange={(v) => setStageField(stageEn.id, "title", v)}
                />
                <BiText
                  label="Summary"
                  multiline
                  value={{ en: stageEn.summary, vi: stageVi.summary }}
                  onChange={(v) => setStageField(stageEn.id, "summary", v)}
                />
                <BiText
                  label="Key output / focus"
                  multiline
                  value={{ en: stageEn.focus, vi: stageVi.focus }}
                  onChange={(v) => setStageField(stageEn.id, "focus", v)}
                />
                <BiText
                  label="Commercial rationale"
                  multiline
                  value={{
                    en: stageEn.commercialValue,
                    vi: stageVi.commercialValue,
                  }}
                  onChange={(v) =>
                    setStageField(stageEn.id, "commercialValue", v)
                  }
                />
              </section>
            );
          })}

          <section className="a-card a-section">
            <h2>Engagement Models</h2>
            <p className="a-sub">
              The three collaboration models and transparent scoping note.
            </p>
            <BiText
              label="Engagement eyebrow"
              value={{
                en: text.en.method.engagements.eyebrow,
                vi: text.vi.method.engagements.eyebrow,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  engagements: { ...cur.engagements, eyebrow: v[l] },
                }))
              }
            />
            <BiText
              label="Engagement title"
              value={{
                en: text.en.method.engagements.title,
                vi: text.vi.method.engagements.title,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  engagements: { ...cur.engagements, title: v[l] },
                }))
              }
            />
            <BiText
              label="Engagement introduction"
              multiline
              value={{
                en: text.en.method.engagements.intro,
                vi: text.vi.method.engagements.intro,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  engagements: { ...cur.engagements, intro: v[l] },
                }))
              }
            />
            <BiText
              label="Best-suited label"
              value={{
                en: text.en.method.engagements.bestForLabel,
                vi: text.vi.method.engagements.bestForLabel,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  engagements: { ...cur.engagements, bestForLabel: v[l] },
                }))
              }
            />
            <BiText
              label="Commercial scoping note"
              multiline
              value={{
                en: text.en.method.engagements.commercialNote,
                vi: text.vi.method.engagements.commercialNote,
              }}
              onChange={(v) =>
                patchSection("method", (cur, l) => ({
                  ...cur,
                  engagements: { ...cur.engagements, commercialNote: v[l] },
                }))
              }
            />
          </section>

          {text.en.method.engagements.items.map((modelEn, idx) => {
            const modelVi = text.vi.method.engagements.items[idx]!;
            return (
              <section className="a-card a-section" key={modelEn.id}>
                <h2>
                  Model {modelEn.number} · {modelEn.title}
                </h2>
                <BiText
                  label="Model letter"
                  value={{ en: modelEn.number, vi: modelVi.number }}
                  onChange={(v) => setEngagementField(modelEn.id, "number", v)}
                />
                <BiText
                  label="Model title"
                  value={{ en: modelEn.title, vi: modelVi.title }}
                  onChange={(v) => setEngagementField(modelEn.id, "title", v)}
                />
                <BiText
                  label="Summary"
                  multiline
                  value={{ en: modelEn.summary, vi: modelVi.summary }}
                  onChange={(v) => setEngagementField(modelEn.id, "summary", v)}
                />
                <BiText
                  label="Best suited when"
                  multiline
                  value={{ en: modelEn.bestFor, vi: modelVi.bestFor }}
                  onChange={(v) => setEngagementField(modelEn.id, "bestFor", v)}
                />
                <BiList
                  label="How it works"
                  max={8}
                  multiline
                  value={{ en: modelEn.howItWorks, vi: modelVi.howItWorks }}
                  onChange={(v) =>
                    setEngagementField(modelEn.id, "howItWorks", v)
                  }
                />
              </section>
            );
          })}
        </>
      ) : null}

      {/* ==================== 05 · THE CONVERSATION ==================== */}
      {tab === "conversation" ? (
        <>
          <section className="a-card">
            <h2>05 · The Conversation — Inquiry Framing &amp; Channels</h2>
            <p className="a-sub">
              Direct contact destinations (Email, GitHub, LinkedIn) are owned
              centrally in{" "}
              <Link href="/admin/museum?room=the-maker">
                Museum Content → The Maker
              </Link>{" "}
              so Museum and Studio always stay synchronized.
            </p>
            <div className="a-notice" style={{ marginBottom: 14 }}>
              Active shared contact links — Email: <b>{contact.email}</b> ·
              GitHub: <b>{contact.github}</b> · LinkedIn:{" "}
              <b>{contact.linkedin}</b>
            </div>
            <BiText
              label="Section eyebrow"
              value={{
                en: text.en.conversation.eyebrow,
                vi: text.vi.conversation.eyebrow,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  eyebrow: v[l],
                }))
              }
            />
            <BiText
              label="Section title"
              value={{
                en: text.en.conversation.title,
                vi: text.vi.conversation.title,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  title: v[l],
                }))
              }
            />
            <BiText
              label="Section introduction"
              multiline
              value={{
                en: text.en.conversation.intro,
                vi: text.vi.conversation.intro,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  intro: v[l],
                }))
              }
            />
            <BiText
              label="Architectural plate caption"
              value={{
                en: text.en.conversation.plateCaption,
                vi: text.vi.conversation.plateCaption,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  plateCaption: v[l],
                }))
              }
            />
            <BiText
              label="Channels heading"
              value={{
                en: text.en.conversation.channelsHeading,
                vi: text.vi.conversation.channelsHeading,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  channelsHeading: v[l],
                }))
              }
            />
            <BiText
              label="Direct email label"
              value={{
                en: text.en.conversation.directEmailLabel,
                vi: text.vi.conversation.directEmailLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  directEmailLabel: v[l],
                }))
              }
            />
            <BiText
              label="GitHub link label"
              value={{
                en: text.en.conversation.githubLabel,
                vi: text.vi.conversation.githubLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  githubLabel: v[l],
                }))
              }
            />
            <BiText
              label="LinkedIn link label"
              value={{
                en: text.en.conversation.linkedinLabel,
                vi: text.vi.conversation.linkedinLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  linkedinLabel: v[l],
                }))
              }
            />
          </section>

          <section className="a-card a-section">
            <h2>What Helps Start a Productive Conversation</h2>
            <BiText
              label="Checklist heading"
              value={{
                en: text.en.conversation.shareHeading,
                vi: text.vi.conversation.shareHeading,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  shareHeading: v[l],
                }))
              }
            />
            <div className="a-list">
              {text.en.conversation.shareItems.map((itemEn, idx) => {
                const itemVi = text.vi.conversation.shareItems[idx] ?? {
                  title: "",
                  detail: "",
                };
                return (
                  <div className="a-group" key={idx}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <b>Prompt {idx + 1}</b>
                      <div className="a-row-tools">
                        <button
                          type="button"
                          className="a-btn ghost small"
                          disabled={idx === 0}
                          onClick={() =>
                            patchSection("conversation", (cur) => ({
                              ...cur,
                              shareItems: move(cur.shareItems, idx, idx - 1),
                            }))
                          }
                          aria-label={`Move prompt ${idx + 1} up`}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="a-btn ghost small"
                          disabled={
                            idx === text.en.conversation.shareItems.length - 1
                          }
                          onClick={() =>
                            patchSection("conversation", (cur) => ({
                              ...cur,
                              shareItems: move(cur.shareItems, idx, idx + 1),
                            }))
                          }
                          aria-label={`Move prompt ${idx + 1} down`}
                        >
                          ↓
                        </button>
                        {text.en.conversation.shareItems.length > 1 ? (
                          <button
                            type="button"
                            className="a-btn ghost small"
                            onClick={() =>
                              patchSection("conversation", (cur) => ({
                                ...cur,
                                shareItems: cur.shareItems.filter(
                                  (_, j) => j !== idx,
                                ),
                              }))
                            }
                            aria-label={`Remove prompt ${idx + 1}`}
                          >
                            ✕
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <BiText
                      label="Title"
                      value={{ en: itemEn.title, vi: itemVi.title }}
                      onChange={(v) =>
                        patchSection("conversation", (cur, l) => ({
                          ...cur,
                          shareItems: cur.shareItems.map((row, j) =>
                            j === idx ? { ...row, title: v[l] } : row,
                          ),
                        }))
                      }
                    />
                    <BiText
                      label="Detail"
                      multiline
                      value={{ en: itemEn.detail, vi: itemVi.detail }}
                      onChange={(v) =>
                        patchSection("conversation", (cur, l) => ({
                          ...cur,
                          shareItems: cur.shareItems.map((row, j) =>
                            j === idx ? { ...row, detail: v[l] } : row,
                          ),
                        }))
                      }
                    />
                  </div>
                );
              })}
            </div>
            {text.en.conversation.shareItems.length < 8 ? (
              <div style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="a-btn small"
                  onClick={() =>
                    patchSection("conversation", (cur) => ({
                      ...cur,
                      shareItems: [
                        ...cur.shareItems,
                        { title: "", detail: "" },
                      ],
                    }))
                  }
                >
                  + Add conversation prompt
                </button>
              </div>
            ) : null}
          </section>

          <section className="a-card a-section">
            <h2>Email Draft Composer Copy &amp; Disclosure</h2>
            <p className="a-sub">
              The inquiry composer prepares a local mailto: draft and never
              submits or stores inquiries on any server. Keep the disclosure
              clear and accurate.
            </p>
            <BiText
              label="Composer heading"
              value={{
                en: text.en.conversation.composer.heading,
                vi: text.vi.conversation.composer.heading,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, heading: v[l] },
                }))
              }
            />
            <BiText
              label="Composer introduction"
              multiline
              value={{
                en: text.en.conversation.composer.intro,
                vi: text.vi.conversation.composer.intro,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, intro: v[l] },
                }))
              }
            />
            <BiText
              label="Focus-area field label"
              value={{
                en: text.en.conversation.composer.topicLabel,
                vi: text.vi.conversation.composer.topicLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, topicLabel: v[l] },
                }))
              }
            />
            <BiText
              label="Default focus option"
              value={{
                en: text.en.conversation.composer.topicDefault,
                vi: text.vi.conversation.composer.topicDefault,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, topicDefault: v[l] },
                }))
              }
            />
            <BiText
              label="Collaboration-model field label"
              value={{
                en: text.en.conversation.composer.modelLabel,
                vi: text.vi.conversation.composer.modelLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, modelLabel: v[l] },
                }))
              }
            />
            <BiText
              label="Default collaboration-model option"
              value={{
                en: text.en.conversation.composer.modelAny,
                vi: text.vi.conversation.composer.modelAny,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, modelAny: v[l] },
                }))
              }
            />
            <BiText
              label="Context field label"
              value={{
                en: text.en.conversation.composer.contextLabel,
                vi: text.vi.conversation.composer.contextLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, contextLabel: v[l] },
                }))
              }
            />
            <BiText
              label="Context placeholder"
              multiline
              value={{
                en: text.en.conversation.composer.contextPlaceholder,
                vi: text.vi.conversation.composer.contextPlaceholder,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, contextPlaceholder: v[l] },
                }))
              }
            />
            <BiText
              label="Constraints field label"
              value={{
                en: text.en.conversation.composer.constraintsLabel,
                vi: text.vi.conversation.composer.constraintsLabel,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, constraintsLabel: v[l] },
                }))
              }
            />
            <BiText
              label="Constraints placeholder"
              multiline
              value={{
                en: text.en.conversation.composer.constraintsPlaceholder,
                vi: text.vi.conversation.composer.constraintsPlaceholder,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, constraintsPlaceholder: v[l] },
                }))
              }
            />
            <BiText
              label="Open draft button label"
              value={{
                en: text.en.conversation.composer.openDraftCta,
                vi: text.vi.conversation.composer.openDraftCta,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, openDraftCta: v[l] },
                }))
              }
            />
            <BiText
              label="Copy email button label"
              value={{
                en: text.en.conversation.composer.copyEmailCta,
                vi: text.vi.conversation.composer.copyEmailCta,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, copyEmailCta: v[l] },
                }))
              }
            />
            <BiText
              label="Pre-selected focus banner prefix"
              value={{
                en: text.en.conversation.composer.prefilledFromNote,
                vi: text.vi.conversation.composer.prefilledFromNote,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, prefilledFromNote: v[l] },
                }))
              }
            />
            <BiText
              label="Reference case-study line prefix"
              value={{
                en: text.en.conversation.composer.referenceProjectPrefix,
                vi: text.vi.conversation.composer.referenceProjectPrefix,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, referenceProjectPrefix: v[l] },
                }))
              }
            />
            <BiText
              label="Email subject prefix"
              value={{
                en: text.en.conversation.composer.draftSubjectPrefix,
                vi: text.vi.conversation.composer.draftSubjectPrefix,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, draftSubjectPrefix: v[l] },
                }))
              }
            />
            <BiText
              label="No-server-submission disclosure"
              multiline
              value={{
                en: text.en.conversation.composer.disclosure,
                vi: text.vi.conversation.composer.disclosure,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, disclosure: v[l] },
                }))
              }
            />
            <BiText
              label="No-JavaScript fallback note"
              multiline
              value={{
                en: text.en.conversation.composer.noJsNote,
                vi: text.vi.conversation.composer.noJsNote,
              }}
              onChange={(v) =>
                patchSection("conversation", (cur, l) => ({
                  ...cur,
                  composer: { ...cur.composer, noJsNote: v[l] },
                }))
              }
            />
          </section>
        </>
      ) : null}

      {/* ==================== SETTINGS & SEO ==================== */}
      {tab === "settings" ? (
        <>
          <section className="a-card">
            <h2>SEO &amp; Social Metadata</h2>
            <p className="a-sub">
              Shared by both Immersive Studio (/[locale]/studio) and Editorial
              Studio (/[locale]/work-with-me).
            </p>
            <BiText
              label="Page title"
              value={{ en: text.en.meta.title, vi: text.vi.meta.title }}
              onChange={(v) =>
                patchSection("meta", (cur, l) => ({ ...cur, title: v[l] }))
              }
            />
            <BiText
              label="Meta description"
              multiline
              value={{
                en: text.en.meta.description,
                vi: text.vi.meta.description,
              }}
              onChange={(v) =>
                patchSection("meta", (cur, l) => ({
                  ...cur,
                  description: v[l],
                }))
              }
            />
            <BiText
              label="OpenGraph artwork description"
              multiline
              value={{ en: text.en.meta.ogAlt, vi: text.vi.meta.ogAlt }}
              onChange={(v) =>
                patchSection("meta", (cur, l) => ({ ...cur, ogAlt: v[l] }))
              }
            />
          </section>

          <section className="a-card a-section">
            <h2>Commercial Chrome &amp; Colophon Labels</h2>
            <p className="a-sub">
              Visible commercial labels in the Studio header and footer. System
              accessibility labels, 3D scene geometry, lighting, and camera
              anchors remain fixed in code.
            </p>
            <BiText
              label="Current location label"
              value={{
                en: text.en.chrome.currentLocationLabel,
                vi: text.vi.chrome.currentLocationLabel,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  currentLocationLabel: v[l],
                }))
              }
            />
            <BiText
              label="Header primary CTA"
              value={{
                en: text.en.chrome.primaryCta,
                vi: text.vi.chrome.primaryCta,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  primaryCta: v[l],
                }))
              }
            />
            <BiText
              label="Footer chapter title"
              value={{
                en: text.en.chrome.footerChapter,
                vi: text.vi.chrome.footerChapter,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  footerChapter: v[l],
                }))
              }
            />
            <BiText
              label="Footer positioning note"
              value={{
                en: text.en.chrome.footerNote,
                vi: text.vi.chrome.footerNote,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  footerNote: v[l],
                }))
              }
            />
            <BiText
              label="Solutions nav label"
              value={{
                en: text.en.chrome.sections.solutions,
                vi: text.vi.chrome.sections.solutions,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  sections: { ...cur.sections, solutions: v[l] },
                }))
              }
            />
            <BiText
              label="Evidence nav label"
              value={{
                en: text.en.chrome.sections.evidence,
                vi: text.vi.chrome.sections.evidence,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  sections: { ...cur.sections, evidence: v[l] },
                }))
              }
            />
            <BiText
              label="Method nav label"
              value={{
                en: text.en.chrome.sections.method,
                vi: text.vi.chrome.sections.method,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  sections: { ...cur.sections, method: v[l] },
                }))
              }
            />
            <BiText
              label="Conversation nav label"
              value={{
                en: text.en.chrome.sections.conversation,
                vi: text.vi.chrome.sections.conversation,
              }}
              onChange={(v) =>
                patchSection("chrome", (cur, l) => ({
                  ...cur,
                  sections: { ...cur.sections, conversation: v[l] },
                }))
              }
            />
          </section>
        </>
      ) : null}

      <PublishBar
        itemId={itemId}
        versions={versions}
        status={status}
        dirty={dirty}
        payloads={() => ({
          en: { ...initial.en, shared, text: text.en },
          vi: { ...initial.vi, shared, text: text.vi },
        })}
        previewHref="/admin/preview/en/work-with-me"
        canRevert={status === "changed"}
        extra={
          <span className="a-hint">
            Publishes EN &amp; VI atomically to both Immersive and Editorial
            Studio.
          </span>
        }
      />
    </>
  );
}
