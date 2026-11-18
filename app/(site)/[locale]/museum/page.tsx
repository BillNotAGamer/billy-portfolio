import { notFound } from "next/navigation";
import {
  getContent,
  getProjects,
  isLocale,
  publicContact,
} from "@/content/portfolio";
import { Museum } from "@/components/astra/museum";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Billy — The Living Museum",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.BILLY_ASTRA !== "1") notFound();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Museum
      locale={locale}
      projects={getProjects(locale)}
      hero={getContent(locale).hero}
      email={publicContact.email}
    />
  );
}
