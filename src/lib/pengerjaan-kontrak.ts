/**
 * A1 · sitting control: the contract with the sitting, attempt and window acts of migration 20270114100000
 * (tambah_waktu_pengerjaan, akhiri_pengerjaan, lanjutkan_pengerjaan, tutup_pengerjaan_ditahan, minta_percobaan,
 * putuskan_percobaan, percobaan_antrean, ubah_jadwal_penugasan, daftar_pengerjaan, pengerjaan_saya).
 * Pure: no database, no React.
 */
import { t, format, type HleEvent, type Locale, type Stage } from "./hle";
import { tanggal } from "./tanggal";
import { isi } from "@/lib/isi";

/** Every code a signed-in caller can be answered (PR170, code in DETAIL). The scheduler's own code never reaches a screen. */
export const KODE_PENGERJAAN_DB = [
  "SITTING_NOT_ALLOWED", "SITTING_PROFESSIONAL", "SITTING_REASON_REQUIRED", "SITTING_NOTE_TOO_LONG",
  // the race: the sitting ended (its deadline, the learner's hand-in, another act) before this change was saved
  "SITTING_ALREADY_ENDED",
  "SITTING_FROZEN", "SITTING_NOT_FROZEN", "SITTING_LEARNER_SUSPENDED",
  "SITTING_END_KIND_INVALID", "SITTING_MINUTES_INVALID", "SITTING_EXTEND_LIMIT", "SITTING_NO_DEADLINE",
  "ATTEMPT_NOT_LIMITED", "ATTEMPT_SITTING_OPEN", "ATTEMPT_NOT_NEEDED", "ATTEMPT_REQUEST_OPEN",
  "ATTEMPT_DECISION_NOT_ALLOWED", "ATTEMPT_OWN_REQUEST", "ATTEMPT_ALREADY_DECIDED", "ATTEMPT_REASON_REQUIRED",
  // AR-C L-166 (322): a pass ends the cycle; said only to a reader who may view the result (Sharon D322-1)
  "PASSED_IN_FORCE",
  "WINDOW_NOT_ALLOWED", "WINDOW_ASSIGNMENT_ENDED", "WINDOW_INVALID", "WINDOW_UNCHANGED", "WINDOW_NOT_CHANGEABLE",
  // A2a D6.2: the class is stopped (Daisy's teacher line, «{kelas}» filled by the screen); the fence busy (her line);
  // held by a stop (the guard's code: it reaches a screen only through a path no act takes, said as the stopped class)
  "SITTING_CLASS_STOPPED", "SITTING_FENCE_BUSY", "SITTING_EMERGENCY_HELD",
  // A3 (D12): the sitting is written by another signed-in session (another device, a re-sign-in, or none). Daisy's
  // neutral sentence (A3-KODE-PEMULIHAN.md §5), rendered quiet: role="status", no error colour; the screens add the
  // old session's panel title and its button
  "SITTING_NOT_CONTROLLER",
  // A3 (D7, D12): the recovery's refusals, in Daisy's words (A3-KODE-PEMULIHAN.md §1); RECOVERY_NOT_NEEDED is the
  // teacher's, said with the existing galat.action_not_allowed (Bob, 18 Nov: no new words)
  "RECOVERY_NOT_AUTHORISED", "RECOVERY_AUTHORISATION_EXPIRED", "RECOVERY_AUTHORISATION_USED", "RECOVERY_NOTHING",
  "RECOVERY_NOT_NEEDED",
] as const;
export const KODE_PENGERJAAN = [...KODE_PENGERJAAN_DB, "SITTING_FAILED"] as const;
export type KodePengerjaan = (typeof KODE_PENGERJAAN)[number];

export function kodePengerjaanDariGalat(e: { code?: string | null; details?: string | null } | null | undefined): KodePengerjaan {
  if (e?.code === "PR170" && typeof e.details === "string" && (KODE_PENGERJAAN_DB as readonly string[]).includes(e.details)) {
    return e.details as KodePengerjaan;
  }
  return "SITTING_FAILED";
}

