import Link from "next/link";
import { TeksBaris } from "@/components/teks/Teks";
import PetaBacaan from "@/components/siklus/PetaBacaan";
import Bagian from "@/components/blok/Bagian";
import { t, type Locale, type Stage } from "@/lib/hle";
import type { LessonEntry, Outcome, ReadingMapCard } from "@/lib/assessment-engine/types";
import { bacaLagiHasil, judulSaranPemetaan, judulSaranPenguasaan, kartuPemetaan } from "@/lib/saran-bab";

/**
 * AR-C row 5 (C-5 + L-59): THE TWO RECOMMENDATION BLOCKS ON THE CHAPTER PAGE AND /peta, two components, two reads,
 * nothing shared but the page they sit on (C-5 cond. 4). Each carries its own eyebrow (Daisy's ARC-KATA §8).
 */

/**
 * The Pemetaan Awal's map, from its own sitting. Beside a certifying Uji Penguasaan result its KUAT cards are dropped
 * (kartuPemetaan); with nothing left the block is not drawn at all, eyebrow included (Daisy 12:27Z). PetaBacaan draws
 * map.tingkat.arti under its cards, so it shows only while a tier mark does.
 */
export function BlokPemetaan({ kartu, disampingSertifikasi, disampingLulus = false, tingkat, locale, stage }: { tingkat: 2 | 3; kartu: readonly ReadingMapCard[]; disampingSertifikasi: boolean; disampingLulus?: boolean; locale: Locale; stage?: Stage }) {
  // R5-C (Sharon (a)): the only other thing it learns of the Uji Penguasaan is whether that certifying result passed
  const tampil = kartuPemetaan(kartu, disampingSertifikasi, disampingLulus);
  if (tampil.length === 0) return null;
  return (
    <Bagian id="pin-saran-pemetaan" tingkat={tingkat} judul={judulSaranPemetaan(locale)} dataAttr={{ "data-saran": "pemetaan" }}>
      <PetaBacaan kartu={tampil} locale={locale} stage={stage} />
    </Bagian>
  );
}

/**
 * The Uji Penguasaan's «Baca lagi», from the sitting in force: exactly the result page's list (bacaLagiHasil, D5-1),
 * names only, with hasil.baca_lagi_arti under it, unchanged. Never a KUAT card. Not drawn without a section or an ordinal.
 */
export function BlokPenguasaan({ outcome, peta, pelajaran, tugas, tingkat, locale, stage }: {
  tingkat: 2 | 3; outcome: Outcome | null; peta: readonly ReadingMapCard[]; pelajaran: readonly LessonEntry[]; tugas: string; locale: Locale; stage?: Stage;
}) {
  const baca = bacaLagiHasil(outcome, peta, pelajaran);
  const judul = outcome ? judulSaranPenguasaan(outcome.percobaan_ke, locale) : null;
  if (baca.length === 0 || !judul) return null;
  return (
    <Bagian id="pin-saran-penguasaan" tingkat={tingkat} judul={judul} dataAttr={{ "data-saran": "penguasaan" }}>
      <p className="pin-ulang-judul">{t("hasil.baca_lagi", "learner", { locale, stage })}</p>
      <ul className="pin-ulang">
        {baca.map((b) => (
          <li key={b.kode} data-baca-kode={b.kode}>
            {b.lessonId ? <Link href={`/belajar/${tugas}/pelajaran/${b.lessonId}`}>{b.pelajaran}</Link> : null}
            {b.lessonId ? " · " : ""}<TeksBaris teks={b.nama} />
          </li>
        ))}
      </ul>
      <p className="pin-meta">{t("hasil.baca_lagi_arti", "learner", { locale, stage })}</p>
    </Bagian>
  );
}
