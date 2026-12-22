/**
 * WHERE A LEARNER IS, AND WHAT THEY SHOULD DO NEXT.
 *
 * The Slice-2 home is not a dashboard. One panel carries the single most
 * appropriate next action and everything below it is quiet — which only works
 * if "most appropriate" is DERIVED rather than guessed from list order. This
 * module is that derivation, and it is deliberately pure: it takes the rows
 * the engine already returned and returns a position and a ranking. No client,
 * no fetch, no clock.
 *
 * Pure because it is the one piece of Slice 2 that can be wrong in a way
 * nobody sees. A misplaced dot on a trail is visible; a home that quietly
 * recommends the wrong thing looks exactly like a home that recommends the
 * right one. So it is a function over data, and UX1-S2-POSISI-01 drives it
 * through every state a cycle can be in without needing a database.
 *
 * NOTHING HERE DECIDES AUTHORITY. A position is a reading of state the server
 * already gave us; whether a learner may start an assessment is
 * `may_start_assessment()`'s answer and is asked separately, every time.
 */
import type { CycleState } from "@/lib/assessment-engine";
import type { AssignmentEntry, LessonEntry, Outcome } from "@/lib/assessment-engine/types";
import { kataAnggota, type JenisAnggota } from "@/lib/mengajar";

import { isi } from "@/lib/isi";
/** The five steps of one learning cycle, in the order they happen. */
export const LANGKAH = ["PEMETAAN", "PETA", "PELAJARAN", "PENGUASAAN", "HASIL"] as const;
export type Langkah = (typeof LANGKAH)[number];

/** The copy key for each step. The enum itself never reaches a screen. */
export const LANGKAH_KEY = {
  PEMETAAN: "cycle.step.pretest",
  PETA: "cycle.step.map",
  PELAJARAN: "cycle.step.lesson",
  PENGUASAAN: "cycle.step.posttest",
  HASIL: "cycle.step.result",
} as const;

export type Posisi = {
  langkah: Langkah;
  /** Index into LANGKAH: what the trail fills, rings and leaves hollow. */
  indeks: number;
  /** Lessons finished and lessons in the course, for the status line. */
  pelajaranSelesai: number;
  pelajaranTotal: number;
  /** True once the whole cycle is behind the learner. */
  selesai: boolean;
  /**
   * W2.12 (RV-7): whether this chapter has a Pemetaan Awal to take at all. A chapter without one still starts at
   * PEMETAAN (the Uji Penguasaan waits on it), but nothing may offer «Mulai Pemetaan Awal» for it: the offer led to a
   * refusal page. Optional so a position built elsewhere reads as "has one".
   */
  pemetaanAda?: boolean;
  /**
   * AR-C row 3 (C-2, Sharon 08:44Z): at the Uji Penguasaan, which of its states this is. berjalan: a sitting is open
   * (held included); dikumpulkan: handed in, its result being prepared (no start); sekali_lagi: an approved further
   * attempt waits; siap: it may be started; berakhir: begun, none in force, and no longer on offer (no start).
   */
  penguasaan?: "berjalan" | "dikumpulkan" | "waktu_habis" | "sekali_lagi" | "siap" | "berakhir" | "ulang";
  /** AR-C row 3, Sharon 10:57Z (Daisy's display rule): an open TIMED sitting past its deadline, not yet closed. The state
   * stays berjalan; it is said as time up («Waktu Uji Penguasaan sudah habis», its line) with no «Lanjutkan». */
  lewatTenggat?: boolean;
};

const FINAL = "FINALIZED";

/** AR-C row 3 (Sharon 08:44Z): THE ONE «OPEN» RULE, the database's own (CREATED, IN_PROGRESS, PAUSED); a held sitting is open. */
export const SESI_TERBUKA = ["CREATED", "IN_PROGRESS", "PAUSED"] as const;
export function sesiTerbuka(status: string | null | undefined): boolean {
  return (SESI_TERBUKA as readonly string[]).includes(status ?? "");
}

/**
 * AR-C row 3 (Sharon 08:59Z): whether rule 5 needs to know if the Uji Penguasaan is offered: begun, nothing open,
 * handed in or being scored, none in force and no approval waiting. Only then is assessment_orientation asked.
 */
export function perluCekTawaran(state: CycleState, opsi: OpsiPosisi = {}): boolean {
  const st = state.post_status;
  return Boolean(state.post_session) && !sesiTerbuka(st) && st !== "SUBMITTED" && st !== "EXPIRED" && st !== FINAL
    && !(state as { post_in_force?: string | null }).post_in_force && !opsi.sekaliLagi;
}

