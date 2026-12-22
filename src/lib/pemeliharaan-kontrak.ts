/**
 * #148 (D-094, D-100(b)(c)): MAINTENANCE AND NOTICES, THE CONTRACT. Pure: no database, no React, no server.
 *
 * PLANNED maintenance is announced to the people it reaches from T-60 minutes, refuses a new assessment sitting from
 * T-15, and stops their requests at T=0, except a sitting already running, which drains: it continues, its answers
 * are kept and it can be handed in (D-100(b)). EMERGENCY interruption is Admin platform's «Hentikan sekarang»: it
 * stops affected activity at once, running sittings included, finalises and discards nothing, and every request is
 * answered with the truth until it ends (D-100(c)). The database decides all of it (PostgREST's pre-request answers
 * PT503 with PINTAR_PEMELIHARAAN or PINTAR_DIHENTIKAN); a page reads `pintar_status_saya` once as it begins and the
 * browser times T-60/30/15 itself, with no polling (D-094(d)).
 */

import { bagianJakarta, geserZona, jam, kataZona, tanggal } from "./tanggal";
import { isi } from "@/lib/isi";

export const HALAMAN_PEMELIHARAAN = "/pemeliharaan";

/** The phrase «Hentikan sekarang» is confirmed with, typed (D-094(h)); the database checks the same words. */
export const KONFIRMASI_HENTIKAN = "HENTIKAN SEKARANG";

export type JenisPemeliharaan = "PLANNED" | "EMERGENCY";
export type KeadaanPemeliharaan = "TERJADWAL" | "MENJELANG" | "AKTIF" | "BERAKHIR";

/** A window that reaches this reader: active, or starting within the hour. */
export type JendelaSaya = {
  id: string;
  jenis: JenisPemeliharaan;
  keadaan: KeadaanPemeliharaan;
  mulai: string;
  selesai: string | null;
  pesan: string | null;
  /** the reader controls it (its school's Admin sekolah, Admin platform), so it never stops them */
  menguasai: boolean;
  /** the reader has a sitting under way, which drains through planned maintenance */
  berjalan: boolean;
  /** the reader handed in an assessment since the window began */
  terkumpul: string | null;
  /** A2a: the classes a class window names (A2b: an EMERGENCY class stop or a PLANNED class window; null otherwise) */
  kelas: string[] | null;
  /** A2b: those classes' ids, which a class's own pages carry in their route (/mengajar/{kelas}) */
  kelasId: string[] | null;
  /** A2b (R-1): ORANG, the window stops the reader as a person (an emergency, or platform-wide planned maintenance:
   *  the only kind that redirects); TEMPAT, it pauses only the work of its class or school (the banner, never a redirect) */
  cakupan: "ORANG" | "TEMPAT";
  /** A2b: the school a school or class window is for */
  sekolah: string | null;
  /** A2b (D8): the zone its times are shown in, the window's school's (for a platform window, the reader's own) */
  zona: string | null;
  /** A2a: the reader also has another class or school, so the stop reaches them there too (Daisy's line) */
  kelasLain: boolean;
  /** A2b D2: a planned window's reason code (one of KODE_ALASAN), null for an old row or an emergency */
  alasanKode?: KodeAlasan | null;
  /** A2b D2: a planned window's reason as stored: the code itself, or an old row's own text; null for an emergency */
  alasan?: string | null;
};

/** A2b D2 (Daisy, A2-KATA-DESAIN B1): the planned reasons, in the form's order. */
export const KODE_ALASAN = ["RUTIN", "PEMBARUAN", "GANGGUAN", "JARINGAN_LISTRIK", "LAINNYA"] as const;
export type KodeAlasan = (typeof KODE_ALASAN)[number];
export const ALASAN_LAINNYA_MAKS = 120;
export function kodeAlasan(v: unknown): KodeAlasan | null {
  return typeof v === "string" && (KODE_ALASAN as readonly string[]).includes(v) ? (v as KodeAlasan) : null;
}
/** The reason line shown to the affected (Daisy, B1: «Alasan: {alasan}»): a code's own words, else the stored text
 *  (LAINNYA's, or an old row's); null when the window gives none (an emergency). `s` is the caller's copy reader. */
