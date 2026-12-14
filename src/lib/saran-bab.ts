import { format, t, type Locale } from "@/lib/hle";
import type { LessonEntry, Outcome, ReadingMapCard } from "@/lib/assessment-engine/types";
import { bagianUlang, hasilTanpaPutusan, ketuntasan, type BagianUlang } from "@/lib/siklus";
import { isi } from "@/lib/isi";

/**
 * AR-C row 5 (C-5 + L-59; the design in ARC-BUILD.md «Row 5», Sharon 12:24Z with D5-1, Daisy 12:27Z): A CHAPTER'S TWO
 * RECOMMENDATIONS, EACH FROM ITS OWN SITTING AND NAMED BY ITS SOURCE. Pure: the pages read, these decide what is drawn.
 *
 *   - The Pemetaan Awal's map (its own sitting, pre_in_force) is advice on what to read first. Beside a CERTIFYING Uji
 *     Penguasaan result in force, its KUAT cards («Sudah kuat») would read as a mastery verdict next to «Belum lulus» /
 *     «Lulus», so there, and only there, they are dropped; the other cards keep their order (Sharon C-5 cond. 3; Daisy).
 *   - The Uji Penguasaan's «Baca lagi» is exactly the result page's list for the sitting in force (D5-1): one function,
 *     bacaLagiHasil, draws both, so the chapter page, /peta and the result page can never say different things.
 *   - Neither is computed from the other (cond. 4): the only thing the Pemetaan Awal block learns of the Uji Penguasaan is
 *     whether a certifying result sits beside it.
 */

/**
 * The Pemetaan Awal block's cards. Never a BACA_LAGI row: only a certifying sitting's map carries one, so a certifying
 * id fed to this block draws nothing (C-5 cond. 5(ii)). Beside a certifying result, no KUAT card.
 */
export function kartuPemetaan(kartu: readonly ReadingMapCard[], disampingSertifikasi: boolean, disampingLulus = false): ReadingMapCard[] {
  // AR-C row 5, Sharon's R5-C ruling (a): beside a certifying result in force that PASSED, «Perlu dibaca» would read as a
  // competing verdict (the cause of cond. 3), so the Pemetaan Awal draws nothing; beside «Belum lulus» its other cards stay
  if (disampingSertifikasi && disampingLulus) return [];
  return kartu.filter((k) => k.tingkat !== "BACA_LAGI" && !(disampingSertifikasi && k.tingkat === "KUAT"));
}

/**
 * The sections the result page lists to read again for one Uji Penguasaan sitting, in its order (D5-1: the chapter
 * page and /peta draw exactly this). A certifying result: the server's codes to read again, on a pass too (ruling 74a);
 * any other result: the parts below its sealed mark and the gate's, only when the target was not met (M3, Z K-01).
 * Reads only that sitting's own outcome and map, and the chapter's lessons for the links.
 */
export function bacaLagiHasil(
  outcome: Outcome | null | undefined,
  peta: ReadonlyArray<{ kode: string; pernyataan: string; pelajaran: string }>,
  pelajaran: ReadonlyArray<{ lesson_id: string; judul: string }>,
): BagianUlang[] {
  // AR-C row 5b: a sitting the record does not count (or with no official result) has nothing to read again
  if (!outcome || hasilTanpaPutusan(outcome)) return [];
  const keputusan = ketuntasan(outcome);
  if (outcome.bersertifikasi === true) {
    return keputusan ? bagianUlang(null, null, peta, pelajaran, outcome.tujuan_gerbang_kode ?? [], outcome.tujuan_ulang ?? []) : [];
  }
  return keputusan === "BELUM" ? bagianUlang(outcome.per_domain, outcome.ambang, peta, pelajaran, outcome.tujuan_gerbang_kode ?? []) : [];
}

/** «Saran dari Pemetaan Awal» (Daisy's ARC-KATA §8). */
export function judulSaranPemetaan(locale: Locale): string {
  return t("rekomendasi.dari.pemetaan", "learner", { locale });
}

/**
 * «Saran dari Uji Penguasaan, Kesempatan ke-{n}» with {n} the SHOWN sitting's own ordinal (outcome.percobaan_ke of the
 * sitting in force), never the open attempt's (Sharon Q2). Without an ordinal nothing is said, never a raw {n}.
 */
export function judulSaranPenguasaan(percobaanKe: number | null | undefined, locale: Locale): string | null {
  if (typeof percobaanKe !== "number") return null;
  return isi(t("rekomendasi.dari.penguasaan", "learner", { locale }), { n: format.number(percobaanKe, locale) });
}

export type { BagianUlang, LessonEntry };
