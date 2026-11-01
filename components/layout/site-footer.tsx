import Link from "next/link";
import type { Locale, PortfolioContent } from "@/content/portfolio";

export function SiteFooter({
  locale,
  content,
}: {
  locale: Locale;
  content: PortfolioContent;
}) {
  return (
    <footer className="site-footer">
      <p>© {new Date().getFullYear()} Billy Tran</p>
      <p>{content.footer.note}</p>
      <Link href={`/${locale}#top`}>{content.footer.backTop} ↗</Link>
    </footer>
  );
}
