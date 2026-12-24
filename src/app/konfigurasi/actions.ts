"use server";

import { sekolahDari, wajibDalamKonteks } from "@/lib/konteks-server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adalahBagian, alamatBagian } from "@/lib/bagian-konfigurasi";
import { supabaseServer } from "@/lib/supabase/server";
import { adaAdminSekolah, akarSekolah, calonAdminPertama, orangSekolah } from "@/lib/admin-pertama";
import { kodeGalatStruktur, rujukanGalat, type HasilStruktur } from "@/lib/struktur-kontrak";
import { kodeAntarSekolah, kodeGalat, queryHasil, type HasilAksi, catatGalat } from "@/lib/galat-kontrak";
import { bacaPersen } from "@/lib/batas-ketuntasan";
import { ALASAN_LAINNYA_MAKS, KONFIRMASI_HENTIKAN, kodeAlasan, waktuSekolah } from "@/lib/pemeliharaan-kontrak";
import { batasHari } from "@/lib/hle";
import { zonaSekolah } from "@/lib/zona-sekolah";
import { KODE_PERAN_DICATAT, kodePeranDariGalat } from "@/lib/peran-kontrak";
import { isSystemAdmin } from "@/lib/auth";

/**
 * Config Studio actions (FABLE-01 §10). Every action is a thin call to an
 * existing database RPC acting AS THE SIGNED-IN USER: authority, lifecycle
 * rules and audit rows are decided and written by the database (doc 05,
 * INV-16/18/23/25). Nothing here checks a display role, and nothing here
 * invents policy — transfer consent/authorization policy is OD-9.
 *
 * Results return to the page as a calm status line (`?hasil=…`) anchored to
 * the section that was used. BOB-07 (D-011): the line is told a code and draws
 * the copy table's sentence; the database's own words go to the server log
 * beside the reference the reader is shown.
 */

function back(section: string, h: HasilAksi, fd?: FormData, bidang?: string, buka?: Record<string, string | null>): never {
  // E-K4: the sending form's origin and its list's page come back with the result (queryHasil)
  // B1: the answer is said on the section's own page (alamatBagian), at its form or row
  // S2a: and the NAME of the field the refusal is about, from the form's closed list (never a typed value); a refusal of a form opened in place
  // keeps it open: the row's id (a row the caller may see) under the key the page opens it by
  const q = queryHasil(section, h, fd, bidang);
  if (!h.ok) for (const [k, v] of Object.entries(buka ?? {})) if (v) q.set(k, v);
  redirect(adalahBagian(section) ? alamatBagian(section, q, section) : `/konfigurasi?${q.toString()}#${section}`);
}

/** the field a refusal is about, by its code, from a form's own closed map; a failure nobody named (it has a reference) names none */
function bidangDari(h: HasilAksi, peta: Readonly<Record<string, string>>): string | undefined {
  return h.ok || h.ref ? undefined : peta[h.kode];
}
const BIDANG_PERPANJANG_PERAN: Readonly<Record<string, string>> = { ROLE_RENEW_UNTIL_INVALID: "valid_until", ROLE_RENEW_REASON_REQUIRED: "alasan" };
/** the first of the grant form's own fields (person, role, valid_until) that is wanting; the places of the form's closed list, never a typed value */
function bidangBeri(person: string | null, peranSah: boolean): string { return !person ? "person" : !peranSah ? "role" : "valid_until"; }
/** the first-admin form's: the person, or the date (the school is hidden and no field of the form) */
function bidangPertama(person: string | null, sekolah: string | null): string | undefined { return !person ? "person" : !sekolah ? undefined : "valid_until"; }
/** the platform-wide transfer form's first wanting field (its closed list: the enrolment, the destination school, the destination school year) */
function bidangMinta(dari: string | null, ke: string | null): string { return !dari ? "from_enrollment" : !ke ? "to_institution" : "to_period"; }
const BIDANG_CABUT_PERAN: Readonly<Record<string, string>> = { ROLE_REASON_REQUIRED: "alasan" };

/** A2b (Daisy's batch 2 review, BL-1 and its sweep), S2a: a refused maintenance form comes back to ITS OWN PLACE with what the next step of the page needs to be
 *  drawn again: the schools and classes chosen (ids) and the dates (a strict date-time), each only in its closed shape, NEVER a typed reason or message (Sharon
 *  20:58Z: no free text in any address; what was typed comes back from this tab's own storage, by the form's eligible fields, SimpanIsian). The code names the
 *  field it is about, from the form's closed list, or none. Only a refusal carries them; a done act returns to the empty form. */