export function kunciKodePengerjaan(kode: KodePengerjaan): HleEvent {
  if (kode === "RECOVERY_NOT_NEEDED") return "galat.action_not_allowed";
  return `pengerjaan.galat.${kode.toLowerCase()}` as HleEvent;
}

/**
 * The sentence a refusal code is said in on a teacher's screen: the code's own words with the class's name filled in, and the neutral
 * «could not be saved» for anything that is not one of this contract's codes. One place, so a form that shows the refusal by its field
 * (AR-F, F1) says exactly what the page said when it showed it on top; F1-B05 holds every code's text equal to what it was.
 */
export function kalimatKode(kode: string, locale: Locale, kelas: string): string {
  const k = kodePengerjaanDari(kode);
  return k ? isi(t(kunciKodePengerjaan(k), "educator", { locale }), { kelas }) : t("pengerjaan.galat.sitting_failed", "educator", { locale });
}

/** Whether a code is one of this contract's (a page told a code by its address reads it back through this). */
export function kodePengerjaanDari(v: string | undefined | null): KodePengerjaan | null {
  return v && (KODE_PENGERJAAN as readonly string[]).includes(v) ? (v as KodePengerjaan) : null;
}

/**
 * What the learner's own acts are answered once the teacher ended the sitting (the DETAIL beside 4.0's PR002 and
 * PR003), each with a notice of its own; a sitting ended with its assignment keeps 4.0's SESSION_ENDED_BY_SCHOOL.
 */
export const KODE_PESERTA_DIAKHIRI = ["SESSION_ENDED_SCORED", "SESSION_ENDED_NOT_COUNTED", "SESSION_ENDED_BY_SCHOOL"] as const;

/** The two ways a teacher ends a sitting (akhiri_pengerjaan's p_cara); there is no default. */
export const CARA_AKHIRI = ["SCORED", "NOT_COUNTED"] as const;
export type CaraAkhiri = (typeof CARA_AKHIRI)[number];

/** daftar_pengerjaan's `keadaan`: the state of a learner's latest sitting of one instrument in one class. */
export const KEADAAN_PENGERJAAN = [
  "NOT_STARTED", "OPEN", "FROZEN", "HANDED_IN", "ENDED_SCORED", "ENDED_NOT_COUNTED", "ENDED_BY_DEADLINE",
  "ENDED_WITH_ASSIGNMENT", "ENDED_OTHER", "EXPIRED_UNSCORED",
  // A2a: held by an emergency stop (or protected by one before marking reaches it); no act until the lift
  "HELD_STOP",
] as const;
export type KeadaanPengerjaan = (typeof KEADAAN_PENGERJAAN)[number];

/**
 * AR-B L-134 (Sharon's ruling revised (a); Daisy's ARB-KATA): A HAND-IN THAT CANNOT BE COUNTED. The database says
 * whether a learner's latest sitting counts (daftar_pengerjaan.dihitung, which a sitting set aside by an integrity review
 * reads false); a hand-in state that does not count is «Tidak dapat dihitung». Never a teacher's own «not counted»
 * (ENDED_NOT_COUNTED, its own words), a sitting ended with its assignment, or a row with no hand-in. Never says why.
 */
export const KEADAAN_SERAH: readonly KeadaanPengerjaan[] = ["HANDED_IN", "ENDED_SCORED", "ENDED_BY_DEADLINE"];
export function tidakDapatDihitung(b: { dihitung: boolean | null; keadaan: string | null }): boolean {
  return b.dihitung === false && (KEADAAN_SERAH as readonly string[]).includes(b.keadaan ?? "");
}