export function barisAlasan(j: Pick<JendelaSaya, "alasanKode" | "alasan">, s: (k: "pemeliharaan.alasan.baris" | `pemeliharaan.alasan.${KodeAlasan}`) => string): string | null {
  const k = kunciAlasan(j.alasanKode ?? null);
  const teksAlasan = k ? s(k) : j.alasan ?? null;
  return teksAlasan ? isi(s("pemeliharaan.alasan.baris"), { alasan: teksAlasan }) : null;
}
/** The copy key of a coded reason, or null for free text (an old row's, or LAINNYA's own words). */
export function kunciAlasan(kode: KodeAlasan | null | undefined): `pemeliharaan.alasan.${KodeAlasan}` | null {
  return kode && kode !== "LAINNYA" ? `pemeliharaan.alasan.${kode}` : null;
}

export type PengumumanSaya = { id: string; pesan: string; sampai: string };

export type StatusSaya = {
  pemeliharaan: JendelaSaya[];
  pengumuman: PengumumanSaya[];
  /** what stops this reader's requests now: the pre-request's own answer */
  terhenti: JenisPemeliharaan | null;
  /** the database's clock as it answered, which every state is decided by */
  sekarang: string | null;
};

export const STATUS_KOSONG: StatusSaya = { pemeliharaan: [], pengumuman: [], terhenti: null, sekarang: null };

const teks = (v: unknown): string | null => (typeof v === "string" && v.length > 0 ? v : null);
const waktu = (v: unknown): string | null => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null);

/** The database's answer read back, trusting nothing: a row of the wrong shape is dropped. */
export function bacaStatusSaya(data: unknown): StatusSaya {
  if (!data || typeof data !== "object") return STATUS_KOSONG;
  const d = data as Record<string, unknown>;
  const jendela: JendelaSaya[] = [];
  for (const r of Array.isArray(d.pemeliharaan) ? d.pemeliharaan : []) {
    const x = (r ?? {}) as Record<string, unknown>;
    const mulai = waktu(x.mulai);
    if (!teks(x.id) || !mulai || (x.jenis !== "PLANNED" && x.jenis !== "EMERGENCY")) continue;
    if (!["TERJADWAL", "MENJELANG", "AKTIF"].includes(String(x.keadaan))) continue;
    jendela.push({
      id: x.id as string, jenis: x.jenis, keadaan: x.keadaan as KeadaanPemeliharaan, mulai, selesai: waktu(x.selesai),
      pesan: teks(x.pesan), menguasai: x.menguasai === true, berjalan: x.berjalan === true, terkumpul: waktu(x.terkumpul),
      kelas: Array.isArray(x.kelas) && x.kelas.length > 0 && x.kelas.every((k) => typeof k === "string" && k.length > 0) ? (x.kelas as string[]) : null,
      kelasLain: x.kelas_lain === true,
      kelasId: Array.isArray(x.kelas_id) && x.kelas_id.length > 0 && x.kelas_id.every((k) => typeof k === "string" && k.length > 0) ? (x.kelas_id as string[]) : null,
      // a window of unknown scope is read as person-level: the safe side (it may redirect; it never hides a stop)
      cakupan: x.cakupan === "TEMPAT" && x.jenis === "PLANNED" ? "TEMPAT" : "ORANG",
      sekolah: teks(x.sekolah),
      zona: teks(x.zona),
      alasanKode: x.jenis === "PLANNED" ? kodeAlasan(x.alasan_kode) : null,
      alasan: x.jenis === "PLANNED" ? teks(x.alasan) : null,
    });
  }
  const pengumuman: PengumumanSaya[] = [];
  for (const r of Array.isArray(d.pengumuman) ? d.pengumuman : []) {
    const x = (r ?? {}) as Record<string, unknown>;
    const sampai = waktu(x.sampai);
    if (teks(x.id) && teks(x.pesan) && sampai) pengumuman.push({ id: x.id as string, pesan: x.pesan as string, sampai });
  }
  const terhenti = d.terhenti === "PLANNED" || d.terhenti === "EMERGENCY" ? d.terhenti : null;
  return { pemeliharaan: jendela, pengumuman, terhenti, sekarang: waktu(d.sekarang) };
}

