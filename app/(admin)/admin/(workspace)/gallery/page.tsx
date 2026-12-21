import { DraftRecoveryCard } from "@/components/admin/draft-recovery-card";
import { StatusBadge } from "@/components/admin/fields";
import {
  GalleryCurator,
  type CuratorWork,
} from "@/components/admin/gallery-curator";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems, assetOptions, workDrafts } from "@/lib/cms/admin-data";
import { ILLUSTRATIONS } from "@/lib/cms/payloads";
import { getEditable } from "@/lib/cms/service";
import { database } from "@/lib/db/client";

export const metadata = { title: "Gallery Curator" };
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  await requireOwnerPage();
  const items = await adminItems();
  const gallery = items.find((i) => i.kind === "gallery");
  if (!gallery)
    return (
      <p className="a-notice warn">
        The Gallery Wing has not been imported yet (npm run content:import).
      </p>
    );
  const [editable, assets, drafts] = await Promise.all([
    getEditable(database(), gallery.id),
    assetOptions(),
    workDrafts(),
  ]);
  if (
    !editable.ok ||
    editable.payloads.en.kind !== "gallery" ||
    editable.payloads.vi.kind !== "gallery"
  ) {
    return (
      <>
        <header className="a-head">
          <div>
            <p className="a-eyebrow">Gallery Curator</p>
            <h1>The Gallery Wing</h1>
            <p className="a-lede">
              <StatusBadge status="data-issue" /> Gallery Wing draft data
              requires recovery before it can be edited.
            </p>
          </div>
        </header>
        <DraftRecoveryCard
          itemId={editable.item.id}
          internalKey={editable.item.internalKey}
          dataIssue={
            editable.dataIssue ?? {
              code: "malformed_draft",
              summary: "Saved gallery draft does not match expected schema.",
              invalidLocales: ["en", "vi"],
            }
          }
          everReleased={editable.everReleased}
          releaseCount={editable.releases.length}
          backHref="/admin"
          backLabel="Back to dashboard"
        />
      </>
    );
  }
  const works: CuratorWork[] = [];
  for (const w of items.filter((i) => i.kind === "work")) {
    const image = drafts.get(w.id)?.shared.image ?? null;
    const asset =
      image?.kind === "asset"
        ? assets.find((a) => a.id === image.assetId)
        : undefined;
    works.push({
      id: w.id,
      slug: w.slug ?? "",
      title: w.title,
      status: w.status,
      archived: !!w.archivedAt,
      image:
        image?.kind === "illustration"
          ? { kind: "illustration", label: ILLUSTRATIONS[image.key] }
          : asset
            ? { kind: "asset", assetId: asset.id, width: asset.width ?? 320 }
            : null,
    });
  }
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Gallery Curator</p>
          <h1>The Gallery Wing</h1>
          <p className="a-lede">
            Eight bays along one straight corridor. One project per bay; a
            project hangs in one bay only; unpublished projects never appear to
            visitors.
          </p>
        </div>
      </header>
      <GalleryCurator
        key={`${editable.versions.en}-${editable.versions.vi}`}
        itemId={gallery.id}
        initialSlots={editable.slots}
        initialText={{
          en: editable.payloads.en,
          vi: editable.payloads.vi,
        }}
        versions={editable.versions}
        status={gallery.status}
        works={works}
      />
    </>
  );
}
