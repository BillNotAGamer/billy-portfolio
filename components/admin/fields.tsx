"use client";

import { useId, type ReactNode } from "react";

/**
 * Bilingual form fields. English and Vietnamese sit side by side (stacked on narrow screens); list
 * rows are added, removed and reordered in both languages at once so the translations stay aligned.
 */
export type Pair<T> = { en: T; vi: T };
export type IssueMap = Record<string, string | undefined>;

const LANG = { en: "EN", vi: "VI" } as const;
const singular = (label: string) =>
  label
    .toLowerCase()
    .replace(/ies$/, "y")
    .replace(/(ch|sh|x)es$/, "$1")
    .replace(/s$/, "");
const humanize = (key: string) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

export function Field({
  label,
  hint,
  children,
  error,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: (id: string, describedBy?: string) => ReactNode;
  error?: string;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="a-field">
      <label className="a-label" htmlFor={id}>
        {label}
      </label>
      {children(id, [hintId, errorId].filter(Boolean).join(" ") || undefined)}
      {hint ? (
        <p className="a-hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="a-error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  multiline,
  id,
  describedBy,
  invalid,
  lang,
  placeholder,
  maxLength,
}: {
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  id?: string;
  describedBy?: string;
  invalid?: boolean;
  lang?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return multiline ? (
    <textarea
      id={id}
      className="a-textarea"
      value={value}
      lang={lang}
      rows={Math.min(8, Math.max(2, Math.ceil(value.length / 70)))}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      placeholder={placeholder}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
    />
  ) : (
    <input
      id={id}
      className="a-input"
      value={value}
      lang={lang}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      placeholder={placeholder}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** One text in both languages. */
export function BiText({
  label,
  value,
  onChange,
  multiline,
  hint,
  issues,
  path,
}: {
  label: string;
  value: Pair<string>;
  onChange: (v: Pair<string>) => void;
  multiline?: boolean;
  hint?: string;
  issues?: IssueMap;
  path?: string;
}) {
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <div className="a-bilingual">
        {(["en", "vi"] as const).map((l) => {
          const error = path ? issues?.[`${l}:${path}`] : undefined;
          return (
            <Field
              key={l}
              label={
                <span>
                  <span className="a-lang">{LANG[l]}</span> {label}
                </span>
              }
              error={error}
            >
              {(id, d) => (
                <TextInput
                  id={id}
                  describedBy={d}
                  lang={l}
                  multiline={multiline}
                  value={value[l] ?? ""}
                  invalid={!!error}
                  onChange={(v) => onChange({ ...value, [l]: v })}
                />
              )}
            </Field>
          );
        })}
      </div>
      {hint ? <p className="a-hint">{hint}</p> : null}
    </div>
  );
}

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
}

function RowTools({
  index,
  count,
  onMove,
  onRemove,
  what,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove?: () => void;
  what: string;
}) {
  return (
    <div className="a-row-tools">
      <button
        type="button"
        className="a-btn ghost small"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
        aria-label={`Move ${what} ${index + 1} up`}
      >
        ↑
      </button>
      <button
        type="button"
        className="a-btn ghost small"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        aria-label={`Move ${what} ${index + 1} down`}
      >
        ↓
      </button>
      {onRemove ? (
        <button
          type="button"
          className="a-btn ghost small"
          onClick={onRemove}
          aria-label={`Remove ${what} ${index + 1}`}
        >
          ✕
        </button>
      ) : null}
    </div>
  );
}

/** A list of texts, one row per item, in both languages. */
export function BiList({
  label,
  value,
  onChange,
  multiline,
  hint,
  max = 20,
  fixed,
}: {
  label: string;
  value: Pair<string[]>;
  onChange: (v: Pair<string[]>) => void;
  multiline?: boolean;
  hint?: string;
  max?: number;
  fixed?: boolean;
}) {
  const count = Math.max(value.en.length, value.vi.length);
  const rows = Array.from({ length: count }, (_, i) => i);
  return (
    <fieldset className="a-fieldset a-field">
      <legend className="a-label">
        {label}{" "}
        <small>
          {count} item{count === 1 ? "" : "s"}
        </small>
      </legend>
      <div className="a-list">
        {rows.map((i) => (
          <div className="a-list-row" key={i}>
            <div className="a-bilingual">
              {(["en", "vi"] as const).map((l) => (
                <Field
                  key={l}
                  label={
                    <span>
                      <span className="a-lang">{LANG[l]}</span> {label} {i + 1}
                    </span>
                  }
                >
                  {(id) => (
                    <TextInput
                      id={id}
                      lang={l}
                      multiline={multiline}
                      value={value[l][i] ?? ""}
                      onChange={(v) => {
                        const next = [...value[l]];
                        while (next.length < count) next.push("");
                        next[i] = v;
                        onChange({ ...value, [l]: next });
                      }}
                    />
                  )}
                </Field>
              ))}
            </div>
            {fixed ? null : (
              <RowTools
                what={singular(label)}
                index={i}
                count={count}
                onMove={(to) =>
                  onChange({
                    en: move(value.en, i, to),
                    vi: move(value.vi, i, to),
                  })
                }
                onRemove={() =>
                  onChange({
                    en: value.en.filter((_, j) => j !== i),
                    vi: value.vi.filter((_, j) => j !== i),
                  })
                }
              />
            )}
          </div>
        ))}
      </div>
      {fixed || count >= max ? null : (
        <div>
          <button
            type="button"
            className="a-btn small"
            onClick={() =>
              onChange({ en: [...value.en, ""], vi: [...value.vi, ""] })
            }
          >
            + Add {singular(label)}
          </button>
        </div>
      )}
      {hint ? <p className="a-hint">{hint}</p> : null}
    </fieldset>
  );
}

/** Empties every string of a sample row (the shape of a new list item). */
function blankLike(value: unknown): unknown {
  if (typeof value === "string") return "";
  if (Array.isArray(value)) return value.map(blankLike);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        k === "id" || k === "kind" ? v : blankLike(v),
      ]),
    );
  return value;
}