/**
 * L2: THE DATABASE'S MESSAGES THE APP READS ON PURPOSE (the one list). An error's text can carry what a person typed, so the engine
 * (src/lib/assessment-engine/index.ts, call()) throws «<function> failed» for every message but these: the two PostgREST refusals of a
 * window (PT503) as they are, any message that contains PASSED_IN_FORCE, as exactly that token, and the start's own refusals
 * (AWAL_TOLAK_MULAI, a closed list of sentence beginnings), as one token that carries no reason. No other file reads a token out of prose.
 */
export const PESAN_DIHENTIKAN = "PINTAR_DIHENTIKAN";
export const PESAN_PEMELIHARAAN = "PINTAR_PEMELIHARAAN";
export const PESAN_LULUS = "PASSED_IN_FORCE";
export const PESAN_MULAI_DITOLAK = "MULAI_DITOLAK";
/** The sentences by which the start itself refuses (start_learning_session and open_assessment_session); a fault is none of these. */
const AWAL_TOLAK_MULAI = [
  "cannot start this assessment: ",
  "this quick assessment is over material this school cannot use right now",
  "this assignment is over material that cannot begin a new attempt",
  "the learning assignment is ",
  "this assessment assignment is CLOSED",
] as const;
/** the message an EngineError may carry: a contract token as it is, a pass in force as its token, anything else only the name of the function */
export function pesanTertutup(fn: string, pesan: string | null | undefined): string {
  const p = typeof pesan === "string" ? pesan : "";
  if (p === PESAN_DIHENTIKAN || p === PESAN_PEMELIHARAAN) return p;
  if (new RegExp(`\\b${PESAN_LULUS}\\b`).test(p)) return PESAN_LULUS;
  if (AWAL_TOLAK_MULAI.some((a) => p.startsWith(a))) return PESAN_MULAI_DITOLAK;
  return `${fn} failed`;
}

/** PostgREST's refusal during a window (PT503), as the kind of window; anything else is not maintenance. */
export function galatPemeliharaan(e: { code?: string | null; message?: string | null } | null | undefined): JenisPemeliharaan | null {
  if (e?.code !== "PT503") return null;
  if (e.message === PESAN_DIHENTIKAN) return "EMERGENCY";
  if (e.message === PESAN_PEMELIHARAAN) return "PLANNED";
  return null;
}

/** The paths that still answer while a window stops this reader: its own page, and leaving. */
export function jalurSaatPemeliharaan(path: string): boolean {
  return path === HALAMAN_PEMELIHARAAN || path === "/keluar";
}

/** Where a sitting is taken: its copy says an answer counts once «Tersimpan» shows (D-094(e)). */
export function permukaanAsesmen(path: string): boolean {
  return path.startsWith("/belajar/asesmen/");
}

/**
 * The warning a planned window gives at a moment, timed by the browser (D-094(c)(d)): 60, 30 or 15 for the last
 * hour's three notices, 0 once it has begun, null before the hour. `selisihMs` is the server's clock minus the
 * browser's, measured once as the page arrived, so a browser whose clock is wrong still warns on time.
 */
export function tahapPeringatan(mulai: string, sekarangMs: number, selisihMs = 0): 60 | 30 | 15 | 0 | null {
  const sisa = Date.parse(mulai) - (sekarangMs + selisihMs);
  if (!Number.isFinite(sisa)) return null;
  if (sisa <= 0) return 0;
  if (sisa <= 15 * 60_000) return 15;
  if (sisa <= 30 * 60_000) return 30;
  if (sisa <= 60 * 60_000) return 60;
  return null;
}

/** Whole minutes left, rounded up, never below 1 before the start. */
export function menitTersisa(mulai: string, sekarangMs: number, selisihMs = 0): number {
  return Math.max(1, Math.ceil((Date.parse(mulai) - (sekarangMs + selisihMs)) / 60_000));
}

