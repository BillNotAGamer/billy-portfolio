import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { beVietnamPro, newsreader } from "@/app/fonts";
import { isLocale } from "@/content/portfolio";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Draft preview — Museum administration",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

/** The owner's draft preview: the public presentation, rendered from drafts, never cached. */
export default async function PreviewLayout({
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
        <div
          role="note"
          style={{
            position: "fixed",
            left: "50%",
            bottom: 14,
            transform: "translateX(-50%)",
            zIndex: 1000,
            background: "#8a5a22",
            color: "#fff",
            font: "600 12.5px/1.3 var(--font-be-vietnam-pro), sans-serif",
            letterSpacing: "0.04em",
            padding: "8px 14px",
            borderRadius: 999,
            boxShadow: "0 6px 24px rgb(0 0 0 / 30%)",
            whiteSpace: "nowrap",
          }}
        >
          Draft preview — not public ·{" "}
          <Link href="/admin" style={{ color: "#fff" }}>
            Back to the workspace
          </Link>
        </div>
      </body>
    </html>
  );
}
