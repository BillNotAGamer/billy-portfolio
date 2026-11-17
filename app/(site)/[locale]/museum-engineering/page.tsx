import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/content/portfolio";
import { CameraCheck } from "@/components/museum/camera-check";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Museum engineering check",
  robots: { index: false, follow: false },
};
export default async function EngineeringPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ profile?: string }>;
}) {
  if (process.env.BILLY_MUSEUM_ENGINEERING !== "1") notFound();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { profile = "lab2" } = await searchParams;
  if (profile !== "lab1" && profile !== "lab2") notFound();
  return <CameraCheck profile={profile} locale={locale} />;
}
