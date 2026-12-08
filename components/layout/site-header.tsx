import Link from "next/link";
import { publicContact } from "@/content/portfolio";
import type { Locale, PortfolioContent } from "@/content/portfolio";

type SiteHeaderProps = {
  locale: Locale;
  content: PortfolioContent;
  alternatePath: string;
};

export function SiteHeader({
  locale,
  content,
  alternatePath,
}: SiteHeaderProps) {
  const alternateLocale = locale === "en" ? "vi" : "en";

  return (
    <>
      <a className="skip-link" href="#main-content">
        {locale === "en" ? "Skip to content" : "Chuyển tới nội dung"}
      </a>
      <header className="site-header">
        <Link className="brand-mark" href={`/${locale}`}>
          <span aria-hidden="true">B</span>
          <span className="brand-mark__name">
            BILLY / {locale === "en" ? "Case study" : "Hồ sơ dự án"}
          </span>
        </Link>

        <nav className="desktop-nav" aria-label={content.nav.menu}>
          <Link href={`/${locale}#collection`}>{content.nav.work}</Link>
          <Link href={`/${locale}/work-with-me`} prefetch={false}>
            {locale === "en" ? "Work with me" : "Hợp tác"}
          </Link>
          <a href={`mailto:${publicContact.email}`}>{content.nav.contact}</a>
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
            <Link href={`/${locale}#collection`}>{content.nav.work}</Link>
            <Link href={`/${locale}/work-with-me`} prefetch={false}>
              {locale === "en" ? "Work with me" : "Hợp tác"}
            </Link>
            <a href={`mailto:${publicContact.email}`}>{content.nav.contact}</a>
          </nav>
        </details>
      </header>
    </>
  );
}
