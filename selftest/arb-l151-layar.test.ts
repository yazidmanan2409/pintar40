/**
 * AR-79 · AR-B L-151, THE SCREEN HALF (Daisy's ARB-KATA §L-151). The database half (20270128130000) refuses invisible
 * and control characters in a name and flags digits or markup for the admin's check. The screens say it, red first:
 *
 *   L151-S03  the words: pendataan.masalah.nama_karakter and pendataan.periksa_nama (+ .benar, .sisa), ID and EN, exactly
 *   L151-S04  «Periksa»: the refusal is a «Baris {a}: …» sentence of its own (susunTemuan), never under a «Baris N»
 *   L151-S05  the preview: each flagged name says why with its name as TEXT («{nama}» rendered by React, never as markup)
 *             and «Nama ini benar» (benarkanNamaAksi -> import_benarkan_nama); a checked name says «Nama ini benar ·
 *             Pilihan ini dicatat.»; periksa_nama.sisa stands above «Ya, catat orang-orang ini», held while it or the
 *             pairs' count is above 0
 *   L151-S06  (Sharon C151-2) a name is shown exactly as stored: isi (src/lib/isi.ts, which folded isiKalimat) fills every placeholder in one pass with a
 *             function replacer, so «$&», «$`», «$'», «$$» or a «{tanggal}» inside a name stays as written; both intake
 *             sentences (the flagged name, the possible pair) are filled by it, never by .replace("{nama}", …)
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import * as kontrak from "../src/lib/pendataan-kontrak";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, f: string) => readFileSync(join(root, f), "utf8");
const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });

/** ARB-KATA §L-151, as Daisy wrote them */
const KATA: Array<[string, string, string]> = [
  ["pendataan.masalah.nama_karakter", "Baris {a}: nama berisi karakter yang tidak terlihat atau karakter kendali. Ketik ulang namanya di berkas.",
    "Row {a}: the name contains invisible or control characters. Retype the name in the file."],
  ["pendataan.periksa_nama", "Baris {a}: nama «{nama}» berisi angka atau tanda yang jarang ada pada nama. Bila memang benar, pilih «Nama ini benar»; bila tidak, perbaiki di berkas.",
    "Row {a}: the name «{nama}» contains digits or symbols that names rarely have. If it is right, choose «This name is right»; if not, correct it in the file."],
  ["pendataan.periksa_nama.benar", "Nama ini benar", "This name is right"],
  // RESTATED, S2b (Daisy's S2B-KATA-TABEL.md section A, 18 Dec): the English count reads agreement-free, the number after its label. Old EN: «{n} flagged names still need a check.». The Indonesian is unchanged.
  ["pendataan.periksa_nama.sisa", "{n} nama yang ditandai belum diperiksa.", "Flagged names still to check: {n}."],
];

