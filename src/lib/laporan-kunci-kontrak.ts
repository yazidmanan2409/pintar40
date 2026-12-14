import type { HleEvent } from "@/lib/hle";

/**
 * E7 (C-8, L-71): the wrong-key report's contract between the database (PR230, the code in DETAIL: laporan_tolak) and the
 * screens. The four closed reasons, each with its sentence (Daisy's ARE7-KATA); a refusal is read by its DETAIL alone.
 * The reporter proposes no key and sees no content; the owner's decider reads codes and counts.
 */
export const SEBAB = ["KEY_WRONG", "MANY_RIGHT", "NONE_RIGHT", "UNCLEAR"] as const;
export type Sebab = (typeof SEBAB)[number];

export const KUNCI_SEBAB: Record<Sebab, HleEvent> = {
  KEY_WRONG: "mengajar.kunci.lapor.sebab.salah",
  MANY_RIGHT: "mengajar.kunci.lapor.sebab.dua",
  NONE_RIGHT: "mengajar.kunci.lapor.sebab.tidak_ada",
  UNCLEAR: "mengajar.kunci.lapor.sebab.tidak_jelas",
};

export const CATATAN_MAKS = 300;

export const KODE_LAPORAN_DB = ["REPORT_NOT_ALLOWED", "REPORT_REASON_INVALID", "REPORT_NOTE_TOO_LONG", "REPORT_DAILY_CAP", "REPORT_DISMISSAL_INVALID", "REPORT_TOO_MANY"] as const;
export type KodeLaporan = (typeof KODE_LAPORAN_DB)[number] | "REPORT_FAILED";

export function kodeLaporanDariGalat(e: { code?: string | null; details?: string | null } | null | undefined): KodeLaporan {
  if (e?.code === "PR230" && (KODE_LAPORAN_DB as readonly string[]).includes(e.details ?? "")) return e!.details as KodeLaporan;
  return "REPORT_FAILED";
}

/**
 * The sentence for a refusal, only where Daisy has worded the true cause: not-allowed and the daily cap. REPORT_REASON_INVALID,
 * REPORT_NOTE_TOO_LONG and REPORT_TOO_MANY are unreachable from the screens (a closed list of radios, a bounded note, the page asks in
 * chunks: E7-A01 holds each), so they keep the generic line.
 */
export const KUNCI_GALAT_LAPORAN: Partial<Record<KodeLaporan, HleEvent>> = {
  REPORT_NOT_ALLOWED: "mengajar.kunci.lapor.galat.tidak_berwenang",
  REPORT_DAILY_CAP: "mengajar.kunci.lapor.galat.batas_harian",
};

/** the query code a redirect carries back to the page */
export const QUERY_LAPOR = ["ok", "tidak_berwenang", "batas", "gagal"] as const;
export type QueryLapor = (typeof QUERY_LAPOR)[number];

/** the state of a report as the reporter's school reads it (OPEN, PROPOSED, DISMISSED) and its label (a verdict word stands beside its state: D5B-1) */
export type StatusLaporan = "OPEN" | "PROPOSED" | "DISMISSED";
export const KUNCI_STATUS: Record<StatusLaporan, HleEvent> = {
  OPEN: "mengajar.kunci.lapor.status.label.menunggu",
  PROPOSED: "mengajar.kunci.lapor.status.label.diusulkan",
  DISMISSED: "mengajar.kunci.lapor.status.label.ditutup",
};

/** the owner's two closed dismissal codes: the label the decider chooses by, and the outcome the reporter's school reads */
export const TUTUP = ["KEY_STANDS", "OTHER"] as const;
export type Tutup = (typeof TUTUP)[number];
export const KUNCI_TUTUP_SEBAB: Record<Tutup, HleEvent> = {
  KEY_STANDS: "studio.tinjau.laporan.tutup.sebab.kunci_tetap",
  OTHER: "studio.tinjau.laporan.tutup.sebab.lainnya",
};
export const KUNCI_HASIL: Record<Tutup, HleEvent> = {
  KEY_STANDS: "mengajar.kunci.lapor.hasil.kunci_tetap",
  OTHER: "mengajar.kunci.lapor.hasil.lainnya",
};
/** the reporter's questions are asked in chunks of at most this many (kunci_laporan_saya refuses more: REPORT_TOO_MANY) */
export const POTONGAN_SAYA = 500;
