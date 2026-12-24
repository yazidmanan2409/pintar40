/**
 * E4c · the review page's offered state (source of the certificate page and the copy table; the database half is E4C-D01).
 *
 *   E4C-A01  the copy table holds Daisy's sentence exactly (lane-daisy 667cbe1b); the page reads `hasil_masih_lulus` from the queue and, only
 *            for hasil_masih_lulus === false, draws that sentence with an id, disables «Konfirmasi berlaku» and names the sentence from it
 *            (aria-describedby); «Cabut» is not disabled; a row with no answer (an older read) is offered as before.
 *            Plants: the description removed, the button left enabled, and «Cabut» disabled are each seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const ID = "Hasil ini, setelah dihitung ulang, tidak lagi memenuhi kriteria kelulusan, jadi sertifikatnya tidak dapat dikonfirmasi berlaku. Keputusan yang tersisa adalah «Cabut».";
const EN = "This result, recalculated, no longer meets the passing criteria, so its certificate cannot be confirmed as valid. The decision left is «Revoke».";

export function salahE4c(hle: string, halaman: string): string[] {
  const salah: string[] = [];
  if (!hle.includes(`"studio.koreksi.sertifikat.tidak_lulus": { default: ${JSON.stringify(ID)}, en: ${JSON.stringify(EN)}`)) salah.push("Daisy's sentence is not in the copy table as she wrote it");
  if (!hle.includes('  | "studio.koreksi.sertifikat.tidak_lulus"')) salah.push("the key is not in the key union");
  if (!/hasil_masih_lulus\?: boolean \| null/.test(halaman)) salah.push("the page's row type does not carry hasil_masih_lulus");
  if (!/\{r\.hasil_masih_lulus === false \? <AlasanNonaktif id=\{`tinjau-tidak-lulus-\$\{r\.tinjauan\}`\}>\{s\("studio\.koreksi\.sertifikat\.tidak_lulus"\)\}<\/AlasanNonaktif> : null\}/.test(halaman))
    salah.push("the sentence is not drawn, with its id, for a result known not to pass");
  if (!/disabled=\{r\.hasil_masih_lulus === false\}/.test(halaman)) salah.push("«Konfirmasi berlaku» is not disabled for a result known not to pass");
  if (!/aria-describedby=\{r\.hasil_masih_lulus === false \? `tinjau-tidak-lulus-\$\{r\.tinjauan\}` : undefined\}/.test(halaman)) salah.push("the confirm button does not name its sentence");
  const cabut = halaman.slice(halaman.indexOf("<KonfirmasiBahaya id={`cabut-"), halaman.indexOf("nama=\"keputusan\" nilai=\"REVOKED\""));
  if (cabut.length === 0 || /disabled/.test(cabut)) salah.push("«Cabut» is disabled or missing");
  return salah;
}

export const e4cAppTests: SelfTest[] = [
  {
    id: "E4C-A01",
    run: async (ctx) => {
      const c = new Checks();
      const hle = baca(ctx.repoRoot, "src/lib/hle.ts");
      const halaman = baca(ctx.repoRoot, "src/app/konfigurasi/sertifikat/page.tsx");
      const f = salahE4c(hle, halaman);
      c.expect(f.length === 0, f.join("; "));
      const tanamDesc = halaman.replace("aria-describedby={r.hasil_masih_lulus === false ? `tinjau-tidak-lulus-${r.tinjauan}` : undefined}", "");
      c.expect(tanamDesc !== halaman && salahE4c(hle, tanamDesc).length > 0, "the plant that removes aria-describedby was not seen");
      const tanamAktif = halaman.replace("disabled={r.hasil_masih_lulus === false}", "");
      c.expect(tanamAktif !== halaman && salahE4c(hle, tanamAktif).length > 0, "the plant that leaves the button enabled was not seen");
      const tanamCabut = halaman.replace('tombol={s("config.tinjau_sertifikat.cabut")}', 'tombol={s("config.tinjau_sertifikat.cabut")} disabled');
      c.expect(tanamCabut !== halaman && salahE4c(hle, tanamCabut).length > 0, "the plant that disables «Cabut» was not seen");
      return c.verdict("the review page draws Daisy's sentence from the copy table for a result the database says no longer passes, disables " +
        "only «Konfirmasi berlaku» and names the sentence from it, and leaves «Cabut» and an unanswered row as they were; the three plants are seen");
    },
  },
];
