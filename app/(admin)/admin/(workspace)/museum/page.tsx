import Link from "next/link";
import { DraftRecoveryCard } from "@/components/admin/draft-recovery-card";
import {
  ProfileEditor,
  SignatureEditor,
} from "@/components/admin/museum-editors";
import { StatusBadge } from "@/components/admin/fields";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems, assetOptions } from "@/lib/cms/admin-data";
import { getEditable } from "@/lib/cms/service";
import { database } from "@/lib/db/client";

export const metadata = { title: "Museum Content" };
export const dynamic = "force-dynamic";

const ROOMS = [
  { key: "light-court", label: "01 Light Court" },
  { key: "threshold", label: "02 Threshold" },
  { key: "grand-hall", label: "03 Grand Hall" },
  { key: "gallery-wing", label: "04 Gallery Wing" },
  { key: "the-maker", label: "05 The Maker" },
  { key: "archive", label: "Archive" },
] as const;
type RoomKey = (typeof ROOMS)[number]["key"];

export default async function MuseumPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  await requireOwnerPage();
  const { room: wanted } = await searchParams;
  const room: RoomKey = ROOMS.some((r) => r.key === wanted)
    ? (wanted as RoomKey)
    : "light-court";
  const items = await adminItems();
  const profile = items.find((i) => i.kind === "profile");
  const signature = items.find((i) => i.kind === "signature");
  const gallery = items.find((i) => i.kind === "gallery");
  if (!profile || !signature || !gallery)
    return (
      <p className="a-notice warn">
        The museum content has not been imported yet (npm run content:import).
      </p>
    );
  const owner =
    room === "grand-hall"
      ? signature
      : room === "gallery-wing"
        ? gallery
        : profile;
  const editable = await getEditable(database(), owner.id);
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Museum Content</p>
          <h1>The five destinations</h1>
          <p className="a-lede">
            Words, links and the portrait. The building, the sculptures, the
            light and the camera stay in code.
          </p>
        </div>
        <StatusBadge status={owner.status} />
      </header>
      <nav className="a-tabs" aria-label="Destinations">
        {ROOMS.map((r) => (
          <Link
            key={r.key}
            href={`/admin/museum?room=${r.key}`}
            aria-current={r.key === room ? "page" : undefined}
            style={{
              padding: "10px 14px",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 13.5,
              color: r.key === room ? "var(--ink)" : "var(--muted)",
              borderBottom:
                r.key === room
                  ? "2px solid var(--bronze)"
                  : "2px solid transparent",
              whiteSpace: "nowrap",
            }}
          >
            {r.label}
          </Link>
        ))}
      </nav>
      {!editable.ok ? (
        <DraftRecoveryCard
          itemId={editable.item.id}
          internalKey={editable.item.internalKey}
          dataIssue={editable.dataIssue}
          everReleased={editable.everReleased}
          releaseCount={editable.releases.length}
          backHref="/admin"
          backLabel="Back to dashboard"
        />
      ) : room === "grand-hall" &&
        editable.payloads.en.kind === "signature" &&
        editable.payloads.vi.kind === "signature" ? (
        <SignatureEditor
          key={`${editable.versions.en}-${editable.versions.vi}`}
          itemId={owner.id}
          initial={{
            en: editable.payloads.en,
            vi: editable.payloads.vi,
          }}
          versions={editable.versions}
          status={owner.status}
          slots={editable.slots}
          works={items
            .filter((i) => i.kind === "work" && !i.archivedAt)
            .map((w) => ({ id: w.id, title: w.title, status: w.status }))}
        />
      ) : room === "gallery-wing" && editable.payloads.en.kind === "gallery" ? (
        <section className="a-card">
          <h2>The Gallery Wing</h2>
          <p className="a-sub">{editable.payloads.en.text.heading}</p>
          <p>
            The wing’s introduction and its eight bays are curated together in
            the <Link href="/admin/gallery">Gallery Curator</Link>.
          </p>
        </section>
      ) : room !== "grand-hall" &&
        room !== "gallery-wing" &&
        editable.payloads.en.kind === "profile" &&
        editable.payloads.vi.kind === "profile" ? (
        <ProfileEditor
          key={`${room}-${editable.versions.en}-${editable.versions.vi}`}
          itemId={owner.id}
          initial={{
            en: editable.payloads.en,
            vi: editable.payloads.vi,
          }}
          versions={editable.versions}
          status={owner.status}
          room={room}
          assets={await assetOptions()}
        />
      ) : (
        <DraftRecoveryCard
          itemId={editable.item.id}
          internalKey={editable.item.internalKey}
          dataIssue={{
            code: "malformed_draft",
            summary:
              "Saved room draft kind does not match this destination and requires recovery.",
            invalidLocales: ["en", "vi"],
          }}
          everReleased={editable.everReleased}
          releaseCount={editable.releases.length}
          backHref="/admin"
          backLabel="Back to dashboard"
        />
      )}
    </>
  );
}