/** One row of daftar_pengerjaan. No score and no rank; the reasons are the teacher's own and the approver's. */
export type BarisPengerjaan = {
  person_id: string; nama: string; sesi_id: string | null; jumlah_sesi: number; keadaan: KeadaanPengerjaan; status: string | null;
  mulai: string | null; tenggat: string | null; sisa_detik: number | null; diperpanjang: number | null;
  ditahan_sejak: string | null; sisa_ditahan_detik: number | null; murid_aktif: boolean;
  berakhir_pada: string | null; dihitung: boolean | null;
  /** AR-C row 4, L-119 (Sharon's Q2.2): the sitting is timed (a deadline set at open); null with no sitting */
  berbatas_waktu?: boolean | null;
  percobaan_terpakai: number; batas_percobaan: number | null; percobaan_diizinkan: boolean; izin_belum_dipakai: boolean;
  /**
   * AR-C L-166 (322): whether the learner's certifying counted pass is in force; null to a reader who may not view the
   * result (Sharon D322-1: a school admin manages sittings but is not an examiner), so null is never «no pass»
   */
  lulus_berlaku?: boolean | null;
  /** D2-R (R-f): the shown sitting's attempt ordinal, fixed when it started (daftar_pengerjaan.percobaan_ke) */
  percobaan_ke?: number | null;
  permintaan_id: string | null; permintaan_status: "PENDING" | "APPROVED" | "DECLINED" | null; permintaan_pada: string | null;
  permintaan_alasan: string | null; permintaan_oleh_saya: boolean | null; keputusan_pada: string | null; keputusan_alasan: string | null;
  /** A3 (the screens' reads): the sitting's mode; while it is open, the learner's request and a valid permission's end */
  mode_asesmen?: string | null; lanjut_diminta_pada?: string | null; izin_berlaku_sampai?: string | null;
};

/** pengerjaan_saya's answer: the learner's own sitting, how it stands and how it ended; never why, never who. */
export type PengerjaanSaya = {
  status: string; ditahan: boolean;
  /** A2a (THE PLAN item 3): a sitting a stop held, free again and not yet answered since */
  dilepas_henti?: boolean;
  /** an open sitting the teacher resumed after it was held */
  dilanjutkan?: boolean;
  penutupan: "DEADLINE" | "TEACHER_SCORED" | "TEACHER_NOT_COUNTED" | "ASSIGNMENT_ENDED" | "OTHER" | null;
  dihitung: boolean; tenggat: string | null; diperpanjang: number; percobaan_diizinkan: boolean;
  /** AR-C row 4, L-63 (Sharon's ruling (a)): when the sitting ended (closure_at), never who or why */
  berakhir_pada?: string | null;
  /** AR-C row 4, L-121: the sitting's school's own zone (institutions.zona_waktu), so a time is said on its clock */
  zona?: string | null;
  /** A3: this verified session controls the sitting (or none does yet: the first writer claims it) */
  di_sesi_ini?: boolean;
  /** A3 (D7): an Uji Penguasaan, whose recovery on another session needs the teacher's permission */
  perlu_izin?: boolean;
  /** A3 (Daisy §2.3): this generation came by a teacher's permission */
  izin_dipakai?: boolean;
  /** AR-C row 3, Sharon 10:57Z (1): whether the sitting is TIMED (authoritative_deadline set at open); an untimed one's
   * tenggat is the schedule's close, and the deadline-to-close window never applies to it */
  berbatas_waktu?: boolean;
};

/** The recovery acts' answer to the learner's page (lanjutkan_di_sini, minta_izin_lanjut): never a session id. */
export type HasilPulih = { ok: true } | { ok: false; kode: KodePengerjaan | "OFFLINE" };

// ───────────────────────────────────────────────────────────── A1 on the screens (Daisy, TINJAUAN-A1-C1W Q4, §A1·N1, §A1·N2)

