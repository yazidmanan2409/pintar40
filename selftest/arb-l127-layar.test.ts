/**
 * AR-79 · AR-B L-127, THE SCREEN HALF (Daisy's ARB-KATA §L-127, final with Sharon's B5, and her two refusals at ux-1
 * bf4eaa0b). The database half (20270128120000) records one NIS per person per school, refuses the same NIS twice and
 * the same data twice, and holds «Catat» until every same-name pair has a choice. The screens now say it, red first:
 *
 *   L127-S03  the words: every new and changed L-127 key, ID and EN, exactly (two are builder drafts put to Daisy
 *             11:34Z; her answers at ux-1 11a04675 take one as written and give new words for the other)
 *   L127-S04  the mapping offers NIS and the birth date as optional columns, labelled pendataan.kolom.nis/.lahir with
 *             their .arti, guesses «NIS» and «Tanggal lahir» headers (never «NISN»), and sends them as nis and lahir
 *   L127-S05  «Periksa»: every phrase the database can now return has its sentence; the same NIS and the same data are
 *             one sentence naming both rows (never repeated under each row); nis_terpakai and lahir name their row and
 *             NIS; the check reads the cited rows' name and NIS for those sentences, and nothing else
 *   L127-S06  the preview: each same-name pair says why (mungkin_ganda.lahir or .tanpa) with «Dua orang berbeda» and
 *             «Orang yang sama: hapus baris {b}» (import_putuskan_pasangan); a decided pair says «Pilihan ini
 *             dicatat.»; mungkin_ganda.sisa stands above «Ya, catat orang-orang ini», which is held while any pair is
 *             open; the names list marks both rows of a BERBEDA pair «· dikonfirmasi berbeda»
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import * as kontrak from "../src/lib/pendataan-kontrak";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, f: string) => readFileSync(join(root, f), "utf8");
const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });

/** ARB-KATA §L-127 and «two refusals» (bf4eaa0b), as Daisy wrote them; and her answers (11a04675) */
const KATA: Array<[string, string, string]> = [
  // STATED at the fix: R3-A5-01 (D-171(b), D-173(a)) keeps «(opsional)» in the one key bentuk.opsional, so a label key
  // holds the name and the screen appends the mark; the label as rendered (LABEL below) is Daisy's words exactly
  ["pendataan.kolom.nis", "NIS", "NIS"],
  ["pendataan.kolom.nis.arti", "Dipakai untuk membedakan murid yang namanya sama. Hanya terlihat oleh petugas pendataan dan admin sekolah ini.",
    "Used to tell apart students with the same name. Visible only to this school's intake and admin staff."],
  ["pendataan.kolom.lahir", "Tanggal lahir", "Birth date"],
  ["pendataan.kolom.lahir.arti", "Dipakai untuk membedakan murid yang namanya sama bila tidak ada NIS. Tulis seperti 2019-03-14.",
    "Used to tell apart students with the same name when there's no NIS. Write it like 2019-03-14."],
  ["pendataan.masalah.ganda", "Baris {a} dan {b}: NIS {nis} tertulis dua kali. Satu NIS untuk satu murid: hapus salah satu baris, atau perbaiki NIS-nya.",
    "Rows {a} and {b}: NIS {nis} appears twice. One NIS per student: remove one row, or correct the NIS."],
  ["pendataan.masalah.sama_persis", "Baris {a} dan {b}: {nama} tertulis dua kali dengan data yang sama. Hapus salah satunya.",
    "Rows {a} and {b}: {nama} is listed twice with the same data. Remove one."],
  ["pendataan.mungkin_ganda.lahir", "Baris {a} dan {b}: nama dan tanggal lahirnya sama ({nama}, {tanggal}). Mungkin orang yang sama tertulis dua kali.",
    "Rows {a} and {b} have the same name and birth date ({nama}, {tanggal}). The same person may be listed twice."],
  // CHANGED, Daisy's «two refusals» (bf4eaa0b)
  ["pendataan.mungkin_ganda.tanpa", "Baris {a} dan {b}: namanya sama ({nama}), dan tidak ada NIS atau tanggal lahir pada kedua baris yang membedakannya.",
    "Rows {a} and {b} have the same name ({nama}), and no NIS or birth date on both rows tells them apart."],
  ["pendataan.mungkin_ganda.berbeda", "Dua orang berbeda", "Two different people"],
  ["pendataan.mungkin_ganda.sama", "Orang yang sama: hapus baris {b}", "The same person: remove row {b}"],
  ["pendataan.mungkin_ganda.dicatat", "Pilihan ini dicatat.", "This choice is recorded."],
  // RESTATED, S2b (Daisy's S2B-KATA-TABEL.md section A, 18 Dec): the English count reads agreement-free, the number after its label. Old EN: «{n} same-name pairs still need a choice.». The Indonesian is unchanged.
  ["pendataan.mungkin_ganda.sisa", "{n} pasangan nama sama belum dipilih.", "Same-name pairs still needing a choice: {n}."],
  ["pendataan.mungkin_ganda.dikonfirmasi", "· dikonfirmasi berbeda", "· confirmed different"],
  ["pendataan.masalah.nis_terpakai", "Baris {a}: NIS {nis} sudah tercatat di sekolah ini. Satu NIS untuk satu murid: bila orangnya memang sudah tercatat, hapus baris ini; bila belum, perbaiki NIS-nya.",
    "Row {a}: NIS {nis} is already recorded at this school. One NIS per student: if this person is already recorded, remove the row; if not, correct the NIS."],
  ["pendataan.masalah.lahir", "Baris {a}: tanggal lahir tidak terbaca sebagai tanggal. Tulis seperti 2019-03-14.",
    "Row {a}: the birth date can't be read as a date. Write it like 2019-03-14."],
  // Daisy (ux-1 11a04675): the builder's draft, taken as written
  ["pendataan.masalah.nis_panjang", "Baris {a}: NIS terlalu panjang (paling banyak 32 karakter). Perbaiki NIS-nya di berkas.",
    "Row {a}: the NIS is too long (32 characters at most). Correct it in the file."],
  // Daisy (ux-1 11a04675): new words, «kembar» retired for this check (Sharon B5)
  ["pendataan.masalah.orang_ganda", "Baris ini menunjuk orang yang sudah terdaftar, yang juga ditunjuk baris lain di berkas ini. Satu orang cukup satu baris: hapus salah satunya.",
    "This row points to an already-registered person that another row in this file also points to. One person needs one row: remove one of them."],
];

