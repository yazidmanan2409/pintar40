"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { sekolahDari, wajibDalamKonteks } from "@/lib/konteks-server";
import { TUTUP, type Tutup } from "@/lib/laporan-kunci-kontrak";
import { tolakBentuk, type HasilBentuk } from "@/lib/bentuk";

/**
 * E7 (C-8, L-71): the content owner's decider closes a question's open reports WITHOUT changing the key (Daisy: «Tidak mengubah kunci»),
 * with one of two closed reasons the reporter's school reads as the outcome. NOTHING HERE AUTHORISES: kunci_laporan_tolak refuses anyone
 * who is not the owner's decider (koreksi_pemilik), audits each closed report and clears the owner's waiting count. The school is asked
 * as the working context before the call (§2.11). Proposing a correction is the existing flow, not this.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const teks = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

/** the typed field a refused close gives back (S1 allow-list) */
const NAMA_TUTUP = ["sebab"] as const;

export async function tutupLaporanKunciAksi(prev: HasilBentuk, fd: FormData): Promise<HasilBentuk> {
  const item = teks(fd.get("item"));
  const sebab = teks(fd.get("sebab"));
  if (!UUID.test(item)) redirect("/studio/tinjau");
  // S1: a reason the form does not offer (none chosen, or a hand-made post) is named by its field from the typed input alone; a write the
  // database refuses stays the page's one line (below), and the rpc keeps its own authority check
  if (!(TUTUP as readonly string[]).includes(sebab)) return tolakBentuk(prev, fd, NAMA_TUTUP, "ACTION_INPUT_INVALID", "sebab");
  await wajibDalamKonteks({ sekolah: await sekolahDari("soal", item), atauPlatform: true }, `soal-${item}`);
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("kunci_laporan_tolak", { p_item: item, p_kode: sebab as Tutup });
  if (error) redirect(`/studio/tinjau?tutup=gagal&q=${item}#laporan-${item}`);
  return redirect(`/studio/tinjau?tutup=ok&q=${item}#laporan-${item}`);
}
