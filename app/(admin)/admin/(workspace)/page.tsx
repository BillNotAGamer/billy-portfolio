import Link from "next/link";
import { RefreshPublicButton } from "@/components/admin/refresh-button";
import { StatusBadge } from "@/components/admin/fields";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems } from "@/lib/cms/admin-data";
import { recentAudit } from "@/lib/cms/service";
import { database } from "@/lib/db/client";
import { listAssets } from "@/lib/media/service";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const ACTION_TEXT: Record<string, string> = {
  "content.published": "Published",
  "content.unpublished": "Unpublished",
  "draft.saved": "Draft saved",
  "draft.reverted": "Draft discarded",
  "exhibition.reordered": "Placements changed",
  "relation.visibility_changed": "Gallery placement withdrawn",
  "item.created": "Created",
  "item.archived": "Archived",
  "item.restored": "Restored",
  "item.deleted": "Deleted",
  "media.uploaded": "Image uploaded",
  "media.validated": "Image approved",
  "media.rejected": "Image rejected",
  "media.deleted": "Image deleted",
  "media.replaced_in_drafts": "Image replaced in drafts",
  "auth.signed_in": "Signed in",
  "auth.sign_in_failed": "Failed sign-in attempt",
  "auth.step_up": "Second factor confirmed",
  "content.imported": "Repository content imported",
  "owner.provisioned": "Owner account created",
  "cache.revalidated": "Public pages refreshed",
};

export default async function Dashboard() {
  const owner = await requireOwnerPage();
  const [items, assets, audit] = await Promise.all([
    adminItems(),
    listAssets(database()),
    recentAudit(database(), 14),
  ]);
  const works = items.filter((i) => i.kind === "work" && !i.archivedAt);
  const gallery = items.find((i) => i.kind === "gallery");
  const studio = items.find((i) => i.kind === "studio");
  const pending = items.filter(
    (i) =>
      !!i.dataIssue ||
      i.status === "changed" ||
      (i.status === "draft-only" && !i.archivedAt),
  );
  const awaiting = assets.filter((a) => a.state === "quarantined");
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Editorial Management Workspace</p>
          <h1>Good to see you, {owner.name.split(" ")[0]}.</h1>
          <p className="a-lede">
            Drafts never change what visitors see. Publishing checks both
            languages and every image first.
          </p>
        </div>
        <div className="a-actions">
          <Link className="a-btn" href="/admin/preview/en" target="_blank">
            Preview drafts ↗
          </Link>
          <Link className="a-btn primary" href="/admin/projects?new=1">
            New project
          </Link>
        </div>
      </header>
      <div className="a-grid cols-3">
        <div className="a-card a-stat">
          <b>
            {
              works.filter(
                (w) => w.status === "published" || w.status === "changed",
              ).length
            }
          </b>
          <span>published projects of {works.length}</span>
        </div>
        <div className="a-card a-stat">
          <b>{gallery?.draftSlots.length ?? 0} / 8</b>
          <span>Gallery Wing bays assigned (draft)</span>
        </div>
        <div className="a-card a-stat">
          <b>{pending.length}</b>
          <span>items with unpublished changes</span>
        </div>
        <div className="a-card a-stat">
          <b>{awaiting.length}</b>
          <span>images awaiting your review</span>
        </div>
        <div className="a-card a-stat">
          <b>
            {studio ? (
              <StatusBadge status={studio.status} />
            ) : (
              <StatusBadge status="draft-only" />
            )}
          </b>
          <span>
            <Link href="/admin/studio">Private Studio</Link>{" "}
            {studio ? "" : "(not yet initialized)"}
          </span>
        </div>
      </div>
      <div className="a-grid cols-2 a-section">
        <section className="a-card">
          <h2>Needs attention</h2>
          <p className="a-sub">Saved drafts that are not published yet.</p>
          {pending.length ? (
            <ul className="a-audit">
              {pending.map((i) => (
                <li key={i.id}>
                  <StatusBadge status={i.dataIssue ? "data-issue" : i.status} />
                  <Link
                    href={
                      i.kind === "work"
                        ? `/admin/projects/${i.id}`
                        : i.kind === "gallery"
                          ? "/admin/gallery"
                          : i.kind === "studio"
                            ? "/admin/studio"
                            : "/admin/museum"
                    }
                  >
                    {i.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-notice ok">Everything saved is published.</p>
          )}
          {awaiting.length ? (
            <p className="a-notice warn" style={{ marginTop: 12 }}>
              {awaiting.length} image{awaiting.length === 1 ? " is" : "s are"}{" "}
              waiting for a rights and redaction review in the{" "}
              <Link href="/admin/media">Media Library</Link>.
            </p>
          ) : null}
        </section>
        <section className="a-card">
          <h2>Recent activity</h2>
          <p className="a-sub">
            From the audit trail (identifiers only, never content).
          </p>
          <ul className="a-audit">
            {audit.map((e) => (
              <li key={e.id}>
                <time dateTime={e.occurredAt.toISOString()}>
                  {e.occurredAt.toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
                <span>
                  {ACTION_TEXT[e.action] ?? e.action}
                  {e.actorKind === "system" ? " · system" : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="a-card a-section">
        <h2>Public pages</h2>
        <p className="a-sub">
          Publishing refreshes the museum automatically. Use this after a
          command-line import or if a page looks out of date.
        </p>
        <RefreshPublicButton />
      </section>
    </>
  );
}