/** The acts of the «Atur» panel. */
// A3 (Daisy A3-KODE-PEMULIHAN.md §8): «izinkan», allowing an open Uji Penguasaan to continue after signing in again
export const TINDAKAN = ["waktu", "akhiri", "minta", "lanjut", "tutup", "izinkan"] as const;
export type Tindakan = (typeof TINDAKAN)[number];

/** «Tambah waktu» offers these minutes and no others. */
export const MENIT_TAMBAHAN = [5, 10, 15, 30] as const;

/**
 * The acts that apply to one learner's row. An act that cannot apply is ABSENT, never disabled, and a row with no act
 * gets no «Atur» link at all:
 *   open                                   extra time (while it is timed and has fewer than three extensions) and ending it
 *   held, the learner reinstated           resume, or close without counting
 *   held, the account still suspended      nothing
 *   handed in or ended, no attempt left    request one more (never while a request waits or a granted one is unused)
 *   not started                            nothing
 */
export function tindakanUntuk(b: Pick<BarisPengerjaan, "keadaan" | "tenggat" | "berbatas_waktu" | "diperpanjang" | "murid_aktif" | "percobaan_terpakai"
  | "batas_percobaan" | "permintaan_status" | "izin_belum_dipakai" | "sesi_id" | "mode_asesmen" | "izin_berlaku_sampai" | "lulus_berlaku">): Tindakan[] {
  if (!b.sesi_id) return [];
  // A3 (D7; Daisy §6.3, §8): an open Uji Penguasaan without a valid permission may be allowed to continue; a low-stakes
  // sitting never offers it (it needs no teacher), and one already allowed offers it again only once that lapses
  // AR-C row 4, L-119 (Sharon's Q2.2): extra time only on a TIMED sitting (berbatas_waktu), never inferred from tenggat,
  // which an untimed sitting also has (the schedule's close)
  if (b.keadaan === "OPEN") return [...(b.berbatas_waktu === true && b.tenggat !== null && (b.diperpanjang ?? 0) < 3 ? ["waktu" as const] : []), "akhiri",
    ...(b.mode_asesmen === "POST_TEST" && !b.izin_berlaku_sampai ? ["izinkan" as const] : [])];
  if (b.keadaan === "FROZEN") return b.murid_aktif ? ["lanjut", "tutup"] : [];
  if (b.keadaan === "NOT_STARTED" || b.keadaan === "HELD_STOP") return [];   // A2a: no «Atur» during a stop (Daisy)
  const habis = b.batas_percobaan !== null && b.percobaan_terpakai >= b.batas_percobaan;
  // AR-C L-166 (322; Sharon D322-1): a pass ends the cycle, so «minta» only when the list says no pass is in force (false);
  // null, a reader who may not view the result, is never taken for «no pass»
  return habis && b.permintaan_status !== "PENDING" && !b.izin_belum_dipakai && b.lulus_berlaku === false ? ["minta"] : [];
}

/** Whole minutes of a number of seconds, rounded down and never below zero («sisa 12 menit»). */
export const menitDari = (detik: number | null | undefined): number | null =>
  detik === null || detik === undefined ? null : Math.max(0, Math.floor(detik / 60));

/** One row of percobaan_antrean: a waiting request the reader may decide (or their own, which they may not). */
export type BarisAntrean = {
  id: string; person_id: string; nama: string; kelas_id: string | null; kelas: string | null; assessment_assignment_id: string;
  judul: string; mode: string; diminta_oleh: string; nama_peminta: string; diminta_pada: string; alasan: string;
  percobaan_terpakai: number; batas_percobaan: number | null; milik_sendiri: boolean;
  kursus: string | null; hasil_terakhir: number | null; target: number | null;
  /** Z K-01 (Bob's Q2): that last result's must-be-right gate, under the same condition as the figure (null otherwise) */
  gerbang?: boolean | null;
};

