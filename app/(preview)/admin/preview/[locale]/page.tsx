import { notFound } from "next/navigation";
import { Museum, type Anatomy } from "@/components/astra/museum";
import { isLocale } from "@/content/portfolio";
import { requireOwnerPage } from "@/lib/auth/owner";
import { readBundle } from "@/lib/cms/bundle";
import {
  forClient,
  previewMediaUrl,
  toMuseum,
  UnavailableError,
} from "@/lib/cms/view";
import { database } from "@/lib/db/client";

export const dynamic = "force-dynamic";

/** The whole museum as the drafts would show it (authenticated, never cached, never indexed). */
export default async function MuseumPreview({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await requireOwnerPage();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  let museum;
  try {
    museum = toMuseum(
      await readBundle(database(), locale, "draft"),
      previewMediaUrl,
    );
  } catch (e) {
    if (e instanceof UnavailableError) notFound();
    throw e;
  }
  const anatomy: Record<string, Anatomy> = {};
  for (const work of museum.works)
    if (work.caseStudy?.interaction.kind === "cross-section")
      anatomy[work.slug] = {
        title: work.caseStudy.interaction.title,
        layers: work.caseStudy.interaction.layers,
        disclaimer: work.caseStudy.interaction.disclaimer,
      };
  const previewWorkIds = Object.fromEntries(
    museum.works.map((work) => [work.slug, work.id]),
  );
  return (
    <Museum
      locale={locale}
      museum={forClient(museum)}
      anatomy={anatomy}
      routeScope="preview"
      previewWorkIds={previewWorkIds}
    />
  );
}
