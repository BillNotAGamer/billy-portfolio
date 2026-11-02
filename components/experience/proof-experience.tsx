"use client";

import { useState } from "react";
import type { PortfolioContent } from "@/content/portfolio";

type Mode = "experience" | "system" | "evidence";
type Layer = "interface" | "workflow" | "data" | "trust";

const modes: Mode[] = ["experience", "system", "evidence"];
const layers: Layer[] = ["interface", "workflow", "data", "trust"];

export function ProofExperience({
  proof,
}: {
  proof: PortfolioContent["proof"];
}) {
  const [mode, setMode] = useState<Mode>("experience");
  const [layer, setLayer] = useState<Layer>("interface");

  return (
    <div className="proof-experience" data-mode={mode} data-layer={layer}>
      <fieldset className="proof-modes">
        <legend>{proof.modeLabel}</legend>
        {modes.map((item, index) => (
          <label key={item} className="proof-mode-option">
            <input
              type="radio"
              name="proof-mode"
              value={item}
              checked={mode === item}
              onChange={() => setMode(item)}
            />
            <span className="proof-mode-option__index">0{index + 1}</span>
            <span>{proof.modes[item].label}</span>
          </label>
        ))}
      </fieldset>

      <div className="proof-folio" aria-labelledby="proof-folio-title">
        <header className="proof-folio__header">
          <div>
            <span className="proof-folio__code" aria-hidden="true">
              MM / 01-03
            </span>
            <p id="proof-folio-title">{proof.modeLabel}</p>
          </div>
          <p className="proof-folio__active">
            <span aria-hidden="true">
              {String(modes.indexOf(mode) + 1).padStart(2, "0")} / 03
            </span>
            <strong>{proof.modes[mode].label}</strong>
          </p>
        </header>

        <div className="proof-folio__relation" aria-hidden="true">
          {layers.map((item, index) => (
            <span key={item}>
              {proof.layers[item].label}
              {index < layers.length - 1 ? " /" : ""}
            </span>
          ))}
        </div>

        <div className="proof-composition">
          <div className="mode-arguments">
            {modes.map((item) => (
              <article
                className={`mode-argument mode-argument--${item}`}
                data-active={mode === item}
                key={item}
              >
                <span className="mode-argument__folio-index" aria-hidden="true">
                  {String(modes.indexOf(item) + 1).padStart(2, "0")}
                </span>
                <p className="eyebrow">{proof.modes[item].kicker}</p>
                <h3>{proof.modes[item].title}</h3>
                <p>{proof.modes[item].body}</p>
              </article>
            ))}
          </div>

          <div className="spatial-panel">
            <div
              className="spatial-field"
              role="img"
              aria-labelledby="spatial-title spatial-description"
            >
              <div className="spatial-field__readout" aria-hidden="true">
                <span>{proof.modes[mode].label}</span>
                <span>{proof.layers[layer].label}</span>
              </div>
              <svg viewBox="0 0 720 620" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="paper-depth" x1="0" y1="0" x2="1" y2="1">
                    <stop
                      offset="0"
                      stopColor="currentColor"
                      stopOpacity="0.18"
                    />
                    <stop
                      offset="1"
                      stopColor="currentColor"
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                </defs>
                <g className="field-grid">
                  {Array.from({ length: 9 }).map((_, index) => (
                    <path
                      key={`h-${index}`}
                      d={`M80 ${100 + index * 50} H640`}
                    />
                  ))}
                  {Array.from({ length: 10 }).map((_, index) => (
                    <path
                      key={`v-${index}`}
                      d={`M${90 + index * 60} 90 V530`}
                    />
                  ))}
                </g>
                <path
                  className="field-plane field-plane--interface"
                  d="M130 160 L420 95 L600 220 L300 290 Z"
                />
                <path
                  className="field-plane field-plane--workflow"
                  d="M110 285 L390 215 L610 335 L315 415 Z"
                />
                <path
                  className="field-plane field-plane--data"
                  d="M130 405 L410 345 L585 445 L300 520 Z"
                />
                <path
                  className="field-boundary field-boundary--trust"
                  d="M70 125 L430 45 L660 205 L630 485 L280 575 L65 420 Z"
                />
                <g className="field-connectors">
                  <path d="M195 212 C270 250 315 280 365 325" />
                  <path d="M365 325 C430 365 480 404 528 447" />
                  <path d="M365 325 C430 285 505 260 565 245" />
                </g>
                <g className="field-nodes">
                  <circle
                    className="node node--interface"
                    cx="195"
                    cy="212"
                    r="10"
                  />
                  <circle
                    className="node node--workflow"
                    cx="365"
                    cy="325"
                    r="12"
                  />
                  <circle
                    className="node node--data"
                    cx="528"
                    cy="447"
                    r="10"
                  />
                  <circle
                    className="node node--trust"
                    cx="565"
                    cy="245"
                    r="9"
                  />
                </g>
              </svg>

              <div className="field-label field-label--interface">
                01 / {proof.layers.interface.label}
              </div>
              <div className="field-label field-label--workflow">
                02 / {proof.layers.workflow.label}
              </div>
              <div className="field-label field-label--data">
                03 / {proof.layers.data.label}
              </div>
              <div className="field-label field-label--trust">
                04 / {proof.layers.trust.label}
              </div>
            </div>

            <div className="sr-only">
              <h3 id="spatial-title">{proof.fieldLabel}</h3>
              <p id="spatial-description">{proof.fieldCaption}</p>
            </div>

            <div className="layer-controls" aria-label={proof.fieldLabel}>
              {layers.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={layer === item}
                  onClick={() => setLayer(item)}
                >
                  <span>{proof.layers[item].label}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
            <p className="layer-detail" aria-live="polite">
              <strong>{proof.layers[layer].label}.</strong>{" "}
              {proof.layers[layer].detail}
            </p>
            <p className="field-caption">{proof.fieldCaption}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