/**
 * Z K-01 (ruling 78; Daisy): the retake queue's result line. No figure: none. A figure and no target: the figure alone,
 * the gate not mentioned. With a target: reached only when the gate passed; a missed must-be-right question says so;
 * a gate that cannot be read is said so (Sharon's Q3), never «reached». Pure.
 */
export function kunciHasilAntrean(r: Pick<BarisAntrean, "hasil_terakhir" | "target" | "gerbang">):
  "kesempatan.baris.hasil_saja" | "kesempatan.baris.hasil" | "kesempatan.baris.hasil_gerbang" | "kesempatan.baris.hasil_tak_diketahui" | null {
  if (r.hasil_terakhir === null) return null;
  if (r.target === null) return "kesempatan.baris.hasil_saja";
  return r.gerbang === false ? "kesempatan.baris.hasil_gerbang" : r.gerbang === true ? "kesempatan.baris.hasil" : "kesempatan.baris.hasil_tak_diketahui";
}

/** Where the approver's queue is drawn: a school admin's own page under Konfigurasi, a head of department's own home. */
export const ALAMAT_ANTREAN = { konfigurasi: "/konfigurasi/kesempatan", pimpinan: "/pimpinan?kesempatan=buka" } as const;
export type TempatAntrean = keyof typeof ALAMAT_ANTREAN;

/** How the learner's player says a sitting ended under it: each ending its own notice (A1-B1), never one for all. */
export type AkhirPemain = "dinilai" | "tidak_dihitung" | "sekolah" | "waktu_habis";
export const KUNCI_AKHIR_PEMAIN: Record<AkhirPemain, HleEvent> = {
  dinilai: "sync.diakhiri_guru_dinilai",
  tidak_dihitung: "sync.diakhiri_guru_tidak_dihitung",
  sekolah: "sync.diakhiri_sekolah",
  waktu_habis: "sync.waktu_habis",
};
/** From pengerjaan_saya's answer: which ending the open player must say, or null while the sitting is still the learner's. */
export function akhirDariKeadaan(k: Pick<PengerjaanSaya, "status" | "penutupan"> | null | undefined): AkhirPemain | null {
  if (!k) return null;
  if (k.penutupan === "TEACHER_SCORED") return "dinilai";
  if (k.penutupan === "TEACHER_NOT_COUNTED") return "tidak_dihitung";
  if (k.penutupan === "ASSIGNMENT_ENDED" && k.status === "TERMINATED") return "sekolah";
  // ended by its deadline: said only once it has been scored (inside the late-sync window the learner's answers still travel)
  if (k.penutupan === "DEADLINE" && k.status === "FINALIZED") return "waktu_habis";
  return null;
}
/** From a refusal's code and DETAIL (PR002 on an answer, PR003 on a hand-in): the ending it names, or null. */
export function akhirDariGalat(code: string | null | undefined, detail: string | null | undefined): AkhirPemain | null {
  if (detail === "SESSION_ENDED_SCORED") return "dinilai";
  if (detail === "SESSION_ENDED_NOT_COUNTED") return "tidak_dihitung";
  if (code === "PR003") return "sekolah";
  return null;
}

/**
 * What a chapter's card on Belajar adds for the learner (Daisy, Q5 and §A1·N1): the sitting is held; the teacher resumed
 * it; the teacher ended it as not counted; it ended at its deadline; an approved further attempt waits. Never a
 * reason, never a waiting or a declined request.
 */
