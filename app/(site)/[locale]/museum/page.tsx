import { notFound, permanentRedirect } from "next/navigation";
import { isLocale } from "@/content/portfolio";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Preserve existing diagnostic/share URLs without changing their camera or renderer settings.
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const item of Array.isArray(value)
      ? value
      : value === undefined
        ? []
        : [value]) {
      query.append(key, item);
    }
  }
  permanentRedirect(`/${locale}${query.size ? `?${query}` : ""}`);
}
