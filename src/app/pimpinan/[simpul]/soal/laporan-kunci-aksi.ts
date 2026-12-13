"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { sekolahDari, wajibDalamKonteks } from "@/lib/konteks-server";
import { CATATAN_MAKS, SEBAB, kodeLaporanDariGalat, type Sebab } from "@/lib/laporan-kunci-kontrak";

/**
 * E7b (C-8, L-71): a head of department reports a wrong key from the department's own Questions page. NOTHING HERE AUTHORISES: the
 * database (kunci_laporan_kirim, through kunci_pelapor_sekolah and the one head-of-department helper) decides who may raise and gives every
 * other caller the same refusal. This function proposes no key, changes no key and reads no content; it carries the question, a closed reason
 * and an optional note (0 to 300 characters) and returns to the same question on the same page (the cursor stays in the address).
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KURSOR = /^[01]:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const teks = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

export async function laporKunciAksi(fd: FormData) {
  const simpul = teks(fd.get("simpul"));
  const item = teks(fd.get("item"));
  const sebab = teks(fd.get("sebab"));
  const catatan = teks(fd.get("catatan"));
  const kursor = teks(fd.get("sesudah"));
  const mulai = Number.parseInt(teks(fd.get("mulai")), 10);
  if (!UUID.test(simpul)) redirect("/pimpinan");
  if (!UUID.test(item)) redirect(`/pimpinan/${simpul}/soal`);
  // §2.11: the node (and so its school) must be in the active context; a narrowing only: the database still decides the act
  await wajibDalamKonteks({ sekolah: await sekolahDari("simpul", simpul) });
  const dasar = `/pimpinan/${simpul}/soal`;
  const jejak = `${KURSOR.test(kursor) ? `&sesudah=${kursor}` : ""}${Number.isInteger(mulai) && mulai > 1 && mulai < 1_000_000 ? `&mulai=${mulai}` : ""}`;
  const kembali = (kode: string) => redirect(`${dasar}?lapor=${kode}&q=${item}${jejak}#soal-${item}`);
  if (!(SEBAB as readonly string[]).includes(sebab) || catatan.length > CATATAN_MAKS) kembali("gagal");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("kunci_laporan_kirim", { p_item: item, p_sebab: sebab as Sebab, p_catatan: catatan || null });
  if (!error) kembali("ok");
  const kode = kodeLaporanDariGalat(error);
  kembali(kode === "REPORT_NOT_ALLOWED" ? "tidak_berwenang" : kode === "REPORT_DAILY_CAP" ? "batas" : "gagal");
}
