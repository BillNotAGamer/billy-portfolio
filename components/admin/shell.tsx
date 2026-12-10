"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "◈" },
  { href: "/admin/projects", label: "Projects", icon: "▤" },
  { href: "/admin/media", label: "Media Library", icon: "▣" },
  { href: "/admin/gallery", label: "Gallery Curator", icon: "▥" },
  { href: "/admin/museum", label: "Museum Content", icon: "◰" },
  { href: "/admin/studio", label: "Private Studio", icon: "◫" },
  { href: "/admin/publishing", label: "Publishing", icon: "◎" },
  { href: "/admin/account", label: "Account & Security", icon: "◇" },
];

function SignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="a-btn small"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await authClient.signOut();
        router.push("/admin/login");
        router.refresh();
      }}
    >
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function AdminNav({
  ownerName,
  expiresAt,
}: {
  ownerName: string;
  expiresAt: string;
}) {
  const path = usePathname();
  const current = (href: string) =>
    href === "/admin" ? path === "/admin" : path.startsWith(href);
  const brand = (
    <Link className="a-brand" href="/admin">
      <strong>BILLY</strong>
      <span>Museum administration</span>
    </Link>
  );
  return (
    <aside className="a-side">
      <div className="a-mobile-bar">
        {brand}
        <SignOut />
      </div>
      {brand}
      <nav className="a-nav" aria-label="Workspace">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={current(n.href) ? "page" : undefined}
            prefetch={false}
          >
            <i aria-hidden="true">{n.icon}</i>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="a-side-foot">
        <span>
          Signed in as <b>{ownerName}</b>
          <br />
          Session ends by{" "}
          {new Date(expiresAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        <a href="/en" target="_blank" rel="noreferrer">
          Open the museum ↗
        </a>
        <a href="/en/studio" target="_blank" rel="noreferrer">
          Open the studio ↗
        </a>
        <SignOut />
      </div>
    </aside>
  );
}