/** AR-C row 3 (Sharon 08:44Z): a state with nothing to start: handed in, being scored, or ended and not offered. */
export function tanpaMulai(p: Posisi): boolean {
  return p.langkah === "PENGUASAAN" && (p.penguasaan === "dikumpulkan" || p.penguasaan === "waktu_habis" || p.penguasaan === "berakhir"
    || (p.penguasaan === "berjalan" && p.lewatTenggat === true));
}

/** What posisi may know beyond the cycle state: an approved further attempt waits (percobaan_saya); the Uji Penguasaan is offered (the open assessments). */
export type OpsiPosisi = { sekaliLagi?: boolean; ditawarkan?: boolean; lewatTenggat?: boolean; ulang?: boolean };

/**
 * BOB-22. WHAT A SAVED POSITION MEANS: the number of pages the learner has
 * reached, 1 to N (0: never opened). The player shows pages counted from 0, so
 * the page on screen saves as its index + 1, a learner resumes on the page
 * before the count, and a lesson is read when the count reaches its total -- the
 * database's own rule too (lesson_progress_within_total: furthest <= total).
 * The player saved the index itself, so the last page of N saved N-1 and no
 * lesson ever counted as read. These three are the only places the meaning
 * lives; LessonPlayer uses the first two, every reader the third.
 */
export function posisiTersimpan(halaman: number): number {
  return Math.max(0, Math.floor(halaman)) + 1;
}

/** The page (counted from 0) a learner resumes on, from what was saved. */
export function halamanMulai(posisi: number, jumlahHalaman: number): number {
  const akhir = Math.max(0, jumlahHalaman - 1);
  return Math.min(akhir, Math.max(0, Math.floor(Number.isFinite(posisi) ? posisi : 0) - 1));
}

/**
 * BOB-23. WHETHER A PAGE ON SCREEN IS SAVED: only when it reaches beyond what
 * is already saved, and then as its count. `tersimpan` starts at the server's
 * `startAt` and follows every save. Idle, a re-render, or going back saves
 * nothing; each page newly reached saves once. The player ran its save on
 * every render instead, and each save re-rendered the page.
 */
export function perluDisimpan(halaman: number, tersimpan: number): number | null {
  const posisi = posisiTersimpan(halaman);
  return posisi > (Number.isFinite(tersimpan) ? tersimpan : 0) ? posisi : null;
}

/**
 * BOB-23 round 2. WHETHER A SAVE HAS JUST MADE THE LESSON READ: its result is
 * ok and the server's furthest count reaches the total. The page's closing
 * action (Uji Penguasaan, once every lesson is read) is decided when the page
 * renders, and a save no longer redraws the page -- so on exactly this save,
 * and no other, the player asks for one refresh. perluDisimpan already
 * guarantees the save is the one that crossed: it saves only beyond what was
 * saved.
 */
export function menjadiDibaca(hasil: { ok: boolean; furthest?: number } | null | undefined, total: number): boolean {
  return Boolean(hasil?.ok) && total > 0 && (hasil?.furthest ?? 0) >= total;
}

/**
 * W5. WHAT A SAVE LEAVES BEHIND. A save the server acknowledged raises what the
 * server holds (its own furthest count when it gives one); a save that failed
 * leaves it where it was, and the player's mark of what is saved returns there,
 * so the next page turn tries again instead of believing it was saved. Before
 * W5 the mark moved on before the answer came back and stayed there, so a lost
 * save of the last page left the lesson unread with nothing to try it again.
 */
export function setelahSimpan(
  hasil: { ok: boolean; furthest?: number } | null | undefined,
  posisi: number,
  kini: { diServer: number; tersimpan: number },
): { diServer: number; tersimpan: number } {
  if (!hasil?.ok) return { diServer: kini.diServer, tersimpan: kini.diServer };
  const f = Number.isFinite(hasil.furthest) ? (hasil.furthest as number) : posisi;
  const diServer = Math.max(kini.diServer, f);
  return { diServer, tersimpan: Math.max(kini.tersimpan, diServer) };
}

/** W5. «Posisi bacaan tersimpan.» is said of the page on screen only when the server holds it. */
export function posisiDiServer(halaman: number, diServer: number): boolean {
  return Number.isFinite(diServer) && diServer >= posisiTersimpan(halaman);
}

/** A lesson counts as read when the learner reached its last page. */
export function lessonRead(l: Pick<LessonEntry, "furthest_position" | "total_positions">): boolean {
  const total = l.total_positions ?? 0;
  return total > 0 && l.furthest_position >= total;
}

/**
 * Where this learner stands in one cycle.
 *
 * Read downwards: the first condition that holds wins, and they are ordered
 * from the end of the cycle backwards. That ordering is the whole trick — a
 * learner who has finished the Mastery Check is at the result even if they
 * never opened a single lesson, because the cycle is a record of what happened
 * and not a checklist somebody has to satisfy in order.
 */
