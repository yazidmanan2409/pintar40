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

export const KODE_LAPORAN_DB = ["REPORT_NOT_ALLOWED", "REPORT_REASON_INVALID", "REPORT_NOTE_TOO_LONG", "REPORT_DAILY_CAP", "REPORT_DISMISSAL_INVALID"] as const;
export type KodeLaporan = (typeof KODE_LAPORAN_DB)[number] | "REPORT_FAILED";

export function kodeLaporanDariGalat(e: { code?: string | null; details?: string | null } | null | undefined): KodeLaporan {
  if (e?.code === "PR230" && (KODE_LAPORAN_DB as readonly string[]).includes(e.details ?? "")) return e!.details as KodeLaporan;
  return "REPORT_FAILED";
}

/**
 * The sentence for a refusal, only where Daisy has worded the true cause. Any other code has NO line of its own yet
 * (REPORT_DAILY_CAP among them): the screen falls back to the generic line, which is not a true cause; Daisy's line comes first.
 */
export const KUNCI_GALAT_LAPORAN: Partial<Record<KodeLaporan, HleEvent>> = {
  REPORT_NOT_ALLOWED: "mengajar.kunci.lapor.galat.tidak_berwenang",
};

/** the query code a redirect carries back to the page */
export const QUERY_LAPOR = ["ok", "tidak_berwenang", "gagal"] as const;
export type QueryLapor = (typeof QUERY_LAPOR)[number];
