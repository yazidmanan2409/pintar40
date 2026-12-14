/**
 * E4b1 and E4b4 · the Siapkan page and the Koreksi row say WHY before the press (source of the pages and the copy table; the database half is
 * E4B1-D01..D03 and E4B4-C01..C02; migration 20270131150000).
 *
 *   E4B1-A01  the copy table holds Daisy's two lines exactly (ARE4B-KATA, lane-daisy b40c8a5c): assign_exposed_content reworded and the new
 *             assign_line_held; ASSIGN_LINE_HELD is a code the press raises; the reader asks assign_readiness and a failed read is none; Siapkan asks the
 *             database for each candidate (no copy of the chapter's line on the page: no garisSekolah, no garisPunya), draws the FIRST code through
 *             AlasanNonaktif and, on the review step, disables «Sediakan» naming that line (aria-describedby); the Koreksi row draws its cause through
 *             AlasanNonaktif, named by the button and the select. Plants: the description removed, the button left enabled, and the page's own line
 *             copy put back are each seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const KUNCI: Record<string, [string, string]> = {
  "mengajar.sedia.kode.assign_exposed_content": [
    "Soal Pemetaan Awal dan Uji Penguasaan pelajaran ini pernah terbuka untuk umum, jadi tidak dapat dipakai sebagai asesmen di sekolah. Pilih terbitan lain yang soalnya sudah diganti; jika tidak ada, tanyakan kepada admin sekolah Anda.",
    "This lesson's Initial Mapping and Mastery Check questions were once made public, so they cannot be used as an assessment in a school. Choose another release whose questions have been replaced; if there is none, ask your school admin.",
  ],
  "mengajar.sedia.kode.assign_line_held": [
    "Kelas ini sudah memakai terbitan lain dari pelajaran yang sama, jadi terbitan ini tidak dapat disediakan juga. Untuk berganti terbitan, pindahkan penugasan yang ada («Pindahkan penugasan ke terbitan lain»); kelas yang sudah dimulai murid tidak dapat dipindahkan.",
    "This class already uses another release of the same lesson, so this release cannot be made available as well. To change release, move the existing assignment («Move an assignment to another release»); a class a student has started cannot be moved.",
  ],
};
const entri = (hle: string, k: string): [string, string] | null => {
  const m = new RegExp(`"${k.replace(/\./g, "\\.")}":\\s*\\{\\s*default:\\s*"((?:[^"\\\\]|\\\\.)*)",\\s*en:\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(hle);
  return m ? [JSON.parse(`"${m[1]}"`) as string, JSON.parse(`"${m[2]}"`) as string] : null;
};

export function salahSiapkan(siap: string, ajar: string, kontrak: string, paket: string): string[] {
  const salah: string[] = [];
  if (!/"ASSIGN_LINE_HELD"/.test(kontrak)) salah.push("ASSIGN_LINE_HELD is not a code the press raises");
  if (!/rpc\("assign_readiness", \{ p_node: kelasId, p_release: releaseId \}\)/.test(ajar) || !/if \(error \|\| !Array\.isArray\(data\)\) return \[\]/.test(ajar))
    salah.push("the reader does not ask assign_readiness, or a failed read is not none");
  if (/garisSekolah|garisPunya|akarGaris/.test(siap)) salah.push("Siapkan still keeps its own copy of the chapter's line");
  if (!/ajar\.kesiapanSedia\(id, r\.id\)/.test(siap)) salah.push("Siapkan does not ask the database for each candidate");
  if (!/<AlasanNonaktif id=\{`siap-alasan-\$\{r\.id\}`\}>\{s\(kunciKodePenugasan\(tahan\)\)\}<\/AlasanNonaktif>/.test(siap)) salah.push("a candidate that cannot be chosen does not draw its first code through AlasanNonaktif");
  if (!/disabled=\{!sudah && Boolean\(penghalang\(dipilih\.id\)\)\} aria-describedby=\{!sudah && penghalang\(dipilih\.id\) \? "siap-alasan-pilih" : undefined\}/.test(siap)) salah.push("«Sediakan» is not disabled with its cause named");
  if (!/<AlasanNonaktif id="siap-alasan-pilih">/.test(siap)) salah.push("the review step does not draw its cause line");
  if (!/<AlasanNonaktif id=\{`koreksi-alasan-\$\{a\.id\}`\}>\{s\(kunciKode\("RELEASE_MOVE_STARTED"\)\)\}<\/AlasanNonaktif>/.test(paket)) salah.push("the Koreksi row's cause is not drawn through AlasanNonaktif");
  if (!/disabled=\{sudahMulai \|\| semuaTertutup\} aria-describedby=\{sudahMulai \|\| semuaTertutup \? `koreksi-alasan-\$\{a\.id\}` : undefined\}/.test(paket)) salah.push("the Koreksi button does not name its cause line");
  return salah;
}

export const e4b1AppTests: SelfTest[] = [
  {
    id: "E4B1-A01",
    run: async (ctx) => {
      const c = new Checks();
      const hle = baca(ctx.repoRoot, "src/lib/hle.ts");
      for (const [k, [id, en]] of Object.entries(KUNCI)) {
        const e = entri(hle, k);
        c.expect(e !== null && e[0] === id && e[1] === en, `${k} is not Daisy's text exactly`);
      }
      const siap = baca(ctx.repoRoot, "src/app/mengajar/[kelas]/siapkan/page.tsx");
      const ajar = baca(ctx.repoRoot, "src/lib/pengajar.ts");
      const kontrak = baca(ctx.repoRoot, "src/lib/penugasan-kontrak.ts");
      const paket = baca(ctx.repoRoot, "src/app/studio/paket/[course]/page.tsx");
      const f = salahSiapkan(siap, ajar, kontrak, paket);
      c.expect(f.length === 0, f.join("; "));
      const tanamDesc = siap.replace(' aria-describedby={!sudah && penghalang(dipilih.id) ? "siap-alasan-pilih" : undefined}', "");
      c.expect(tanamDesc !== siap && salahSiapkan(tanamDesc, ajar, kontrak, paket).length > 0, "the plant that removes the button's description was not seen");
      const tanamAktif = siap.replace("disabled={!sudah && Boolean(penghalang(dipilih.id))}", "");
      c.expect(tanamAktif !== siap && salahSiapkan(tanamAktif, ajar, kontrak, paket).length > 0, "the plant that leaves «Sediakan» enabled was not seen");
      const tanamSalinan = siap.replace("const calon = semua.filter((r) => !punya.has(r.id));", "const garisPunya = new Set<string>();\n  const calon = semua.filter((r) => !punya.has(r.id));");
      c.expect(tanamSalinan !== siap && salahSiapkan(tanamSalinan, ajar, kontrak, paket).length > 0, "the plant that puts back the page's own copy of the line was not seen");
      return c.verdict("the copy table holds Daisy's two lines exactly; Siapkan asks the database for each candidate and keeps no copy of the chapter's line, draws the first code through AlasanNonaktif and disables «Sediakan» naming it; the Koreksi row draws its cause through AlasanNonaktif; the plants are each seen");
    },
  },
];