export type CatatanBab = {
  jenis: "ditahan" | "lanjut" | "tidak_dihitung" | "waktu_habis" | "sekali_lagi" | "lewat_tenggat";
  instrumen: "PRE_TEST" | "POST_TEST";
  /** whole minutes left on a resumed sitting, when it has a deadline */
  sisaMenit: number | null;
};
const TERBUKA = ["CREATED", "IN_PROGRESS", "PAUSED"];
/** From one instrument's latest sitting, its learner-side reading and whether a granted attempt waits. Pure. */
export function catatanDari(instrumen: CatatanBab["instrumen"], status: string | null, k: PengerjaanSaya | null, izin: boolean, sekarang: number): CatatanBab | null {
  const dasar = { instrumen, sisaMenit: null };
  if (status !== null && TERBUKA.includes(status) && k) {
    if (k.ditahan) return { ...dasar, jenis: "ditahan" };
    // Sharon 10:57Z: a timed open sitting past its deadline, not yet closed (the closer's grace): still open, said as time up
    if (lewatTenggat(k, sekarang)) return { ...dasar, jenis: "lewat_tenggat" };
    if (k.dilanjutkan) return { ...dasar, jenis: "lanjut", sisaMenit: k.tenggat ? Math.max(0, Math.floor((Date.parse(k.tenggat) - sekarang) / 60_000)) : null };
    return null;
  }
  if (izin) return { ...dasar, jenis: "sekali_lagi" };
  if (status === "TERMINATED" && k?.penutupan === "TEACHER_NOT_COUNTED") return { ...dasar, jenis: "tidak_dihitung" };
  if (status === "FINALIZED" && k?.penutupan === "DEADLINE") return { ...dasar, jenis: "waktu_habis" };
  return null;
}

/**
 * AR-C row 4, ARC-KATA §6 (L-63): the result's line under the decision when the TEACHER ended the sitting and its saved
 * answers were scored, «Uji Penguasaan ini diakhiri oleh guru Anda pada 25 Nov 2026, 18.41 WITA. …», the time on the
 * sitting's school's clock (pengerjaan_saya's zona; WIB with none, L-121). Nothing for any other ending (a deadline, a
 * not-counted ending, the school's), with no end time, or with no read: never a guessed time. Pure.
 */
export function kalimatDiakhiriGuru(k: Pick<PengerjaanSaya, "penutupan" | "berakhir_pada" | "zona"> | null | undefined,
                                    mode: string, locale: "id" | "en", stage?: Stage): string | null {
  if (!k || k.penutupan !== "TEACHER_SCORED" || !k.berakhir_pada) return null;
  const waktu = tanggal(k.berakhir_pada, "cap", locale, k.zona ?? null);
  if (!waktu) return null;
  const instrumen = t(`jenis.mode.${mode}` as HleEvent, "learner", { locale, stage });
  return isi(t("hasil.diakhiri_guru", "learner", { locale, stage }), { instrumen, waktu });
}

/** AR-C row 4 (Sharon's Q2.1, 04:42Z): the schedule is still open, now < closes_at, decided on the server. Pure. */
export function masihTerbuka(closes: string | null | undefined, kini: number): boolean {
  const t0 = closes ? Date.parse(closes) : NaN;
  return Number.isFinite(t0) && kini < t0;
}

/**
 * AR-C row 4, Daisy R4-C (fad449d8; L-118): the start page's DITUTUP card names the close once, with its hour; under it,
 * quiet, the time left rounded down («sisa 2 jam», format.sisa); nothing once the schedule has closed or with no close.
 * closes_at comes from the authorised orientation read, never a direct select. Pure.
 */
export function kalimatDitutupSisa(closes: string | null | undefined, locale: "id" | "en", kini: number, stage?: Stage): string | null {
  if (!closes || !masihTerbuka(closes, kini)) return null;
  return isi(t("siklus.ditutup_sisa", "learner", { locale, stage }), { durasi: format.sisa((Date.parse(closes) - kini) / 1000, locale) });
}

/**
 * AR-C row 4, ARC-KATA §9 (L-47): the sitting's time left, «Sisa waktu 12 menit», from pengerjaan_saya's tenggat (a
 * timed sitting's deadline, or the schedule's close), rounded down (format.sisa); null with no deadline. Pure.
 */
