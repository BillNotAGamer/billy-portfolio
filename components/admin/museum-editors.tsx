"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProfilePayload, SignaturePayload } from "@/lib/cms/payloads";
import {
  BiAuto,
  BiList,
  BiText,
  Field,
  StatusBadge,
  type Pair,
} from "./fields";
import { AssetThumb, MediaPicker, type AssetOption } from "./media-picker";
import { MediaUpload } from "./media-upload";
import { PublishBar } from "./publish-bar";

type ProfileText = ProfilePayload["text"];
type Room = "light-court" | "threshold" | "the-maker" | "archive";

/** An optional text: left empty in both languages, it is not stored at all. */
function OptionalText({
  label,
  hint,
  multiline,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  multiline?: boolean;
  value: Pair<string | undefined>;
  onChange: (v: Pair<string | undefined>) => void;
}) {
  return (
    <BiText
      label={label}
      hint={hint}
      multiline={multiline}
      value={{ en: value.en ?? "", vi: value.vi ?? "" }}
      onChange={(v) =>
        onChange(
          !v.en.trim() && !v.vi.trim() ? { en: undefined, vi: undefined } : v,
        )
      }
    />
  );
}

/**
 * Light Court, Threshold, The Maker and the Archive introduction: one profile, saved and published
 * together. The architecture and visual identity stay in code; only words, links and the portrait
 * are editable here.
 */