/** The next moment the warning changes, in ms from now, or null once it has begun. */
export function tahapBerikutMs(mulai: string, sekarangMs: number, selisihMs = 0): number | null {
  const sisa = Date.parse(mulai) - (sekarangMs + selisihMs);
  if (!Number.isFinite(sisa) || sisa <= 0) return null;
  for (const batas of [60, 30, 15, 0]) {
    const tunggu = sisa - batas * 60_000;
    if (tunggu > 0) return tunggu;
  }
  return null;
}

/** A time of day as a reader in Indonesia reads it: «22.00» (WIB, Asia/Jakarta, unless a school's zone is given). */
// W3.3 (Batch 2; RV-16): from the one date helper, «22.00» in both languages (24-hour with a full stop, never «22:00»).
export function jamWib(iso: string, zona?: string | null): string {
  return jam(iso, zona);
}

/**
 * A2b (the Chief Architect's R-B, PLAN-A2B-C2W.md at e15fe966; Daisy, A2B-C2W-KATA.md §1): the banner re-reads the
 * status at a stage boundary before it shows that stage: at most one read per boundary, so at most four per window per
 * open page (T−60, T−30, T−15, T=0); only while a planned window is announced (not yet begun, within the hour); never on
 * an interval; a failed read shows nothing new. These are the boundaries still ahead, in ms from now.
 */
export const BACA_ULANG_MAKS = 4;
export function batasTahap(mulai: string, sekarangMs: number, selisihMs = 0): number[] {
  const sisa = Date.parse(mulai) - (sekarangMs + selisihMs);
  if (!Number.isFinite(sisa) || sisa <= 0 || sisa > 60 * 60_000) return [];
  return [60, 30, 15, 0].map((b) => sisa - b * 60_000).filter((t) => t > 0);
}
/** R-B: whether the banner may re-read for this window at all: a planned window announced and not yet begun. */
export function jendelaDiumumkan(j: JendelaSaya | null, sekarangMs: number, selisihMs = 0): j is JendelaSaya {
  return Boolean(j && j.jenis === "PLANNED" && j.keadaan !== "AKTIF" && batasTahap(j.mulai, sekarangMs, selisihMs).length > 0);
}
/** R-B: the stage to show after a boundary's read: the new read's stage, or, when the read failed, the stage already shown. */
export function tahapSetelahBaca(sebelum: 60 | 30 | 15 | 0 | null, hasil: StatusSaya | null, sekarangMs: number, selisihMs = 0): 60 | 30 | 15 | 0 | null {
  if (!hasil) return sebelum;
  const j = jendelaUtama(hasil);
  if (!j || j.jenis !== "PLANNED") return null;
  return j.keadaan === "AKTIF" ? 0 : tahapPeringatan(j.mulai, sekarangMs, selisihMs);
}

/**
 * A2b (the Chief Architect's R-A, PLAN-A2B-C2W.md): where a maintenance refusal of a start is said. A platform-wide
 * window's T−15 keeps 4.0's #148 page exactly (JEDA: the redirect to /pemeliharaan?mulai=ditolak); every work-scoped
 * refusal, and D4's for any window, stays on the start screen (LAYAR: «Mulai» disabled with its sentence), never
 * redirected. The scope comes from the same database call as the refusal (assessment_orientation's tolak_cakupan).
 */
export type ArahTolakMulai = "JEDA" | "LAYAR";
export function arahTolakMulai(kode: string, cakupan: string | null | undefined): ArahTolakMulai {
  return kode === "MAINTENANCE_NO_NEW_START" && cakupan === "ORANG" ? "JEDA" : "LAYAR";
}

/** A2b (D8): a time of a window as its reader reads it: «22.00 WITA», in the window's zone; a non-breaking space keeps
 *  the time and its zone word together (Daisy, 16 Nov). */
export function jamJendela(iso: string, j: Pick<JendelaSaya, "zona">): string {
  return `${jam(iso, j.zona)}\u00a0${kataZona(j.zona)}`;
}

/** Daisy (16 Nov, C-1's EN): a sentence that opens with its place («{untuk}'s work …») starts with a capital. */
export function kapitalAwal(s: string): string {
  return s.charAt(0).toLocaleUpperCase("id-ID") + s.slice(1);
}