export function posisi(state: CycleState, lessons: readonly LessonEntry[], opsi: OpsiPosisi = {}): Posisi {
  const total = lessons.length;
  const read = lessons.filter(lessonRead).length;
  const base = { pelajaranSelesai: read, pelajaranTotal: total, pemetaanAda: Boolean(state.pre_assignment) };
  const uji = (penguasaan: NonNullable<Posisi["penguasaan"]>): Posisi => ({ langkah: "PENGUASAAN", indeks: 3, ...base, selesai: false, penguasaan });

  // AR-C row 3 (C-2), Sharon's order (08:44Z), first match wins:
  // 1. a sitting open (the database's open set; a held sitting is open), whatever came before it
  if (state.post_session && sesiTerbuka(state.post_status)) return opsi.lewatTenggat ? { ...uji("berjalan"), lewatTenggat: true } : uji("berjalan");
  // 2. handed in, or its time up, its result being prepared: not open, not in force, and a start would be refused.
  //    Every EXPIRED sitting is scored in time (Sharon 08:59Z), so it reads the same, under its own heading
  if (state.post_session && state.post_status === "SUBMITTED") return uji("dikumpulkan");
  if (state.post_session && state.post_status === "EXPIRED") return uji("waktu_habis");
  // 3. an approved further attempt waits (percobaan_saya, asked only once the latest sitting has ended)
  if (opsi.sekaliLagi) return uji("sekali_lagi");
  // 3b. AR-C, L-166 (Sharon (A), 07:38Z): the latest finished, not passed, an attempt left under the limit and the
  //     database's own «on offer» answer yes (bolehUlangDalamBatas, decided by the caller through ulangDalamBatas)
  if (opsi.ulang && state.post_status === FINAL) return uji("ulang");
  // 4. a sitting in force (the latest finalised): the result
  if (state.post_status === FINAL || (state as { post_in_force?: string | null }).post_in_force) {
    return { langkah: "HASIL", indeks: 4, ...base, selesai: true };
  }
  // 5. begun, none in force (ended not counted, or expired): ready only while it is offered (may_start_assessment's
  //    decision, read through the open assessments); otherwise ended, with no start
  if (state.post_session) return uji(opsi.ditawarkan === false ? "berakhir" : "siap");
  if (state.pre_status !== FINAL) {
    return { langkah: "PEMETAAN", indeks: 0, ...base, selesai: false };
  }
  // Mapping is done, so the reading map exists. Whether the learner is AT the
  // map or past it is the difference between having read nothing and having
  // read something.
  if (total > 0 && read >= total) return uji("siap");
  if (read > 0) {
    return { langkah: "PELAJARAN", indeks: 2, ...base, selesai: false };
  }
  return { langkah: "PETA", indeks: 1, ...base, selesai: false };
}

/**
 * D2-R R-g (O-6, Daisy's D2R-KATA.md §2): ONCE PEMETAAN AWAL IS DONE, UJI PENGUASAAN IS OFFERED, beside «Lanjut membaca»,
 * with one advisory line, while lessons remain unread. The database and the test page already allow it; only the
 * chapter page waited for every lesson. With every lesson read, posisi() is at PENGUASAAN and the existing «Siap untuk
 * Uji Penguasaan» stands, so this is false there. Pure.
 */
export function penguasaanTerbuka(
  state: Pick<CycleState, "pre_status" | "post_status" | "post_session">,
  lessons: ReadonlyArray<Pick<LessonEntry, "furthest_position" | "total_positions">>,
): boolean {
  if (state.pre_status !== FINAL || state.post_session || state.post_status === FINAL) return false;
  const total = lessons.length;
  const read = lessons.filter(lessonRead).length;
  return !(total > 0 && read >= total);
}

/**
 * The ranking behind "the one thing".
 *
 * THE ORDER IS YAZID'S RULING (D-088(d), W18): continue what the learner is
 * doing before asking them to begin something new. A running session first
 * (`peringkat` below); then the lesson they are reading (PELAJARAN), then a
 * chapter whose mapping is done and whose lessons wait (PETA); then the
 * Mastery Check of a chapter whose lessons are all read (PENGUASAAN); then the
 * next chapter's Pemetaan Awal (PEMETAAN). A finished cycle ranks last -- it is
 * not work, it is a result to collect. Until W18 an untaken Mastery Check led
 * and a new chapter's mapping came before unread lessons, so one chapter's
 * test displaced another chapter's reading merely because the test existed.
 *
 * Lower is more urgent, so the caller sorts ascending and takes the first.
 */
export const URUTAN: Record<Langkah, number> = {
  PELAJARAN: 0,
  PETA: 1,
  PENGUASAAN: 2,
  PEMETAAN: 3,
  HASIL: 4,
};

