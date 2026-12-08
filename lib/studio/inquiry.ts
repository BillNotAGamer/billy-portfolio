import type { StudioContent } from "@/content/studio";

export type StudioInquiryDraftInput = {
  email: string;
  topic: string;
  model: string;
  context: string;
  constraints: string;
  copy: StudioContent["conversation"]["composer"];
};

const MAX_FIELD_LEN = 700;

function sanitizeLine(value: string, maxLen = MAX_FIELD_LEN): string {
  return value.replace(/\r\n?/g, "\n").trim().slice(0, maxLen);
}

/**
 * Builds an RFC-safe mailto: URI for the Studio email-draft composer.
 * Never submits data automatically or calls any external endpoint.
 */
export function buildStudioMailtoHref(input: StudioInquiryDraftInput): string {
  const email = input.email.trim();
  const topic = sanitizeLine(input.topic, 140);
  const model = sanitizeLine(input.model, 140);
  const context = sanitizeLine(input.context);
  const constraints = sanitizeLine(input.constraints);
  const labels = input.copy.draftBodyLabels;

  const subject = topic
    ? `${input.copy.draftSubjectPrefix} — ${topic}`
    : input.copy.draftSubjectPrefix;

  const bodyLines = [
    labels.greeting,
    "",
    `${labels.topic}: ${topic || input.copy.topicDefault}`,
    `${labels.model}: ${model || input.copy.modelAny}`,
    "",
    `${labels.context}:`,
    context || "[...]",
    "",
    `${labels.constraints}:`,
    constraints || "[...]",
    "",
    labels.closing,
  ];

  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
  return `mailto:${email}?${query}`;
}
