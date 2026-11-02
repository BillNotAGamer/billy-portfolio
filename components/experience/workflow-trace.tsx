"use client";

import { useState } from "react";
import type { PortfolioContent } from "@/content/portfolio";

export function WorkflowTrace({
  caseStudy,
}: {
  caseStudy: PortfolioContent["caseStudy"];
}) {
  const [activeStep, setActiveStep] = useState(0);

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
            type="button"
            className="trace-step"
            aria-pressed={activeStep === index}
            onClick={() => setActiveStep(index)}
          >
            <span className="trace-step__marker">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="trace-step__title">{step.title}</span>
          </button>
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
