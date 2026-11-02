"use client";

import { useState } from "react";
import type { CaseStudyRecord } from "@/content/case-studies";

type CrossSectionContent = Extract<
  CaseStudyRecord["interaction"],
  { kind: "cross-section" }
>;

type Lens = CrossSectionContent["modes"][number]["id"];

export function OperationalCrossSection({
  content,
}: {
  content: CrossSectionContent;
}) {
  const [lens, setLens] = useState<Lens>("experience");
  const active = content.modes.find((mode) => mode.id === lens)!;

  return (
    <div className="cross-section" data-lens={lens}>
      <fieldset className="cross-section__controls">
        <legend>{content.controlLabel}</legend>
        {content.modes.map((mode, index) => (
          <label key={mode.id}>
            <input
              type="radio"
              name="cross-section-lens"
              value={mode.id}
              checked={lens === mode.id}
              onChange={() => setLens(mode.id)}
            />
            <span aria-hidden="true">0{index + 1}</span>
            <strong>{mode.label}</strong>
          </label>
        ))}
      </fieldset>

      <div className="cross-section__stage">
        <div className="cross-section__visual" aria-hidden="true">
          <div className="cross-section__running-head">
            <span>MM / CROSS-SECTION</span>
            <span>{active.label}</span>
          </div>
          <div className="cross-plane cross-plane--interface">
            <span>01</span>
            <strong>{content.layers[0].label}</strong>
            <small>{content.layers[0].detail}</small>
          </div>
          <div className="cross-plane cross-plane--workflow">
            <span>02</span>
            <strong>{content.layers[1].label}</strong>
            <small>{content.layers[1].detail}</small>
          </div>
          <div className="cross-plane cross-plane--records">
            <span>03</span>
            <strong>{content.layers[2].label}</strong>
            <small>{content.layers[2].detail}</small>
          </div>
          <div className="cross-plane cross-plane--trust">
            <span>04</span>
            <strong>{content.layers[3].label}</strong>
            <small>{content.layers[3].detail}</small>
          </div>
          <svg viewBox="0 0 800 520" focusable="false">
            <path
              className="cross-path cross-path--primary"
              d="M125 122 C250 135 280 238 405 252 S565 380 680 390"
            />
            <path
              className="cross-path cross-path--secondary"
              d="M405 252 C500 210 575 165 676 150"
            />
            <circle cx="125" cy="122" r="8" />
            <circle cx="405" cy="252" r="9" />
            <circle cx="680" cy="390" r="8" />
            <circle cx="676" cy="150" r="7" />
          </svg>
          <p className="cross-section__annotation">{active.annotation}</p>
        </div>

        <div className="cross-section__arguments" aria-live="polite">
          {content.modes.map((mode, index) => (
            <article key={mode.id} data-active={lens === mode.id}>
              <span aria-hidden="true">0{index + 1}</span>
              <p className="eyebrow">{mode.kicker}</p>
              <h3>{mode.title}</h3>
              <p>{mode.body}</p>
            </article>
          ))}
        </div>
      </div>
      <p className="cross-section__disclaimer">{content.disclaimer}</p>
    </div>
  );
}