export const arbL151LayarTests: SelfTest[] = [
  {
    id: "L151-S03",
    run: async () => {
      const c = new Checks();
      for (const [k, id, en] of KATA) {
        c.expect(kata(k, "id") === id, `${k} (ID): «${kata(k, "id")}» (ARB-KATA «${id}»)`);
        c.expect(kata(k, "en") === en, `${k} (EN): «${kata(k, "en")}» (ARB-KATA «${en}»)`);
      }
      return c.verdict(`reads the copy table: the ${KATA.length} L-151 keys say Daisy's ARB-KATA words, ID and EN`);
    },
  },
  {
    id: "L151-S04",
    run: async () => {
      const c = new Checks();
      const h = kontrak.susunTemuan({ rows: [{ ordinal: 3, ok: false, problems: ["display_name contains invisible or control characters"] }] }, {});
      c.expect(h.kalimat.length === 1 && h.kalimat[0].kunci === "pendataan.masalah.nama_karakter" && h.kalimat[0].isi.a === 3 && h.perBaris.length === 0,
        `the refusal is one «Baris {a}» sentence, never under a «Baris N»: ${JSON.stringify(h)}`);
      return c.verdict("executes susunTemuan: an invisible-character name is refused in its own «Baris {a}: …» sentence");
    },
  },
  {
    id: "L151-S06",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // RESTATED FOR W1: the fill is the one helper src/lib/isi.ts (isiKalimat is folded into it); the cases are unchanged
      const { isi } = await import("../src/lib/isi");
      if (c.expect(typeof isi === "function", "src/lib/isi.ts exports isi")) {
        const kalimat = "Baris {a}: nama «{nama}» lahir {tanggal}.";
        for (const nama of ["Citra $& Dewi", "Ab$`cd", "Ef$'gh", "Ij$$kl", "Mn {tanggal} op", "Qr $1 st"]) {
          const hasil = isi(kalimat, { a: "3", nama, tanggal: "1 Mei 2015" });
          c.expect(hasil === `Baris 3: nama «${nama}» lahir 1 Mei 2015.`, `«${nama}» is shown as stored: ${hasil}`);
        }
      }
      const hal = baca(repoRoot, "src/app/pendataan/[pekerjaan]/page.tsx");
      c.expect(!/\.replace\("\{nama\}"/.test(hal), "the intake page fills no {nama} with a string replacement");
      c.expect((hal.match(/isi\(s\("pendataan\.(?:periksa_nama|mungkin_ganda\.[a-z]+)"/g) ?? []).length >= 1
        && /isi\(s\("pendataan\.periksa_nama"\)/.test(hal) && /isi\(\s*s\(p\.jenis === "LAHIR"/.test(hal),
        "the flagged name's sentence and the pair's sentence are filled by isi (src/lib/isi.ts)");
      return c.verdict("executes isi (src/lib/isi.ts) and reads the intake page's source: a name with $&, $`, $', $$, $1 or {tanggal} is shown exactly as stored; both name sentences are filled by it");
    },
  },
  {
    id: "L151-S05",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/pendataan/[pekerjaan]/page.tsx");
      c.expect(/pratinjau\?\.nama_tanda/.test(hal) && /pratinjau\?\.nama_sisa/.test(hal), "the preview reads import_preview's nama_tanda and nama_sisa");
      c.expect(/"pendataan\.periksa_nama"/.test(hal) && /"pendataan\.periksa_nama\.benar"/.test(hal) && /benarkanNamaAksi/.test(hal)
        && /name="ordinal"/.test(hal), "each flagged name says why and offers «Nama ini benar», a form to benarkanNamaAksi");
      c.expect(!/dangerouslySetInnerHTML/.test(hal), "no name reaches the page as markup (React renders «{nama}» as text)");
      const cek = hal.slice(hal.indexOf("data-nama-benar"), hal.indexOf("data-nama-benar") + 400);
      c.expect(hal.includes("data-nama-benar") && /"pendataan\.periksa_nama\.benar"/.test(cek) && /"pendataan\.mungkin_ganda\.dicatat"/.test(cek),
        "a checked name says «Nama ini benar · Pilihan ini dicatat.»");
      const setuju = hal.indexOf('"pendataan.pratinjau.setuju"');
      const sisa = hal.lastIndexOf('"pendataan.periksa_nama.sisa"', setuju);
      c.expect(sisa > 0 && setuju - sisa < 1800, "periksa_nama.sisa stands above «Ya, catat orang-orang ini»");
      c.expect(/const tahanSetuju = sisaPasangan > 0 \|\| sisaNama > 0;/.test(hal), "«Ya, catat» is held while a pair or a flagged name is open");
      const aksi = baca(repoRoot, "src/app/pendataan/actions.ts");
      const benar = aksi.slice(aksi.indexOf("export async function benarkanNamaAksi"));
      c.expect(/rpc\("import_benarkan_nama"/.test(benar) && /p_ordinal/.test(benar), "benarkanNamaAksi calls import_benarkan_nama");
      return c.verdict("reads the source: each flagged name with why, its name as text and «Nama ini benar»; a checked one recorded; the count above an approval that waits for it");
    },
  },
];
