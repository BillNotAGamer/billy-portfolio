import Link from "next/link";
import type { Locale } from "@/content/portfolio";
import type { StudioContent } from "@/content/studio";
import { scopedRoutes, type RouteScope } from "@/lib/preview/routes";
import type { StudioPublicData } from "@/lib/studio/evidence";
import {
  StudioInvitation,
  StudioSolutions,
  StudioEvidence,
  StudioMethod,
  StudioConversation,
} from "./studio-chapters";
import { StudioProgressiveSync } from "./studio-disclosure-sync";
import styles from "./studio.module.css";

export type StudioExperienceProps = {
  locale: Locale;
  copy: StudioContent;
  data: StudioPublicData;
  routeScope?: RouteScope;
};

/**
 * Pure Server Component rendering Chapter VI — The Private Studio.
 * - Zero Three.js or Museum runtime imports.
 * - All links returning to /{locale} set prefetch={false} so direct Studio visits
 *   never prefetch Museum WebGL chunks.
 */
export function StudioExperience({
  locale,
  copy,
  data,
  routeScope = "public",
}: StudioExperienceProps) {
  const routes = scopedRoutes(locale, routeScope);
  const otherLocale = routes.otherLocale;

  return (
    <div id="top" className={styles.studio} data-studio-page={locale}>
      <StudioProgressiveSync />
      <a className={styles.skipLink} href="#studio-main">
        {copy.chrome.skipToContent}
      </a>

      {/* Quiet Architectural Top Bar */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandGroup}>
            <Link
              href={routes.museumHome}
              prefetch={false}
              className={styles.brandLink}
            >
              <span className={styles.brandWordmark}>BILLY</span>
              <span className={styles.brandDivider} aria-hidden="true" />
              <span className={styles.brandSub}>
                {copy.chrome.brandSubtitle}
              </span>
            </Link>
          </div>

          <nav
            className={styles.navDesktop}
            aria-label={copy.chrome.sectionNavLabel}
          >
            <Link
              href={routes.museumHome}
              prefetch={false}
              className={styles.navLink}
            >
              {copy.chrome.museumLinkLabel}
            </Link>
            <span className={styles.navCurrent} aria-current="page">
              {copy.chrome.currentLocationLabel}
            </span>
            <a href="#solutions" className={styles.navLink}>
              {copy.chrome.sections.solutions}
            </a>
            <a href="#evidence" className={styles.navLink}>
              {copy.chrome.sections.evidence}
            </a>
            <a href="#method" className={styles.navLink}>
              {copy.chrome.sections.method}
            </a>
            <Link
              href={routes.studioImmersive}
              prefetch={false}
              className={styles.navLink}
            >
              {locale === "vi"
                ? "Khám phá Studio 3D"
                : "Explore the Studio in 3D"}
            </Link>
          </nav>

          <div className={styles.headerControls}>
            <div
              className={styles.localeSwitch}
              aria-label={copy.chrome.languageLabel}
            >
              <span className={styles.localeActive} aria-current="true">
                {locale.toUpperCase()}
              </span>
              <span aria-hidden="true">/</span>
              <Link
                href={routes.studioEditorialAlternateLocale}
                prefetch={false}
                lang={otherLocale}
                hrefLang={otherLocale}
                className={styles.localeLink}
                data-studio-locale-switch
              >
                {otherLocale.toUpperCase()}
              </Link>
            </div>

            <a href="#conversation" className={styles.headerCta}>
              {copy.chrome.primaryCta}
            </a>

            <details className={styles.mobileMenu}>
              <summary>{copy.chrome.menuLabel}</summary>
              <nav
                className={styles.mobileDrawer}
                aria-label={`${copy.chrome.menuLabel} mobile`}
              >
                <Link href={routes.museumHome} prefetch={false}>
                  {copy.chrome.museumLinkLabel}
                </Link>
                <a href="#solutions">{copy.chrome.sections.solutions}</a>
                <a href="#evidence">{copy.chrome.sections.evidence}</a>
                <a href="#method">{copy.chrome.sections.method}</a>
                <Link href={routes.studioImmersive} prefetch={false}>
                  {locale === "vi"
                    ? "Khám phá Studio 3D"
                    : "Explore the Studio in 3D"}
                </Link>
                <a href="#conversation">{copy.chrome.primaryCta}</a>
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main id="studio-main">
        {/* ================================================================
         * 01 — THE INVITATION
         * ============================================================== */}
        <StudioInvitation locale={locale} copy={copy} data={data} />

        {/* ================================================================
         * 02 — THE SOLUTIONS
         * ============================================================== */}
        <StudioSolutions locale={locale} copy={copy} data={data} />

        {/* ================================================================
         * 03 — THE EVIDENCE (WARM LIMESTONE GALLERY FIELD)
         * ============================================================== */}
        <StudioEvidence locale={locale} copy={copy} data={data} />

        {/* ================================================================
         * 04 — THE METHOD & ENGAGEMENT MODELS
         * ============================================================== */}
        <StudioMethod locale={locale} copy={copy} data={data} />

        {/* ================================================================
         * 05 — THE CONVERSATION
         * ============================================================== */}
        <StudioConversation locale={locale} copy={copy} data={data} />
      </main>

      {/* Quiet Architectural Colophon Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <p className={styles.footerTitle}>
              {data.makerName} · {copy.chrome.footerChapter}
            </p>
            <p className={styles.footerNote}>{copy.chrome.footerNote}</p>
          </div>

          <div className={styles.footerLinks}>
            <Link href={routes.museumHome} prefetch={false}>
              {copy.chrome.museumLinkLabel}
            </Link>
            <Link
              href={routes.studioEditorialAlternateLocale}
              prefetch={false}
              lang={otherLocale}
              hrefLang={otherLocale}
            >
              {otherLocale === "en" ? "English" : "Tiếng Việt"}
            </Link>
            <a href={`mailto:${data.contact.email}`}>{data.contact.email}</a>
          </div>

          <a href="#top" className={styles.backTopLink}>
            {copy.chrome.backToTop} ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
