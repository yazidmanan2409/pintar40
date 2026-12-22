"use server";
/**
 * Every learner action in the cycle. Each one opens the caller's own Supabase
 * server client and hands it to the engine — the engine holds no privilege and
 * no client of its own, so a route cannot accidentally act as someone else
 * (INV-08 is enforced inside the database, from the JWT).
 */
import { redirect } from "next/navigation";
import { tujuanInternal } from "@/lib/tujuan";
import { supabaseServer } from "@/lib/supabase/server";
import * as engine from "@/lib/assessment-engine";
import type { LearnerAnswer } from "@/lib/assessment-engine";
import { galatPemeliharaan, HALAMAN_PEMELIHARAAN, arahTolakMulai, PESAN_LULUS, PESAN_MULAI_DITOLAK } from "@/lib/pemeliharaan-kontrak";
import { arahDitolak } from "@/lib/tolak-mulai";
import { bacaJawaban } from "@/lib/jawaban-server";
import { kodePengerjaanDariGalat, type HasilPulih, type PengerjaanSaya } from "@/lib/pengerjaan-kontrak";

async function db() {
  return (await supabaseServer()) as unknown as engine.EngineClient;
}

export async function submitAnswer(
  presentedItemId: string, clientSeq: number, value: LearnerAnswer,
  receiptMode: "LIVE" | "REPLAYED" | "LATE_SYNC" = "LIVE", clientAssertedAt?: string,
  dasar?: { dilihat: string | null; sendiri: string[] },
) {
  try {
    // this app always says what the choice was made over, «nothing» included
    const r = await engine.answer(await db(), presentedItemId, clientSeq, value, receiptMode, clientAssertedAt,
      { dilihat: dasar?.dilihat ?? null, sendiri: dasar?.sendiri ?? [] });
    return { ok: true as const, outcome: r.outcome, id: r.response_id };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

/**
 * The database's refusal, with its stable code (R1) so the client never parses prose. X.8: the code and its defined
 * detail cross to the browser, never the error's own text, which can name tables, constraints or functions.
 */
function refusal(e: unknown): { code: string | null; detail: string | null } {
  const err = e as Partial<engine.EngineError> & Error;
  return { code: err.code ?? null, detail: err.detail ?? null };
}

export async function noteView(presentedItemId: string) {
  try {
    const at = await engine.noteItemView(await db(), presentedItemId);
    // how long the question has been on screen since its first view (the database's clock), measured here on the
    // server rather than by the learner's clock, so the player can ask about help when it could become due
    const sejak = Date.parse(at);
    return { ok: true as const, at, dwellSeconds: Number.isFinite(sejak) ? Math.max(0, (Date.now() - sejak) / 1000) : null };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

export async function assistance(presentedItemId: string) {
  try {
    return { ok: true as const, state: await engine.assistanceState(await db(), presentedItemId) };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

export async function openAssistance(presentedItemId: string, level: number) {
  try {
    return { ok: true as const, level: await engine.openAssistance(await db(), presentedItemId, level) };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

export async function dismissAssistance(presentedItemId: string) {
  try {
    await engine.dismissAssistance(await db(), presentedItemId);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

/**
 * A category-7 observation (doc 07, F-09): the fact that something happened,
 * never what was answered. It is evidence for a human reviewer and nothing
 * reads it for scoring (`assert_integrity_never_scores`). Failure is silent on
 * purpose: an observation that cannot be sent must never interrupt a learner.
 */
export async function noteIntegrity(
  sessionId: string,
  category: "VISIBILITY_CHANGE" | "RECONNECT" | "RAPID_OPTION_CHANGE",
  observation: Record<string, number | string>,
) {
  try {
    await engine.recordIntegritySignal(await db(), sessionId, category, observation);
    return { ok: true as const };
  } catch {
    return { ok: false as const };
  }
}

export async function pauseSession(sessionId: string) {
  try {
    return { ok: true as const, status: await engine.pause(await db(), sessionId) };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

export async function resumeSession(sessionId: string) {
  try {
    return { ok: true as const, status: await engine.resume(await db(), sessionId) };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

/**
 * A1 (A1-R1): how the caller's own sitting stands now (pengerjaan_saya): its status, whether it is held, how it ended
 * and its deadline. Asked by the open player every 45 seconds and after every send; never a reason, never who.
 */
export async function keadaanSesi(sessionId: string) {
  try {
    const c = (await supabaseServer({ tulisJikaBerubah: true })) as unknown as { rpc: (f: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> };
    const { data, error } = await c.rpc("pengerjaan_saya", { p_session: sessionId });
    // the refusal's code crosses, never its text (X.8): «not yours» is SITTING_NOT_ALLOWED; a failed request has none
    if (error || !data) return { ok: false as const, kode: error ? kodePengerjaanDariGalat(error as { code?: string; details?: string }) : null };
    // Sharon C-R3-G3: the server's now, so the player judges the deadline on the server's clock
    return { ok: true as const, keadaan: data as PengerjaanSaya, sekarang: Date.now() };
  } catch {
    return { ok: false as const, kode: null };
  }
}

/**
 * What PINTAR holds for the sitting's answers, read before a held answer is sent again. PR081 (a finished certifying
 * sitting reads no answers) crosses as its code: it is not «nothing is held».
 */
export async function jawabanTersimpan(sessionId: string) {
  try {
    return { ok: true as const, ringkasan: await bacaJawaban(await supabaseServer({ tulisJikaBerubah: true }), sessionId) };
  } catch (e) {
    return { ok: false as const, kode: (e as Partial<engine.EngineError>).code ?? null };
  }
}

export async function finishSession(sessionId: string, manifest: Record<string, number>) {
  try {
    return { ok: true as const, resultId: await engine.finish(await db(), sessionId, manifest) };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

export async function saveLessonProgress(
  learningAssignmentId: string, lessonId: string, position: number, total: number,
) {
  try {
    // BOB-23: a page turn saves and nothing else. The session is written back
    // only if it changed, so the save does not re-render the lesson page (nine
    // Supabase calls, and a new round of props for the player).
    const klien = (await supabaseServer({ tulisJikaBerubah: true })) as unknown as engine.EngineClient;
    return { ok: true as const, furthest: await engine.recordProgress(klien, learningAssignmentId, lessonId, position, total) };
  } catch (e) {
    return { ok: false as const, ...refusal(e) };
  }
}

/**
 * D-085 M3 (J5.12): a lesson the teacher asked this learner to read again, read to its last page. The database
 * checks the request is theirs and marks the lesson once; a failure only leaves it unmarked.
 */
export async function tandaiBacaUlang(permintaan: string, pelajaran: string) {
  try {
    const klien = (await supabaseServer({ tulisJikaBerubah: true })) as unknown as engine.EngineClient;
    const { error } = await klien.rpc("record_lesson_review_read", { p_request: permintaan, p_lesson: pelajaran });
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}

/**
 * START AN ASSESSMENT. A FORM POST, and that is the point.
 *
 * Screen D exists so a learner can look at an assessment before entering it,
 * and `assessment_orientation()` guarantees that looking creates no session and
 * spends no attempt. That guarantee is only worth something if the ACT of
 * starting needs a deliberate press: a link is prefetched by the router,
 * pre-rendered by the browser and brushed by a thumb on a scroll, and any of
 * those would silently spend the one attempt a PAPER assessment allows.
 *
 * So the commitment is a verb, sent by a form, and it is the only thing in the
 * learner surface that creates a session.
 */
export async function mulaiAsesmen(formData: FormData) {
  const penugasan = String(formData.get("penugasan") ?? "");
  // L2: a value that is not the shape of an id never reaches the database (and so never its error text): it goes back as a stale button does
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  // L-1. `kembali` is the same question as `lanjut` wearing another name, and
  // it was the weaker of the two: unvalidated entirely, while the educator side
  // had already stopped taking its destination from the form and said in its
  // own comment that "the learner side already carries that as an open
  // finding". A server action is callable without ever rendering the form, so
  // the value is untrusted however it was drawn. The legitimate destinations
  // -- /belajar and /belajar/<tugas> -- pass through unchanged.
  const kembali = tujuanInternal(formData.get("kembali"), "/belajar");
  if (!UUID.test(penugasan)) redirect(kembali);
  // No eligibility check here: `start_learning_session()` asks
  // `may_start_assessment()` itself, inside the database, from the JWT. A check
  // in this process would be a second opinion that can drift from the first.
  // #148 (D-094(c)): from 15 minutes before planned maintenance no new sitting
  // starts (PR110), and during a window the database answers PT503; either way
  // the learner is told so on the maintenance page rather than shown an error.
  try {
    await engine.startSession(await db(), penugasan);
  } catch (e) {
    const err = e as Partial<engine.EngineError>;
    // A2b (the Chief Architect's R-A): a maintenance refusal is said where its scope puts it. Only a platform-wide
    // window's T−15 keeps 4.0's page; every other one returns to the start screen, whose orientation now shows «Mulai»
    // disabled with its sentence. The scope is the database's own, read with the refusal (assessment_orientation).
    const kodeTolak = (err.code === "PR110" && err.detail === "MAINTENANCE_NO_NEW_START")
      || (err.code === "PR040" && err.detail === "MAINTENANCE_PLACE") ? err.detail as string : null;
    if (kodeTolak) {
      const o = await engine.orientation(await db(), penugasan).catch(() => null);
      // unknown scope: the safe default is 4.0's for T−15 (its page), and the start screen for the rest
      const cakupan = o?.tolak_cakupan ?? (kodeTolak === "MAINTENANCE_NO_NEW_START" ? "ORANG" : "TEMPAT");
      if (arahTolakMulai(kodeTolak, cakupan) === "JEDA") redirect(`${HALAMAN_PEMELIHARAAN}?mulai=ditolak`);
      redirect(kembali);
    }
    if (galatPemeliharaan({ code: err.code ?? null, message: (e as Error).message })) redirect(HALAMAN_PEMELIHARAAN);
    // AR-C, L-166 (Daisy 07:56Z (a)): a start refused because a pass is in force (a stale «Mulai») returns to the page,
    // which says so in its own words (SudahLulus), never an error
    if ((e as Error).message === PESAN_LULUS) redirect(kembali);
    // a start the database refuses is said on the screen it was pressed from, never an error page; a fault still throws
    if ((e as Error).message === PESAN_MULAI_DITOLAK) redirect(arahDitolak(kembali));
    throw e;
  }
  redirect(kembali);
}

/**
 * A3 (D7; Daisy A3-KODE-PEMULIHAN.md §1, §2): the learner continues their open sitting on THIS verified session
 * (lanjutkan_di_sini). An Uji Penguasaan without a valid permission answers RECOVERY_NOT_AUTHORISED; the request then
 * reaches the teacher's list (minta_izin_lanjut, idempotent: «Coba lagi» may call it again and the teacher still sees
 * one). Neither takes a session, a device or a generation; the code crosses, never the error's text (X.8).
 */
export async function lanjutkanDiSini(sessionId: string): Promise<HasilPulih> {
  try {
    const c = (await supabaseServer({ tulisJikaBerubah: true })) as unknown as { rpc: (f: string, a: Record<string, unknown>) => Promise<{ error: { code?: string; details?: string } | null }> };
    const { error } = await c.rpc("lanjutkan_di_sini", { p_session: sessionId });
    if (!error) return { ok: true };
    const kode = kodePengerjaanDariGalat(error);
    if (kode === "RECOVERY_NOT_AUTHORISED") {
      // the request is its own act and grants nothing; a refusal of it changes nothing the learner sees (Daisy §7)
      try { await c.rpc("minta_izin_lanjut", { p_session: sessionId }); } catch { /* the screen is the same */ }
    }
    return { ok: false, kode };
  } catch {
    return { ok: false, kode: "OFFLINE" };
  }
}