/**
 * A2b (Daisy, TINJAUAN-A2B-D8-B1 C-3): a window's time that falls on another day than the reader's today, both read
 * in the window's zone, carries its day after the zone word: «pukul 01.00 WITA, Selasa 17 Nov» (ID), «at 01.00 WITA on
 * Tuesday 17 Nov» (EN). Nothing when it is the same day.
 */
export function hariLain(iso: string, j: Pick<JendelaSaya, "zona">, kiniMs: number, locale: string = "id"): string {
  const geser = geserZona(j.zona);
  const a = bagianJakarta(iso, geser), b = bagianJakarta(new Date(kiniMs), geser);
  if (!a || !b || (a.tahun === b.tahun && a.bulan === b.bulan && a.hari === b.hari)) return "";
  return locale === "en" ? ` on ${tanggal(iso, "hariSingkat", "en", j.zona)}` : `, ${tanggal(iso, "hariSingkat", "id", j.zona)}`;
}

/** A2b (C-3): every shown time of a window, with its zone word and, on another day, its day: one helper for all. */
export function jamPenuh(iso: string, j: Pick<JendelaSaya, "zona">, kiniMs: number | null, locale: string = "id"): string {
  return jamJendela(iso, j) + (kiniMs === null ? "" : hariLain(iso, j, kiniMs, locale));
}

/**
 * A2b (R-1; Daisy, A2B-C2W-KATA.md D8-1): whether a work-scoped window is told on this page. A class window is told on
 * the reader's pages but not on another class's own pages (/mengajar/{kelas}); a school window everywhere. A
 * person-level window is always told.
 */
export function jendelaDiHalaman(j: JendelaSaya, path: string): boolean {
  if (j.cakupan !== "TEMPAT" || !j.kelasId) return true;
  const m = /^\/mengajar\/([^/]+)/.exec(path);
  return !m || j.kelasId.includes(decodeURIComponent(m[1]));
}

/** The window that matters most to this reader now: an emergency, else an active window, else the nearest. */
export function jendelaUtama(s: StatusSaya): JendelaSaya | null {
  const urut = [...s.pemeliharaan].sort((a, b) =>
    (a.jenis === "EMERGENCY" ? 0 : 1) - (b.jenis === "EMERGENCY" ? 0 : 1)
    || (a.keadaan === "AKTIF" ? 0 : 1) - (b.keadaan === "AKTIF" ? 0 : 1)
    || Date.parse(a.mulai) - Date.parse(b.mulai));
  return urut[0] ?? null;
}

// ------------------------------------------------------------------ the administrator's side

/* The controls' refusals (PR110) are the action contract's: KODE_PEMELIHARAAN in galat-kontrak.ts. */

/** A2b D3 (Daisy, A2B-PERPANJANG-KATA §1): «Perpanjang» is offered on a planned window with an end, scheduled or under
 *  way, that the reader controls. An emergency is never extended (A8); a window with no end has nothing to extend. */
export function bolehPerpanjang(w: { jenis: string; keadaan: string; selesai: string | null; menguasai: boolean }): boolean {
  return w.jenis === "PLANNED" && w.selesai !== null && w.menguasai && ["TERJADWAL", "MENJELANG", "AKTIF"].includes(w.keadaan);
}

/** A2b (Daisy, A2B-PERPANJANG-KATA §2): the early end's confirmation says what follows, in the window's own scope. */
export function kunciAkhiriTanya(w: { platform: boolean; kelas: readonly string[] | null }):
  "config.pemeliharaan.akhiri.tanya_kelas" | "config.pemeliharaan.akhiri.tanya_sekolah" | "config.pemeliharaan.akhiri.tanya_platform" {
  if (w.platform) return "config.pemeliharaan.akhiri.tanya_platform";
  return w.kelas && w.kelas.length > 0 ? "config.pemeliharaan.akhiri.tanya_kelas" : "config.pemeliharaan.akhiri.tanya_sekolah";
}