/** Each phrase 20270128120000 can return, and the key that says it */
const FRASA: Array<[string, string]> = [
  ["birth date is not a date (YYYY-MM-DD)", "pendataan.masalah.lahir"],
  ["NIS is too long", "pendataan.masalah.nis_panjang"],
  ["this NIS is already recorded at this school", "pendataan.masalah.nis_terpakai"],
  ["the same NIS is on another row of this import", "pendataan.masalah.ganda"],
  ["every mapped column repeats another row of this import", "pendataan.masalah.sama_persis"],
  ["duplicate row within this import", "pendataan.masalah.orang_ganda"],
];

type Temuan = {
  kalimat: Array<{ kunci: string; isi: Record<string, string | number> }>;
  perBaris: Array<{ ordinal: number; kunci: string[] }>;
  jumlahBaris?: number;
};
type Susun = (h: {
  rows: Array<{ ordinal: number; ok: boolean; problems: string[] }>;
  kembar?: Array<{ a: number; b: number; nis: string }>;
  sama_persis?: Array<{ a: number; b: number }>;
}, info: Record<number, { nama: string | null; nis: string | null }>) => Temuan;

export const arbL127LayarTests: SelfTest[] = [
  {
    id: "L127-S03",
    run: async () => {
      const c = new Checks();
      for (const [k, id, en] of KATA) {
        c.expect(kata(k, "id") === id, `${k} (ID): «${kata(k, "id")}» (ARB-KATA «${id}»)`);
        c.expect(kata(k, "en") === en, `${k} (EN): «${kata(k, "en")}» (ARB-KATA «${en}»)`);
      }
      const LABEL: Array<[string, string, string]> = [
        ["pendataan.kolom.nis", "NIS (opsional)", "NIS (optional)"],
        ["pendataan.kolom.lahir", "Tanggal lahir (opsional)", "Birth date (optional)"],
      ];
      for (const [k, id, en] of LABEL) {
        c.expect(`${kata(k, "id")} ${kata("bentuk.opsional", "id")}` === id, `${k} as rendered (ID) is «${id}»`);
        c.expect(`${kata(k, "en")} ${kata("bentuk.opsional", "en")}` === en, `${k} as rendered (EN) is «${en}»`);
      }
      return c.verdict(`reads the copy table: the ${KATA.length} new and changed L-127 keys say Daisy's ARB-KATA words (two builder drafts put to her), ID and EN`);
    },
  },
  {
    id: "L127-S04",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const medan = kontrak.MEDAN as readonly string[];
      c.expect(medan.includes("nis") && medan.includes("lahir"), `the mapping offers nis and lahir (MEDAN: ${medan.join(", ")})`);
      c.expect(!(kontrak.MEDAN_WAJIB as readonly string[]).some((m) => m === "nis" || m === "lahir"), "NIS and the birth date stay optional");
      const tebak = kontrak.tebakPemetaan(["Nama", "NIS", "Tanggal lahir"]) as Record<string, { jenis: string; kolom?: number } | undefined>;
      c.expect(tebak.nis?.kolom === 1 && tebak.lahir?.kolom === 2, `«NIS» and «Tanggal lahir» are guessed (${JSON.stringify(tebak)})`);
      const nisn = kontrak.tebakPemetaan(["Nama", "NISN"]) as Record<string, unknown>;
      c.expect(nisn.nis === undefined, "a «NISN» column (the national number) is never guessed as the school's NIS");
      const baris = kontrak.barisTernormalisasi({ kepala: ["Nama", "NIS", "Tanggal lahir"], baris: [["Rina", "1201", "2019-03-14"]] },
        kontrak.tebakPemetaan(["Nama", "NIS", "Tanggal lahir"]));
      c.expect(baris[0]?.nis === "1201" && baris[0]?.lahir === "2019-03-14", `the row sends nis and lahir (${JSON.stringify(baris[0])})`);
      const form = baca(repoRoot, "src/components/pendataan/BacaDanPetakan.tsx");
      c.expect(/pendataan\.kolom\./.test(form) && /\.arti`?\)/.test(form) && /aria-describedby/.test(form) && /s\("bentuk\.opsional"\)/.test(form),
        "BacaDanPetakan labels NIS and the birth date with pendataan.kolom.* and shows each one's .arti, tied to its field");
      return c.verdict("reads the contract and the source: NIS and the birth date are optional mapped columns with Daisy's labels, guessed from «NIS» and «Tanggal lahir», and sent as nis and lahir");
    },
  },
  {
    id: "L127-S05",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const [f, k] of FRASA) c.expect(kontrak.MASALAH[f] === k, `«${f}» says ${k} (MASALAH: ${kontrak.MASALAH[f] ?? "none"})`);
      const susun = (kontrak as unknown as { susunTemuan?: Susun }).susunTemuan;
      if (!c.expect(typeof susun === "function", "the contract has susunTemuan, the check's findings as sentences")) {
        return c.verdict("the check's findings as sentences");
      }
      const h = susun!({
        rows: [
          { ordinal: 1, ok: false, problems: ["the same NIS is on another row of this import"] },
          { ordinal: 2, ok: false, problems: ["the same NIS is on another row of this import", "display_name is missing or too long"] },
          { ordinal: 3, ok: true, problems: [] },
          { ordinal: 4, ok: false, problems: ["every mapped column repeats another row of this import"] },
          { ordinal: 5, ok: false, problems: ["this NIS is already recorded at this school"] },
          { ordinal: 6, ok: false, problems: ["birth date is not a date (YYYY-MM-DD)"] },
        ],
        kembar: [{ a: 1, b: 2, nis: "1201" }],
        sama_persis: [{ a: 3, b: 4 }],
      }, { 3: { nama: "Citra <b>", nis: null }, 5: { nama: "Dewi", nis: "0999" }, 6: { nama: "Eko", nis: null } });
      const ada = (k: string) => h.kalimat.filter((x) => x.kunci === k);
      c.expect(ada("pendataan.masalah.ganda").length === 1 && JSON.stringify(ada("pendataan.masalah.ganda")[0].isi) === JSON.stringify({ a: 1, b: 2, nis: "1201" }),
        `the same NIS is ONE sentence naming both rows and the NIS (${JSON.stringify(ada("pendataan.masalah.ganda"))})`);
      c.expect(ada("pendataan.masalah.sama_persis").length === 1 && ada("pendataan.masalah.sama_persis")[0].isi.nama === "Citra <b>"
        && ada("pendataan.masalah.sama_persis")[0].isi.a === 3 && ada("pendataan.masalah.sama_persis")[0].isi.b === 4,
        `the same data is ONE sentence naming both rows and the name (${JSON.stringify(ada("pendataan.masalah.sama_persis"))})`);
      c.expect(ada("pendataan.masalah.nis_terpakai")[0]?.isi.a === 5 && ada("pendataan.masalah.nis_terpakai")[0]?.isi.nis === "0999",
        "nis_terpakai names its row and the NIS");
      c.expect(ada("pendataan.masalah.lahir")[0]?.isi.a === 6, "lahir names its row");
      const kunciBaris = h.perBaris.flatMap((r) => r.kunci);
      c.expect(!kunciBaris.some((k) => k === "pendataan.masalah.ganda" || k === "pendataan.masalah.sama_persis"
        || k === "pendataan.masalah.nis_terpakai" || k === "pendataan.masalah.lahir"),
        `no row repeats a sentence that already names it (${JSON.stringify(h.perBaris)})`);
      c.expect(h.perBaris.length === 1 && h.perBaris[0].ordinal === 2 && h.perBaris[0].kunci[0] === "pendataan.masalah.nama",
        `a row's other problems stay under its «Baris N» (${JSON.stringify(h.perBaris)})`);
      // Daisy's verdict (d14c2886) 1: the count is the rows the findings NAME (row 3 is named by the same-data sentence)
      c.expect(h.jumlahBaris === 6, `«N baris perlu diperbaiki.» counts the rows the findings name: ${h.jumlahBaris} (6: rows 1-6)`);

      const daftar = baca(repoRoot, "src/components/pendataan/PeriksaDaftar.tsx");
      c.expect(/susunTemuan\(/.test(daftar) && /data-temuan-kalimat/.test(daftar), "PeriksaDaftar draws the sentences from susunTemuan");
      c.expect(/format\.number\(temuan\.jumlahBaris, locale\)/.test(daftar), "PeriksaDaftar's count is susunTemuan's jumlahBaris (Daisy d14c2886)");
      const aksi = baca(repoRoot, "src/app/pendataan/actions.ts");
      const periksa = aksi.slice(aksi.indexOf("export async function periksaAksi"), aksi.indexOf("export async function konfirmasiAksi"));
      c.expect(/kembar/.test(periksa) && /sama_persis/.test(periksa) && /barisDisebut\(/.test(periksa),
        "periksaAksi returns the same-NIS and same-data findings and the cited rows' name and NIS");
      const data = baca(repoRoot, "src/lib/pendataan.ts");
      const disebut = data.slice(data.indexOf("export async function barisDisebut"));
      c.expect(/\.in\("ordinal"/.test(disebut) && /payload/.test(disebut), "barisDisebut reads only the cited rows, under the reader's own access");
      return c.verdict("reads the contract and the source: each L-127 phrase has its sentence; the same NIS and the same data are one sentence naming both rows; nis_terpakai and lahir name their row");
    },
  },
  {
    id: "L127-S06",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/pendataan/[pekerjaan]/page.tsx");
      c.expect(/pratinjau\.pasangan/.test(hal) && /pasangan_sisa/.test(hal), "the preview reads import_preview's pasangan and pasangan_sisa");
      c.expect(/"pendataan\.mungkin_ganda\.lahir"/.test(hal) && /"pendataan\.mungkin_ganda\.tanpa"/.test(hal),
        "each pair says why: the same name and birth date, or the same name with nothing to tell them apart");
      c.expect(/"pendataan\.mungkin_ganda\.berbeda"/.test(hal) && /"pendataan\.mungkin_ganda\.sama"/.test(hal)
        && /putuskanPasanganAksi/.test(hal) && /name="keputusan" value="BERBEDA"/.test(hal) && /name="keputusan" value="SAMA"/.test(hal),
        "an open pair offers «Dua orang berbeda» and «Orang yang sama: hapus baris {b}», each a form to putuskanPasanganAksi");
      c.expect(/"pendataan\.mungkin_ganda\.dicatat"/.test(hal), "a decided pair says «Pilihan ini dicatat.»");
      // Daisy's verdict (d14c2886) 2: the choice made comes first, in the existing keys
      const pilihan = hal.slice(hal.indexOf("data-pilihan"), hal.indexOf('"pendataan.mungkin_ganda.dicatat"'));
      c.expect(hal.includes("data-pilihan") && /"pendataan\.mungkin_ganda\.berbeda"/.test(pilihan) && /"pendataan\.mungkin_ganda\.sama"/.test(pilihan),
        "a decided pair names its choice («Dua orang berbeda» or «Orang yang sama: hapus baris {b}») before «Pilihan ini dicatat.»");
      const setuju = hal.indexOf('"pendataan.pratinjau.setuju"');
      const sisa = hal.lastIndexOf('"pendataan.mungkin_ganda.sisa"', setuju);
      c.expect(sisa > 0 && setuju - sisa < 1500, "mungkin_ganda.sisa stands above «Ya, catat orang-orang ini»");
      // STATED at the fix: the held state is named (tahanSetuju), since DAISY-17-KIRIM-01 reads TombolKirim's props and
      // a «>» inside one ends the tag it reads
      // RESTATED at L-151: the approval also waits for the flagged names (sisaNama)
      c.expect(/const tahanSetuju = sisaPasangan > 0(?: \|\| sisaNama > 0)?;/.test(hal) && /disabled=\{tahanSetuju\}/.test(hal),
        "«Ya, catat orang-orang ini» is held while any pair is open");
      c.expect(/berbeda=\{/.test(hal), "the names list is told which rows were confirmed different");
      const nama = baca(repoRoot, "src/components/pendataan/DaftarNama.tsx");
      c.expect(/"pendataan\.mungkin_ganda\.dikonfirmasi"/.test(nama), "the names list marks a confirmed-different row «· dikonfirmasi berbeda»");
      const aksi = baca(repoRoot, "src/app/pendataan/actions.ts");
      const putus = aksi.slice(aksi.indexOf("export async function putuskanPasanganAksi"));
      c.expect(/rpc\("import_putuskan_pasangan"/.test(putus) && /p_keputusan/.test(putus), "putuskanPasanganAksi calls import_putuskan_pasangan");
      return c.verdict("reads the source: the preview shows each same-name pair with its two choices, a decided pair as recorded, the count left above the approval that waits for it, and the confirmed rows in the names list");
    },
  },
];
