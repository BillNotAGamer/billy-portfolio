"use client";

import { useRef, useState } from "react";
import type { PortfolioContent } from "@/content/portfolio";

export function WorkflowTrace({
  caseStudy,
}: {
  caseStudy: PortfolioContent["caseStudy"];
}) {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const moveStep = (index: number, direction: -1 | 1) => {
    const next =
      (index + direction + caseStudy.steps.length) % caseStudy.steps.length;
    setActiveStep(next);
    stepRefs.current[next]?.focus();
  };

  return (
    <div className="workflow-trace" data-step={activeStep + 1}>
      <div
        className="trace-rail"
        role="group"
        aria-label={caseStudy.workflowTitle}
      >
        {caseStudy.steps.map((step, index) => (
          <button
            key={step.title}
            ref={(node) => {
              stepRefs.current[index] = node;
            }}
            type="button"
            className="trace-step"
            aria-pressed={activeStep === index}
            onClick={() => setActiveStep(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                moveStep(index, 1);
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                moveStep(index, -1);
              }
              if (event.key === "Home") {
                event.preventDefault();
                setActiveStep(0);
                stepRefs.current[0]?.focus();
              }
              if (event.key === "End") {
                event.preventDefault();
                const last = caseStudy.steps.length - 1;
                setActiveStep(last);
                stepRefs.current[last]?.focus();
              }
            }}
          >
            <span className="trace-step__marker">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="trace-step__title">{step.title}</span>
          </button>
        ))}
      </div>

      <div className="trace-signal" aria-hidden="true">
        {caseStudy.steps.map((step, index) => (
          <span key={step.title} data-passed={index <= activeStep}>
            {String(index + 1).padStart(2, "0")}
          </span>
        ))}
      </div>

      <div key={activeStep} className="trace-detail" aria-live="polite">
        <p className="eyebrow">{caseStudy.steps[activeStep].label}</p>
        <p className="trace-counter">
          {String(activeStep + 1).padStart(2, "0")} /{" "}
          {String(caseStudy.steps.length).padStart(2, "0")}
        </p>
        <h3>{caseStudy.steps[activeStep].title}</h3>
        <p>{caseStudy.steps[activeStep].body}</p>
      </div>

      <p className="trace-disclaimer">{caseStudy.illustrative}</p>
    </div>
  );
}