export type Kandidat = {
  tugas: AssignmentEntry;
  posisi: Posisi;
  /** True when a session for this step is already open or paused. */
  berjalan: boolean;
  /**
   * UX-40: a finished chapter whose result its learner has not opened yet (`my_new_results`). A new result is the
   * next step; once opened it is a card like any other finished chapter.
   */
  hasilBaru?: boolean;
};

/**
 * Rank the learner's assignments and hand back the one the home should lead
 * with, plus the rest in the same order.
 *
 * An assignment with a session ALREADY RUNNING jumps every other rank, whatever
 * step it belongs to: a learner who left a Mastery Check open mid-way has one
 * obvious next action and it is not a lesson in another subject.
 */
export function peringkat(kandidat: readonly Kandidat[]): {
  utama: Kandidat | null;
  sisa: Kandidat[];
} {
  const urut = [...kandidat].sort((a, b) => {
    if (a.berjalan !== b.berjalan) return a.berjalan ? -1 : 1;
    // UX-40: a result not yet seen comes straight after a session left open, ahead of beginning or continuing other work
    const ba = Boolean(a.hasilBaru && a.posisi.selesai), bb = Boolean(b.hasilBaru && b.posisi.selesai);
    if (ba !== bb) return ba ? -1 : 1;
    const d = URUTAN[a.posisi.langkah] - URUTAN[b.posisi.langkah];
    if (d !== 0) return d;
    // A stable tie-break that is not list position: the assignment closer to
    // finishing its lessons is the one with less left to do.
    const ra = a.posisi.pelajaranTotal > 0 ? a.posisi.pelajaranSelesai / a.posisi.pelajaranTotal : 0;
    const rb = b.posisi.pelajaranTotal > 0 ? b.posisi.pelajaranSelesai / b.posisi.pelajaranTotal : 0;
    if (ra !== rb) return rb - ra;
    return a.tugas.title.localeCompare(b.tugas.title);
  });
  // A cycle that is entirely behind the learner is never "the one thing": the
  // home would be telling somebody to go and look at something they finished.
  // UX-40: unless its result is NEW -- not yet opened -- and then opening it is the next step.
  // W2.12 (RV-7): a chapter waiting on a Pemetaan Awal that does not exist has nothing to start, so it leads only
  // when nothing else waits, and then the panel says why there is no button.
  const utama = urut.find((k) => (k.hasilBaru && k.posisi.selesai) || (!k.posisi.selesai && !tanpaPemetaan(k.posisi)))
    ?? urut.find((k) => !k.posisi.selesai) ?? null;
  return { utama, sisa: urut.filter((k) => k !== utama) };
}

/**
 * W2.12 (RV-7): A STEP WITH NOTHING BEHIND IT. The chapter waits on a Pemetaan Awal that does not exist, so there is
 * nothing to start: no button offers it, it never leads the home while real work waits, and its status line says
 * plainly that the Pemetaan Awal is not ready yet and whom to ask.
 */
export function tanpaPemetaan(p: Posisi): boolean {
  return p.langkah === "PEMETAAN" && p.pemetaanAda === false;
}

/** The status line under a trail: which step, and how far through it. */
export function statusKey(p: Posisi): string {
  if (tanpaPemetaan(p)) return "cycle.pemetaan.belum_ada";
  switch (p.langkah) {
    case "PEMETAAN": return "siklus.di.pemetaan";
    case "PETA": return "siklus.di.peta";
    case "PELAJARAN": return "siklus.di.pelajaran";
    case "PENGUASAAN":
      switch (p.penguasaan) {
        case "berjalan": return p.lewatTenggat ? "siklus.di.penguasaan_waktu_habis" : "siklus.di.penguasaan_berjalan";
        case "dikumpulkan": return "siklus.di.penguasaan_dikumpulkan";
        case "waktu_habis": return "siklus.di.penguasaan_waktu_habis";
        case "berakhir": return "siklus.di.penguasaan_berakhir";
        // AR-C, L-166 (Daisy): an attempt left under the limit is the ready step's own heading, no new one
        case "ulang": return "siklus.di.penguasaan";
        default: return "siklus.di.penguasaan";
      }
    case "HASIL": return "siklus.di.hasil";
  }
}

/** AR-C row 3 (Daisy 2536d42f): the line under a step's heading, for a state with no button to say what happens next. */
export function artiKey(p: Posisi): string | null {
  if (p.langkah !== "PENGUASAAN") return null;
  if (p.penguasaan === "dikumpulkan" || p.penguasaan === "waktu_habis" || (p.penguasaan === "berjalan" && p.lewatTenggat)) return "siklus.di.penguasaan_dikumpulkan_arti";
  if (p.penguasaan === "berakhir") return "siklus.di.penguasaan_berakhir_arti";
  return null;
}

