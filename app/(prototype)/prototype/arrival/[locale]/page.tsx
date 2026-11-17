import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/content/portfolio";
import { arrivalFixture } from "@/components/museum-prototype/arrival-fixture";
import { ArrivalCanvas } from "@/components/museum-prototype/arrival-canvas";
import styles from "./arrival.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Arrival — Billy Museum / S0 study",
  robots: { index: false, follow: false, nocache: true },
};

export default async function ArrivalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.BILLY_MUSEUM_PROTOTYPE !== "1") notFound();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const fixture = arrivalFixture(locale);
  const vi = locale === "vi";
  return (
    <main className={styles.arrival} lang={locale}>
      <a className={styles.skip} href="#editorial">
        {vi ? "Đến nội dung" : "Skip to content"}
      </a>
      <header className={styles.header}>
        <a className={styles.brand} href={`/${locale}`}>
          BILLY{" "}
          <span>
            THE MUSEUM OF
            <br />
            BUILT WORLDS
          </span>
        </a>
        <nav aria-label={vi ? "Điều hướng" : "Navigation"}>
          <a href={`/${locale}/work`}>{vi ? "Dự án" : "Works"}</a>
          <a href={`/${locale}#approach`}>{vi ? "Phương pháp" : "Approach"}</a>
        </nav>
        <a className={styles.commission} href={fixture.maker.contactHref}>
          {fixture.maker.commissionLabel} ↗
        </a>
      </header>
      <div className={styles.sculpture}>
        <ArrivalCanvas />
        <div className={styles.artLabel} aria-hidden="true">
          <span>
            THE
            <br />
            FOLIO
            <br />
            CORE
          </span>
          <i />
          01 / MATERIAL STUDY
        </div>
      </div>
      <section id="editorial" className={styles.editorial}>
        <p className={styles.eyebrow}>
          01 / {vi ? "KHỞI ĐẦU" : "ARRIVAL"}
          <span />
        </p>
        <h1 aria-label={fixture.maker.displayName}>BILLY</h1>
        <p className={styles.role}>
          {vi ? "Lập trình viên độc lập &" : "Independent developer &"}
          <br />
          {vi ? "Tư vấn kỹ thuật." : "technical consultant."}
        </p>
        <p className={styles.description}>{fixture.maker.headline}</p>
        <div className={styles.actions}>
          <a href={`/${locale}/work`}>
            {vi ? "XEM CÁC DỰ ÁN" : "VIEW SELECTED WORKS"}
            <span>↗</span>
          </a>
          <a href={`/${locale}`}>
            {vi ? "HỒ SƠ CHUYÊN MÔN" : "THE PROFESSIONAL ARCHIVE"}
          </a>
        </div>
      </section>
      <footer className={styles.footer}>
        <p>
          ↓{" "}
          <span>
            {vi ? "KHÔNG GIAN ĐƯỢC XÂY DỰNG" : "BUILT WITH INTENTION"}
            <br />
            {vi ? "CÂU CHUYỆN CÓ CƠ SỞ" : "STORIES WITH SUBSTANCE"}
          </span>
        </p>
        <p>S0 / {vi ? "NGHIÊN CỨU Ý NIỆM" : "CONCEPTUAL SPATIAL STUDY"}</p>
        <a href={`/prototype/arrival/${vi ? "en" : "vi"}`}>
          {vi ? "EN" : "VI"} ↗
        </a>
      </footer>
    </main>
  );
}
