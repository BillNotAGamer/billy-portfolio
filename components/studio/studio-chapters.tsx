import Link from "next/link";
import type { SolutionId } from "@/content/studio";
import type { StudioExperienceProps } from "./studio-experience";
import { StudioHeroArtwork, StudioPlateArtwork } from "./studio-artwork";
import { StudioInquiryComposer } from "./studio-inquiry";
import styles from "./studio.module.css";

export function StudioInvitation({
  copy,
  immersive = false,
}: StudioExperienceProps & { immersive?: boolean }) {
  const Heading = immersive ? "h2" : "h1";
  return (
    <section
      id="invitation"
      className={styles.invitationSection}
      aria-labelledby="studio-hero-heading"
    >
      <div className={styles.heroStage}>
        {immersive ? null : (
          <StudioHeroArtwork alt={copy.invitation.heroAltDesktop} />
        )}
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroContent}>
          <div className={styles.heroColumn}>
            <div className={styles.heroHead}>
              <p className={styles.eyebrowDark}>{copy.invitation.eyebrow}</p>
              <p className={styles.heroIdentity}>{copy.invitation.identity}</p>
              <Heading id="studio-hero-heading" className={styles.heroTitle}>
                {copy.invitation.headline}
              </Heading>
              <p className={styles.heroPositioning}>
                {copy.invitation.positioning}
              </p>
            </div>

            <div className={styles.heroActions}>
              <a
                href="#conversation"
                className={styles.primaryButton}
                data-studio-hero-cta
              >
                <span>{copy.invitation.primaryCta}</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#solutions" className={styles.secondaryLink}>
                {copy.invitation.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.heroManifesto}>
        <div className={styles.heroManifestoInner}>
          <p className={styles.heroNarrative}>{copy.invitation.narrative}</p>

          <div className={styles.heroFootStrip}>
            <ul
              className={styles.capabilityList}
              aria-label={copy.invitation.identity}
            >
              {copy.invitation.capabilities.map((cap) => (
                <li key={cap}>{cap}</li>
              ))}
            </ul>
            <p className={styles.pillarsLine}>
              {copy.invitation.pillars.join(" ")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StudioSolutions({ copy, data }: StudioExperienceProps) {
  return (
    <section
      id="solutions"
      className={styles.chapterDark}
      aria-labelledby="studio-solutions-heading"
    >
      <div className={styles.container}>
        <div className={styles.solutionsGrid}>
          <div className={styles.solutionsRail}>
            <p className={styles.eyebrowDark}>{copy.solutions.eyebrow}</p>
            <h2 id="studio-solutions-heading" className={styles.chapterTitle}>
              {copy.solutions.title}
            </h2>
            <p className={styles.chapterIntro}>{copy.solutions.intro}</p>
            <p className={styles.solutionsNote}>{copy.solutions.note}</p>
          </div>

          <div className={styles.solutionsList}>
            {copy.solutions.items.map((item) => {
              const mappedEvidence = data.evidence.bySolution[item.id];
              return (
                <article
                  key={item.id}
                  id={`solution-${item.id}`}
                  className={styles.solutionBand}
                  data-studio-solution={item.id}
                >
                  <span className={styles.solutionNum} aria-hidden="true">
                    {item.number}
                  </span>
                  <div className={styles.solutionBody}>
                    <h3 className={styles.solutionTitle}>{item.title}</h3>
                    <p className={styles.solutionTagline}>{item.tagline}</p>
                    <p className={styles.solutionRelevant}>
                      <span className={styles.solutionRelevantLabel}>
                        {copy.solutions.labels.relevantTo}:
                      </span>{" "}
                      {item.relevantTo}
                    </p>

                    <details
                      className={styles.solutionDisclosure}
                      data-solution-details={item.id}
                    >
                      <summary className={styles.solutionToggle}>
                        <span className={styles.toggleLabelClosed}>
                          {copy.solutions.labels.expandDetails}
                        </span>
                        <span className={styles.toggleLabelOpen}>
                          {copy.solutions.labels.collapseDetails}
                        </span>
                        <span
                          className={styles.toggleIcon}
                          aria-hidden="true"
                        />
                      </summary>

                      <div className={styles.solutionExpanded}>
                        <div className={styles.solutionMetaGrid}>
                          <div>
                            <p className={styles.metaLabel}>
                              {copy.solutions.labels.challenge}
                            </p>
                            <p className={styles.metaText}>{item.challenge}</p>
                          </div>
                          <div>
                            <p className={styles.metaLabel}>
                              {copy.solutions.labels.whenAppropriate}
                            </p>
                            <p className={styles.metaText}>
                              {item.whenAppropriate}
                            </p>
                          </div>
                        </div>

                        <div className={styles.solutionApproachBlock}>
                          <p className={styles.metaLabel}>
                            {copy.solutions.labels.approach}
                          </p>
                          <p className={styles.metaText}>{item.approach}</p>
                        </div>

                        <p className={styles.metaLabel}>
                          {copy.solutions.labels.deliverables}
                        </p>
                        <ul className={styles.deliverablesList}>
                          {item.deliverables.map((del) => (
                            <li key={del}>{del}</li>
                          ))}
                        </ul>

                        <div className={styles.solutionFooter}>
                          <div className={styles.evidenceChips}>
                            <span className={styles.evidenceChipLabel}>
                              {copy.solutions.labels.evidence}:
                            </span>
                            {mappedEvidence.length > 0 ? (
                              mappedEvidence.map((ev) => (
                                <Link
                                  key={`${item.id}-${ev.href}`}
                                  href={ev.href}
                                  prefetch={false}
                                  className={styles.evidenceInlineLink}
                                >
                                  {ev.label}
                                </Link>
                              ))
                            ) : (
                              <span className={styles.evidenceEmptyNote}>
                                {copy.solutions.labels.noPublishedLink}
                              </span>
                            )}
                          </div>

                          <a
                            href={`?topic=${item.id}#conversation`}
                            className={styles.solutionDiscussLink}
                            data-solution-inquiry={item.id}
                          >
                            <span>{copy.solutions.labels.discussSolution}</span>
                            <span aria-hidden="true">→</span>
                          </a>
                        </div>
                      </div>
                    </details>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function StudioEvidence({ copy, data, locale }: StudioExperienceProps) {
  const solutionTitleById = new Map<SolutionId, string>(
    copy.solutions.items.map((item) => [item.id, item.title]),
  );
  return (
    <section
      id="evidence"
      className={styles.lightSurface}
      aria-labelledby="studio-evidence-heading"
    >
      <div className={styles.container}>
        <div className={styles.evidenceHeader}>
          <div>
            <p className={styles.eyebrowLight}>{copy.evidence.eyebrow}</p>
            <h2 id="studio-evidence-heading" className={styles.chapterTitle}>
              {copy.evidence.title}
            </h2>
          </div>
          <p className={styles.chapterIntro}>{copy.evidence.intro}</p>
        </div>

        <StudioPlateArtwork
          id="evidence-wall"
          alt={copy.evidence.plateAlt}
          caption={copy.evidence.plateCaption}
        />

        {/* Verified Live Architectural Proof — BILLY Itself */}
        {data.evidence.showBillyEntry ? (
          <div className={styles.evidenceList}>
            <article
              className={styles.evidenceRow}
              data-studio-evidence-item="billy-museum"
            >
              <span className={styles.evidenceRowNum} aria-hidden="true">
                {copy.evidence.billyEntry.index}
              </span>
              <div>
                <p className={styles.evidenceCategory}>
                  {copy.evidence.billyEntry.category}
                </p>
                <h3 className={styles.evidenceTitle}>
                  {copy.evidence.billyEntry.title}
                </h3>
                <span className={styles.evidenceStatusBadge}>
                  {copy.evidence.billyEntry.badge}
                </span>
              </div>
              <div>
                <p className={styles.evidenceSummary}>
                  {copy.evidence.billyEntry.summary}
                </p>
                <ul className={styles.evidenceHighlights}>
                  {copy.evidence.billyEntry.highlights.map((hl) => (
                    <li key={hl}>{hl}</li>
                  ))}
                </ul>
                <div className={styles.evidenceFootRow}>
                  {data.evidence.billySolutions.length > 0 ? (
                    <p className={styles.evidenceMapped}>
                      {copy.evidence.labels.mappedToLabel}:{" "}
                      {data.evidence.billySolutions
                        .map((id) => solutionTitleById.get(id))
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : (
                    <span />
                  )}
                  <Link
                    href={`/${locale}`}
                    prefetch={false}
                    className={styles.evidenceAction}
                  >
                    <span>{copy.evidence.billyEntry.cta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        ) : null}

        {/* Dynamic Published Case Studies from the Live CMS Read Model */}
        <p className={styles.evidenceSubheading}>
          {copy.evidence.labels.publishedWorksHeading}
        </p>

        {data.evidence.status === "unavailable" ? (
          <div
            className={styles.evidenceNotice}
            role="status"
            data-studio-evidence-state="unavailable"
          >
            <h3 className={styles.evidenceNoticeTitle}>
              {copy.evidence.unavailableState.title}
            </h3>
            <p className={styles.evidenceNoticeBody}>
              {copy.evidence.unavailableState.body}
            </p>
          </div>
        ) : data.evidence.status === "empty" ? (
          <div
            className={styles.evidenceNotice}
            role="status"
            data-studio-evidence-state="empty"
          >
            <h3 className={styles.evidenceNoticeTitle}>
              {copy.evidence.emptyState.title}
            </h3>
            <p className={styles.evidenceNoticeBody}>
              {copy.evidence.emptyState.body}
            </p>
          </div>
        ) : (
          <div
            className={styles.evidenceList}
            data-studio-evidence-state="ready"
          >
            {data.evidence.works.map((work) => {
              const mappedIds = data.evidence.solutionsBySlug[work.slug] ?? [];
              const mappedNames = mappedIds
                .map((id) => solutionTitleById.get(id))
                .filter(Boolean);
              const curatedMedia =
                work.studioMedia && work.studioMedia.variants.length > 0
                  ? work.studioMedia
                  : null;
              const raster = curatedMedia
                ? curatedMedia
                : work.image?.kind === "raster" && !work.image.conceptual
                  ? {
                      variants: work.image.variants,
                      width: work.image.width,
                      height: work.image.height,
                      alt: work.image.alt,
                      caption: undefined as string | undefined,
                      conceptual: false,
                    }
                  : null;
              return (
                <article
                  key={work.id}
                  className={styles.evidenceRow}
                  data-studio-evidence-item={work.slug}
                >
                  <span className={styles.evidenceRowNum} aria-hidden="true">
                    {work.index}
                  </span>
                  <div>
                    <p className={styles.evidenceCategory}>{work.category}</p>
                    <h3 className={styles.evidenceTitle}>{work.title}</h3>
                    <span className={styles.evidenceStatusBadge}>
                      {work.evidenceStatus === "approval-pending"
                        ? copy.evidence.labels.approvalPending
                        : copy.evidence.labels.documented}
                    </span>
                  </div>

                  <div>
                    {raster && raster.variants.length > 0 && (
                      <figure className={styles.evidenceMediaPreview}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- /media/p/ delivers fixed-width WebP variants directly with publication checks */}
                        <img
                          src={
                            raster.variants[
                              Math.min(1, raster.variants.length - 1)
                            ].url
                          }
                          srcSet={raster.variants
                            .map((v) => `${v.url} ${v.width}w`)
                            .join(", ")}
                          sizes="(max-width: 960px) 100vw, 45vw"
                          width={raster.width}
                          height={raster.height}
                          alt={raster.alt}
                          loading="lazy"
                          decoding="async"
                        />
                        {raster.caption ? (
                          <figcaption className={styles.evidenceMapped}>
                            {raster.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    )}
                    <p className={styles.evidenceSummary}>
                      {work.studioSummary ?? work.summary}
                    </p>
                    {work.highlights.length > 0 && (
                      <ul className={styles.evidenceHighlights}>
                        {work.highlights.map((hl) => (
                          <li key={hl}>{hl}</li>
                        ))}
                      </ul>
                    )}
                    {(work.evidenceStatus === "approval-pending" ||
                      raster?.conceptual) && (
                      <p className={styles.evidenceMapped}>
                        {copy.evidence.labels.conceptualVisualNote}
                      </p>
                    )}
                    <div className={styles.evidenceFootRow}>
                      {mappedNames.length > 0 ? (
                        <p className={styles.evidenceMapped}>
                          {copy.evidence.labels.mappedToLabel}:{" "}
                          {mappedNames.join(" · ")}
                        </p>
                      ) : (
                        <span />
                      )}
                      <Link
                        href={`/${locale}/work/${work.slug}`}
                        prefetch={false}
                        className={styles.evidenceAction}
                      >
                        <span>{copy.evidence.labels.readCaseStudy}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function StudioMethod({
  copy,
  immersive = false,
}: StudioExperienceProps & { immersive?: boolean }) {
  return (
    <section
      id="method"
      className={styles.chapterBasaltAlt}
      aria-labelledby="studio-method-heading"
      data-method-presentation={immersive ? "timeline" : undefined}
    >
      <div className={styles.container}>
        <div className={styles.methodHeader}>
          <div>
            <p className={styles.eyebrowDark}>{copy.method.eyebrow}</p>
            <h2 id="studio-method-heading" className={styles.chapterTitle}>
              {copy.method.title}
            </h2>
          </div>
          <p className={styles.chapterIntro}>{copy.method.intro}</p>
        </div>

        <StudioPlateArtwork
          id="creation-table"
          alt={copy.method.plateAlt}
          caption={copy.method.plateCaption}
        />

        <ol className={styles.stagesRail} aria-label={copy.method.eyebrow}>
          {copy.method.stages.map((stage) => {
            const keyOutput = (
              <div>
                <p className={styles.metaLabel}>
                  {copy.method.stageLabels.focus}
                </p>
                <p className={styles.metaText}>{stage.focus}</p>
              </div>
            );
            return (
              <li
                key={stage.id}
                className={styles.stageCell}
                data-studio-method-stage={stage.id}
              >
                <span className={styles.stageNum} aria-hidden="true">
                  {stage.number}
                </span>
                <h3 className={styles.stageTitle}>{stage.title}</h3>
                <p className={styles.stageSummary}>{stage.summary}</p>
                <div className={styles.stageDetail}>
                  {immersive ? null : keyOutput}
                  <details
                    className={styles.stageRationale}
                    data-method-rationale={stage.id}
                  >
                    <summary className={styles.stageRationaleSummary}>
                      <span>
                        {immersive
                          ? `${copy.method.stageLabels.focus} · `
                          : null}
                        {copy.method.stageLabels.rationaleToggle}
                      </span>
                      <span
                        className={styles.stageRationaleMark}
                        aria-hidden="true"
                      />
                    </summary>
                    {immersive ? keyOutput : null}
                    <p className={styles.stageRationaleText}>
                      {immersive ? (
                        <strong className={styles.metaLabel}>
                          {copy.method.stageLabels.rationaleToggle}
                        </strong>
                      ) : null}
                      {stage.commercialValue}
                    </p>
                  </details>
                </div>
              </li>
            );
          })}
        </ol>

        <aside className={styles.aiNote}>
          <h3 className={styles.aiNoteTitle}>
            {copy.method.aiDisciplineTitle}
          </h3>
          <p className={styles.aiNoteBody}>{copy.method.aiDisciplineBody}</p>
        </aside>

        {/* Three Approved Engagement Models */}
        <div
          className={styles.engagementsBlock}
          aria-labelledby="studio-engagements-heading"
        >
          <p className={styles.eyebrowDark}>
            {copy.method.engagements.eyebrow}
          </p>
          <h3 id="studio-engagements-heading" className={styles.chapterTitle}>
            {copy.method.engagements.title}
          </h3>
          <p className={styles.chapterIntro}>{copy.method.engagements.intro}</p>

          <div className={styles.engagementsGrid}>
            {copy.method.engagements.items.map((model) => (
              <article
                key={model.id}
                className={styles.engagementCol}
                data-studio-engagement={model.id}
              >
                <span className={styles.engagementIndex} aria-hidden="true">
                  {model.number}
                </span>
                <h4 className={styles.engagementTitle}>{model.title}</h4>
                <p className={styles.engagementSummary}>{model.summary}</p>
                <p className={styles.metaLabel}>
                  {copy.method.engagements.bestForLabel}
                </p>
                <p className={styles.metaText}>{model.bestFor}</p>
                <ul className={styles.engagementBullets}>
                  {model.howItWorks.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className={styles.commercialNote}>
            {copy.method.engagements.commercialNote}
          </p>
          {immersive ? (
            <a href="#conversation" className={styles.secondaryLink}>
              {copy.invitation.primaryCta} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function StudioConversation({ copy, data }: StudioExperienceProps) {
  return (
    <section
      id="conversation"
      className={styles.chapterDark}
      aria-labelledby="studio-conversation-heading"
    >
      <div className={styles.container}>
        <div className={styles.conversationGrid}>
          <div>
            <p className={styles.eyebrowDark}>{copy.conversation.eyebrow}</p>
            <h2
              id="studio-conversation-heading"
              className={styles.chapterTitle}
            >
              {copy.conversation.title}
            </h2>
            <p className={styles.chapterIntro}>{copy.conversation.intro}</p>

            <p className={styles.metaLabel} style={{ marginTop: "2.25rem" }}>
              {copy.conversation.shareHeading}
            </p>
            <ul className={styles.shareList}>
              {copy.conversation.shareItems.map((item) => (
                <li key={item.title}>
                  <span className={styles.shareTitle}>{item.title}</span>
                  <span className={styles.shareDetail}>{item.detail}</span>
                </li>
              ))}
            </ul>

            <div className={styles.channelsBlock}>
              <p className={styles.metaLabel}>
                {copy.conversation.channelsHeading}
              </p>
              <div className={styles.channelLinks}>
                <a
                  href={`mailto:${data.contact.email}`}
                  className={styles.channelLink}
                >
                  <span>{copy.conversation.directEmailLabel}</span>
                  <span className={styles.channelValue}>
                    {data.contact.email}
                  </span>
                </a>
                <a
                  href={data.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.channelLink}
                >
                  <span>{copy.conversation.githubLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={data.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.channelLink}
                >
                  <span>{copy.conversation.linkedinLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          <StudioInquiryComposer
            email={data.contact.email}
            solutions={copy.solutions.items.map((item) => ({
              id: item.id,
              title: item.title,
            }))}
            models={copy.method.engagements.items.map((item) => ({
              id: item.id,
              title: item.title,
            }))}
            publishedWorks={data.evidence.works.map((work) => ({
              slug: work.slug,
              title: work.title,
            }))}
            copy={copy.conversation.composer}
          />
        </div>

        <StudioPlateArtwork
          id="consultation-space"
          alt={copy.conversation.plateAlt}
          caption={copy.conversation.plateCaption}
        />
      </div>
    </section>
  );
}
