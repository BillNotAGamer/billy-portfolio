import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { beVietnamPro, newsreader } from "@/app/fonts";
import "./admin.css";

export const metadata: Metadata = {
  title: {
    default: "Museum administration — Billy",
    template: "%s — Museum administration",
  },
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};
export const viewport: Viewport = { themeColor: "#1d1a16" };

/** The private Editorial Management Workspace (its own document; never shares the public shell). */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${beVietnamPro.variable}`}
    >
      <body className="admin-body">{children}</body>
    </html>
  );
}