export function ProfileEditor({
  itemId,
  initial,
  versions,
  status,
  room,
  assets,
}: {
  itemId: string;
  initial: Pair<ProfilePayload>;
  versions: { en: number; vi: number };
  status: string;
  room: Room;
  assets: AssetOption[];
}) {
  const [shared, setShared] = useState(initial.en.shared);
  const [text, setText] = useState<Pair<ProfileText>>({
    en: initial.en.text,
    vi: initial.vi.text,
  });
  const [picking, setPicking] = useState(false);
  const dirty =
    JSON.stringify([shared, text]) !==
    JSON.stringify([
      initial.en.shared,
      { en: initial.en.text, vi: initial.vi.text },
    ]);
  const section = <K extends keyof ProfileText>(key: K) => ({
    get: <F extends keyof ProfileText[K]>(f: F) => ({
      en: text.en[key][f],
      vi: text.vi[key][f],
    }),
    set: <F extends keyof ProfileText[K]>(f: F, v: Pair<ProfileText[K][F]>) =>
      setText({
        en: { ...text.en, [key]: { ...text.en[key], [f]: v.en } },
        vi: { ...text.vi, [key]: { ...text.vi[key], [f]: v.vi } },
      }),
  });
  const court = section("lightCourt"),
    threshold = section("threshold"),
    archive = section("archive"),
    maker = section("maker");
  const portrait = shared.portrait
    ? assets.find((a) => a.id === shared.portrait!.assetId)
    : undefined;

  return (
    <>
      {room === "light-court" ? (
        <section className="a-card">
          <h2>The Light Court</h2>
          <p className="a-sub">
            The first words a visitor reads, over the court at golden hour.
          </p>
          <OptionalText
            label="Identity line (optional)"
            hint="Above the title, e.g. Independent Developer & Technical Consultant."
            value={court.get("identity") as Pair<string | undefined>}
            onChange={(v) => court.set("identity", v)}
          />
          <BiText
            label="Title"
            value={court.get("title") as Pair<string>}
            onChange={(v) => court.set("title", v)}
          />
          <BiText
            label="Tagline"
            multiline
            value={court.get("statement") as Pair<string>}
            onChange={(v) => court.set("statement", v)}
          />
          <BiText
            label="Button"
            value={court.get("enterLabel") as Pair<string>}
            onChange={(v) => court.set("enterLabel", v)}
          />
        </section>
      ) : null}
      {room === "threshold" ? (
        <section className="a-card">
          <h2>The Threshold</h2>
          <p className="a-sub">The passage from daylight into the museum.</p>
          <BiText
            label="Title"
            value={threshold.get("title") as Pair<string>}
            onChange={(v) => threshold.set("title", v)}
          />
          <BiText
            label="Narrative line"
            multiline
            value={threshold.get("line") as Pair<string>}
            onChange={(v) => threshold.set("line", v)}
          />
        </section>
      ) : null}
      {room === "archive" ? (
        <section className="a-card">
          <h2>The Archive</h2>
          <p className="a-sub">
            The readable collection below the museum (every published project).
          </p>
          <BiText
            label="Title"
            value={archive.get("title") as Pair<string>}
            onChange={(v) => archive.set("title", v)}
          />
          <BiText
            label="Introduction"
            multiline
            value={archive.get("intro") as Pair<string>}
            onChange={(v) => archive.set("intro", v)}
          />
        </section>
      ) : null}
      {room === "the-maker" ? (
        <div className="a-grid cols-2">
          <section className="a-card">
            <h2>Portrait</h2>
            <p className="a-sub">
              Shown whole inside the golden frame, under the five spotlights.
              Never cropped or retouched.
            </p>
            {portrait ? (
              <div
                className="a-grid"
                style={{
                  gridTemplateColumns: "140px 1fr",
                  alignItems: "center",
                }}
              >
                <div className="a-thumb" style={{ cursor: "default" }}>
                  <AssetThumb asset={portrait} width={320} />
                </div>
                <div>
                  <b>{portrait.label}</b>
                  <p className="a-hint">
                    {portrait.width}×{portrait.height} ·{" "}
                    <StatusBadge status={portrait.state} />
                  </p>
                  {portrait.state !== "validated" ? (
                    <p className="a-notice warn" style={{ marginTop: 8 }}>
                      Approve this image in the{" "}
                      <Link href="/admin/media">Media Library</Link> before
                      publishing.
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="a-notice">
                No portrait: the frame shows the neutral canvas.
              </p>
            )}
            <div className="a-actions" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="a-btn"
                onClick={() => setPicking(!picking)}
              >
                {picking ? "Close" : "Replace portrait…"}
              </button>
              {portrait ? (
                <button
                  type="button"
                  className="a-btn ghost"
                  onClick={() => setShared({ ...shared, portrait: null })}
                >
                  Remove from the frame
                </button>
              ) : null}
            </div>
            {picking ? (
              <div className="a-grid" style={{ marginTop: 14 }}>
                <MediaPicker
                  assets={assets}
                  selected={shared.portrait?.assetId ?? null}
                  filter={(a) => a.classification === "owner-identity"}
                  onSelect={(assetId) => {
                    setShared({ ...shared, portrait: { assetId } });
                    setPicking(false);
                  }}
                />
                <details>
                  <summary className="a-label" style={{ cursor: "pointer" }}>
                    Upload a new portrait
                  </summary>
                  <div style={{ marginTop: 10 }}>
                    <MediaUpload fixedClassification="owner-identity" />
                  </div>
                </details>
              </div>
            ) : null}
            <hr className="a-divider" />
            <BiText
              label="Portrait description (alternative text)"
              multiline
              value={maker.get("portraitAlt") as Pair<string>}
              onChange={(v) => maker.set("portraitAlt", v)}
            />
          </section>
          <section className="a-card">
            <h2>The Maker</h2>
            <p className="a-sub">
              Biography, capabilities, philosophy and contact beside the
              portrait.
            </p>
            <BiText
              label="Name"
              value={maker.get("name") as Pair<string>}
              onChange={(v) => maker.set("name", v)}
            />
            <BiText
              label="Professional positioning"
              value={maker.get("positioning") as Pair<string>}
              onChange={(v) => maker.set("positioning", v)}
            />
            <OptionalText
              label="Statement (optional)"
              hint="One or two sentences beside the portrait."
              multiline
              value={maker.get("statement") as Pair<string | undefined>}
              onChange={(v) => maker.set("statement", v)}
            />
            <BiText
              label="Biography"
              multiline
              value={maker.get("biography") as Pair<string>}
              onChange={(v) => maker.set("biography", v)}
            />
            <BiText
              label="Capabilities"
              multiline
              value={maker.get("capabilities") as Pair<string>}
              onChange={(v) => maker.set("capabilities", v)}
            />
            {text.en.maker.capabilityList?.length ? (
              <>
                <BiAuto
                  label="Named capabilities"
                  value={
                    maker.get("capabilityList") as Pair<
                      NonNullable<ProfileText["maker"]["capabilityList"]>
                    >
                  }
                  onChange={(v) =>
                    maker.set(
                      "capabilityList",
                      v as Pair<ProfileText["maker"]["capabilityList"]>,
                    )
                  }
                />
                <button
                  type="button"
                  className="a-btn small ghost"
                  onClick={() =>
                    maker.set("capabilityList", {
                      en: undefined,
                      vi: undefined,
                    })
                  }
                >
                  Remove the named capabilities
                </button>
              </>
            ) : (
              <button
                type="button"
                className="a-btn small"
                onClick={() =>
                  maker.set("capabilityList", {
                    en: [{ title: "", body: "" }],
                    vi: [{ title: "", body: "" }],
                  })
                }
              >
                + Add named capabilities
              </button>
            )}
            <BiText
              label="Philosophy"
              multiline
              value={maker.get("philosophy") as Pair<string>}
              onChange={(v) => maker.set("philosophy", v)}
            />
            <BiList
              label="Principles"
              value={maker.get("principles") as Pair<string[]>}
              onChange={(v) => maker.set("principles", v)}
              max={8}
            />
            <BiText
              label="Invitation"
              multiline
              value={maker.get("contactTitle") as Pair<string>}
              onChange={(v) => maker.set("contactTitle", v)}
            />
            <BiText
              label="Contact button"
              value={maker.get("contactLabel") as Pair<string>}
              onChange={(v) => maker.set("contactLabel", v)}
            />
            <hr className="a-divider" />
            <h3>Contact links</h3>
            {(["email", "github", "linkedin"] as const).map((k) => (
              <Field
                key={k}
                label={
                  k === "email"
                    ? "E-mail address"
                    : k === "github"
                      ? "GitHub (https)"
                      : "LinkedIn (https)"
                }
              >
                {(id) => (
                  <input
                    id={id}
                    className="a-input"
                    type={k === "email" ? "email" : "url"}
                    value={shared.contact[k]}
                    onChange={(e) =>
                      setShared({
                        ...shared,
                        contact: {
                          ...shared.contact,
                          [k]: e.target.value.trim(),
                        },
                      })
                    }
                  />
                )}
              </Field>
            ))}
          </section>
        </div>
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
        previewHref="/admin/preview/en"
        canRevert
        extra={
          <span className="a-hint">
            Saves the Light Court, Threshold, Maker and Archive texts together.
          </span>
        }
      />
    </>
  );
}

/** The Grand Hall: the three signature works' titles, interpretations and projects. */
export function SignatureEditor({
  itemId,
  initial,
  versions,
  status,
  slots: initialSlots,
  works,
}: {
  itemId: string;
  initial: Pair<SignaturePayload>;
  versions: { en: number; vi: number };
  status: string;
  slots: Record<string, string>;
  works: { id: string; title: string; status: string }[];
}) {
  const [text, setText] = useState<Pair<SignaturePayload["text"]>>({
    en: initial.en.text,
    vi: initial.vi.text,
  });
  const [slots, setSlots] =
    useState<Record<string, string | null>>(initialSlots);
  const dirty =
    JSON.stringify([text, slots]) !==
    JSON.stringify([
      { en: initial.en.text, vi: initial.vi.text },
      initialSlots,
    ]);
  const set = (
    key: "title" | "intro" | "projectLabel" | "connectionLabel" | "disclaimer",
    v: Pair<string>,
  ) =>
    setText({
      en: { ...text.en, [key]: v.en },
      vi: { ...text.vi, [key]: v.vi },
    });
  const setWork = (
    slot: "exhibit-a" | "exhibit-b" | "exhibit-c",
    key: "title" | "interpretation" | "connection",
    v: Pair<string>,
  ) =>
    setText({
      en: {
        ...text.en,
        works: {
          ...text.en.works,
          [slot]: { ...text.en.works[slot], [key]: v.en },
        },
      },
      vi: {
        ...text.vi,
        works: {
          ...text.vi.works,
          [slot]: { ...text.vi.works[slot], [key]: v.vi },
        },
      },
    });
  return (
    <>
      <section className="a-card">
        <h2>The Grand Hall</h2>
        <p className="a-sub">
          The sculptures are permanent and source-controlled; their titles,
          interpretations and projects are editorial.
        </p>
        <BiText
          label="Title"
          value={{ en: text.en.title, vi: text.vi.title }}
          onChange={(v) => set("title", v)}
        />
        <BiText
          label="Introduction"
          multiline
          value={{ en: text.en.intro, vi: text.vi.intro }}
          onChange={(v) => set("intro", v)}
        />
        <BiText
          label="Project label"
          value={{ en: text.en.projectLabel, vi: text.vi.projectLabel }}
          onChange={(v) => set("projectLabel", v)}
        />
        <BiText
          label="Connection heading"
          value={{ en: text.en.connectionLabel, vi: text.vi.connectionLabel }}
          onChange={(v) => set("connectionLabel", v)}
        />
        <BiText
          label="Disclaimer"
          multiline
          value={{ en: text.en.disclaimer, vi: text.vi.disclaimer }}
          onChange={(v) => set("disclaimer", v)}
        />
      </section>
      {(["exhibit-a", "exhibit-b", "exhibit-c"] as const).map((slot) => (
        <section className="a-card a-section" key={slot}>
          <h2>Exhibit {slot.slice(-1).toUpperCase()}</h2>
          <Field
            label="Associated project"
            hint="The case study this sculpture interprets. It must be published in both languages."
          >
            {(id, d) => (
              <select
                id={id}
                aria-describedby={d}
                className="a-select"
                value={slots[slot] ?? ""}
                onChange={(e) =>
                  setSlots({ ...slots, [slot]: e.target.value || null })
                }
              >
                {works.map((w) => (
                  <option
                    key={w.id}
                    value={w.id}
                    disabled={Object.entries(slots).some(
                      ([s, t]) => s !== slot && t === w.id,
                    )}
                  >
                    {w.title}{" "}
                    {["published", "changed"].includes(w.status)
                      ? ""
                      : "(not published)"}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <BiText
            label="Artwork title"
            value={{
              en: text.en.works[slot].title,
              vi: text.vi.works[slot].title,
            }}
            onChange={(v) => setWork(slot, "title", v)}
          />
          <BiText
            label="Interpretation"
            multiline
            value={{
              en: text.en.works[slot].interpretation,
              vi: text.vi.works[slot].interpretation,
            }}
            onChange={(v) => setWork(slot, "interpretation", v)}
          />
          <BiText
            label="The work and the software"
            multiline
            value={{
              en: text.en.works[slot].connection,
              vi: text.vi.works[slot].connection,
            }}
            onChange={(v) => setWork(slot, "connection", v)}
          />
        </section>
      ))}
      <PublishBar
        itemId={itemId}
        versions={versions}
        status={status}
        dirty={dirty}
        payloads={() => ({
          en: { ...initial.en, text: text.en },
          vi: { ...initial.vi, text: text.vi },
        })}
        slots={slots}
        previewHref="/admin/preview/en"
        canRevert
      />
    </>
  );
}
