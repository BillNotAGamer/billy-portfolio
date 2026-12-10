import type { Metadata } from "next";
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
import { indexable, publicMetadata } from "@/lib/site";
import { STUDIO_OG_ARTWORK } from "@/lib/studio/artwork";
import { readStudioPublicData } from "@/lib/studio/evidence";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const data = await readStudioPublicData(locale);
  const copy = data.copy;

  const metadata = publicMetadata({
    locale,
    path: "/studio",
    title:
      locale === "vi" ? "Không gian Studio 3D" : "The Private Studio in 3D",
    description: copy.meta.description,
    image: {
      url: STUDIO_OG_ARTWORK.url,
      width: STUDIO_OG_ARTWORK.width,
      height: STUDIO_OG_ARTWORK.height,
      alt: copy.meta.ogAlt,
    },
  });

  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      canonical: `/${locale}/work-with-me`,
    },
    robots: { index: false, follow: indexable() },
  };
}

export default async function ImmersiveStudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const data = await readStudioPublicData(locale);
  const props = { locale, copy: data.copy, data };
  return (
    <ImmersiveStudio
      locale={locale}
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
