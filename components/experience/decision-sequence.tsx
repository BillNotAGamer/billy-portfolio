"use client";

import { useRef, useState } from "react";
import type { CaseStudyRecord } from "@/content/case-studies";

import { reportContentDiagnostic } from "@/lib/cms/diagnostics";

type SequenceContent = Extract<
  CaseStudyRecord["interaction"],
  { kind: "sequence" }
>;

export function DecisionSequence({ content }: { content: SequenceContent }) {
  const steps = Array.isArray(content?.steps) ? content.steps : [];
  const [activeStep, setActiveStep] = useState(0);
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const boundedStep =
    steps.length > 0 ? Math.min(activeStep, steps.length - 1) : 0;
  const active = steps[boundedStep];

  if (!active) {
    if (typeof window === "undefined") {
      reportContentDiagnostic({
        boundary: "renderer.decisionSequence",
        code: "missing_steps",
        count: 0,
      });
    }
    return (
      <div
        className={`decision-sequence decision-sequence--${content?.visual ?? "portal"}`}
      >
        {content?.disclaimer ? (
          <p className="decision-sequence__disclaimer">{content.disclaimer}</p>
        ) : null}
      </div>
    );
  }

  const move = (from: number, delta: -1 | 1) => {
    const next = (from + delta + steps.length) % steps.length;
    setActiveStep(next);
    controls.current[next]?.focus();
  };

  return (
    <div
      className={`decision-sequence decision-sequence--${content.visual}`}
      data-step={boundedStep + 1}
    >
      <div
        className="decision-sequence__controls"
        role="group"
        aria-label={content.controlLabel}
      >
        {steps.map((step, index) => (
          <button
            key={`${step.label}-${index}`}
            ref={(node) => {
              controls.current[index] = node;
            }}
            type="button"
            aria-pressed={index === boundedStep}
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
                const target = event.key === "Home" ? 0 : steps.length - 1;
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
          <span>{content.signalLabels?.[0] ?? ""}</span>
          <i />
          <strong>{active.signal}</strong>
          <i />
          <span>{content.signalLabels?.[1] ?? ""}</span>
        </div>
        <article aria-live="polite">
          <p className="eyebrow">{active.label}</p>
          <span className="decision-sequence__counter">
            0{boundedStep + 1} / 0{steps.length}
          </span>
          <h3>{active.title}</h3>
          <p>{active.body}</p>
        </article>
      </div>

      <ol className="decision-sequence__transcript">
        {steps.map((step, index) => (
          <li key={`${step.label}-${index}`}>
            <strong>{step.label}</strong>
            <span>{step.body}</span>
          </li>
        ))}
      </ol>
      <p className="decision-sequence__disclaimer">{content.disclaimer}</p>
    </div>
  );
}
