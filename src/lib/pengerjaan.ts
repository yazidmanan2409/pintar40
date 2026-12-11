import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { bolehUlangDalamBatas, perluCekUlang, type Putusan } from "@/lib/siklus";
import { catatanDari, type BarisAntrean, type BarisPengerjaan, type CatatanBab, type PengerjaanSaya } from "@/lib/pengerjaan-kontrak";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * A1 · sitting control, the screens' reads (migration 20270114100000). Each is the database's own answer for the
 * caller: nothing here decides who may read or act.
 */

/**
 * The teacher's list for one class and one instrument (daftar_pengerjaan), or null when the database does not give it
 * to this reader (no CAN_MANAGE_SITTINGS over the class, a professional-learning class): the page then draws the
 * names and their three states as before, with no act.
 */
export async function daftarPengerjaan(kelas: string, penugasanAsesmen: string): Promise<BarisPengerjaan[] | null> {
  const c = (await supabaseServer()) as any;
  const { data, error } = await c.rpc("daftar_pengerjaan", { p_kelas: kelas, p_assessment_assignment: penugasanAsesmen });
  return error || !Array.isArray(data) ? null : (data as BarisPengerjaan[]);
}

/** The instruments of the lesson one assessment assignment belongs to (its Pemetaan Awal and its Uji Penguasaan). */
export async function instrumenSaudara(penugasanAsesmen: string): Promise<Array<{ id: string; mode: string }>> {
  const c = (await supabaseServer()) as any;
  const { data: ini } = await c.from("assessment_assignments").select("id, learning_assignment_id").eq("id", penugasanAsesmen).maybeSingle();
  if (!ini?.learning_assignment_id) return [];
  const { data } = await c.from("assessment_assignments").select("id").eq("learning_assignment_id", ini.learning_assignment_id);
  // E4d: the mode from the one narrow read (the definition table is the owner's: an embedded read gave a receiving school no mode)
  const { data: ring } = await c.rpc("asesmen_ringkas", { p_penugasan: ((data ?? []) as Array<{ id: string }>).map((r) => r.id) });
  const mode = new Map(((ring ?? []) as Array<{ penugasan: string; mode: string }>).map((r) => [r.penugasan, r.mode]));
  return ((data ?? []) as Array<{ id: string }>)
    .map((r) => ({ id: r.id, mode: mode.get(r.id) ?? "" }))
    .filter((r) => r.mode === "PRE_TEST" || r.mode === "POST_TEST")
    .sort((a, b) => (a.mode === "PRE_TEST" ? 0 : 1) - (b.mode === "PRE_TEST" ? 0 : 1));
}

/** The approver's queue at one school (percobaan_antrean): empty for anyone who may decide nothing there. */
export async function antreanKesempatan(sekolah: string | null | undefined): Promise<BarisAntrean[]> {
  if (!sekolah) return [];
  const c = (await supabaseServer()) as any;
  const { data, error } = await c.rpc("percobaan_antrean", { p_institution: sekolah });
  return error || !Array.isArray(data) ? [] : (data as BarisAntrean[]);
}

/** How many waiting requests the reader may decide (their own requests are not theirs to decide). */
export async function jumlahKesempatanMenunggu(sekolah: string | null | undefined): Promise<number> {
  return (await antreanKesempatan(sekolah)).filter((r) => !r.milik_sendiri).length;
}

/** The learner's own sitting as the database tells it (pengerjaan_saya), or null. */
export async function pengerjaanSaya(sesi: string): Promise<PengerjaanSaya | null> {
  const c = (await supabaseServer()) as any;
  const { data, error } = await c.rpc("pengerjaan_saya", { p_session: sesi });
  return error || !data ? null : (data as PengerjaanSaya);
}

/** Whether an approved further attempt waits for the learner on one assessment assignment (percobaan_saya). */
export async function kesempatanSaya(penugasanAsesmen: string): Promise<boolean> {
  const c = (await supabaseServer()) as any;
  const { data, error } = await c.rpc("percobaan_saya", { p_assessment_assignment: penugasanAsesmen });
  return !error && data === true;
}

/** AR-C, L-166: the attempt on offer, numbered for Daisy's line (siklus.kartu.kesempatan_tersedia); null where unknown. */
export type Kesempatan = { n: number | null; batas: number | null };

/**
 * AR-C, L-166 (Sharon's ruling (A), 07:38Z; L166-1 as accepted 08:08Z): whether the learner is offered an attempt left
 * under the limit. The database decides: may_start_assessment's own `ok` (not whether assessment_orientation answered,
 * which it also does on a maintenance refusal); nothing here counts or compares attempts. Asked only in
 * bolehUlangDalamBatas's own state (perluCekUlang); a failed read offers nothing. Once offered, the attempt's number and
 * the limit are the orientation's own figures, handed back for the line only (n is the attempt this would be). `putusan`
 * is the result in force's word (putusan()), `sekaliLagi` whether an approved attempt waits.
 */
export async function ulangDalamBatas(
  state: { post_status: string | null; post_assignment: string | null },
  o: { sekaliLagi: boolean; putusan: Putusan | null | undefined },
): Promise<Kesempatan | null> {
  if (!perluCekUlang(state, o)) return null;
  const c = (await supabaseServer()) as any;
  const { data, error } = await c.rpc("may_start_assessment", { p_assessment_assignment: state.post_assignment });
  const ditawarkan = !error && Array.isArray(data) && data[0]?.ok === true;
  if (!bolehUlangDalamBatas({ postStatus: state.post_status, putusan: o.putusan, sekaliLagi: o.sekaliLagi, ditawarkan })) return null;
  const { data: or } = await c.rpc("assessment_orientation", { p_assessment_assignment: state.post_assignment });
  const r = Array.isArray(or) ? or[0] : null;
  const pakai = typeof r?.attempts_used === "number" ? r.attempts_used : null;
  const batas = typeof r?.attempt_limit === "number" ? r.attempt_limit : null;
  return { n: pakai === null ? null : pakai + 1, batas };
}

/**
 * A chapter's A1 note for its learner: the Uji Penguasaan's latest sitting when there is one, else the Pemetaan
 * Awal's. Two small reads of the caller's own (pengerjaan_saya, percobaan_saya); a failed read says nothing.
 */
export async function catatanBab(state: {
  pre_assignment: string | null; pre_session: string | null; pre_status: string | null;
  post_assignment: string | null; post_session: string | null; post_status: string | null;
}): Promise<CatatanBab | null> {
  const post = Boolean(state.post_session);
  const sesi = post ? state.post_session : state.pre_session;
  const status = post ? state.post_status : state.pre_status;
  const penugasan = post ? state.post_assignment : state.pre_assignment;
  if (!sesi || !penugasan) return null;
  const [k, izin] = await Promise.all([
    pengerjaanSaya(sesi).catch(() => null),
    status === "FINALIZED" || status === "TERMINATED" || status === "EXPIRED" ? kesempatanSaya(penugasan).catch(() => false) : Promise.resolve(false),
  ]);
  return catatanDari(post ? "POST_TEST" : "PRE_TEST", status, k, izin, Date.now());
}

/**
 * AR-C row 4 (Sharon's Q2.1): the request's instant, read once on the server alongside the page's other reads, so
 * «still open» (now < closes_at) and the time left are decided there and passed down, never read during a render.
 */
export async function kiniPermintaan(): Promise<number> {
  return Date.now();
}