/**
 * D-085 M3 (W4), with the school's sealed mark (D-088(b), BOB-49): COMPLETION AND MASTERY ARE TWO TRUTHS. A finished
 * Uji Penguasaan is completion; whether the mastery target was met is the session's own verdict (`session_outcome.lulus`,
 * from the mark sealed on the attempt). Null when there is no verdict to tell: a Pemetaan Awal, or no mark sealed.
 */
export type Ketuntasan = "TERCAPAI" | "BELUM";

/**
 * Daisy's B3 (e8a5efb9), owner decisions E1 and D14: THE LEARNER'S «Terjawab tepat n dari m» IS THE SEALED RESULT'S OWN.
 * The sealed result records how many items it counted and how many were right (delta_inputs, returned as `ringkasan`).
 * Counting the review instead re-grades the answers against today's key, so after a corrected key the count and the
 * sealed mastery beside it disagree. A result that never recorded the count (none PINTAR writes) falls back to the review.
 */
export function hitunganSegel(
  ringkasan: Record<string, unknown> | null | undefined,
  review: ReadonlyArray<{ benar?: boolean | null }>,
): { benar: number; total: number; tersegel: boolean } {
  const benar = Number(ringkasan?.correct), total = Number(ringkasan?.item_total);
  if (ringkasan && Number.isInteger(benar) && Number.isInteger(total) && total > 0 && benar >= 0 && benar <= total) {
    return { benar, total, tersegel: true };
  }
  return { benar: review.filter((r) => r.benar === true).length, total: review.length, tersegel: false };
}

/**
 * AR-C row 5b (C-R5-1; Sharon D5B-1): a Uji Penguasaan the record does not count (TIDAK_DIHITUNG) or with no official
 * result (TANPA_HASIL_RESMI) has no verdict, whatever else the object carries; every consumer asks this first.
 */
export type KeadaanTanpaPutusan = "TIDAK_DIHITUNG" | "TANPA_HASIL_RESMI";
export function hasilTanpaPutusan(o: { keadaan?: string | null } | null | undefined): o is { keadaan: KeadaanTanpaPutusan } {
  return o?.keadaan === "TIDAK_DIHITUNG" || o?.keadaan === "TANPA_HASIL_RESMI";
}

export function ketuntasan(o: { diagnostik?: boolean | null; lulus?: boolean | null; keadaan?: string | null } | null | undefined): Ketuntasan | null {
  if (!o || hasilTanpaPutusan(o) || o.diagnostik !== false || typeof o.lulus !== "boolean") return null;
  return o.lulus ? "TERCAPAI" : "BELUM";
}

/**
 * AR-C (ARC-KATA §1; L-33, L-48, L-61, L-74; C-6): ONE VERDICT WORD PER `bersertifikasi`. A certifying sitting's own
 * outcome is «Lulus» / «Belum lulus», or «Belum dapat ditentukan» when it carries no verdict; any other finished sitting
 * is «Mencapai target» / «Belum mencapai target», and nothing at all without a sealed mark. A Pemetaan Awal is never a
 * verdict. The word is the key `siklus.putusan.<Putusan>`; the chapter card, Hasil Belajar and «Apa berikutnya» read it.
 */
export type Putusan = "LULUS" | "BELUM" | "TIDAK_TENTU" | "CAPAI" | "BELUM_CAPAI" | KeadaanTanpaPutusan;

export function putusan(
  o: { diagnostik?: boolean | null; lulus?: boolean | null; bersertifikasi?: boolean | null; keadaan?: string | null } | null | undefined,
): Putusan | null {
  if (!o || o.diagnostik !== false) return null;
  // AR-C row 5b: the state, never a verdict, for a sitting the record does not count (D5B-1)
  if (hasilTanpaPutusan(o)) return o.keadaan;
  if (o.bersertifikasi === true) return o.lulus === true ? "LULUS" : o.lulus === false ? "BELUM" : "TIDAK_TENTU";
  if (typeof o.lulus !== "boolean") return null;
  return o.lulus ? "CAPAI" : "BELUM_CAPAI";
}

/** A part below the target, and the lesson to read again for it (when the reading map names one). Z K-01: or a part
 *  whose must-be-right question was missed (gerbang), whatever its own figure; its figure is then not the reason. */
export type BagianUlang = { kode: string; nama: string; penguasaan: number | null; lessonId: string | null; pelajaran: string | null; gerbang: boolean };

/**
 * Z K-01 (ruling 78, one verdict): why a result is «belum mencapai target». GERBANG when the mastery meets the sealed mark
 * but a must-be-right question was missed; DI_BAWAH when the mastery is below the mark (with or without the gate);
 * null when the verdict is not BELUM or cannot be told.
 */
export function alasanBelum(o: Pick<Outcome, "lulus" | "diagnostik" | "gerbang_keselamatan" | "penguasaan" | "ambang"> | null | undefined): "GERBANG" | "DI_BAWAH" | null {
  if (ketuntasan(o) !== "BELUM" || !o) return null;
  if (typeof o.penguasaan === "number" && typeof o.ambang === "number" && o.penguasaan < o.ambang) return "DI_BAWAH";
  return o.gerbang_keselamatan === false ? "GERBANG" : "DI_BAWAH";
}