const BENTUK_PILIHAN: Record<string, (v: string) => boolean> = {
  pm_cek: (v) => v === "1", pm_platform: (v) => v === "1", pm_umumkan: (v) => v === "1", pu_platform: (v) => v === "1",
  pm_sekolah: (v) => uuidOrNull(v) !== null, pm_kelas: (v) => uuidOrNull(v) !== null, pu_sekolah: (v) => uuidOrNull(v) !== null, panjang: (v) => uuidOrNull(v) !== null,
  pm_mulai: bentukWaktu, pm_selesai: bentukWaktu, pp_selesai: bentukWaktu, pu_terbit: bentukWaktu, pu_sampai: bentukWaktu,
};
function bentukWaktu(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return false;
  const t = new Date(`${v}:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 16) === v;
}
function kembaliDenganPilihan(h: HasilAksi, fd: FormData, pilihan: Array<[string, string]>, jangkar: string, bidang?: string): never {
  const q = queryHasil("pemeliharaan", h, fd, bidang);
  if (!h.ok) for (const [k, v] of pilihan) if (v !== "" && BENTUK_PILIHAN[k]?.(v)) q.append(k, v);
  redirect(alamatBagian("pemeliharaan", q, jangkar));
}

/** A refusal as its code; one nobody named is logged with the reference the page shows. */
function ditolak(fn: string, error: { code?: string | null; message?: string | null } | null): HasilAksi {
  const kode = kodeGalat(error);
  if (kode !== "ACTION_FAILED") return { ok: false, kode };
  const ref = rujukanGalat();
  catatGalat("konfigurasi", ref, fn, error);
  return { ok: false, kode, ref };
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

function uuidOrNull(v: string): string | null {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v : null;
}

export async function transferRequestAction(fd: FormData): Promise<void> {
  const fromEnrollment = uuidOrNull(str(fd, "from_enrollment"));
  const toInstitution = uuidOrNull(str(fd, "to_institution"));
  const toPeriod = uuidOrNull(str(fd, "to_period"));
  const toProgramme = uuidOrNull(str(fd, "to_programme"));
  const reason = str(fd, "reason");
  // S2a: the platform-wide form names the first of its own fields that is wanting (the form's closed list), said before the database is asked: never a typed value
  if (!fromEnrollment || !toInstitution || !toPeriod) {
    back("transfers", { ok: false, kode: "TRANSFER_INPUT_INCOMPLETE" }, fd, bidangMinta(fromEnrollment, toInstitution));
  }
  const supabase = await supabaseServer();
  {
    const { data: asal } = await supabase.from("enrollments").select("institution_id").eq("id", fromEnrollment).limit(1);
    await wajibDalamKonteks({ sekolah: (asal?.[0] as { institution_id?: string } | undefined)?.institution_id ?? null }, "transfers");
  }
  const { error } = await supabase.rpc("transfer_request", {
    p_from_enrollment: fromEnrollment,
    p_to_institution: toInstitution,
    p_to_period: toPeriod,
    p_to_programme: toProgramme,
    p_reason: reason || null,
    p_consent: {},
  });
  back("transfers", error ? ditolak("transfer_request", error) : { ok: true, kode: "TRANSFER_REQUESTED" }, fd);
}

/** W2.15: a transfer refusal by its DETAIL (PR040), else the general rule. */
function ditolakPindah(fn: string, error: { code?: string | null; message?: string | null; details?: string | null } | null): HasilAksi {
  const d = kodeAntarSekolah(error);
  return d ? { ok: false, kode: d } : ditolak(fn, error);
}

/**
 * W2.15 (Batch 4, F-10 / D-152(c)): THE SENDING SCHOOL ASKS FOR A TRANSFER TO A SCHOOL FOUND BY ITS NAME OR CODE. The
 * school year is the receiving school's to choose; transfer_minta decides (CAN_AUTHORIZE_TRANSFER where the learner is
 * enrolled; an active school other than its own; a reason; no open request already).
 */
export async function transferMintaAction(fd: FormData): Promise<void> {
  const fromEnrollment = uuidOrNull(str(fd, "from_enrollment"));
  const toInstitution = uuidOrNull(str(fd, "to_institution"));
  const reason = str(fd, "reason");
  if (!fromEnrollment || !toInstitution) back("transfers", { ok: false, kode: "TRANSFER_INPUT_INCOMPLETE" }, fd);
  const supabase = await supabaseServer();
  {
    const { data: asal } = await supabase.from("enrollments").select("institution_id").eq("id", fromEnrollment).limit(1);
    await wajibDalamKonteks({ sekolah: (asal?.[0] as { institution_id?: string } | undefined)?.institution_id ?? null }, "transfers");
  }
  const { error } = await supabase.rpc("transfer_minta", { p_from_enrollment: fromEnrollment, p_to_institution: toInstitution, p_reason: reason });
  back("transfers", error ? ditolakPindah("transfer_minta", error) : { ok: true, kode: "TRANSFER_REQUESTED" }, fd);
}

/** W2.15: THE RECEIVING SCHOOL ACCEPTS A REQUEST INTO ONE OF ITS OWN SCHOOL YEARS AND NAMES THE KELAS OR TINGKAT THE
 * LEARNER IS PLACED IN (transfer_terima decides; 20261231100000: without a place the learner stood in no class). */
export async function transferTerimaAction(fd: FormData): Promise<void> {
  const id = uuidOrNull(str(fd, "transfer"));
  const period = uuidOrNull(str(fd, "to_period"));
  const programme = uuidOrNull(str(fd, "to_programme"));
  const place = uuidOrNull(str(fd, "to_place"));
  if (!id || !period || !place) back("transfers", { ok: false, kode: "TRANSFER_INPUT_INCOMPLETE" }, fd);
  const supabase = await supabaseServer();
  await wajibDalamKonteks({ sekolah: await sekolahTransfer(supabase, id) }, "transfers");
  const { error } = await supabase.rpc("transfer_terima", { p_transfer: id, p_to_period: period, p_to_programme: programme, p_to_place: place });
  back("transfers", error ? ditolakPindah("transfer_terima", error) : { ok: true, kode: "TRANSFER_ACCEPTED" }, fd);
}

export async function transferAuthorizeAction(fd: FormData): Promise<void> {
  const id = uuidOrNull(str(fd, "transfer"));
  if (!id) back("transfers", { ok: false, kode: "ACTION_NOT_FOUND" }, fd);
  const supabase = await supabaseServer();
  await wajibDalamKonteks({ sekolah: await sekolahTransfer(supabase, id) }, "transfers");
  const { error } = await supabase.rpc("transfer_authorize", { p_transfer: id, p_consent: {} });
  back("transfers", error ? ditolak("transfer_authorize", error) : { ok: true, kode: "TRANSFER_AUTHORIZED" }, fd);
}

export async function transferExecuteAction(fd: FormData): Promise<void> {
  const id = uuidOrNull(str(fd, "transfer"));
  if (!id) back("transfers", { ok: false, kode: "ACTION_NOT_FOUND" }, fd);
  const supabase = await supabaseServer();
  await wajibDalamKonteks({ sekolah: await sekolahTransfer(supabase, id) }, "transfers");
  const { error } = await supabase.rpc("transfer_execute", { p_transfer: id });
  back("transfers", error ? ditolakPindah("transfer_execute", error) : { ok: true, kode: "TRANSFER_EXECUTED" }, fd);
}

export async function transferRejectAction(fd: FormData): Promise<void> {
  const id = uuidOrNull(str(fd, "transfer"));
  if (!id) back("transfers", { ok: false, kode: "ACTION_NOT_FOUND" }, fd);
  const supabase = await supabaseServer();
  await wajibDalamKonteks({ sekolah: await sekolahTransfer(supabase, id) }, "transfers");
  const { error } = await supabase.rpc("transfer_reject", { p_transfer: id, p_reason: str(fd, "reason") || null });
  back("transfers", error ? ditolak("transfer_reject", error) : { ok: true, kode: "TRANSFER_REJECTED" }, fd);
}

/** L3: a transfer belongs to both its schools; in the context when either is. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function sekolahTransfer(supabase: any, id: string | null): Promise<(string | null)[]> {
  if (!id) return [];
  const { data } = await supabase.from("transfers").select("from_institution_id, to_institution_id").eq("id", id).limit(1);
  const t = (data?.[0] ?? null) as { from_institution_id?: string; to_institution_id?: string } | null;
  return t ? [t.from_institution_id ?? null, t.to_institution_id ?? null] : [];
}

const GRANTABLE = new Set(["EDUCATOR", "HEAD_OF_DEPARTMENT", "DEAN", "INSTITUTION_ADMIN", "SYSTEM_ADMIN"]);

export async function grantRoleAction(fd: FormData): Promise<void> {
  const person = uuidOrNull(str(fd, "person"));
  const role = str(fd, "role");
  const scope = uuidOrNull(str(fd, "scope"));
  const until = str(fd, "valid_until");
  // S2a: a refusal says the first of the form's own fields it is about (the form's closed list: person, role, scope, valid_until), never a typed value
  if (!person || !GRANTABLE.has(role) || !/^\d{4}-\d{2}-\d{2}$/.test(until)) {
    back("roles", { ok: false, kode: "ROLE_INPUT_INCOMPLETE" }, fd, bidangBeri(person, GRANTABLE.has(role)));
  }
  if (role !== "SYSTEM_ADMIN" && !scope) back("roles", { ok: false, kode: "ROLE_SCOPE_REQUIRED" }, fd, "scope");
  // L3 (§2.11, C7): a school's role in that school's context; Admin platform's own, in «Seluruh platform»
  const sekolahPeran = role === "SYSTEM_ADMIN" ? null : await sekolahDari("simpul", scope);
  await wajibDalamKonteks(role === "SYSTEM_ADMIN" ? { platform: true } : { sekolah: sekolahPeran }, "roles");
  const supabase = await supabaseServer();
  // BOB19-K01 (the owner's ruling, 8 Oct, Option B): a school role names one of the school's own people, whoever asks.
  // The platform's list of people without a role serves only a school's first administrator, by its own action below
  if (sekolahPeran && !(await orangSekolah(supabase, sekolahPeran, person!))) back("roles", { ok: false, kode: "ACTION_NOT_ALLOWED" }, fd);
  // D-101 (2): a School Admin appoints another explicitly. «Admin sekolah» named on the form comes back to Peran &
  // akses once, saying what it will do, and is granted on that second press; the Platform Admin's grant is as before.
  if (role === "INSTITUTION_ADMIN" && str(fd, "yakin") !== "ya") {
    // Z9-K01 (Sharon): the request-cached isSystemAdmin(), the same rpc read as «data === true»; a presentation step only,
    // grant_role decides in the database
    const isSys = await isSystemAdmin();
    if (isSys !== true) {
      const q = new URLSearchParams({ bagian: "roles", angkat: person ?? "", lingkup: scope ?? "", sampai: until });
      redirect(alamatBagian("roles", q, "roles"));
    }
  }
  const { error } = await supabase.rpc("grant_role", {
    p_person: person,
    p_role: role,
    p_scope_node: role === "SYSTEM_ADMIN" ? null : scope,
    // the owner's ruling (10 Nov): the last day ends at 23.59.59 on the school's clock; Admin platform's own, on WIB
    p_valid_until: batasHari(until, "akhir", await zonaSekolah(supabase, sekolahPeran)),
  });
  back("roles", error ? ditolak("grant_role", error) : { ok: true, kode: "ROLE_GRANTED" }, fd);
}

/**
 * BOB19-K01 (the owner's ruling of 8 Oct, Option B) — «Menunjuk admin sekolah pertama». The one place a school's
 * context offers the platform's people: an active SYSTEM_ADMIN, in Mengelola · a school with no active Admin sekolah,
 * appoints a person recorded at no school who holds nothing as Admin sekolah at the school's own root. The role and the
 * place are not the form's to choose. The first press comes back to Peran & akses asking for confirmation; the second
 * grants. Every condition is asked again here, whatever the form sent; the database decides the grant and audits it.
 */
export async function tunjukAdminPertamaAction(fd: FormData): Promise<void> {
  const person = uuidOrNull(str(fd, "person"));
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const until = str(fd, "valid_until");
  if (!person || !sekolah || !/^\d{4}-\d{2}-\d{2}$/.test(until)) back("roles", { ok: false, kode: "ROLE_INPUT_INCOMPLETE" }, fd, bidangPertama(person, sekolah));
  await wajibDalamKonteks({ sekolah }, "roles");
  const supabase = await supabaseServer();
  // Z9-K01 (Sharon): the request-cached isSystemAdmin(), the same rpc read as «data === true» (a failed call refuses);
  // grant_role still decides in the database
  const isSys = await isSystemAdmin();
  if (isSys !== true) back("roles", { ok: false, kode: "ACTION_NOT_ALLOWED" }, fd);
  if (await adaAdminSekolah(supabase, sekolah!)) back("roles", { ok: false, kode: "ACTION_NOT_ALLOWED" }, fd);
  if (!(await calonAdminPertama(supabase)).some((p) => p.person_id === person)) back("roles", { ok: false, kode: "ACTION_NOT_ALLOWED" }, fd);
  const akar = await akarSekolah(supabase, sekolah!);
  if (!akar) back("roles", { ok: false, kode: "ACTION_NOT_FOUND" }, fd);
  if (str(fd, "yakin") !== "ya") {
    const q = new URLSearchParams({ bagian: "roles", pertama: person!, sampai: until });
    redirect(alamatBagian("roles", q, "roles"));
  }
  const { error } = await supabase.rpc("grant_role", {
    p_person: person, p_role: "INSTITUTION_ADMIN", p_scope_node: akar, p_valid_until: batasHari(until, "akhir", await zonaSekolah(supabase, sekolah)),
  });
  back("roles", error ? ditolak("grant_role", error) : { ok: true, kode: "ROLE_GRANTED" }, fd);
}

/**
 * B0 · a role action's refusal: the guard's last-holder rule and the renewal's own (PR160 with its code in DETAIL) and
 * two changes that met (40P01) are said in their own sentences (peran.galat.*); anything else as every action's is.
 * A last-holder refusal or a refused self-renewal aborted its own transaction, so it is recorded here, afterwards
 * (catat_penolakan_peran, which writes only a refusal that stands for this caller); recording never changes the answer.
 */
async function ditolakPeran(
  supabase: Awaited<ReturnType<typeof supabaseServer>>, fn: string,
  error: { code?: string | null; message?: string | null; details?: string | null }, assignment: string | null,
): Promise<HasilAksi> {
  const kode = kodePeranDariGalat(error);
  if (kode === "ROLE_FAILED") return ditolak(fn, error);
  if (assignment && (KODE_PERAN_DICATAT as readonly string[]).includes(kode)) {
    const { error: e } = await supabase.rpc("catat_penolakan_peran", { p_assignment: assignment, p_kode: kode });
    if (e) console.error(`[konfigurasi] ${fn}: the refusal ${kode} was not recorded`, e.code);
  }
  return { ok: false, kode };
}

/**
 * B0 · «Perpanjang peran»: one act (perpanjang_peran): a new assignment with the later end date through the role
 * guard, then the old one ended, with the reason, audited as a renewal. Whoever may grant the role renews it; nobody
 * their own, except the platform's only active administrator. The new last day ends at 23.59.59 on the school's clock.
 */
export async function perpanjangPeranAction(fd: FormData): Promise<void> {
  const id = uuidOrNull(str(fd, "assignment"));
  const until = str(fd, "valid_until");
  const alasan = str(fd, "alasan");
  const pulang = (h: HasilAksi): never => back("roles", h, fd, bidangDari(h, BIDANG_PERPANJANG_PERAN), { perpanjang: id });
  if (!id) back("roles", { ok: false, kode: "ACTION_NOT_FOUND" }, fd);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) pulang({ ok: false, kode: "ROLE_RENEW_UNTIL_INVALID" });
  if (alasan.length < 10 || alasan.length > 300) pulang({ ok: false, kode: "ROLE_RENEW_REASON_REQUIRED" });
  const supabase = await supabaseServer();
  const { data: hibah } = await supabase.from("role_assignments").select("role, institution_id").eq("id", id).limit(1);
  const h = (hibah?.[0] ?? null) as { role?: string; institution_id?: string | null } | null;
  if (h) await wajibDalamKonteks(h.role === "SYSTEM_ADMIN" ? { platform: true } : { sekolah: h.institution_id ?? null }, "roles");
  const sampai = batasHari(until, "akhir", await zonaSekolah(supabase, h?.institution_id ?? null));
  if (!sampai) pulang({ ok: false, kode: "ROLE_RENEW_UNTIL_INVALID" });
  const { error } = await supabase.rpc("perpanjang_peran", { p_assignment: id, p_valid_until: sampai, p_alasan: alasan });
  pulang(error ? await ditolakPeran(supabase, "perpanjang_peran", error, id) : { ok: true, kode: "ROLE_RENEWED" });
}

export async function revokeRoleAction(fd: FormData): Promise<void> {
  const id = uuidOrNull(str(fd, "assignment"));
  // D-097(a): a revocation states why; the database asks again (revoke_role)
  const alasan = str(fd, "alasan");
  if (!id) back("roles", { ok: false, kode: "ACTION_NOT_FOUND" }, fd);
  const pulang = (h: HasilAksi): never => back("roles", h, fd, bidangDari(h, BIDANG_CABUT_PERAN), { ubah: id });
  if (!alasan || alasan.length > 300) pulang({ ok: false, kode: "ROLE_REASON_REQUIRED" });
  const supabase = await supabaseServer();
  {
    const { data: hibah } = await supabase.from("role_assignments").select("role, institution_id").eq("id", id).limit(1);
    const h = (hibah?.[0] ?? null) as { role?: string; institution_id?: string | null } | null;
    if (h) await wajibDalamKonteks(h.role === "SYSTEM_ADMIN" ? { platform: true } : { sekolah: h.institution_id ?? null }, "roles");
  }
  const { error } = await supabase.rpc("revoke_role", { p_assignment: id, p_reason: alasan });
  // B0: the last-holder refusal in its own sentence, and recorded
  pulang(error ? await ditolakPeran(supabase, "revoke_role", error, id) : { ok: true, kode: "ROLE_REVOKED" });
}

/**
 * D-085 M9 (J3.12, ADM-J13) — «Pindah kelas». One call, as the signed-in
 * administrator: `move_learner_to_class` closes the student's Kelas
 * membership with MOVED and opens one in the chosen Kelas, together or not at
 * all. It returns to the destination's list, where the student now stands; a
 * refusal returns to the class they were in.
 */
export async function pindahKelasAction(fd: FormData): Promise<void> {
  const penempatan = uuidOrNull(str(fd, "penempatan"));
  const kelas = uuidOrNull(str(fd, "kelas"));
  const dari = uuidOrNull(str(fd, "dari"));
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const kembali = (h: HasilAksi, tampil: string | null): never => {
    const q = queryHasil("pindah", h);
    if (tampil) q.set("dari", tampil);
    if (sekolah) q.set("sekolah", sekolah);
    redirect(alamatBagian("pindah", q, "pindah"));
  };
  if (!penempatan || !kelas) kembali({ ok: false, kode: "MOVE_INPUT_INCOMPLETE" }, dari);
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", kelas) }, "pindah");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("move_learner_to_class", { p_membership: penempatan, p_kelas: kelas });
  if (error) kembali(ditolak("move_learner_to_class", error), dari);
  kembali({ ok: true, kode: "LEARNER_MOVED" }, kelas);
}

/**
 * 4.0 completion (owner decision 1): «Masukkan ke kelas». A learner recorded without a class (a Pendataan row with no
 * place) is placed in a Kelas by `tempatkan_murid`, as the signed-in administrator: the intake's own two writes, one
 * transaction, audited. The person, the number and the account stay the same. A refusal comes back as its code.
 */
export async function tempatkanMuridAction(fd: FormData): Promise<void> {
  const orang = uuidOrNull(str(fd, "orang"));
  const kelas = uuidOrNull(str(fd, "kelas"));
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const kembali = (h: HasilAksi, tampil: string | null): never => {
    const q = queryHasil("tempatkan", h);
    if (tampil) q.set("dari", tampil);
    if (sekolah) q.set("sekolah", sekolah);
    redirect(alamatBagian("pindah", q, "tempatkan"));
  };
  if (!orang || !kelas) kembali({ ok: false, kode: "MOVE_INPUT_INCOMPLETE" }, null);
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", kelas) }, "pindah");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("tempatkan_murid", { p_person: orang, p_kelas: kelas });
  if (error) kembali(ditolak("tempatkan_murid", error), null);
  kembali({ ok: true, kode: "LEARNER_PLACED" }, kelas);
}

/**
 * E3 «Akhiri pendaftaran» (owner, 9 Nov: essential): the school ends one learner's enrolment from their row in «Pindah
 * kelas», with a reason, an effective date and (for «Lainnya») an explanation. akhiri_pendaftaran decides everything
 * (who, the reason, the date, an open sitting); the answer comes back at the learner's row.
 */
export async function akhiriPendaftaranAction(fd: FormData): Promise<void> {
  const penempatan = uuidOrNull(str(fd, "penempatan"));
  const dari = uuidOrNull(str(fd, "dari"));
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const alasan = str(fd, "alasan");
  const keterangan = str(fd, "keterangan");
  const tanggal = /^\d{4}-\d{2}-\d{2}$/.test(str(fd, "tanggal")) ? str(fd, "tanggal") : null;
  const kembali = (h: HasilAksi, bidang?: string): never => {
    const q = queryHasil("akhiri", h, undefined, bidang);
    if (dari) q.set("dari", dari);
    if (sekolah) q.set("sekolah", sekolah);
    if (!h.ok && penempatan) q.set("akhiri", penempatan);
    redirect(alamatBagian("pindah", q, "pindah"));
  };
  if (!penempatan) kembali({ ok: false, kode: "ENROL_REASON_INVALID" });
  if (!alasan) kembali({ ok: false, kode: "ENROL_REASON_INVALID" }, "alasan");
  const supabase = await supabaseServer();
  const { data: m } = await supabase.from("memberships").select("enrollment_id").eq("id", penempatan!).maybeSingle();
  const pendaftaran = (m as { enrollment_id?: string } | null)?.enrollment_id ?? null;
  if (!pendaftaran) kembali({ ok: false, kode: "ENROL_NOT_LIVE" });
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", dari) }, "pindah");
  const { error } = await supabase.rpc("akhiri_pendaftaran", {
    p_enrollment: pendaftaran, p_reason: alasan, p_explanation: keterangan || null, p_effective: tanggal,
  });
  if (error) kembali(ditolak("akhiri_pendaftaran", error));
  kembali({ ok: true, kode: "ENROLMENT_ENDED" });
}

/**
 * E4 «Daftarkan kembali»: from «Murid yang sudah keluar», either «Membatalkan pencatatan yang keliru» (CORRECTION of
 * the latest ending recorded with a reason, back where they were) or «Kembali bersekolah» (RETURN into a chosen Kelas).
 * daftarkan_kembali decides; a learner enrolled at another school is refused (PLACE_ELSEWHERE) and comes back only by
 * a transfer.
 */
export async function daftarkanKembaliAction(fd: FormData): Promise<void> {
  const orang = uuidOrNull(str(fd, "orang"));
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const jenis = str(fd, "jenis");
  const alasan = str(fd, "alasan");
  const kelas = uuidOrNull(str(fd, "kelas"));
  const pendaftaran = uuidOrNull(str(fd, "pendaftaran"));
  const kembali = (h: HasilAksi, bidang?: string): never => {
    const q = queryHasil("kembali", h, fd, bidang);
    if (sekolah) q.set("sekolah", sekolah);
    redirect(alamatBagian("pindah", q, "kembali"));
  };
  if (!orang || !sekolah) kembali({ ok: false, kode: "ENROL_KIND_INVALID" });
  if (jenis !== "CORRECTION" && jenis !== "RETURN") kembali({ ok: false, kode: "ENROL_KIND_INVALID" }, "jenis");
  if (!alasan) kembali({ ok: false, kode: "ENROL_REASON_REQUIRED" }, "alasan");
  await wajibDalamKonteks({ sekolah }, "pindah");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("daftarkan_kembali", {
    p_person: orang, p_institution: sekolah, p_kind: jenis, p_reason: alasan,
    p_kelas: jenis === "RETURN" ? kelas : null, p_enrollment: jenis === "CORRECTION" ? pendaftaran : null,
  });
  if (error) kembali(ditolak("daftarkan_kembali", error));
  kembali({ ok: true, kode: "LEARNER_REENROLLED" });
}

/**
 * BOB-44 / DAISY-32 (D-069(e), D-070(c)): «Daftarkan sebagai peserta». One call, as the signed-in administrator:
 * `enrol_for_professional_learning` places an existing person who holds a staff role at the school in a
 * professional-learning Kelas or Tingkat, reusing their enrolment for the year, and audits it. It creates no person,
 * account or number. Every rule is the database's; a refusal comes back as its code.
 */
export async function daftarkanPesertaAction(fd: FormData): Promise<void> {
  const orang = uuidOrNull(str(fd, "orang"));
  const tempat = uuidOrNull(str(fd, "tempat"));
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const kembali = (h: HasilAksi): never => {
    const q = queryHasil("peserta", h);
    if (sekolah) q.set("sekolah", sekolah);
    redirect(alamatBagian("peserta", q, "peserta"));
  };
  if (!orang || !tempat) kembali({ ok: false, kode: "PD_INPUT_INCOMPLETE" });
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", tempat) }, "peserta");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("enrol_for_professional_learning", { p_person: orang, p_node: tempat });
  if (error) kembali(ditolak("enrol_for_professional_learning", error));
  revalidatePath("/konfigurasi");
  kembali({ ok: true, kode: "PD_ENROLLED" });
}

/**
 * D-088(b), BOB-49: the school admin sets a lesson's pass mark (a whole percentage and a reason). The database decides
 * who may (the school's INSTITUTION_ADMIN), keeps the change as a new row, audits it and seals it only onto what is
 * given afterwards.
 */
export async function tetapkanBatasAction(fd: FormData): Promise<void> {
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const pelajaran = uuidOrNull(str(fd, "pelajaran"));
  const persen = bacaPersen(str(fd, "persen"));
  const alasan = str(fd, "alasan");
  const kembali = (h: HasilAksi, bidang?: string): never => {
    const q = queryHasil("ketuntasan", h, undefined, bidang);
    if (sekolah) q.set("sekolah", sekolah);
    // S2a: a refusal of the row's form opened in place keeps it open (the course's id, a row the caller may see)
    if (!h.ok && pelajaran) q.set("ubah", pelajaran);
    redirect(alamatBagian("ketuntasan", q, "ketuntasan"));
  };
  // the refusals are about the field they name (a pass mark that is no whole number from 1 to 100; no reason, or one too long); the ids are the form's own
  if (!sekolah || !pelajaran) kembali({ ok: false, kode: "PASS_MARK_INPUT_INCOMPLETE" });
  if (persen === null) kembali({ ok: false, kode: "PASS_MARK_INPUT_INCOMPLETE" }, "persen");
  if (!alasan || alasan.length > 300) kembali({ ok: false, kode: "PASS_MARK_INPUT_INCOMPLETE" }, "alasan");
  await wajibDalamKonteks({ sekolah }, "ketuntasan");
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("set_school_pass_mark", {
    p_institution: sekolah, p_course: pelajaran, p_percent: persen, p_reason: alasan,
  });
  if (error) kembali(ditolak("set_school_pass_mark", error));
  kembali({ ok: true, kode: (data as { changed?: boolean } | null)?.changed === false ? "PASS_MARK_UNCHANGED" : "PASS_MARK_SET" });
}

/**
 * Sharon F1 (7a2c1751): the PINTAR Administrator sets a school's time zone (WIB, WITA, WIT), in «Sistem & Konfigurasi»
 * of «Seluruh platform». atur_zona_waktu_sekolah decides (SYSTEM_ADMIN) and audits institution.time_zone_changed.
 */
export async function aturZonaWaktuAction(fd: FormData): Promise<void> {
  const sekolah = uuidOrNull(str(fd, "sekolah"));
  const zona = str(fd, "zona");
  const kembali = (h: HasilAksi): never => redirect(alamatBagian("system", queryHasil("system", h, fd), "zona"));
  if (!sekolah) kembali({ ok: false, kode: "ACTION_FAILED" });
  await wajibDalamKonteks({ platform: true }, "system");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("atur_zona_waktu_sekolah", { p_institution: sekolah, p_zona: zona });
  if (error) kembali(ditolak("atur_zona_waktu_sekolah", error));
  revalidatePath("/konfigurasi");
  kembali({ ok: true });
}

/**
 * W8-02 — an institution assembles one of its own report templates.
 *
 * The form sends the metrics the administrator ticked, in the order the
 * catalogue listed them, each with the visualization they chose from the ones
 * that metric permits. Nothing else travels: no formula, no meaning, no
 * audience, no minimum sample — those are PINTAR's and this action has no
 * argument that could carry them.
 *
 * Authority is `save_report_template`'s, which asks for
 * CAN_MANAGE_REPORT_TEMPLATES in the named institution before it resolves
 * anything, and the row guards ask again on every write. This action checks
 * nothing and decides nothing; it shapes a form into one RPC call.
 */
export async function saveReportTemplateAction(fd: FormData): Promise<void> {
  const institution = uuidOrNull(str(fd, "institution"));
  const template = uuidOrNull(str(fd, "template"));
  const standardReport = str(fd, "standard_report");
  const titleKey = str(fd, "title_key");
  const metrics: Array<{ metric_id: string; visualization: string }> = [];
  for (const [k, v] of fd.entries()) {
    const m = /^metric\[(.+)\]$/.exec(k);
    const visualization = String(v);
    if (m && visualization) metrics.push({ metric_id: m[1], visualization });
  }
  if (!institution || !standardReport || !/^[a-z][a-z0-9_.]+$/.test(titleKey) || metrics.length === 0) {
    back("intelligence", { ok: false, kode: "TEMPLATE_INPUT_INCOMPLETE" });
  }
  await wajibDalamKonteks({ sekolah: institution }, "intelligence");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("save_report_template", {
    p_institution: institution,
    p_standard_report: standardReport,
    p_title_key: titleKey,
    p_metrics: metrics,
    p_template: template,
  });
  back("intelligence", error ? ditolak("save_report_template", error) : { ok: true, kode: "TEMPLATE_SAVED", n: metrics.length });
}

// ═══════════════════════════════════════════════════ BOB-01: school structure

/**
 * BOB-01 — THE FIVE STRUCTURE ACTS (D-006): create a Bagian, a Tingkat or a
 * Kelas, rename one, deactivate one. Each is one call to the database function
 * of the same purpose, acting AS THE SIGNED-IN USER; who may do it, every rule
 * about names and years, the hidden Jenjang and Reguler, and the audit row are
 * the database's. This file carries a form to that call and brings back a
 * code.
 *
 * SHAPED FOR `useActionState(action, null)`: each takes the previous result
 * and the form, and returns `HasilStruktur` -- `{ ok: true, id }` or
 * `{ ok: false, code, ref? }` -- never the database's own words (D-011). After
 * any result the screen re-reads the list rather than trusting it: a create
 * whose response was lost has still happened, and a retry then answers
 * STRUCTURE_NAME_TAKEN.
 *
 *   buatBagianAksi           institusi, nama, untuk ("murid" | "guru")
 *   buatTingkatAksi          bagian, nama, tahun_ajaran
 *   buatKelasAksi            tingkat, nama, tahun_ajaran (optional; must be the Tingkat's)
 *   ubahNamaStrukturAksi     simpul, nama
 *   nonaktifkanStrukturAksi  simpul, alasan
 */
async function struktur(fn: string, args: Record<string, string | boolean | null>): Promise<HasilStruktur> {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc(fn, args);
  if (error || typeof data !== "string") {
    // BOB-08 (d): the list is re-read after a refusal too, not only after a
    // success. A refusal (a name another admin just took, a Tingkat just
    // deactivated) is when the page most needs to show what is there now.
    revalidatePath("/konfigurasi", "layout");
    const code = kodeGalatStruktur(error);
    if (code !== "STRUCTURE_FAILED") return { ok: false, code };
    const ref = rujukanGalat();
    catatGalat("struktur", ref, fn, error);
    return { ok: false, code, ref };
  }
  revalidatePath("/konfigurasi", "layout");
  return { ok: true, id: data };
}

const KURANG: HasilStruktur = { ok: false, code: "STRUCTURE_INPUT_INVALID" };

export async function buatBagianAksi(_prev: HasilStruktur | null, fd: FormData): Promise<HasilStruktur> {
  const institusi = uuidOrNull(str(fd, "institusi"));
  if (!institusi) return KURANG;
  await wajibDalamKonteks({ sekolah: institusi });
  // BOB-43 / DAISY-32: what the Bagian is for, asked once and never changed; a boolean, so nothing here names the context
  return struktur("create_bagian", { p_institution: institusi, p_name: str(fd, "nama"), p_for_educators: str(fd, "untuk") === "guru" });
}

export async function buatTingkatAksi(_prev: HasilStruktur | null, fd: FormData): Promise<HasilStruktur> {
  const bagian = uuidOrNull(str(fd, "bagian"));
  if (!bagian) return KURANG;
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", bagian) });
  return struktur("create_tingkat", {
    p_bagian_node: bagian,
    p_name: str(fd, "nama"),
    p_academic_year: str(fd, "tahun_ajaran"),
  });
}

export async function buatKelasAksi(_prev: HasilStruktur | null, fd: FormData): Promise<HasilStruktur> {
  const tingkat = uuidOrNull(str(fd, "tingkat"));
  if (!tingkat) return KURANG;
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", tingkat) });
  return struktur("create_kelas", {
    p_tingkat_node: tingkat,
    p_name: str(fd, "nama"),
    p_academic_year: str(fd, "tahun_ajaran") || null,
  });
}

export async function ubahNamaStrukturAksi(_prev: HasilStruktur | null, fd: FormData): Promise<HasilStruktur> {
  const simpul = uuidOrNull(str(fd, "simpul"));
  if (!simpul) return KURANG;
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", simpul) });
  return struktur("rename_school_node", { p_node: simpul, p_name: str(fd, "nama") });
}

export async function nonaktifkanStrukturAksi(_prev: HasilStruktur | null, fd: FormData): Promise<HasilStruktur> {
  const simpul = uuidOrNull(str(fd, "simpul"));
  // D-097(a): a deactivation states why; the database asks again (STRUCTURE_REASON_REQUIRED)
  const alasan = str(fd, "alasan");
  // S-07: a reason of spaces is the missing reason, said as the reason (config.struktur.galat.alasan_kosong)
  if (!simpul || alasan.length > 300) return KURANG;
  if (!alasan) return { ok: false, code: "STRUCTURE_REASON_REQUIRED" };
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", simpul) });
  return struktur("deactivate_school_node", { p_node: simpul, p_reason: alasan });
}


// ------------------------------------------------------------------ #148: maintenance and notices
/**
 * #148 (D-094(a)(b)(g)(h), D-100): the maintenance window and notice controls. The database decides who may (a
 * school's Admin sekolah for that school and planned maintenance only; Admin platform for any schools or the whole
 * platform, and alone for «Hentikan sekarang»), refuses with PR110 and a code, and audits each change under D-093.
 * A date and time typed here is read on the clock of the one school it is for (the owner's ruling, 10 Nov), and in WIB
 * for the whole platform or several schools; the form's labels name the same zone (zonaPemeliharaan).
 */
function cakupan(fd: FormData): { platform: boolean; sekolah: string[] } {
  const sekolah = fd.getAll("sekolah").map((v) => uuidOrNull(String(v))).filter((v): v is string => Boolean(v));
  return { platform: str(fd, "platform") === "1", sekolah: Array.from(new Set(sekolah)) };
}

const kembaliPemeliharaan = (h: HasilAksi, fd?: FormData): never => back("pemeliharaan", h, fd);
const semua = (fd: FormData, k: string) => fd.getAll(k).map((v) => String(v).trim()).filter((v) => v !== "");
const kembaliJadwal = (h: HasilAksi, fd: FormData, bidang?: string): never => kembaliDenganPilihan(h, fd, [
  ["pm_cek", "1"], ["pm_platform", str(fd, "platform") === "1" ? "1" : ""],
  ...semua(fd, "sekolah").filter((v) => uuidOrNull(v)).map((v): [string, string] => ["pm_sekolah", v]),
  ...semua(fd, "kelas").filter((v) => uuidOrNull(v)).map((v): [string, string] => ["pm_kelas", v]),
  ["pm_mulai", str(fd, "mulai")], ["pm_selesai", str(fd, "selesai")], ["pm_umumkan", str(fd, "umumkan") === "1" ? "1" : ""],
], "pin-pm-jadwal", bidang);
const kembaliPanjang = (h: HasilAksi, fd: FormData, bidang?: string): never => kembaliDenganPilihan(h, fd, [
  ["panjang", uuidOrNull(str(fd, "jendela")) ?? ""], ["pp_selesai", str(fd, "selesai")],
], `jendela-${uuidOrNull(str(fd, "jendela")) ?? "pin-pm-daftar"}`, bidang);
const kembaliUmumkan = (h: HasilAksi, fd: FormData, bidang?: string): never => kembaliDenganPilihan(h, fd, [
  ["pu_platform", str(fd, "platform") === "1" ? "1" : ""],
  ...semua(fd, "sekolah").filter((v) => uuidOrNull(v)).map((v): [string, string] => ["pu_sekolah", v]),
  ["pu_terbit", str(fd, "terbit")], ["pu_sampai", str(fd, "sampai")],
], "pin-pm-umum", bidang);

/** The zone a window's or notice's typed times are read in: its one school's; WIB for the platform or several. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function zonaPemeliharaan(supabase: any, c: { platform: boolean; sekolah: readonly string[] }) {
  return zonaSekolah(supabase, !c.platform && c.sekolah.length === 1 ? c.sekolah[0] : null);
}

/** L3 (§2.11, C7): the platform's maintenance in «Seluruh platform»; each school's in that school's context. */
async function cakupanDalamKonteks(c: { platform: boolean; sekolah: readonly string[] }): Promise<void> {
  if (c.platform) return wajibDalamKonteks({ platform: true }, "pemeliharaan");
  for (const x of c.sekolah) await wajibDalamKonteks({ sekolah: x }, "pemeliharaan");
}


export async function jadwalkanPemeliharaanAction(fd: FormData): Promise<void> {
  const { platform, sekolah } = cakupan(fd);
  const supabase = await supabaseServer();
  const zona = await zonaPemeliharaan(supabase, { platform, sekolah });
  const mulaiTeks = str(fd, "mulai");
  const mulai = mulaiTeks ? waktuSekolah(mulaiTeks, zona) : null;
  const selesai = waktuSekolah(str(fd, "selesai"), zona);
  if ((mulaiTeks && !mulai) || (!platform && sekolah.length === 0)) {
    kembaliJadwal({ ok: false, kode: "MAINTENANCE_INPUT_INVALID" }, fd);
  }
  // A2b D2 (Daisy, A2-KATA-DESAIN B1): one of the planned reasons; «Lainnya» with its text, up to 120 characters; any
  // other with none (the reason is the code). Said before the call; the database stays the gate.
  const kode = kodeAlasan(str(fd, "alasan_kode"));
  const teksAlasan = str(fd, "alasan");
  if (!kode || (kode === "LAINNYA" && (teksAlasan.length === 0 || [...teksAlasan].length > ALASAN_LAINNYA_MAKS))) {
    kembaliJadwal({ ok: false, kode: "MAINTENANCE_REASON_INVALID" }, fd, "alasan_kode");
  }
  // A2b D1 (Daisy, A2B-PILIH-KELAS-KATA): the chosen classes of one school; the database refuses any other shape (K10)
  const kelas = Array.from(new Set(fd.getAll("kelas").map((v) => uuidOrNull(String(v))).filter((v): v is string => Boolean(v))));
  await cakupanDalamKonteks({ platform, sekolah });
  const { error } = await supabase.rpc("schedule_maintenance", {
    p_platform: platform, p_institutions: platform ? [] : sekolah, p_starts_at: mulai, p_ends_at: selesai,
    p_message: str(fd, "pesan") || null, p_reason: kode === "LAINNYA" ? teksAlasan : "", p_notice: str(fd, "umumkan") === "1",
    p_nodes: kelas, p_reason_code: kode,
  });
  if (error) {
    const h = ditolak("schedule_maintenance", error);
    // a class refused on the planned form is said in the planned form's words, never the emergency stop's
    kembaliJadwal(!h.ok && h.kode === "MAINTENANCE_NODE_INVALID" ? { ok: false, kode: "MAINTENANCE_PLANNED_NODE_INVALID" } : h, fd);
  }
  revalidatePath("/konfigurasi");
  kembaliPemeliharaan({ ok: true, kode: "MAINTENANCE_SCHEDULED" }, fd);
}

/** S-1 (Sharon, A2B-BATCH2-APP-a186b1a7.md; the Chief Architect, 16 Nov 11:51): a staff client holds no select on
 *  maintenance_windows or broadcast_notices, so a window's or a notice's place is read for its controller through the
 *  database (pemeliharaan_jendela_tempat, pemeliharaan_pengumuman_tempat, read only). FAIL CLOSED: a refusal, no row,
 *  or a place with neither the platform nor a school refuses the act with MAINTENANCE_NOT_ALLOWED before any write,
 *  so the working-context check never passes on a target it could not read. */
type TempatBaris = { platform: boolean; sekolah: string[]; selesai?: string | null; zona?: string };
function tempatAtauTolak(data: unknown, error: { code?: string | null; message?: string | null } | null, fn: string, fd: FormData): TempatBaris {
  if (error) kembaliPemeliharaan(ditolak(fn, error), fd);
  const t = (data && typeof data === "object" ? data : null) as { platform?: unknown; sekolah?: unknown; selesai?: unknown; zona?: unknown } | null;
  const sekolah = Array.isArray(t?.sekolah) ? t!.sekolah.filter((x): x is string => typeof x === "string" && uuidOrNull(x) !== null) : [];
  if (!t || (t.platform !== true && sekolah.length === 0)) kembaliPemeliharaan({ ok: false, kode: "MAINTENANCE_NOT_ALLOWED" }, fd);
  return { platform: t!.platform === true, sekolah, selesai: typeof t!.selesai === "string" ? t!.selesai : null, zona: typeof t!.zona === "string" ? t!.zona : undefined };
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function tempatJendela(supabase: any, jendela: string | null, fd: FormData): Promise<TempatBaris> {
  const { data, error } = await supabase.rpc("pemeliharaan_jendela_tempat", { p_window: jendela });
  return tempatAtauTolak(data, error, "pemeliharaan_jendela_tempat", fd);
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function tempatPengumuman(supabase: any, pengumuman: string | null, fd: FormData): Promise<TempatBaris> {
  const { data, error } = await supabase.rpc("pemeliharaan_pengumuman_tempat", { p_notice: pengumuman });
  return tempatAtauTolak(data, error, "pemeliharaan_pengumuman_tempat", fd);
}

/** «Perpanjang» (A2b D3; Daisy, A2B-PERPANJANG-KATA §1): a planned window's new end, typed on its school's clock (WIB
 *  for the platform or several), later than its current end, with a reason. The two refusals are said before the call;
 *  perpanjang_pemeliharaan stays the gate (an emergency, an ended window, a past end). */
export async function perpanjangPemeliharaanAction(fd: FormData): Promise<void> {
  const jendela = uuidOrNull(str(fd, "jendela"));
  if (!jendela) kembaliPanjang({ ok: false, kode: "MAINTENANCE_INPUT_INVALID" }, fd);
  const supabase = await supabaseServer();
  // the working context is checked against the window's own schools before the act (§2.11), and the new end is read on
  // its own clock
  const tempat = await tempatJendela(supabase, jendela, fd);
  await cakupanDalamKonteks(tempat);
  const selesaiBaru = waktuSekolah(str(fd, "selesai"), tempat.zona ?? null);
  if (!str(fd, "alasan")) kembaliPanjang({ ok: false, kode: "MAINTENANCE_EXTEND_REASON" }, fd, "alasan");
  const akhirKini = tempat.selesai ?? null;
  if (!selesaiBaru || (akhirKini !== null && Date.parse(selesaiBaru) <= Date.parse(akhirKini))) {
    kembaliPanjang({ ok: false, kode: "MAINTENANCE_EXTEND_NOT_LATER" }, fd);
  }
  const { error } = await supabase.rpc("perpanjang_pemeliharaan", { p_window: jendela, p_ends_at: selesaiBaru, p_reason: str(fd, "alasan") });
  if (error) kembaliPanjang(ditolak("perpanjang_pemeliharaan", error), fd);
  revalidatePath("/konfigurasi");
  kembaliPemeliharaan({ ok: true, kode: "MAINTENANCE_EXTENDED" }, fd);
}

export async function ubahPemeliharaanAction(fd: FormData): Promise<void> {
  // S2a: a refusal of a form opened in place keeps it open (the row's id under the key the page opens it by)
  const kembali = (h: HasilAksi, f?: FormData): never => back("pemeliharaan", h, f, undefined, { ubah: uuidOrNull(str(fd, "jendela")) });
  const jendela = uuidOrNull(str(fd, "jendela"));
  const aksi = str(fd, "aksi");
  if (!jendela || (aksi !== "MULAI" && aksi !== "AKHIRI")) kembali({ ok: false, kode: "MAINTENANCE_INPUT_INVALID" }, fd);
  // a missing reason is about the reason field alone, in the generic sentence (the schedule's «Lengkapi cakupan, waktu…» is not this act's)
  if (!str(fd, "alasan")) back("pemeliharaan", { ok: false, kode: "ACTION_INPUT_INVALID" }, fd, "alasan", { ubah: jendela });
  const supabase = await supabaseServer();
  await cakupanDalamKonteks(await tempatJendela(supabase, jendela, fd));
  const { error } = await supabase.rpc("change_maintenance", { p_window: jendela, p_action: aksi, p_reason: str(fd, "alasan") });
  if (error) kembali(ditolak("change_maintenance", error), fd);
  revalidatePath("/konfigurasi");
  // A2a (Daisy A4): an emergency stop's lift says how many held assessments can be reopened, read after the lift
  if (aksi === "AKHIRI" && str(fd, "darurat") === "1") {
    const { data: n } = await supabase.rpc("penghentian_ditahan_jendela", { p_window: jendela });
    kembali({ ok: true, kode: "MAINTENANCE_STOP_ENDED", n: typeof n === "number" ? n : 0 }, fd);
  }
  kembali({ ok: true, kode: aksi === "MULAI" ? "MAINTENANCE_STARTED" : "MAINTENANCE_ENDED" }, fd);
}

/** «Hentikan sekarang» (D-094(h), D-100(c)): Admin platform only, a reason and the typed phrase. */
export async function hentikanSekarangAction(fd: FormData): Promise<void> {
  const { platform, sekolah } = cakupan(fd);
  // A2a (Daisy A1): one or more classes of one school; the database refuses any other shape (MAINTENANCE_NODE_INVALID)
  const kelas = Array.from(new Set(fd.getAll("kelas").map((v) => uuidOrNull(String(v))).filter((v): v is string => Boolean(v))));
  if ((!platform && sekolah.length === 0) || !str(fd, "alasan") || str(fd, "konfirmasi") !== KONFIRMASI_HENTIKAN) {
    kembaliPemeliharaan({ ok: false, kode: "MAINTENANCE_CONFIRMATION" }, fd);
  }
  await cakupanDalamKonteks({ platform, sekolah });
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("stop_pintar_now", {
    p_platform: platform, p_institutions: platform ? [] : sekolah, p_reason: str(fd, "alasan"), p_confirmation: str(fd, "konfirmasi"),
    p_nodes: kelas,
  });
  if (error) kembaliPemeliharaan(ditolak("stop_pintar_now", error), fd);
  revalidatePath("/konfigurasi");
  kembaliPemeliharaan({ ok: true, kode: "MAINTENANCE_STOPPED" }, fd);
}

export async function terbitkanPengumumanAction(fd: FormData): Promise<void> {
  const { platform, sekolah } = cakupan(fd);
  const supabase = await supabaseServer();
  const zona = await zonaPemeliharaan(supabase, { platform, sekolah });
  const terbitTeks = str(fd, "terbit");
  const terbit = terbitTeks ? waktuSekolah(terbitTeks, zona) : null;
  const sampai = waktuSekolah(str(fd, "sampai"), zona);
  if ((terbitTeks && !terbit) || !sampai || !str(fd, "pesan") || (!platform && sekolah.length === 0)) {
    kembaliUmumkan({ ok: false, kode: "NOTICE_INPUT_INVALID" }, fd);
  }
  await cakupanDalamKonteks({ platform, sekolah });
  const { error } = await supabase.rpc("publish_notice", {
    p_platform: platform, p_institutions: platform ? [] : sekolah, p_message: str(fd, "pesan"), p_publish_at: terbit, p_expires_at: sampai,
  });
  if (error) kembaliUmumkan(ditolak("publish_notice", error), fd);
  revalidatePath("/konfigurasi");
  kembaliPemeliharaan({ ok: true, kode: "NOTICE_PUBLISHED" }, fd);
}

export async function tarikPengumumanAction(fd: FormData): Promise<void> {
  // S2a: a refusal of a form opened in place keeps it open (the row's id under the key the page opens it by)
  const kembali = (h: HasilAksi, f?: FormData): never => back("pemeliharaan", h, f, undefined, { ubah: uuidOrNull(str(fd, "pengumuman")) });
  const pengumuman = uuidOrNull(str(fd, "pengumuman"));
  if (!pengumuman) kembali({ ok: false, kode: "NOTICE_INPUT_INVALID" }, fd);
  if (!str(fd, "alasan")) back("pemeliharaan", { ok: false, kode: "ACTION_INPUT_INVALID" }, fd, "alasan", { ubah: pengumuman });
  const supabase = await supabaseServer();
  await cakupanDalamKonteks(await tempatPengumuman(supabase, pengumuman, fd));
  const { error } = await supabase.rpc("withdraw_notice", { p_notice: pengumuman, p_reason: str(fd, "alasan") });
  if (error) kembali(ditolak("withdraw_notice", error), fd);
  revalidatePath("/konfigurasi");
  kembali({ ok: true, kode: "NOTICE_WITHDRAWN" }, fd);
}
