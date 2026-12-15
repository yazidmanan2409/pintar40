import { t, type Locale } from "@/lib/hle";
import { isi } from "@/lib/isi";

/**
 * AR-79 · H1 · L-51: ONE line for where a reader is in a lesson (Daisy, arh1-harapan). The lesson count and the page count are said together when both
 * mean something; a count of one is left out, so no line says a number that means nothing; nothing at all when both are one.
 */
export function kalimatPosisiPelajaran(
  p: { pelajaranKe: number; pelajaranTotal: number; halamanKe: number; halamanTotal: number },
  locale: Locale,
): string | null {
  const banyakPelajaran = p.pelajaranTotal > 1;
  const banyakHalaman = p.halamanTotal > 1;
  const nilai = { i: p.pelajaranKe, n: p.pelajaranTotal, p: p.halamanKe, q: p.halamanTotal };
  if (banyakPelajaran && banyakHalaman) return isi(t("pelajaran.posisi", "learner", { locale }), nilai);
  if (banyakHalaman) return isi(t("pelajaran.posisi_halaman", "learner", { locale }), nilai);
  if (banyakPelajaran) return isi(t("pelajaran.posisi_pelajaran", "learner", { locale }), nilai);
  return null;
}