/**
 * THE WARM COLOUR MEANS «DI BAWAH TARGET» ONLY (DC-16, C-01): how a «belum» is drawn, decided here from its reason, for every page that draws one. Warm with its warning sign only for a result that does not certify
 * and whose percentage is below the target; a certifying «Belum lulus», and a missed must-be-right question (the percentage may well be reached), are said in words on a neutral ground.
 */
export function nadaBelum(bersertifikasi: boolean | null | undefined, alasan: "GERBANG" | "DI_BAWAH" | null): { nada: "pin-attention" | "pin-neutral"; ikon: "triangle-alert" | "info" } {
  return bersertifikasi !== true && alasan === "DI_BAWAH" ? { nada: "pin-attention", ikon: "triangle-alert" } : { nada: "pin-neutral", ikon: "info" };
}

/**
 * S3b · BLOCK 05, THE TWO PASS CONDITIONS OF A CERTIFYING RESULT, READ FROM THE SEALED RESULT AND NOTHING ELSE (spec S3B-U01/U02; Sharon, ruling 74 / O-7).
 * `persen`: the mastery percentage meets the target; `gerbang`: every important (must-be-right) question was answered correctly. Each is yes, no, or null (not read: the component then draws
 * nothing for it and claims nothing). The gate is a BOOLEAN: how many important questions were missed, and which, are never read here. A pass is both met; a not-pass names its reason through
 * alasanBelum (the one authority: GERBANG = the percentage meets the mark and the gate was missed; DI_BAWAH = the percentage is below the mark, the gate then being what the result says of it).
 */
export function syaratLulus(o: Pick<Outcome, "lulus" | "diagnostik" | "gerbang_keselamatan" | "penguasaan" | "ambang" | "keadaan"> | null | undefined): { persen: boolean | null; gerbang: boolean | null } {
  const k = ketuntasan(o);
  if (!o || k === null) return { persen: null, gerbang: null };
  if (k === "TERCAPAI") return { persen: true, gerbang: true };
  const alasan = alasanBelum(o);
  if (alasan === "GERBANG") return { persen: true, gerbang: false };
  return { persen: false, gerbang: typeof o.gerbang_keselamatan === "boolean" ? o.gerbang_keselamatan : null };
}

/**
 * M3: below target, PINTAR points at what to review. The objectives whose own mastery is under the sealed mark, lowest
 * first, each with its name and the lesson the reading map ties it to. Pure; nothing is invented: an objective the map
 * does not name keeps its code and no lesson.
 */
export function bagianUlang(
  perDomain: Record<string, { penguasaan?: number } | undefined> | null | undefined,
  ambang: number | null | undefined,
  peta: ReadonlyArray<{ kode: string; pernyataan: string; pelajaran: string }>,
  lessons: ReadonlyArray<{ lesson_id: string; judul: string }>,
  /** Z K-01 (C2): the codes of the objectives whose must-be-right question this result missed (tujuan_gerbang_kode) */
  gerbang: readonly string[] = [],
  /** D2-R (Sharon §7.2): a certifying result's server-computed codes to read again; when given, no score is read at all */
  tujuanUlang?: readonly string[] | null,
): BagianUlang[] {
  const kartu = new Map(peta.map((k) => [k.kode, k]));
  const idPelajaran = new Map(lessons.map((l) => [l.judul, l.lesson_id]));
  const sisi = (kode: string) => {
    const k = kartu.get(kode);
    return { nama: k?.pernyataan || kode, lessonId: k ? idPelajaran.get(k.pelajaran) ?? null : null, pelajaran: k?.pelajaran ?? null };
  };
  if (Array.isArray(tujuanUlang)) {
    // in the chapter's order, as the reading map gives it; each once, with no figure (74b: advice, not a verdict)
    const urut = new Map(peta.map((k, i) => [k.kode, i]));
    const diGerbang = new Set(gerbang);
    return [...new Set(tujuanUlang)].sort((a, b) => (urut.get(a) ?? 1e9) - (urut.get(b) ?? 1e9) || a.localeCompare(b))
      .map((kode) => ({ kode, ...sisi(kode), penguasaan: null, gerbang: diGerbang.has(kode) }));
  }
  if (ambang == null || (!perDomain && gerbang.length === 0)) return [];
  const diGerbang = new Set(gerbang);
  const bawah = Object.entries(perDomain ?? {})
    .filter(([, v]) => v && typeof v.penguasaan === "number" && v.penguasaan < ambang)
    .map(([kode, v]) => ({ kode, ...sisi(kode), penguasaan: (v as { penguasaan: number }).penguasaan, gerbang: diGerbang.has(kode) }))
    .sort((a, b) => a.penguasaan - b.penguasaan || a.kode.localeCompare(b.kode));
  // then the gate's objectives not already listed, in code order: what to study again although the figure meets the mark
  const sudah = new Set(bawah.map((b) => b.kode));
  const lewat = [...diGerbang].filter((kode) => !sudah.has(kode)).sort((a, b) => a.localeCompare(b))
    .map((kode) => ({ kode, ...sisi(kode), penguasaan: null, gerbang: true }));
  return [...bawah, ...lewat];
}

