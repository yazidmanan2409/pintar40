"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { wajibDalamKonteks } from "@/lib/konteks-server";
import { batasHari } from "@/lib/hle";
import { zonaSekolah } from "@/lib/zona-sekolah";
import { kodeStafDariGalat, tambahanPeran, type KodeStaf } from "@/lib/staf-kontrak";
import { KODE_PERAN_DICATAT, kodePeranDariGalat, type KodePeran } from "@/lib/peran-kontrak";

/**
 * E5 «Akhiri tugas di sekolah ini» and §11 «Ubah peran & tanggung jawab» (owner, 9 Nov). Each act is one call with the
 * reader's own client: akhiri_tugas_staf and ubah_peran decide everything (INSTITUTION_ADMIN of the school, never the
 * admin's own roles, the category, the reason, the date, the stale review, the role and its place, the second press for
 * Admin sekolah) and every grant and revocation passes role_assignments_guard. Before it acts, the school must be the
 * working context's. The answer comes back to the person's page as ?hasil=…&kode=….
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HARI = /^\d{4}-\d{2}-\d{2}$/;

function teks(fd: FormData, k: string): string {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
}

/**
 * B0 · the role guard's last-holder refusal on either act (PR160) and two changes that met (40P01), by their own code
 * (peran.galat.*); any other refusal stays the staff contract's. A last-holder refusal aborted its own transaction, so
 * it is recorded here, afterwards, for each administrator role the act would have ended (catat_penolakan_peran writes
 * only a refusal that stands for this caller).
 */
async function kodeTolak(
  supabase: Awaited<ReturnType<typeof supabaseServer>>, error: { code?: string | null; details?: string | null },
  orang: string, sekolah: string, hanya?: string[],
): Promise<KodeStaf | KodePeran> {
  const kode = kodePeranDariGalat(error);
  if (kode === "ROLE_FAILED") return kodeStafDariGalat(error);
  if ((KODE_PERAN_DICATAT as readonly string[]).includes(kode)) {
    const { data } = await supabase.from("role_assignments").select("id")
      .eq("person_id", orang).eq("institution_id", sekolah).eq("role", "INSTITUTION_ADMIN").eq("scope_node_id", sekolah).is("revoked_at", null);
    for (const r of ((data ?? []) as Array<{ id: string }>).filter((x) => !hanya || hanya.includes(x.id))) {
      const { error: e } = await supabase.rpc("catat_penolakan_peran", { p_assignment: r.id, p_kode: kode });
      if (e) console.error(`[konfigurasi/staf] the refusal ${kode} was not recorded`, e.code);
    }
  }
  return kode;
}

/** S2a: the field of «Akhiri tugas» a refusal is about, by its code, from the form's closed list (never a typed value); every other code is about no one field */
const BIDANG_AKHIRI: Readonly<Record<string, "kategori" | "alasan" | "tanggal">> = { STAFF_CATEGORY_INVALID: "kategori", STAFF_REASON_REQUIRED: "alasan", STAFF_DATE_INVALID: "tanggal" };

function kembali(orang: string, jenis: "ubah" | "akhiri", hasil: "ok" | "gagal", kode?: KodeStaf | KodePeran, sisa?: Record<string, string>): never {
  const q = new URLSearchParams({ orang, jenis, hasil, ...(sisa ?? {}) });
  if (kode) q.set("kode", kode);
  if (hasil === "gagal" && jenis === "akhiri" && kode && BIDANG_AKHIRI[kode]) q.set("bidang", BIDANG_AKHIRI[kode]!);
  redirect(`/konfigurasi/staf?${q.toString()}#${jenis}`);
}

export async function akhiriTugasAksi(fd: FormData): Promise<void> {
  const orang = teks(fd, "orang");
  const sekolah = teks(fd, "sekolah");
  if (!UUID.test(orang) || !UUID.test(sekolah)) redirect("/konfigurasi/roles");
  await wajibDalamKonteks({ sekolah }, "roles", { orang });
  const tanggal = teks(fd, "tanggal");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("akhiri_tugas_staf", {
    p_person: orang, p_institution: sekolah, p_kategori: teks(fd, "kategori"), p_alasan: teks(fd, "alasan"),
    p_tanggal: HARI.test(tanggal) ? tanggal : null,
  });
  if (error) kembali(orang, "akhiri", "gagal", await kodeTolak(supabase, error, orang, sekolah));
  kembali(orang, "akhiri", "ok");
}

export async function ubahPeranAksi(fd: FormData): Promise<void> {
  const orang = teks(fd, "orang");
  const sekolah = teks(fd, "sekolah");
  if (!UUID.test(orang) || !UUID.test(sekolah)) redirect("/konfigurasi/roles");
  await wajibDalamKonteks({ sekolah }, "roles", { orang });
  const cabut = fd.getAll("cabut").map(String).filter((x) => UUID.test(x));
  const peran = teks(fd, "tambah_peran");
  const tempat = teks(fd, "tambah_tempat");
  const sampai = teks(fd, "tambah_sampai");
  const supabase = await supabaseServer();
  // S-02: a role chosen without a valid last day is refused, never dropped
  const tambahan = tambahanPeran(peran, tempat, sampai);
  if ("kode" in tambahan) kembali(orang, "ubah", "gagal", tambahan.kode);
  // Sharon F1: the last day on this school's own clock (WIB, WITA or WIT)
  const tambah = tambahan.ada
    ? [{ role: peran, scope_node_id: tempat, valid_until: batasHari(sampai, "akhir", await zonaSekolah(supabase, sekolah)) }]
    : [];
  const { error } = await supabase.rpc("ubah_peran", {
    p_person: orang, p_institution: sekolah, p_tambah: tambah, p_cabut: cabut, p_alasan: teks(fd, "alasan"),
    p_sidik: teks(fd, "sidik"), p_konfirmasi_admin: fd.get("konfirmasi_admin") === "ya", p_terapkan: true,
  });
  if (error) kembali(orang, "ubah", "gagal", await kodeTolak(supabase, error, orang, sekolah, cabut));
  kembali(orang, "ubah", "ok");
}
