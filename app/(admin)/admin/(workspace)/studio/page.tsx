import { DraftRecoveryCard } from "@/components/admin/draft-recovery-card";
import { StatusBadge } from "@/components/admin/fields";
import { StudioEditor, type StudioTab } from "@/components/admin/studio-editor";
import { StudioInitButton } from "@/components/admin/studio-init-button";
import type { StudioWorkOption } from "@/components/admin/studio-evidence-curator";
import { publicContact } from "@/content/portfolio";
import { requireOwnerPage } from "@/lib/auth/owner";
import { adminItems, assetOptions } from "@/lib/cms/admin-data";
import { getEditable } from "@/lib/cms/service";
import { database } from "@/lib/db/client";

export const metadata = { title: "Private Studio" };
export const dynamic = "force-dynamic";

const VALID_TABS = new Set<StudioTab>([
  "overview",
  "arrival",
  "solutions",
  "evidence",
  "craft",
  "conversation",
  "settings",
]);

export default async function PrivateStudioAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireOwnerPage();
  const { tab: rawTab } = await searchParams;
  const initialTab: StudioTab =
    rawTab && VALID_TABS.has(rawTab as StudioTab)
      ? (rawTab as StudioTab)
      : "overview";

  const items = await adminItems();
  const studioSummary = items.find((i) => i.kind === "studio");
  const profileSummary = items.find((i) => i.kind === "profile");

  if (!studioSummary) {
    return (
      <>
        <header className="a-head">
          <div>
            <p className="a-eyebrow">Private Studio</p>
            <h1>The Curator&apos;s Studio</h1>
            <p className="a-lede">
              Manage all commercial copy, solutions, curated Evidence Wall
              projects, delivery methodology, and inquiry framing in English and
              Vietnamese for both Immersive 3D and Editorial Studio.
            </p>
          </div>
        </header>
        <section className="a-card">
          <h2>Initialize Private Studio content</h2>
          <p className="a-sub">
            The Private Studio CMS record has not been initialized in this
            database yet. Initializing seeds a private draft from the verified
            v1.1.0 commercial copy without modifying any Museum content or
            publishing automatically.
          </p>
          <div className="a-actions">
            <StudioInitButton />
          </div>
        </section>
      </>
    );
  }

  const db = database();
  const workSummaries = items.filter((i) => i.kind === "work");
  const [studioDetail, profileDetail, assets, workDetails] = await Promise.all([
    getEditable(db, studioSummary.id),
    profileSummary ? getEditable(db, profileSummary.id) : Promise.resolve(null),
    assetOptions(),
    Promise.all(workSummaries.map((w) => getEditable(db, w.id))),
  ]);

  if (
    !studioDetail.ok ||
    studioDetail.payloads.en.kind !== "studio" ||
    studioDetail.payloads.vi.kind !== "studio"
  ) {
    return (
      <>
        <header className="a-head">
          <div>
            <p className="a-eyebrow">Private Studio</p>
            <h1>Commercial Studio Content</h1>
            <p className="a-lede">
              <StatusBadge status="data-issue" /> Studio draft data requires
              recovery before it can be edited.
            </p>
          </div>
        </header>
        <DraftRecoveryCard
          itemId={studioDetail.item.id}
          internalKey={studioDetail.item.internalKey}
          dataIssue={
            studioDetail.dataIssue ?? {
              code: "malformed_draft",
              summary: "Saved studio draft does not match expected schema.",
              invalidLocales: ["en", "vi"],
            }
          }
          everReleased={studioDetail.everReleased}
          releaseCount={studioDetail.releases.length}
          backHref="/admin"
          backLabel="Back to dashboard"
        />
      </>
    );
  }

  const workOptions: StudioWorkOption[] = workSummaries
    .map((summary, idx) => {
      const detail = workDetails[idx];
      const enPayload =
        detail?.ok && detail.payloads.en.kind === "work"
          ? detail.payloads.en
          : null;
      const viPayload =
        detail?.ok && detail.payloads.vi.kind === "work"
          ? detail.payloads.vi
          : null;
      return {
        id: summary.id,
        slug: summary.slug ?? "",
        titleEn: enPayload?.text.title ?? summary.title,
        titleVi: viPayload?.text.title ?? summary.title,
        status: summary.status,
        archived: Boolean(summary.archivedAt),
        evidenceStatus: enPayload?.shared.evidenceStatus ?? "documented",
      };
    })
    .sort((a, b) => a.titleEn.localeCompare(b.titleEn));

  const profilePayload =
    profileDetail?.ok && profileDetail.payloads.en.kind === "profile"
      ? profileDetail.payloads.en
      : null;
  const contact = profilePayload?.shared.contact ?? {
    email: publicContact.email,
    github: publicContact.github,
    linkedin: publicContact.linkedin,
  };

  return (
    <>
      <header className="a-head">
        <div>
          <p className="a-eyebrow">Private Studio</p>
          <h1>Commercial Studio Content</h1>
          <p className="a-lede">
            One content authority powering both Immersive 3D (/[locale]/studio)
            and Editorial (/[locale]/work-with-me). Draft edits stay private
            until you explicitly publish.
          </p>
        </div>
      </header>

      <StudioEditor
        key={`${studioDetail.versions.en}-${studioDetail.versions.vi}`}
        itemId={studioSummary.id}
        initial={{
          en: studioDetail.payloads.en,
          vi: studioDetail.payloads.vi,
        }}
        versions={studioDetail.versions}
        status={studioSummary.status}
        releaseNumber={studioSummary.releaseNumber}
        publishedAt={
          studioSummary.publishedAt
            ? studioSummary.publishedAt.toISOString()
            : null
        }
        initialTab={initialTab}
        works={workOptions}
        assets={assets}
        contact={contact}
      />
    </>
  );
}
