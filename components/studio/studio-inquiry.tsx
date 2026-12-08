"use client";

import { useEffect, useId, useState } from "react";
import type { StudioContent } from "@/content/studio";
import { buildStudioMailtoHref } from "@/lib/studio/inquiry";
import { subscribeStudioInquirySelect } from "./studio-disclosure-sync";
import styles from "./studio.module.css";

type StudioInquiryComposerProps = {
  email: string;
  solutions: Array<{ id: string; title: string }>;
  models: Array<{ id: string; title: string }>;
  publishedWorks: Array<{ slug: string; title: string }>;
  copy: StudioContent["conversation"]["composer"];
};

/**
 * Minimal client-side progressive-enhancement email draft composer.
 * - Never submits data automatically, stores leads, or calls a backend API.
 * - Primary CTA is a genuine <a href="mailto:..."> link that works cleanly even with JS disabled.
 * - Reads optional ?topic=<solutionId>&ref=<publishedSlug> context on arrival (e.g. from a
 *   Solution CTA or Case Study "Discuss a similar project") and listens for in-page Solution
 *   CTA clicks, while letting visitors change any field freely.
 * - Copy-email feedback only reports success when navigator.clipboard.writeText resolves.
 */
export function StudioInquiryComposer({
  email,
  solutions,
  models,
  publishedWorks,
  copy,
}: StudioInquiryComposerProps) {
  const baseId = useId();
  const [topic, setTopic] = useState(copy.topicDefault);
  const [model, setModel] = useState(copy.modelAny);
  const [context, setContext] = useState("");
  const [constraints, setConstraints] = useState("");
  const [prefilledNote, setPrefilledNote] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  // Sync contextual pre-selection from URL search params (?topic=...&ref=...) or in-page Solution CTA.
  useEffect(() => {
    const applyContext = (topicId?: string | null, refSlug?: string | null) => {
      const matchedSolution = topicId
        ? solutions.find((item) => item.id === topicId)
        : undefined;
      const matchedWork = refSlug
        ? publishedWorks.find((w) => w.slug === refSlug)
        : undefined;

      if (matchedSolution) {
        setTopic(matchedSolution.title);
      }
      if (matchedWork) {
        const refLine = `${copy.referenceProjectPrefix} ${matchedWork.title}`;
        setContext((prev) => {
          if (!prev.trim()) return `${refLine}\n`;
          if (prev.includes(matchedWork.title)) return prev;
          return `${refLine}\n${prev}`;
        });
      }
      if (matchedSolution || matchedWork) {
        const labelParts = [matchedSolution?.title, matchedWork?.title].filter(
          Boolean,
        );
        setPrefilledNote(`${copy.prefilledFromNote} ${labelParts.join(" · ")}`);
      }
    };

    const params = new URLSearchParams(window.location.search);
    applyContext(params.get("topic"), params.get("ref"));

    return subscribeStudioInquirySelect((detail) => {
      applyContext(detail.topicId, detail.refSlug);
    });
  }, [
    solutions,
    publishedWorks,
    copy.prefilledFromNote,
    copy.referenceProjectPrefix,
  ]);

  const mailtoHref = buildStudioMailtoHref({
    email,
    topic,
    model,
    context,
    constraints,
    copy,
  });

  async function handleCopyEmail() {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setCopyStatus("failed");
      return;
    }
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <div className={styles.composerPanel} data-studio-composer>
      <h3 className={styles.composerTitle}>{copy.heading}</h3>
      <p className={styles.composerIntro}>{copy.intro}</p>

      {prefilledNote && (
        <p
          className={styles.composerPrefillNote}
          role="status"
          data-studio-prefill-note
        >
          {prefilledNote}
        </p>
      )}

      <div className={styles.composerFields}>
        <div>
          <label className={styles.fieldLabel} htmlFor={`${baseId}-topic`}>
            {copy.topicLabel}
          </label>
          <select
            id={`${baseId}-topic`}
            className={styles.fieldSelect}
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPrefilledNote(null);
            }}
          >
            <option value={copy.topicDefault}>{copy.topicDefault}</option>
            {solutions.map((item) => (
              <option key={item.id} value={item.title}>
                {item.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={styles.fieldLabel} htmlFor={`${baseId}-model`}>
            {copy.modelLabel}
          </label>
          <select
            id={`${baseId}-model`}
            className={styles.fieldSelect}
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            <option value={copy.modelAny}>{copy.modelAny}</option>
            {models.map((item) => (
              <option key={item.id} value={item.title}>
                {item.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={styles.fieldLabel} htmlFor={`${baseId}-context`}>
            {copy.contextLabel}
          </label>
          <textarea
            id={`${baseId}-context`}
            className={styles.fieldTextarea}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder={copy.contextPlaceholder}
            maxLength={700}
            rows={3}
          />
        </div>

        <div>
          <label
            className={styles.fieldLabel}
            htmlFor={`${baseId}-constraints`}
          >
            {copy.constraintsLabel}
          </label>
          <textarea
            id={`${baseId}-constraints`}
            className={styles.fieldTextarea}
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            placeholder={copy.constraintsPlaceholder}
            maxLength={700}
            rows={2}
          />
        </div>
      </div>

      <div className={styles.composerActions}>
        <a
          href={mailtoHref}
          className={styles.primaryButton}
          data-studio-mailto
        >
          <span>{copy.openDraftCta}</span>
          <span aria-hidden="true">→</span>
        </a>
        <button
          type="button"
          className={styles.ghostButton}
          onClick={handleCopyEmail}
        >
          {copy.copyEmailCta}
        </button>
      </div>

      <p className={styles.composerFeedback} role="status" aria-live="polite">
        {copyStatus === "copied"
          ? copy.copiedEmailFeedback
          : copyStatus === "failed"
            ? copy.copyFailedFeedback
            : ""}
      </p>

      <p className={styles.composerDisclosure}>{copy.disclosure}</p>
      <noscript>
        <p className={styles.composerDisclosure}>{copy.noJsNote}</p>
      </noscript>
    </div>
  );
}
