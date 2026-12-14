/**
 * E4b3 · Uji Cepat: a chapter with no questions, no chapter at all, and a list that could not be read are three different
 * states, and each says so (button #8; source of src/lib/pengajar.ts and the Uji Cepat page; words from Daisy, lane-daisy
 * 667cbe1b, ARE3A-KATA).
 *
 * soalUjiCepat turned ANY database error into an empty list, so a failed read drew «Bab ini belum punya soal…» (the chapter has
 * none), which is false, and the empty state with no chapter offered no way on.
 *
 *   E4B3-A01  the copy table holds Daisy's two new keys with exactly her text; soalUjiCepat answers { soal, gagal } and a
 *             database error is gagal: true, never an empty list; the page draws «soal.gagal» when the read failed, «pilih.kosong»
 *             only when the read succeeded and the chapter has none, and «bab.kosong.jalan» after «bab.kosong». Plants: the error
 *             read as empty put back, and the page drawing the empty line for a failure, are each seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

const KUNCI: Record<string, [string, string]> = {
  "mengajar.cepat.bab.kosong.jalan": [
    "Bab muncul di sini bila sudah disediakan untuk kelas ini di «Siapkan» dan isinya masih tersedia bagi sekolah Anda. Jika bab yang tadinya ada tidak muncul lagi, tanyakan kepada admin sekolah Anda.",
    "A chapter appears here when it has been made available to this class in «Prepare» and its content is still available to your school. If a chapter that was here no longer appears, ask your school admin.",
  ],
  "mengajar.cepat.soal.gagal": [
    "Daftar soal belum bisa dimuat. Muat ulang halaman, lalu coba lagi.",
    "The list of questions could not be loaded. Reload the page and try again.",
  ],
};

/** The rule over the three sources; each string is one way it fails. */
export function salahE4b3(hle: string, pengajar: string, halaman: string): string[] {
  const salah: string[] = [];
  for (const [k, [id, en]] of Object.entries(KUNCI)) {
    if (!hle.includes(`"${k}": { default: ${JSON.stringify(id)}, en: ${JSON.stringify(en)}`)) salah.push(`${k} is not Daisy's text in hle.ts`);
    if (!hle.includes(`| "${k}"`) && !hle.includes(`  | "${k}"`)) salah.push(`${k} is not in the key union`);
  }
  const fn = pengajar.slice(pengajar.indexOf("export async function soalUjiCepat"), pengajar.indexOf("export function pilihanSah") > 0
    ? pengajar.indexOf("The ticked questions read back from the address") : undefined);
  if (!/Promise<\{ soal: SoalPilihan\[\]; gagal: boolean \}>/.test(fn)) salah.push("soalUjiCepat does not answer { soal, gagal }");
  if (!/if \(error\) return \{ soal: \[\], gagal: true \};/.test(fn)) salah.push("a database error is not read as a failure");
  if (/if \(error\) return \[\];/.test(fn)) salah.push("a database error is still read as an empty list");
  if (!/const \{ soal: tersedia, gagal: soalGagal \} = pilihBab \? await ajar\.soalUjiCepat\(id, pilihBab\) : \{ soal: \[\] as ajar\.SoalPilihan\[\], gagal: false \};/.test(halaman))
    salah.push("the page does not read the failure with the list");
  if (!/soalGagal \? \(/.test(halaman) || !/s\("mengajar\.cepat\.soal\.gagal"\)/.test(halaman)) salah.push("the page does not say the list could not be loaded");
  if (!/tersedia\.length === 0 \? \(\s*<Kosong jenis="belum" kalimat=\{s\("mengajar\.cepat\.pilih\.kosong"\)\} \/>/.test(halaman) || !/soalGagal \? \([\s\S]*?\) : tersedia\.length === 0/.test(halaman))
    salah.push("the empty-chapter line is not drawn only for a read that succeeded");
  if (!/s\("mengajar\.cepat\.bab\.kosong"\)\} \/>\s*<p className="pin-hint">\{s\("mengajar\.cepat\.bab\.kosong\.jalan"\)\}<\/p>/.test(halaman))
    salah.push("«no chapter» does not offer the way on");
  return salah;
}

export const e4b3AppTests: SelfTest[] = [
  {
    id: "E4B3-A01",
    run: async (ctx) => {
      const c = new Checks();
      const hle = baca(ctx.repoRoot, "src/lib/hle.ts");
      const pengajar = baca(ctx.repoRoot, "src/lib/pengajar.ts");
      const halaman = baca(ctx.repoRoot, "src/app/mengajar/[kelas]/uji-cepat/page.tsx");
      const f = salahE4b3(hle, pengajar, halaman);
      c.expect(f.length === 0, f.join("; "));
      const tanamError = pengajar.replace("if (error) return { soal: [], gagal: true };", "if (error) return [];");
      c.expect(tanamError !== pengajar && salahE4b3(hle, tanamError, halaman).length > 0, "the plant that reads an error as an empty list was not seen");
      const tanamHalaman = halaman.replace("soalGagal ? (", "false ? (");
      c.expect(tanamHalaman !== halaman && salahE4b3(hle, pengajar, tanamHalaman).length > 0, "the plant that never says the list failed was not seen");
      return c.verdict("the copy table has Daisy's two Uji Cepat keys; soalUjiCepat reports a failed read as a failure and the page draws three " +
        "different states (no chapter with its way on, a chapter with no questions, a list that could not be loaded); both plants are seen");
    },
  },
];
