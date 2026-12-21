"use client";

import { useState } from "react";
import type { CaseStudyRecord } from "@/content/case-studies";
import { reportContentDiagnostic } from "@/lib/cms/diagnostics";

type CrossSectionContent = Extract<
  CaseStudyRecord["interaction"],
  { kind: "cross-section" }
>;

type Lens = CrossSectionContent["modes"][number]["id"];
type Mode = CrossSectionContent["modes"][number];
type Layer = CrossSectionContent["layers"][number];

const PLANE_SLOTS = ["interface", "workflow", "records", "trust"] as const;
const VALID_LENSES = new Set<string>(["experience", "system", "evidence"]);

const PLANE_NODES = [
  { cx: 125, cy: 122, r: 8 },
  { cx: 405, cy: 252, r: 9 },
  { cx: 680, cy: 390, r: 8 },
  { cx: 676, cy: 150, r: 7 },
] as const;

export type NormalizedCrossSection = {
  modes: Mode[];
  defaultLens: Lens;
  visualLayers: Layer[];
  overflowLayers: Layer[];
  degradedReason: string | null;
};

/**
 * Normalizes cross-section interaction data deterministically for both valid variable-length
 * content (3 or 4 authored layers) and malformed legacy payloads, never fabricating layers or lenses.
 */
export function normalizeCrossSection(
  content: CrossSectionContent | null | undefined,
): NormalizedCrossSection {
  const rawModes = Array.isArray(content?.modes) ? content.modes : [];
  const seen = new Set<string>();
  const modes: Mode[] = [];
  let hadDuplicateMode = false;

  for (const item of rawModes) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.id !== "string" ||
      !VALID_LENSES.has(item.id)
    ) {
      continue;
    }
    if (seen.has(item.id)) {
      hadDuplicateMode = true;
      continue;
    }
    seen.add(item.id);
    modes.push({
      id: item.id as Lens,
      label: typeof item.label === "string" ? item.label : "",
      kicker: typeof item.kicker === "string" ? item.kicker : "",
      title: typeof item.title === "string" ? item.title : "",
      body: typeof item.body === "string" ? item.body : "",
      annotation: typeof item.annotation === "string" ? item.annotation : "",
    });
  }

  const rawLayers = Array.isArray(content?.layers) ? content.layers : [];
  const layers: Layer[] = [];
  for (const layer of rawLayers) {
    if (!layer || typeof layer !== "object") continue;
    const label = typeof layer.label === "string" ? layer.label.trim() : "";
    const detail = typeof layer.detail === "string" ? layer.detail.trim() : "";
    if (!label && !detail) continue;
    layers.push({
      label: typeof layer.label === "string" ? layer.label : "",
      detail: typeof layer.detail === "string" ? layer.detail : "",
    });
  }

  const defaultLens: Lens = modes.some((m) => m.id === "experience")
    ? "experience"
    : (modes[0]?.id ?? "experience");

  let degradedReason: string | null = null;
  if (modes.length === 0) {
    degradedReason = "missing_modes";
  } else if (layers.length === 0) {
    degradedReason = "missing_layers";
  } else if (hadDuplicateMode) {
    degradedReason = "duplicate_modes";
  } else if (!seen.has("experience")) {
    degradedReason = "missing_default_lens";
  }

  return {
    modes,
    defaultLens,
    visualLayers: layers.slice(0, PLANE_SLOTS.length),
    overflowLayers: layers.slice(PLANE_SLOTS.length),
    degradedReason,
  };
}

function primaryPathFor(layerCount: number): string | null {
  if (layerCount >= 3) {
    return "M125 122 C250 135 280 238 405 252 S565 380 680 390";
  }
  if (layerCount === 2) {
    return "M125 122 C250 135 280 238 405 252";
  }
  return null;
}

export function OperationalCrossSection({
  content,
}: {
  content: CrossSectionContent;
}) {
  const normalized = normalizeCrossSection(content);
  const { modes, defaultLens, visualLayers, overflowLayers, degradedReason } =
    normalized;

  if (degradedReason && typeof window === "undefined") {
    reportContentDiagnostic({
      boundary: "renderer.crossSection",
      code: degradedReason,
      count: visualLayers.length + overflowLayers.length,
    });
  }

  const [lens, setLens] = useState<Lens>(defaultLens);
  const active = modes.find((mode) => mode.id === lens) ?? modes[0] ?? null;
  const activeLens = active?.id ?? defaultLens;
  const primaryPath = primaryPathFor(visualLayers.length);
  const showSecondaryBranch = visualLayers.length >= 4;
  const visibleNodes = PLANE_NODES.slice(0, visualLayers.length);

  return (
    <div
      className="cross-section"
      data-lens={activeLens}
      data-layer-count={visualLayers.length}
    >
      {modes.length > 0 ? (
        <fieldset className="cross-section__controls">
          <legend>{content?.controlLabel ?? ""}</legend>
          {modes.map((mode, index) => (
            <label key={mode.id}>
              <input
                type="radio"
                name="cross-section-lens"
                value={mode.id}
                checked={activeLens === mode.id}
                onChange={() => setLens(mode.id)}
              />
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <strong>{mode.label}</strong>
            </label>
          ))}
        </fieldset>
      ) : null}

      <div className="cross-section__stage">
        {visualLayers.length > 0 ? (
          <div className="cross-section__visual" aria-hidden="true">
            <div className="cross-section__running-head">
              <span>MM / CROSS-SECTION</span>
              <span>{active?.label ?? ""}</span>
            </div>
            {visualLayers.map((layer, index) => (
              <div
                key={`${PLANE_SLOTS[index]}-${index}`}
                className={`cross-plane cross-plane--${PLANE_SLOTS[index]}`}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{layer.label}</strong>
                <small>{layer.detail}</small>
              </div>
            ))}
            <svg viewBox="0 0 800 520" focusable="false">
              {primaryPath ? (
                <path
                  className="cross-path cross-path--primary"
                  d={primaryPath}
                />
              ) : null}
              {showSecondaryBranch ? (
                <path
                  className="cross-path cross-path--secondary"
                  d="M405 252 C500 210 575 165 676 150"
                />
              ) : null}
              {visibleNodes.map((node, index) => (
                <circle key={index} cx={node.cx} cy={node.cy} r={node.r} />
              ))}
            </svg>
            {active?.annotation ? (
              <p className="cross-section__annotation">{active.annotation}</p>
            ) : null}
          </div>
        ) : (
          <div className="cross-section__degraded" role="status">
            <p className="eyebrow">MM / CROSS-SECTION</p>
            <p>
              {active?.annotation ||
                "Operational cross-section layers are currently unavailable for this exhibit."}
            </p>
          </div>
        )}

        {overflowLayers.length > 0 ? (
          <ol className="cross-section__extra-layers">
            {overflowLayers.map((layer, index) => (
              <li key={`${layer.label}-${index}`}>
                <span>
                  {String(visualLayers.length + index + 1).padStart(2, "0")}
                </span>
                <strong>{layer.label}</strong>
                <small>{layer.detail}</small>
              </li>
            ))}
          </ol>
        ) : null}

        {modes.length > 0 ? (
          <div className="cross-section__arguments" aria-live="polite">
            {modes.map((mode, index) => (
              <article key={mode.id} data-active={activeLens === mode.id}>
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="eyebrow">{mode.kicker}</p>
                <h3>{mode.title}</h3>
                <p>{mode.body}</p>
              </article>
            ))}
          </div>
        ) : null}
      </div>
      {content?.disclaimer ? (
        <p className="cross-section__disclaimer">{content.disclaimer}</p>
      ) : null}
    </div>
  );
}