/** A window as the administrator's list returns it. */
export type JendelaKelola = {
  id: string;
  jenis: JenisPemeliharaan;
  keadaan: KeadaanPemeliharaan;
  platform: boolean;
  sekolah: string[];
  mulai: string;
  selesai: string | null;
  diakhiri: string | null;
  pesan: string | null;
  alasan: string;
  menguasai: boolean;
  /** A2a (Daisy A4): a class stop's classes; null for a school or platform window */
  kelas: string[] | null;
  /** A2a: an emergency stop's T_stop */
  sejak: string | null;
  /** A2a: who stopped it */
  oleh: string | null;
  /** A2a: the sittings an emergency stop holds (or held, once lifted); null for any other window */
  ditahan: number | null;
};

export type PengumumanKelola = {
  id: string;
  pesan: string;
  terbit: string;
  sampai: string;
  ditarik: string | null;
  platform: boolean;
  boleh: boolean;
};

/** W2.10: one page of each, and whether another page of each follows. */
export type DaftarKelola = { pemeliharaan: JendelaKelola[]; pengumuman: PengumumanKelola[]; lagiPemeliharaan: boolean; lagiPengumuman: boolean };

/** The administrator's list read back, dropping anything of the wrong shape. */
export function bacaDaftarKelola(data: unknown): DaftarKelola {
  const d = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const jendela: JendelaKelola[] = [];
  for (const r of Array.isArray(d.pemeliharaan) ? d.pemeliharaan : []) {
    const x = (r ?? {}) as Record<string, unknown>;
    const mulai = waktu(x.mulai);
    if (!teks(x.id) || !mulai || (x.jenis !== "PLANNED" && x.jenis !== "EMERGENCY") || !teks(x.alasan)) continue;
    if (!["TERJADWAL", "MENJELANG", "AKTIF", "BERAKHIR"].includes(String(x.keadaan))) continue;
    jendela.push({
      id: x.id as string, jenis: x.jenis, keadaan: x.keadaan as KeadaanPemeliharaan, platform: x.platform === true,
      sekolah: Array.isArray(x.sekolah) ? x.sekolah.filter((s): s is string => typeof s === "string") : [],
      mulai, selesai: waktu(x.selesai), diakhiri: waktu(x.diakhiri), pesan: teks(x.pesan), alasan: x.alasan as string,
      menguasai: x.menguasai === true,
      kelas: Array.isArray(x.kelas) && x.kelas.length > 0 && x.kelas.every((k) => typeof k === "string") ? (x.kelas as string[]) : null,
      sejak: waktu(x.sejak), oleh: teks(x.oleh),
      ditahan: typeof x.ditahan === "number" && Number.isInteger(x.ditahan) && x.ditahan >= 0 ? x.ditahan : null,
    });
  }
  const pengumuman: PengumumanKelola[] = [];
  for (const r of Array.isArray(d.pengumuman) ? d.pengumuman : []) {
    const x = (r ?? {}) as Record<string, unknown>;
    const terbit = waktu(x.terbit);
    const sampai = waktu(x.sampai);
    if (!teks(x.id) || !teks(x.pesan) || !terbit || !sampai) continue;
    pengumuman.push({
      id: x.id as string, pesan: x.pesan as string, terbit, sampai, ditarik: waktu(x.ditarik),
      platform: x.platform === true, boleh: x.boleh === true,
    });
  }
  return { pemeliharaan: jendela, pengumuman, lagiPemeliharaan: d.lagi_pemeliharaan === true, lagiPengumuman: d.lagi_pengumuman === true };
}

/**
 * A local date and time typed into the form (`datetime-local`, no zone) read on the clock of the school the window or
 * notice is for (the owner's ruling, 10 Nov: institutions.zona_waktu, WIB, WITA or WIT), as an instant; WIB for the
 * whole platform, several schools, or none (D-094(e) speaks WIB, and the form's label says which). Null when it is not
 * a date and time.
 */
export function waktuSekolah(nilai: string | null | undefined, zona?: string | null): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(nilai ?? "").trim());
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - geserZona(zona));
  return Number.isNaN(d.getTime()) || +m[4] > 23 || +m[5] > 59 ? null : d.toISOString();
}

/** The same, read as WIB. */
export function waktuWib(nilai: string | null | undefined): string | null {
  return waktuSekolah(nilai, "Asia/Jakarta");
}
