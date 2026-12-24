import { tanggal } from "@/lib/tanggal";
import type { HleEvent, Locale } from "@/lib/hle";

import { isi } from "@/lib/isi";
/**
 * AR-D (R-2): THE DATES OF A RUNNING ASSESSMENT, EACH WITH ITS LABEL. A date standing alone on a row («9 Des») says nothing
 * of what happens then, so every date says: «dibuka …», and «jadwal ditutup …» or, with no closing time, «tanpa jadwal tutup»
 * (Daisy's mengajar.berjalan.*). A Uji Cepat's title already holds the moment it opened (judulAsesmen), so it takes no second
 * «dibuka» but still says when it closes. An opening that is not known is left out, never drawn as a dash.
 */
export function labelTanggal(
  b: { mode: string; dibuka: string | null; ditutup: string | null },
  s: (k: HleEvent) => string,
  locale: Locale,
  zona?: string | null,
): string[] {
  const baris: string[] = [];
  const buka = b.mode !== "QUICK" && b.dibuka ? tanggal(b.dibuka, "hari", locale, zona) : "";
  if (buka) baris.push(isi(s("mengajar.berjalan.dibuka"), { tanggal: buka }));
  const tutup = b.ditutup ? tanggal(b.ditutup, "hari", locale, zona) : "";
  baris.push(tutup ? isi(s("mengajar.berjalan.ditutup"), { tanggal: tutup }) : s("mengajar.berjalan.tanpa_tutup"));
  return baris;
}
