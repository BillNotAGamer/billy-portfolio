import { notFound } from "next/navigation";
import { ImmersiveStudio } from "@/components/studio/immersive/immersive-studio";
import {
  StudioConversation,
  StudioEvidence,
  StudioInvitation,
  StudioMethod,
  StudioSolutions,
} from "@/components/studio/studio-chapters";
import { isLocale } from "@/content/portfolio";
import { requireOwnerPage } from "@/lib/auth/owner";
import { readBundle } from "@/lib/cms/bundle";
import { previewMediaUrl } from "@/lib/cms/view";
import { database } from "@/lib/db/client";
import { projectStudioBundle } from "@/lib/studio/evidence";

export const dynamic = "force-dynamic";

/** Authenticated owner draft preview of the Immersive 3D Private Studio (never public, never cached). */
export default async function ImmersiveStudioPreview({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await requireOwnerPage();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bundle = await readBundle(database(), locale, "draft");
  const data = projectStudioBundle(locale, bundle, previewMediaUrl);
  const props = { locale, copy: data.copy, data };
  return (
    <ImmersiveStudio
      locale={locale}
      routeScope="preview"
      invitationHeadline={data.copy.invitation.headline}
      inquiryLabel={data.copy.chrome.primaryCta}
      chapters={{
        "the-arrival": <StudioInvitation {...props} immersive />,
        "the-creation-table": <StudioSolutions {...props} />,
        "the-evidence-wall": <StudioEvidence {...props} />,
        "the-craft": <StudioMethod {...props} immersive />,
        "the-conversation": <StudioConversation {...props} />,
      }}
    />
  );
}
