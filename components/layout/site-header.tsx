import Link from "next/link";
import type { Locale, PortfolioContent } from "@/content/portfolio";

type SiteHeaderProps = {
  locale: Locale;
  content: PortfolioContent;
  alternatePath: string;
  homeSections?: boolean;
};

export function SiteHeader({
  locale,
  content,
  alternatePath,
  homeSections = false,
}: SiteHeaderProps) {
  const sectionBase = homeSections ? "" : `/${locale}/`;
  const alternateLocale = locale === "en" ? "vi" : "en";

  return (
    <>
      <a className="skip-link" href="#main-content">
        {locale === "en" ? "Skip to content" : "Chuyển tới nội dung"}
      </a>
      <header className="site-header">
        <Link className="brand-mark" href={`/${locale}`}>
          <span aria-hidden="true">BT</span>
          <span className="brand-mark__name">Billy Tran</span>
        </Link>

        <nav className="desktop-nav" aria-label={content.nav.menu}>
          <Link href={`/${locale}/work`}>{content.nav.work}</Link>
          <Link href={`${sectionBase}#approach`}>{content.nav.approach}</Link>
          <a href={`${sectionBase}#contact`}>{content.nav.contact}</a>
        </nav>

        <div
          className="locale-switch"
          aria-label={locale === "en" ? "Language" : "Ngôn ngữ"}
        >
          <span aria-current="page">{locale.toUpperCase()}</span>
          <span aria-hidden="true">/</span>
          <Link
            href={alternatePath}
            lang={alternateLocale}
            hrefLang={alternateLocale}
          >
            {alternateLocale.toUpperCase()}
          </Link>
        </div>

        <details className="mobile-nav">
          <summary>{content.nav.menu}</summary>
          <nav aria-label={`${content.nav.menu} mobile`}>
            <Link href={`/${locale}/work`}>{content.nav.work}</Link>
            <Link href={`${sectionBase}#approach`}>{content.nav.approach}</Link>
            <a href={`${sectionBase}#contact`}>{content.nav.contact}</a>
          </nav>
        </details>
      </header>
    </>
  );
}