/**
 * AR-C row 3, Daisy R3-A (02dfed5f): THE STEP CARD'S OWN LINE. The map's intro belongs to the reading steps only; on the
 * Uji Penguasaan step the card says its heading, its own line and its own button, nothing else: siklus.kartu.sekali_lagi
 * for an approved retake (as on the home), siklus.siap.arti when ready with every lesson read (L-46), and otherwise no
 * line here (berjalan, dikumpulkan, waktu_habis and berakhir say their _arti, artiKey). On a reading step, the L-46 line
 * once every lesson is read, else map.intro. Pure; the page draws only this.
 */
export function barisLangkah(p: Posisi, semuaDibaca: boolean): string | null {
  if (p.langkah === "PENGUASAAN") {
    if (p.penguasaan === "sekali_lagi") return "siklus.kartu.sekali_lagi";
    if (p.penguasaan === "siap" && semuaDibaca) return "siklus.siap.arti";
    if (p.penguasaan === "ulang") return "siklus.kartu.kesempatan_tersedia";
    return null;
  }
  // AR-C row 5, Daisy R5-A: the map's intro (and the L-46 line) belong to the reading steps only; «Selesai» (HASIL) is
  // its heading and button, and before the Pemetaan Awal (PEMETAAN) there is no map to speak of
  if (p.langkah !== "PETA" && p.langkah !== "PELAJARAN") return null;
  return semuaDibaca ? "siklus.siap.arti" : "map.intro";
}

/**
 * AR-C row 3, Daisy R3-C (02dfed5f): whether the home's card says the chapter's note. In the ended state (berakhir) the
 * card says its heading and _arti only: a not-counted note there suggests something can be resumed. Pure.
 */
/**
 * AR-C, L-166 (Sharon's ruling (A), 07:38Z; L166-1 to L166-3): WHETHER AN ATTEMPT LEFT UNDER THE LIMIT IS OFFERED. Only
 * when the latest Uji Penguasaan is FINALIZED, no approved attempt waits (that has its own path), the database's own
 * «on offer» answer is yes (`ditawarkan`: may_start_assessment's own ok; never a count recomputed here), and
 * the result in force is not a pass (L166-2) and not set aside (TIDAK_DIHITUNG: the teacher resolves it, L166-3).
 * TANPA_HASIL_RESMI, TIDAK_TENTU and no result yet follow the not-passed rule. Pure.
 */
export function bolehUlangDalamBatas(o: { postStatus: string | null | undefined; putusan: Putusan | string | null | undefined; sekaliLagi?: boolean; ditawarkan?: boolean }): boolean {
  return o.postStatus === FINAL && !o.sekaliLagi && o.ditawarkan === true && perluUlangMenurutPutusan(o.putusan);
}
const perluUlangMenurutPutusan = (p: Putusan | string | null | undefined) => p !== "LULUS" && p !== "CAPAI" && p !== "TIDAK_DIHITUNG";

/**
 * AR-C, L-166 (Daisy, ARC-KATA): THE ATTEMPT LEFT, SAID WITH ITS NUMBER. siklus.kartu.kesempatan_tersedia's {n} and
 * {batas}, written by the locale's own formatter, from the numbers the database handed back with the offer; with no
 * limit (null), kesempatan_tersedia_tanpa_batas, the number only (Daisy 08:15Z); nothing without a number. Pure.
 */
export function kalimatKesempatan(teks: { batas: string; tanpaBatas: string }, k: { n: number | null; batas: number | null } | null | undefined, angka: (x: number) => string = String): string | null {
  if (!k || k.n === null) return null;
  return isi(k.batas === null ? teks.tanpaBatas : isi(teks.batas, { batas: angka(k.batas) }), { n: angka(k.n) });
}

/** The two lines kalimatKesempatan chooses between, in the reader's language (the page's own copy function). */
export function teksKesempatan(s: (k: "siklus.kartu.kesempatan_tersedia" | "siklus.kartu.kesempatan_tersedia_tanpa_batas") => string): { batas: string; tanpaBatas: string } {
  return { batas: s("siklus.kartu.kesempatan_tersedia"), tanpaBatas: s("siklus.kartu.kesempatan_tersedia_tanpa_batas") };
}

