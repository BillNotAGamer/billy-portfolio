import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Journey } from "@/components/museum-lab1/journey";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Billy / Journey 01 ? LAB1",
  robots: { index: false, follow: false, nocache: true },
};
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.BILLY_MUSEUM_LAB1 !== "1") notFound();
  const { locale } = await params;
  if (locale !== "en" && locale !== "vi") notFound();
  return <Journey locale={locale} />;
}
