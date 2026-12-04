import { MediaLibrary } from "@/components/admin/media-library";
import { requireOwnerPage } from "@/lib/auth/owner";
import { database } from "@/lib/db/client";
import { listAssets } from "@/lib/media/service";

export const metadata = { title: "Media Library" };
export const dynamic = "force-dynamic";

export default async function MediaPage() {
  await requireOwnerPage();
  const assets = await listAssets(database());
  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Media Library</p>
          <h1>Images</h1>
          <p className="a-lede">
            Private originals in ImageKit; visitors receive only resized copies
            of approved images that a published page uses.
          </p>
        </div>
      </header>
      <MediaLibrary
        assets={assets.map((a) => ({
          id: a.id,
          label: a.label,
          state: a.state,
          classification: a.classification,
          width: a.width,
          height: a.height,
          bytes: a.bytes,
          mime: a.mime,
          rightsStatus: a.rightsStatus,
          redactionState: a.redactionState,
          source: a.provenance.source,
          notes: a.provenance.notes ?? "",
          createdAt: a.createdAt.toISOString(),
          draftUses: a.draftUses,
          liveUses: a.liveUses,
          deletionPending: !!a.deletionRequestedAt,
        }))}
      />
    </>
  );
}