export function kalimatSisaJadwal(tenggat: string | null | undefined, kini: number, locale: "id" | "en", stage?: Stage): string | null {
  const t0 = tenggat ? Date.parse(tenggat) : NaN;
  // Sharon C-R3-G1 (10:46Z): never a time left once the deadline has passed (no «kurang dari 1 menit» after zero)
  if (!Number.isFinite(t0) || t0 <= kini) return null;
  return isi(t("pengerjaan.sisa_jadwal", "learner", { locale, stage }), { durasi: format.sisa((t0 - kini) / 1000, locale) });
}

/**
 * AR-C row 3, Sharon C-R3-G1 (10:46Z): THE ONE PAST-DEADLINE RULE. True exactly when the sitting's effective deadline
 * (pengerjaan_saya.tenggat = pengerjaan_tenggat_efektif: authoritative_deadline with any restored stop time, never a
 * client-computed one) is at or before now; never on a held sitting (the close skips it) or with no deadline. The player
 * takes no new answer from then on; answers made before it and still queued still send (the server's late-sync grace).
 */
export function lewatTenggat(k: Pick<PengerjaanSaya, "tenggat" | "ditahan" | "berbatas_waktu"> | { tenggat?: string | null; ditahan?: boolean; berbatas_waktu?: boolean } | null | undefined,
                             kini: number): boolean {
  // Sharon 10:57Z (1): a TIMED sitting only (berbatas_waktu, never inferred from tenggat); a held one keeps its own state
  if (!k || k.ditahan === true || k.berbatas_waktu !== true || !k.tenggat) return false;
  const t0 = Date.parse(k.tenggat);
  return Number.isFinite(t0) && t0 <= kini;
}

/**
 * AR-C row 4, ARC-KATA §9: whether the one quiet notice «Sisa 5 menit. Jawaban yang sudah tersimpan tetap dinilai.» is
 * due: five minutes or less left and the deadline not yet passed, said once, and NEVER on a held sitting (Sharon C9:
 * the close skips a held sitting, so «tetap dinilai» at the deadline would be false there). Pure.
 */
export function perluSisaLima(k: Pick<PengerjaanSaya, "tenggat" | "ditahan"> | { tenggat?: string | null; ditahan?: boolean } | null | undefined,
                              kini: number, sudah: boolean): boolean {
  if (sudah || !k || k.ditahan === true || !k.tenggat) return false;
  const sisa = Date.parse(k.tenggat) - kini;
  return Number.isFinite(sisa) && sisa > 0 && sisa <= 5 * 60_000;
}

/**
 * AR-C row 3, Sharon C-R3-G3 (11:23Z): THE SERVER-CLOCK OFFSET. The server's now (a request time, or keadaanSesi's
 * sekarang) minus the midpoint of the device's clock read just before and just after the call. Device time plus this
 * is the server's time, whatever the device's clock says. Pure.
 */
export function selisihJam(kiniServer: number, t0: number, t1: number): number {
  return kiniServer - (t0 + t1) / 2;
}

/**
 * AR-C row 3, Sharon C-R3-G3: THE DEADLINE LOCK, judged on the SERVER's time (kiniServer = device time + selisihJam),
 * never the device's alone. Returns the deadline the sitting is locked at, or null. Once the server's time says past for
 * a deadline, the lock holds for that deadline whatever a later device reading says; only a server read that MOVES the
 * deadline (extra time, a restored stop) can lift it. Never on a held or an untimed sitting (lewatTenggat). Pure.
 */
export function kunciLewat(kunci: string | null,
                           k: Pick<PengerjaanSaya, "tenggat" | "ditahan" | "berbatas_waktu"> | { tenggat?: string | null; ditahan?: boolean; berbatas_waktu?: boolean } | null | undefined,
                           kiniServer: number): string | null {
  if (!k || k.ditahan === true || k.berbatas_waktu !== true || !k.tenggat) return null;
  if (kunci !== null && kunci === k.tenggat) return kunci;
  return lewatTenggat(k, kiniServer) ? k.tenggat : null;
}
