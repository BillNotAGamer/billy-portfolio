import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { beVietnamPro, newsreader } from "@/app/fonts";
import { StudioPortalHost } from "@/components/studio/studio-portal";
import { isLocale, locales } from "@/content/portfolio";
import "@/app/globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale}
      className={`${newsreader.variable} ${beVietnamPro.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        {children}
        <StudioPortalHost />
      </body>
    </html>
  );
}
