"use client";

import { useMemo, useState } from "react";
import { BAY_SLOTS, type GalleryPayload } from "@/lib/cms/payloads";
import { previewMediaUrl } from "@/lib/cms/view";
import { BiText, StatusBadge, type Pair } from "./fields";
import { PublishBar } from "./publish-bar";

export type CuratorWork = {
  id: string;
  slug: string;
  title: string;
  status: string;
  archived: boolean;
  image:
    | { kind: "illustration"; label: string }
    | { kind: "asset"; assetId: string; width: number }
    | null;
};
type Bay = (typeof BAY_SLOTS)[number];
const label = (bay: string) => `Bay ${bay.slice(-2)}`;

function Picture({ work }: { work: CuratorWork }) {
  if (work.image?.kind === "asset") {
    const src = previewMediaUrl(
      work.image.assetId,
      Math.min(320, work.image.width),
    );
    // eslint-disable-next-line @next/next/no-img-element -- authenticated preview, never optimised
    return <img src={src} alt="" />;
  }
  return (
    <div className="a-plate" aria-hidden="true">
      <span>
        {work.image?.kind === "illustration" ? "Conceptual" : "No image"}
      </span>
    </div>
  );
}

/**
 * The Gallery Wing as it is built: eight bays, odd ones on the left, walking from the Grand Hall to
 * The Maker. Changes stay in the draft until published; one save applies every move at once.
 */
