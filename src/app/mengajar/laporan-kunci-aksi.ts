"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { kelas as kelasKonteks } from "@/lib/pengajar";
import { CATATAN_MAKS, SEBAB, kodeLaporanDariGalat, type Sebab } from "@/lib/laporan-kunci-kontrak";

/**
 * E7 (C-8, L-71): a teacher reports a wrong key from the class's own per-question page. NOTHING HERE AUTHORISES: the
 * database (kunci_laporan_kirim) decides who may raise, from the class's own finished sittings, and gives every other
 * caller the same refusal. This function proposes no key, changes no key and reads no content; it carries the question,
 * a closed reason and an optional note (0 to 300 characters) and returns to the page.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const teks = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

export async function laporKunciAksi(fd: FormData) {
  const kelasId = teks(fd.get("kelas"));
  const tugas = teks(fd.get("penugasan"));
  const item = teks(fd.get("item"));
  const sebab = teks(fd.get("sebab"));
  const catatan = teks(fd.get("catatan"));
  if (!UUID.test(kelasId)) redirect("/mengajar");
  const ctx = await kelasKonteks(kelasId);
  if (!ctx || !UUID.test(tugas) || !UUID.test(item)) redirect("/mengajar");
  const dasar = `/mengajar/${kelasId}/soal?penugasan=${tugas}`;
  const kembali = (kode: string) => redirect(`${dasar}&lapor=${kode}&q=${item}#soal-${item}`);
  if (!(SEBAB as readonly string[]).includes(sebab) || catatan.length > CATATAN_MAKS) kembali("gagal");
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("kunci_laporan_kirim", { p_item: item, p_sebab: sebab as Sebab, p_catatan: catatan || null });
  if (!error) kembali("ok");
  const kode = kodeLaporanDariGalat(error);
  kembali(kode === "REPORT_NOT_ALLOWED" ? "tidak_berwenang" : kode === "REPORT_DAILY_CAP" ? "batas" : "gagal");
}
