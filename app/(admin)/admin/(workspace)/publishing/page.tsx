import Link from "next/link";
import { ItemActions } from "@/components/admin/item-actions";
import { StatusBadge } from "@/components/admin/fields";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems } from "@/lib/cms/admin-data";
import { recentAudit } from "@/lib/cms/service";
import { database } from "@/lib/db/client";

export const metadata = { title: "Publishing" };
export const dynamic = "force-dynamic";

const KIND = {
  work: "Project",
  profile: "Museum rooms",
  studio: "Private Studio",
  signature: "Grand Hall",
  gallery: "Gallery Wing",
} as const;

export default async function PublishingPage() {
  await requireOwnerPage();
  const [items, audit] = await Promise.all([
    adminItems(),
    recentAudit(database(), 60),
  ]);
  const rows = items
    .filter((i) => !i.archivedAt)
    .sort(
      (a, b) =>
        (a.kind === "work" ? 1 : 0) - (b.kind === "work" ? 1 : 0) ||
        a.order - b.order,
    );
  const href = (i: (typeof items)[number]) =>
    i.kind === "work"
      ? `/admin/projects/${i.id}`
      : i.kind === "gallery"
        ? "/admin/gallery"
        : i.kind === "studio"
          ? "/admin/studio"
          : i.kind === "signature"
            ? "/admin/museum?room=grand-hall"
            : "/admin/museum";
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Publishing</p>
          <h1>What visitors see</h1>
          <p className="a-lede">
            Each publication writes a new, permanent release in both languages
            and moves the public pointer in one step. Unpublishing a project
            also removes its Gallery Wing position.
          </p>
        </div>
        <div className="a-actions">
          <Link className="a-btn" href="/admin/preview/en" target="_blank">
            Preview all drafts (EN) ↗
          </Link>
          <Link className="a-btn" href="/admin/preview/vi" target="_blank">
            (VI) ↗
          </Link>
        </div>
      </header>
      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th scope="col">Content</th>
              <th scope="col">Kind</th>
              <th scope="col">Status</th>
              <th scope="col">Release</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id}>
                <td>
                  <Link className="a-title" href={href(i)}>
                    {i.title}
                  </Link>
                  {i.slug ? <small>/{i.slug}</small> : null}
                </td>
                <td>{KIND[i.kind]}</td>
                <td>
                  <StatusBadge status={i.status} />
                </td>
                <td>
                  {i.releaseNumber ? `No. ${i.releaseNumber}` : "—"}
                  {i.publishedAt ? (
                    <small>
                      {new Date(i.publishedAt).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </small>
                  ) : null}
                </td>
                <td>
                  <ItemActions
                    itemId={i.id}
                    versions={i.versions}
                    status={i.status}
                    canUnpublish={i.kind === "work"}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="a-card a-section">
        <h2>Audit trail</h2>
        <p className="a-sub">
          Append-only. Identifiers and outcomes only; no content, passwords,
          codes or provider details.
        </p>
        <ul className="a-audit">
          {audit.map((e) => (
            <li key={e.id}>
              <time dateTime={e.occurredAt.toISOString()}>
                {e.occurredAt.toLocaleString("en-GB", {
                  dateStyle: "medium",
                  timeStyle: "medium",
                })}
              </time>
              <span>
                <code>{e.action}</code> · {e.actorKind}
                {e.itemId ? ` · item ${e.itemId.slice(0, 8)}` : ""}
                {e.assetId ? ` · image ${e.assetId.slice(0, 8)}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
