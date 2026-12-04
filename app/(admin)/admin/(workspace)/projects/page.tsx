import Link from "next/link";
import { NewProject } from "@/components/admin/new-project";
import { StatusBadge } from "@/components/admin/fields";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems } from "@/lib/cms/admin-data";

export const metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; archived?: string }>;
}) {
  await requireOwnerPage();
  const { new: creating, archived } = await searchParams;
  const items = (await adminItems()).filter((i) => i.kind === "work");
  const gallery = (await adminItems()).find((i) => i.kind === "gallery");
  const shown = items
    .filter((i) => (archived ? !!i.archivedAt : !i.archivedAt))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  const bayOf = (id: string) =>
    gallery?.draftSlots.find((s) => s.target === id)?.slot;
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Projects</p>
          <h1>Works in the collection</h1>
          <p className="a-lede">
            Every published project appears in the Archive; up to eight hang in
            the Gallery Wing.
          </p>
        </div>
        <div className="a-actions">
          <Link
            className="a-btn ghost"
            href={archived ? "/admin/projects" : "/admin/projects?archived=1"}
          >
            {archived
              ? "Show current projects"
              : `Archived (${items.filter((i) => i.archivedAt).length})`}
          </Link>
          <NewProject open={creating === "1"} />
        </div>
      </header>
      <div className="a-table-wrap">
        <table className="a-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Project</th>
              <th scope="col">Status</th>
              <th scope="col">Gallery</th>
              <th scope="col">Last change</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.id}>
                <td>{String(i.order).padStart(2, "0")}</td>
                <td>
                  <Link className="a-title" href={`/admin/projects/${i.id}`}>
                    {i.title}
                  </Link>
                  <small>/{i.slug}</small>
                </td>
                <td>
                  <StatusBadge status={i.archivedAt ? "archived" : i.status} />
                </td>
                <td>
                  {bayOf(i.id) ? (
                    `Bay ${bayOf(i.id)!.slice(-2)}`
                  ) : (
                    <span className="a-hint">Archive only</span>
                  )}
                </td>
                <td>
                  <time dateTime={new Date(i.updatedAt).toISOString()}>
                    {new Date(i.updatedAt).toLocaleDateString("en-GB", {
                      dateStyle: "medium",
                    })}
                  </time>
                </td>
              </tr>
            ))}
            {shown.length === 0 ? (
              <tr>
                <td colSpan={5} className="a-hint">
                  Nothing here.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