/** AR-C, L-166: whether to ask the database (may_start_assessment) at all: only in bolehUlangDalamBatas's own state. Pure. */
export function perluCekUlang(state: Pick<CycleState, "post_status" | "post_assignment">, o: { sekaliLagi?: boolean; putusan: Putusan | string | null | undefined }): boolean {
  return state.post_status === FINAL && Boolean(state.post_assignment) && !o.sekaliLagi && perluUlangMenurutPutusan(o.putusan);
}

export function catatanTampil<T>(p: Posisi | null | undefined, cat: T | undefined): T | undefined {
  return p?.penguasaan === "berakhir" ? undefined : cat;
}

/**
 * AR-C row 5b, Daisy R5-D (ARC-KATA 49477768): A FINISHED CHAPTER THE RECORD DOES NOT COUNT IS NOT «NOTHING WAITING».
 * When nothing else leads the home, the first finished chapter (in the ranking's order) whose Uji Penguasaan in force is
 * in a 5b state (hasilTanpaPutusan) leads it, so «Tidak ada lagi yang menunggu» is never said beside it (the
 * approved-retake rule). When something does lead, the ranking is left alone (W18). A chapter that already leads (a new
 * result) gives its state too. The panel then says the state's heading and _arti with «Lihat semua langkah». Pure.
 */
export function utamaDenganTanpaPutusan(
  r: { utama: Kandidat | null; sisa: Kandidat[] },
  putusanBab: (k: Kandidat) => Putusan | null | undefined,
): { utama: Kandidat | null; sisa: Kandidat[]; tanpaPutusan: KeadaanTanpaPutusan | null } {
  const keadaan = (k: Kandidat): KeadaanTanpaPutusan | null => {
    const p = k.posisi.selesai ? putusanBab(k) : null;
    return hasilTanpaPutusan({ keadaan: p ?? null }) ? (p as KeadaanTanpaPutusan) : null;
  };
  if (r.utama) return { ...r, tanpaPutusan: keadaan(r.utama) };
  const k = r.sisa.find((x) => keadaan(x) !== null);
  if (!k) return { ...r, tanpaPutusan: null };
  return { utama: k, sisa: r.sisa.filter((x) => x !== k), tanpaPutusan: keadaan(k) };
}

/** AR-C row 5b, Daisy R5-D: «Tidak ada lagi yang menunggu» only when nothing waits AND this chapter is not in a 5b state. Pure. */
export function habisBoleh(adaSesuatu: boolean, target: Putusan | null | undefined): boolean {
  return !adaSesuatu && !hasilTanpaPutusan({ keadaan: target ?? null });
}

/**
 * AR-E (E1, ARE-K01): the honest end's words for a learner whose Uji Penguasaan is «Belum lulus» (or below target) with nothing on
 * offer: the chapter is finished and cannot be taken again yet, never «everything is finished». Pure.
 */
export function belumLulus(target: Putusan | null | undefined): boolean {
  return target === "BELUM" || target === "BELUM_CAPAI";
}
/** The honest end on `/lanjut`: its heading and line. A chapter not passed says it cannot be taken again yet; every other keeps the old words. S3b (owner decision 21 Dec): for a professional-learning participant the line
 *  says that no extra attempt is on offer and asks no one (the participant key, through kataAnggota); the heading and every other state are the same for both. */
export function kataHabis(target: Putusan | null | undefined, jenis: JenisAnggota = "LEARNER"): { judul: string; isi: string } {
  return belumLulus(target) ? { judul: "siklus.habis.belum_judul", isi: kataAnggota("siklus.habis.belum_isi", jenis) } : { judul: "siklus.habis.judul", isi: "siklus.habis.isi" };
}
/** The honest end on the home: the line (the heading stays): the chapters' results are below when any is not passed. The participant form is the same switch (S3b). */
export function barisHabisBeranda(capaian: Iterable<Putusan | null | undefined>, jenis: JenisAnggota = "LEARNER"): string {
  for (const c of capaian) if (belumLulus(c)) return kataAnggota("siklus.habis.belum_beranda", jenis);
  return "siklus.habis.isi";
}

/** AR-C row 5b, Daisy R5-D: the lead panel's heading and line: a 5b state's own (hasil.*, its _arti), else the step's. Pure. */
export function kataPanel(p: Posisi, tanpaPutusan: KeadaanTanpaPutusan | null | undefined): { judul: string; arti: string | null } {
  if (tanpaPutusan === "TIDAK_DIHITUNG") return { judul: "hasil.tidak_dihitung", arti: "hasil.tidak_dihitung_arti" };
  if (tanpaPutusan === "TANPA_HASIL_RESMI") return { judul: "hasil.tanpa_hasil_resmi", arti: "hasil.tanpa_hasil_resmi_arti" };
  return { judul: statusKey(p), arti: artiKey(p) };
}
