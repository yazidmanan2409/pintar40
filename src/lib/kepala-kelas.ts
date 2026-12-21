import type { Berjalan } from "@/lib/pengajar";
import { t, format, type HleEvent, type Locale, type ZonaSekolah } from "@/lib/hle";
import { isi } from "@/lib/isi";
import { tanggal } from "@/lib/tanggal";

/**
 * S3a · THE TEACHER'S CLASS PAGE OPENS WITH ONE SENTENCE ABOUT THE STATE OF THE CLASS (R1; spec docs/post-4.1/S3A-SPEC.md row 1; words Daisy's, S3A-KATA).
 *
 * Pure over what the page has already read, so a test drives every state without a database: the class's headcount (fakta.murid), its assessment assignments in their
 * EFFECTIVE states (ajar.berjalan(..., ["OPEN","CLOSED","SCHEDULED"])) and whether it is a professional-learning class. NO NEW DATA: «N have not submitted» is the one reading
 * pengajar.menungguKelas gives (the first open assessment with someone outstanding), counted here the same way so the page and /langkah never disagree.
 *
 * A professional-learning class (jenis PARTICIPANT) has no assessment submissions and draws NO headline, so it can never carry a «mengumpulkan» claim.
 * With no students the open and closed sentences would be false («every student has submitted»), so «Kelas ini belum punya murid.» stands in their place.
 */
export type TugasKepala = Pick<Berjalan, "id" | "keadaan" | "mengumpulkan" | "dibuka" | "ditutup">;
export type Kalimat = { kunci: HleEvent; isi?: Record<string, string | number>; tanggal?: { kunci: "tanggal" | "tutup"; iso: string } };

export function kepalaKelas(x: { pd: boolean; murid: number; tugas: readonly TugasKepala[] }): Kalimat[] {
  if (x.pd) return [];
  const buka = x.tugas.filter((b) => b.keadaan === "OPEN");
  const tutup = x.tugas.filter((b) => b.keadaan === "CLOSED");
  const jadwal = x.tugas.filter((b) => b.keadaan === "SCHEDULED");
  if (buka.length > 0) {
    if (x.murid === 0) return [{ kunci: "mengajar.kelas.kepala.tanpa_murid" }];
    // the one reading of pengajar.menungguKelas: the first open assessment with someone outstanding, else the first open
    const pokok = buka.find((b) => b.mengumpulkan < x.murid) ?? buka[0]!;
    const kalimat: Kalimat[] = [];
    if (pokok.mengumpulkan <= 0) kalimat.push({ kunci: "mengajar.kelas.kepala.dibuka.tak_seorang" });
    else if (pokok.mengumpulkan < x.murid) kalimat.push({ kunci: "mengajar.kelas.kepala.dibuka.sebagian", isi: { n: x.murid - pokok.mengumpulkan, m: x.murid } });
    else kalimat.push({ kunci: "mengajar.kelas.kepala.dibuka.semua" });
    if (pokok.ditutup) kalimat.push({ kunci: "mengajar.kelas.kepala.tutup", tanggal: { kunci: "tutup", iso: pokok.ditutup } });
    if (buka.length > 1) kalimat.push({ kunci: "mengajar.kelas.kepala.lainnya", isi: { k: buka.length - 1 } });
    return kalimat;
  }
  if (tutup.length > 0) {
    if (x.murid === 0) return [{ kunci: "mengajar.kelas.kepala.tanpa_murid" }];
    // the most recently closed one
    const akhir = [...tutup].sort((p, q) => Date.parse(q.ditutup ?? "") - Date.parse(p.ditutup ?? ""))[0]!;
    return [{ kunci: "mengajar.kelas.kepala.ditutup", isi: { n: akhir.mengumpulkan, m: x.murid } }];
  }
  if (jadwal.length > 0) {
    // the earliest to open, on the school's own clock (the page writes the date)
    const awal = [...jadwal].filter((b) => b.dibuka).sort((p, q) => Date.parse(p.dibuka!) - Date.parse(q.dibuka!))[0];
    if (awal) return [{ kunci: "mengajar.kelas.kepala.dijadwalkan", tanggal: { kunci: "tanggal", iso: awal.dibuka! } }];
  }
  return [{ kunci: "mengajar.kelas.kepala.tanpa_penugasan" }];
}

/**
 * S3a (Pete's rule; Daisy confirms the words): ONE primary action. «Bukti» when an assessment of the class is open, or closed with submissions; «Siapkan» otherwise
 * (nothing assigned, nothing open, a scheduled one only, or a professional-learning class). The other of the two is a quiet row-link, never repeated.
 */
export function aksiUtama(x: { pd: boolean; tugas: readonly TugasKepala[] }): "bukti" | "siapkan" {
  if (x.pd) return "siapkan";
  return x.tugas.some((b) => b.keadaan === "OPEN" || (b.keadaan === "CLOSED" && b.mengumpulkan > 0)) ? "bukti" : "siapkan";
}

/** The sentences as the page writes them: one plain paragraph, numbers through format.number, dates on the SCHOOL's clock (never the browser's) in the page's language. */
export function teksKepala(kalimat: readonly Kalimat[], locale: Locale, zona: ZonaSekolah): string {
  return kalimat.map((k) => {
    const nilai: Record<string, string> = {};
    for (const [nama, v] of Object.entries(k.isi ?? {})) nilai[nama] = format.number(Number(v), locale);
    if (k.tanggal) nilai.tanggal = tanggal(k.tanggal.iso, "hari", locale, zona);
    return isi(t(k.kunci, "educator", { locale }), nilai);
  }).join(" ");
}

/** The one decorative bar of block 02: the share of the class that has submitted the assessment the headline speaks of; null where the headline makes no such claim. */
export function kemajuanKepala(x: { pd: boolean; murid: number; tugas: readonly TugasKepala[] }): number | null {
  if (x.pd || x.murid <= 0) return null;
  const buka = x.tugas.filter((b) => b.keadaan === "OPEN");
  const tutup = x.tugas.filter((b) => b.keadaan === "CLOSED");
  const pokok = buka.length > 0 ? (buka.find((b) => b.mengumpulkan < x.murid) ?? buka[0]!)
    : [...tutup].sort((p, q) => Date.parse(q.ditutup ?? "") - Date.parse(p.ditutup ?? ""))[0];
  return pokok ? Math.max(0, Math.min(1, pokok.mengumpulkan / x.murid)) : null;
}
