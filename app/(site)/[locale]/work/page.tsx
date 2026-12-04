import { notFound, permanentRedirect } from "next/navigation";
import { isLocale } from "@/content/portfolio";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  permanentRedirect(`/${locale}#collection`);
}
