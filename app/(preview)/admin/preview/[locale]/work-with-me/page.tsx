import { notFound } from "next/navigation";
import { StudioExperience } from "@/components/studio/studio-experience";
import { isLocale } from "@/content/portfolio";
import { requireOwnerPage } from "@/lib/auth/owner";
import { readBundle } from "@/lib/cms/bundle";
import { previewMediaUrl } from "@/lib/cms/view";
import { database } from "@/lib/db/client";
import { projectStudioBundle } from "@/lib/studio/evidence";

export const dynamic = "force-dynamic";

/** Authenticated owner draft preview of the Editorial Private Studio (never public, never cached). */
export default async function EditorialStudioPreview({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await requireOwnerPage();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bundle = await readBundle(database(), locale, "draft");
  const data = projectStudioBundle(locale, bundle, previewMediaUrl);
  return (
    <StudioExperience
      locale={locale}
      copy={data.copy}
      data={data}
      routeScope="preview"
    />
  );
}
