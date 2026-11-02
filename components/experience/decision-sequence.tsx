"use client";

import { useRef, useState } from "react";
import type { CaseStudyRecord } from "@/content/case-studies";

type SequenceContent = Extract<
  CaseStudyRecord["interaction"],
  { kind: "sequence" }
>;

export function DecisionSequence({ content }: { content: SequenceContent }) {
  const [activeStep, setActiveStep] = useState(0);
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const active = content.steps[activeStep];

  const move = (from: number, delta: -1 | 1) => {
    const next = (from + delta + content.steps.length) % content.steps.length;
    setActiveStep(next);
    controls.current[next]?.focus();
  };

  return (
    <div
      className={`decision-sequence decision-sequence--${content.visual}`}
      data-step={activeStep + 1}
    >
      <div
        className="decision-sequence__controls"
        role="group"
        aria-label={content.controlLabel}
      >
        {content.steps.map((step, index) => (
          <button
            key={step.label}
            ref={(node) => {
              controls.current[index] = node;
            }}
            type="button"
            aria-pressed={index === activeStep}
            onClick={() => setActiveStep(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                move(index, 1);
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                move(index, -1);
              }
              if (event.key === "Home" || event.key === "End") {
                event.preventDefault();
                const target =
                  event.key === "Home" ? 0 : content.steps.length - 1;
                setActiveStep(target);
                controls.current[target]?.focus();
              }
            }}
          >
            <span>0{index + 1}</span>
            <strong>{step.label}</strong>
          </button>
        ))}
      </div>

      <div className="decision-sequence__stage">
        <div className="decision-sequence__signal" aria-hidden="true">
          <span>{content.visual === "portal" ? "EN" : "GUEST"}</span>
          <i />
          <strong>{active.signal}</strong>
          <i />
          <span>{content.visual === "portal" ? "VI" : "STAFF"}</span>
        </div>
        <article aria-live="polite">
          <p className="eyebrow">{active.label}</p>
          <span className="decision-sequence__counter">
            0{activeStep + 1} / 0{content.steps.length}
          </span>
          <h3>{active.title}</h3>
          <p>{active.body}</p>
        </article>
      </div>

      <ol className="decision-sequence__transcript">
        {content.steps.map((step) => (
          <li key={step.label}>
            <strong>{step.label}</strong>
            <span>{step.body}</span>
          </li>
        ))}
      </ol>
      <p className="decision-sequence__disclaimer">{content.disclaimer}</p>
    </div>
  );
}
