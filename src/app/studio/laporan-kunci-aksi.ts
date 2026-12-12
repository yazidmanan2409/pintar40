"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { sekolahDari, wajibDalamKonteks } from "@/lib/konteks-server";
import { TUTUP, type Tutup } from "@/lib/laporan-kunci-kontrak";

/**
 * E7 (C-8, L-71): the content owner's decider closes a question's open reports WITHOUT changing the key (Daisy: «Tidak mengubah kunci»),
 * with one of two closed reasons the reporter's school reads as the outcome. NOTHING HERE AUTHORISES: kunci_laporan_tolak refuses anyone
 * who is not the owner's decider (koreksi_pemilik), audits each closed report and clears the owner's waiting count. The school is asked
 * as the working context before the call (§2.11). Proposing a correction is the existing flow, not this.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const teks = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

export async function tutupLaporanKunciAksi(fd: FormData): Promise<void> {
  const item = teks(fd.get("item"));
  const sebab = teks(fd.get("sebab"));
  if (!UUID.test(item)) redirect("/studio/tinjau");
  if (!(TUTUP as readonly string[]).includes(sebab)) redirect(`/studio/tinjau?tutup=gagal&q=${item}#laporan-${item}`);
  await wajibDalamKonteks({ sekolah: await sekolahDari("soal", item), atauPlatform: true }, `soal-${item}`);
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("kunci_laporan_tolak", { p_item: item, p_kode: sebab as Tutup });
  if (error) redirect(`/studio/tinjau?tutup=gagal&q=${item}#laporan-${item}`);
  redirect(`/studio/tinjau?tutup=ok&q=${item}#laporan-${item}`);
}
