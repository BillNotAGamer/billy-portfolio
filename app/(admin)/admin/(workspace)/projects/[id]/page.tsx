import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/project-editor";
import { StatusBadge } from "@/components/admin/fields";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems, assetOptions } from "@/lib/cms/admin-data";
import type { WorkPayload } from "@/lib/cms/payloads";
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
    if (e instanceof CmsError) notFound();
    throw e;
  }
  if (item.kind !== "work") notFound();
  const items = await adminItems();
  const summary = items.find((i) => i.id === id)!;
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
  const en = item.payloads.en as WorkPayload;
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
              status={item.item.archivedAt ? "archived" : summary.status}
            />{" "}
            English and Vietnamese are edited together and published together.
          </p>
        </div>
      </header>
      <ProjectEditor
        key={`${item.versions.en}-${item.versions.vi}`}
        itemId={id}
        initial={{ en, vi: item.payloads.vi as WorkPayload }}
        versions={item.versions}
        slug={item.slug ?? ""}
        everReleased={item.everReleased}
        status={summary.status}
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
