import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LivingMuseum } from "@/components/museum-lab2/living";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Billy / The Living Museum ? LAB2",
  robots: { index: false, follow: false, nocache: true },
};
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.BILLY_MUSEUM_LAB2 !== "1") notFound();
  const { locale } = await params;
  if (locale !== "en" && locale !== "vi") notFound();
  return <LivingMuseum locale={locale} />;
}
