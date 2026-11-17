import type { ReactNode } from "react";
import { newsreader, beVietnamPro } from "@/app/fonts";

export default async function PrototypeLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <html lang={locale === "vi" ? "vi" : "en"}>
      <body
        className={`${newsreader.variable} ${beVietnamPro.variable}`}
        style={{ margin: 0 }}
      >
        {children}
      </body>
    </html>
  );
}
