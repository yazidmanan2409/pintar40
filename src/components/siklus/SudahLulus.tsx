import Link from "next/link";
import { t, type HleEvent, type Locale, type Stage } from "@/lib/hle";
import CangkangPengalaman from "@/components/CangkangPengalaman";
import KakiPintar from "@/components/KakiPintar";
import FokusAwal from "@/components/masuk/FokusAwal";

/**
 * AR-C, L-166 AFTER A PASS (the owner 2 Dec 07:43Z: once a learner has passed, a voluntary retake of that certifying
 * assessment is no longer permitted; Daisy, ux-1 1b36047c, 07:56Z (a)). /penguasaan reached by a link, a bookmark, the
 * back button or a stale «Mulai» after a pass in force (the database's PASSED_IN_FORCE): the page says so and is not a
 * redirect. Focus moves to its heading. The lessons come first, the result second, and nothing here starts anything:
 * no start control of any kind (not even a disabled one) and no answer hint.
 */
export default function SudahLulus({ tugas, eyebrow, locale, stage }: { tugas: string; eyebrow: string; locale: Locale; stage?: Stage }) {
  const s = (k: HleEvent) => t(k, "learner", { locale, stage });
  return (
    <>
      <CangkangPengalaman locale={locale} current="belajar" />
      <main id="isi" tabIndex={-1} className="pin-col">
        <Link className="pin-back" href={`/belajar/${tugas}`}>← {s("cycle.title")}</Link>
        <section className="pin-head" data-sudah-lulus="">
          <p className="pin-eyebrow">{eyebrow}</p>
          <h1 className="pin-h1" data-fokus-awal="" tabIndex={-1}>{s("siklus.di.penguasaan_sudah_lulus")}</h1>
          <p className="pin-intro">{s("siklus.di.penguasaan_sudah_lulus_arti")}</p>
          <div className="pin-actions">
            <Link className="pin-btn pin-primary" href={`/belajar/${tugas}`}>{s("siklus.aksi.pelajaran_buka")}</Link>
            <Link className="pin-btn" href={`/belajar/${tugas}/hasil`}>{s("siklus.aksi.hasil")}</Link>
          </div>
        </section>
        <FokusAwal />
        <KakiPintar />
      </main>
    </>
  );
}