const LONG =
  /body|intro|caption|alt|summary|statement|biography|capabilities|connection|interpretation|qualifier|disclaimer|introduction|annotation|context|proposition|line|philosophy|contactTitle/i;
const READ_ONLY = new Set(["id", "kind"]);

/**
 * A bilingual editor generated from the shape of the English value: strings become paired text
 * fields, string arrays paired lists, object arrays repeatable groups. Keys named id/kind are fixed.
 */
export function BiAuto({
  label,
  value,
  onChange,
  fixedArrays = [],
  labels = {},
  depth = 0,
}: {
  label: string;
  value: Pair<unknown>;
  onChange: (v: Pair<unknown>) => void;
  fixedArrays?: string[];
  labels?: Record<string, string>;
  depth?: number;
}): ReactNode {
  const { en, vi } = value;
  if (typeof en === "string" || (en === null && typeof vi !== "object"))
    return (
      <BiText
        label={label}
        multiline={LONG.test(label) || String(en ?? "").length > 90}
        value={{ en: String(en ?? ""), vi: String(vi ?? "") }}
        onChange={(v) => onChange(v)}
      />
    );
  if (Array.isArray(en) && en.every((x) => typeof x === "string"))
    return (
      <BiList
        label={label}
        multiline={LONG.test(label)}
        fixed={fixedArrays.includes(label)}
        value={{
          en: en as string[],
          vi: (Array.isArray(vi) ? vi : []) as string[],
        }}
        onChange={(v) => onChange(v)}
      />
    );
  if (Array.isArray(en)) {
    const viList = (Array.isArray(vi) ? vi : []) as unknown[];
    const fixed = fixedArrays.includes(label);
    return (
      <fieldset className="a-fieldset a-field">
        <legend className="a-label">
          {label}{" "}
          <small>
            {en.length} item{en.length === 1 ? "" : "s"}
          </small>
        </legend>
        <div className="a-list">
          {en.map((item, i) => (
            <div key={i} className="a-group">
              <div
                className="a-bay"
                style={{
                  minHeight: 0,
                  border: 0,
                  padding: 0,
                  background: "none",
                }}
              >
                <header>
                  <b>
                    {label.replace(/s$/, "")} {i + 1}
                  </b>
                  {fixed ? null : (
                    <RowTools
                      what={singular(label)}
                      index={i}
                      count={en.length}
                      onMove={(to) =>
                        onChange({
                          en: move(en, i, to),
                          vi: move(viList, i, to),
                        })
                      }
                      onRemove={() =>
                        onChange({
                          en: en.filter((_, j) => j !== i),
                          vi: viList.filter((_, j) => j !== i),
                        })
                      }
                    />
                  )}
                </header>
              </div>
              <BiAuto
                label={label}
                value={{ en: item, vi: viList[i] ?? blankLike(item) }}
                depth={depth + 1}
                fixedArrays={fixedArrays}
                labels={labels}
                onChange={(v) => {
                  const nextEn = [...en];
                  const nextVi = [...viList];
                  nextEn[i] = v.en;
                  nextVi[i] = v.vi;
                  onChange({ en: nextEn, vi: nextVi });
                }}
              />
            </div>
          ))}
        </div>
        {fixed || en.length === 0 ? null : (
          <div>
            <button
              type="button"
              className="a-btn small"
              onClick={() =>
                onChange({
                  en: [...en, blankLike(en[en.length - 1])],
                  vi: [...viList, blankLike(en[en.length - 1])],
                })
              }
            >
              + Add {singular(label)}
            </button>
          </div>
        )}
      </fieldset>
    );
  }
  if (en && typeof en === "object") {
    const viObj = (vi && typeof vi === "object" ? vi : {}) as Record<
      string,
      unknown
    >;
    const body = Object.entries(en as Record<string, unknown>)
      .filter(([k]) => !READ_ONLY.has(k))
      .map(([k, v]) => (
        <BiAuto
          key={k}
          label={labels[k] ?? humanize(k)}
          value={{ en: v, vi: viObj[k] }}
          depth={depth + 1}
          fixedArrays={fixedArrays}
          labels={labels}
          onChange={(next) =>
            onChange({
              en: { ...(en as object), [k]: next.en },
              vi: { ...viObj, [k]: next.vi },
            })
          }
        />
      ));
    return depth === 0 ? (
      <div className="a-grid">{body}</div>
    ) : (
      <fieldset className="a-fieldset a-field a-group">
        <legend className="a-label">{label}</legend>
        <div className="a-grid">{body}</div>
      </fieldset>
    );
  }
  return null;
}