export function GalleryCurator({
  itemId,
  initialSlots,
  initialText,
  versions,
  status,
  works,
}: {
  itemId: string;
  initialSlots: Record<string, string>;
  initialText: Pair<GalleryPayload>;
  versions: { en: number; vi: number };
  status: string;
  works: CuratorWork[];
}) {
  const [slots, setSlots] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(BAY_SLOTS.map((b) => [b, initialSlots[b] ?? null])),
  );
  const [text, setText] = useState<Pair<GalleryPayload["text"]>>({
    en: initialText.en.text,
    vi: initialText.vi.text,
  });
  const [over, setOver] = useState<string | null>(null);
  const byId = useMemo(() => new Map(works.map((w) => [w.id, w])), [works]);
  const initial = JSON.stringify([
    Object.fromEntries(BAY_SLOTS.map((b) => [b, initialSlots[b] ?? null])),
    initialText.en.text,
    initialText.vi.text,
  ]);
  const dirty = JSON.stringify([slots, text.en, text.vi]) !== initial;
  const bayOf = (workId: string) =>
    BAY_SLOTS.find((b) => slots[b] === workId) ?? null;
  const eligible = works.filter((w) => !w.archived);
  const unplaced = eligible.filter((w) => !bayOf(w.id));

  /** Puts a work in a bay; whatever hung there moves to the work's previous bay (or leaves). */
  function place(bay: Bay, workId: string | null) {
    setSlots((s) => {
      const next = { ...s };
      const from = workId ? BAY_SLOTS.find((b) => s[b] === workId) : undefined;
      const displaced = s[bay];
      next[bay] = workId;
      if (from && from !== bay) next[from] = displaced ?? null;
      return next;
    });
  }

  const unpublishedPlaced = BAY_SLOTS.filter((b) => {
    const w = slots[b] ? byId.get(slots[b]!) : null;
    return w && !["published", "changed"].includes(w.status);
  });

  return (
    <>
      <div className="a-grid cols-2">
        <section className="a-card" style={{ gridColumn: "1 / -1" }}>
          <h2>The corridor</h2>
          <p className="a-sub">
            Drag a work onto another bay to swap them, or use each bay’s menu.
            Empty bays show “Reserved for a future work”.
          </p>
          {unpublishedPlaced.length ? (
            <p className="a-notice warn" style={{ marginBottom: 12 }}>
              {unpublishedPlaced.map(label).join(", ")}{" "}
              {unpublishedPlaced.length === 1
                ? "holds a project that is"
                : "hold projects that are"}{" "}
              not published. Publish{" "}
              {unpublishedPlaced.length === 1 ? "it" : "them"} first, or the
              Gallery Wing cannot be published.
            </p>
          ) : null}
          <div className="a-corridor">
            <div className="a-corridor-end">From the Grand Hall</div>
            <div
              className="a-axis"
              aria-hidden="true"
              style={{ gridRow: "2 / span 4" }}
            >
              <span className="top">Walking direction ↓</span>
            </div>
            {BAY_SLOTS.map((bay, i) => {
              const work = slots[bay] ? byId.get(slots[bay]!) : undefined;
              const row = Math.floor(i / 2) + 2;
              return (
                <section
                  key={bay}
                  className={`a-bay ${i % 2 === 0 ? "left" : "right"}${work ? "" : "empty"}${over === bay ? "over" : ""}`}
                  style={{ gridRow: row }}
                  aria-label={`${label(bay)}, ${i % 2 === 0 ? "left" : "right"} wall`}
                  data-bay={bay}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(bay);
                  }}
                  onDragLeave={() => setOver(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(null);
                    const id = e.dataTransfer.getData("text/x-billy-work");
                    if (id) place(bay, id);
                  }}
                >
                  <header>
                    <b>{label(bay)}</b>
                    <span className="a-hint">
                      {i % 2 === 0 ? "Left" : "Right"}
                    </span>
                  </header>
                  {work ? (
                    <div
                      className="a-work"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/x-billy-work", work.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                    >
                      <Picture work={work} />
                      <div>
                        <strong>{work.title}</strong>
                        <StatusBadge status={work.status} />
                      </div>
                    </div>
                  ) : (
                    <p className="a-hint">Reserved for a future work</p>
                  )}
                  <div className="a-tools">
                    <select
                      className="a-select"
                      aria-label={
                        work
                          ? `Replace the work in ${label(bay)}`
                          : `Assign a work to ${label(bay)}`
                      }
                      value=""
                      onChange={(e) =>
                        e.target.value && place(bay, e.target.value)
                      }
                    >
                      <option value="">
                        {work ? "Replace with…" : "Assign a project…"}
                      </option>
                      {eligible
                        .filter((w) => w.id !== work?.id)
                        .map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.title}
                            {bayOf(w.id)
                              ? ` (swap with ${label(bayOf(w.id)!)})`
                              : ""}
                          </option>
                        ))}
                    </select>
                    {work ? (
                      <>
                        <select
                          className="a-select"
                          aria-label={`Move the work in ${label(bay)}`}
                          value=""
                          onChange={(e) =>
                            e.target.value &&
                            place(e.target.value as Bay, work.id)
                          }
                        >
                          <option value="">Move to…</option>
                          {BAY_SLOTS.filter((b) => b !== bay).map((b) => (
                            <option key={b} value={b}>
                              {label(b)}
                              {slots[b] ? " (swap)" : ""}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="a-btn small ghost"
                          onClick={() =>
                            setSlots((s) => ({ ...s, [bay]: null }))
                          }
                        >
                          Remove
                        </button>
                      </>
                    ) : null}
                  </div>
                </section>
              );
            })}
            <div className="a-corridor-end" style={{ gridRow: 6 }}>
              The Maker
            </div>
          </div>
        </section>
        <section className="a-card">
          <h2>Archive only</h2>
          <p className="a-sub">
            Projects not hanging in a bay. Published ones remain in the Archive.
            Drag one onto a bay.
          </p>
          {unplaced.length ? (
            <ul className="a-audit">
              {unplaced.map((w) => (
                <li
                  key={w.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/x-billy-work", w.id)
                  }
                  style={{ cursor: "grab" }}
                >
                  <StatusBadge status={w.status} />
                  <span>{w.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-hint">Every project hangs in a bay.</p>
          )}
        </section>
        <section className="a-card">
          <h2>Gallery Wing introduction</h2>
          <p className="a-sub">The words beside the corridor index.</p>
          <BiText
            label="Heading"
            value={{ en: text.en.heading, vi: text.vi.heading }}
            onChange={(v) =>
              setText({
                en: { ...text.en, heading: v.en },
                vi: { ...text.vi, heading: v.vi },
              })
            }
          />
          <BiText
            label="Introduction"
            multiline
            value={{ en: text.en.intro, vi: text.vi.intro }}
            onChange={(v) =>
              setText({
                en: { ...text.en, intro: v.en },
                vi: { ...text.vi, intro: v.vi },
              })
            }
          />
        </section>
      </div>
      <PublishBar
        itemId={itemId}
        versions={versions}
        status={status}
        dirty={dirty}
        payloads={() => ({
          en: { ...initialText.en, text: text.en },
          vi: { ...initialText.vi, text: text.vi },
        })}
        slots={slots}
        previewHref="/admin/preview/en#collection"
        canRevert
      />
    </>
  );
}
