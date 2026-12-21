import Link from "next/link";
import { notFound } from "next/navigation";
import { DraftRecoveryCard } from "@/components/admin/draft-recovery-card";
import { ProjectEditor } from "@/components/admin/project-editor";
import { StatusBadge } from "@/components/admin/fields";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems, assetOptions } from "@/lib/cms/admin-data";
import { CmsError, getEditable } from "@/lib/cms/service";
import { database } from "@/lib/db/client";

export const metadata = { title: "Edit project" };
export const dynamic = "force-dynamic";

export default async function EditProject({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwnerPage();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  let item;
  try {
    item = await getEditable(database(), id);
  } catch (e) {
    if (e instanceof CmsError && e.code === "not_found") notFound();
    throw e;
  }
  if (item.kind !== "work") notFound();
  const items = await adminItems();
  const summary = items.find((i) => i.id === id);
  const effectiveStatus = summary?.status ?? "draft-only";
  const placements = items
    .filter((i) => i.kind === "gallery" || i.kind === "signature")
    .flatMap((i) =>
      i.draftSlots
        .filter((s) => s.target === id)
        .map((s) =>
          i.kind === "gallery"
            ? `Gallery Wing bay ${s.slot.slice(-2)}`
            : `Grand Hall ${s.slot.replace("exhibit-", "exhibit ").toUpperCase()}`,
        ),
    );
  if (
    !item.ok ||
    item.payloads.en.kind !== "work" ||
    item.payloads.vi.kind !== "work"
  ) {
    return (
      <>
        <header className="a-head">
          <div>
            <p className="a-eyebrow">
              <Link href="/admin/projects">Projects</Link> /{" "}
              {item.slug ?? item.item.internalKey}
            </p>
            <h1>{summary?.title ?? item.slug ?? item.item.internalKey}</h1>
            <p className="a-lede">
              <StatusBadge
                status={item.item.archivedAt ? "archived" : effectiveStatus}
              />{" "}
              <StatusBadge status="data-issue" /> Draft data requires attention
              before it can be opened in the form editor.
            </p>
          </div>
        </header>
        <DraftRecoveryCard
          itemId={item.item.id}
          internalKey={item.item.internalKey}
          dataIssue={
            item.dataIssue ?? {
              code: "malformed_draft",
              summary: "Saved work draft does not match expected schema.",
              invalidLocales: ["en", "vi"],
            }
          }
          everReleased={item.everReleased}
          releaseCount={item.releases.length}
          backHref={
            item.item.archivedAt
              ? "/admin/projects?archived=1"
              : "/admin/projects"
          }
          backLabel="Back to projects"
        />
      </>
    );
  }
  const en = item.payloads.en;
  const vi = item.payloads.vi;
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">
            <Link href="/admin/projects">Projects</Link> / {item.slug}
          </p>
          <h1>{en.text.title || "Untitled project"}</h1>
          <p className="a-lede">
            <StatusBadge
              status={item.item.archivedAt ? "archived" : effectiveStatus}
            />{" "}
            English and Vietnamese are edited together and published together.
          </p>
        </div>
      </header>
      <ProjectEditor
        key={`${item.versions.en}-${item.versions.vi}`}
        itemId={id}
        initial={{ en, vi }}
        versions={item.versions}
        slug={item.slug ?? ""}
        everReleased={item.everReleased}
        status={effectiveStatus}
        archived={!!item.item.archivedAt}
        assets={await assetOptions()}
        releases={item.releases.map((r) => ({
          number: r.number,
          locale: r.locale,
          publishedAt: r.publishedAt.toISOString(),
        }))}
        placements={placements}
      />
    </>
  );
}