/** A list of language-independent texts (one column). */
export function StringList({
  label,
  value,
  onChange,
  hint,
  max = 30,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  hint?: string;
  max?: number;
}) {
  return (
    <fieldset className="a-fieldset a-field">
      <legend className="a-label">
        {label}{" "}
        <small>
          {value.length} item{value.length === 1 ? "" : "s"}
        </small>
      </legend>
      <div className="a-list">
        {value.map((v, i) => (
          <div className="a-list-row" key={i}>
            <Field label={`${label} ${i + 1}`}>
              {(id) => (
                <TextInput
                  id={id}
                  value={v}
                  onChange={(next) =>
                    onChange(value.map((x, j) => (j === i ? next : x)))
                  }
                />
              )}
            </Field>
            <RowTools
              what={singular(label)}
              index={i}
              count={value.length}
              onMove={(to) => onChange(move(value, i, to))}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
            />
          </div>
        ))}
      </div>
      {value.length >= max ? null : (
        <div>
          <button
            type="button"
            className="a-btn small"
            onClick={() => onChange([...value, ""])}
          >
            + Add {singular(label)}
          </button>
        </div>
      )}
      {hint ? <p className="a-hint">{hint}</p> : null}
    </fieldset>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const text: Record<string, string> = {
    "draft-only": "Draft only",
    published: "Published",
    changed: "Unpublished changes",
    unpublished: "Unpublished",
    archived: "Archived",
    quarantined: "Awaiting review",
    validated: "Approved",
    rejected: "Rejected",
    revoked: "Withdrawn",
    candidate: "Uploading",
    "data-issue": "Needs attention",
  };
  const cls = status === "data-issue" ? "warn" : status;
  return <span className={`a-badge ${cls}`}>{text[status] ?? status}</span>;
}

export function IssueList({
  issues,
}: {
  issues: { locale: string; path: string; message: string }[];
}) {
  if (!issues.length) return null;
  return (
    <div className="a-issues" role="alert">
      <strong>
        Not ready yet — {issues.length} thing{issues.length === 1 ? "" : "s"} to
        fix:
      </strong>
      <ul>
        {issues.slice(0, 12).map((i, n) => (
          <li key={n}>
            {i.locale === "both" ? "" : `${i.locale.toUpperCase()} · `}
            {i.path
              ? `${i.path.replace(/^text\./, "").replace(/^shared\./, "")} — `
              : ""}
            {i.message}
          </li>
        ))}
        {issues.length > 12 ? <li>…and {issues.length - 12} more</li> : null}
      </ul>
    </div>
  );
}

export { humanize };
