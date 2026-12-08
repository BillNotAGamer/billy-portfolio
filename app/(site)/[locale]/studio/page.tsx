import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ImmersiveStudio } from "@/components/studio/immersive/immersive-studio";
import {
  StudioInvitation,
  StudioSolutions,
  StudioEvidence,
  StudioMethod,
  StudioConversation,
} from "@/components/studio/studio-chapters";
import { isLocale } from "@/content/portfolio";
import { getStudioContent } from "@/content/studio";
import { STUDIO_OG_ARTWORK } from "@/lib/studio/artwork";
import { readStudioPublicData } from "@/lib/studio/evidence";
import { indexable, publicMetadata } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getStudioContent(locale);
  const metadata = publicMetadata({
    locale,
    path: "/studio",
    title:
      locale === "vi" ? "Không gian Studio 3D" : "The Private Studio in 3D",
    description: copy.meta.description,
    image: { ...STUDIO_OG_ARTWORK, alt: copy.meta.ogAlt },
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

export default async function Studio({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getStudioContent(locale);
  const data = await readStudioPublicData(
    locale,
    copy.evidence.billyEntry.title,
  );
  const props = { locale, copy, data };
  return (
    <ImmersiveStudio
      locale={locale}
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
