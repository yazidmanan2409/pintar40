/**
 * AR-79 · K1 · THE «KAMU» WORDS AND THEIR GUARD (Daisy's harapan ARK1-KATA §2; Sharon's conditions 2 and 3 on K1 step 0, and (e) 15 Dec).
 *
 *   K1-G01  the guard: no stage row sits on an official-record, sign-in, recovery, printed or mailed key. «Official» is read by prefix (sertifikat,
 *           verifikasi, email, cetak, auth, masuk, lupa, aktifkan, buka_kembali, and the galat keys of the sign-in and recovery screens) AND by where the
 *           key is USED: a key written in a file of a sign-in, activation, recovery, card, certificate, e-mail or print surface is refused. Plants: one
 *           per class (a row on a certificate key, a verification key, an e-mail key, a print key, an auth key, a sign-in key, a recovery key, an
 *           activation key, a key used in an e-mail file, a key used on the certificate pages).
 *   K1-G02  the lookup executes with a stage: only the learner persona is given a stage row (public, educator and staff are not, whatever stage is
 *           passed); the SD text is Daisy's exactly (58 rows, no «Anda», «kamu» register); the English of every SD row is the neutral English unchanged;
 *           the text of a learner without a stage is the text it was (the base row)
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";

const AWALAN_RESMI = ["sertifikat.", "verifikasi.", "email.", "cetak.", "auth.", "masuk.", "lupa.", "aktifkan.", "buka_kembali."];
/** where a key may not be drawn from a stage row: sign-in, activation, recovery, cards, certificates and their verification, e-mail, print */
const PERMUKAAN_RESMI = [
  /^src\/app\/masuk\//, /^src\/app\/aktifkan\//, /^src\/app\/aktivasi\//, /^src\/app\/lupa\//, /^src\/app\/verifikasi\//, /^src\/app\/api\//,
  /^src\/app\/belajar\/sertifikat\//, /^src\/app\/belajar\/\[tugas\]\/sertifikat\//,
  /^src\/components\/masuk\//, /^src\/components\/aktifkan\//, /^src\/components\/aktivasi\//, /^src\/components\/email\//, /^src\/components\/kartu\//,
  /^src\/components\/sertifikat\//, /^src\/components\/keamanan\//, /^src\/components\/laporan\/KepalaCetak/,
];

/** the keys of the stage table, read from the source of src/lib/hle.ts */
export function kunciTahap(hle: string): string[] {
  const a = hle.indexOf("const stageTable:");
  const b = hle.indexOf("\n};\n", a);
  return [...hle.slice(a, b).matchAll(/^  "([^"]+)": \{$/gm)].map((m) => m[1]!);
}

function semuaBerkas(repoRoot: string): string[] {
  const hasil: string[] = [];
  (function jelajah(d: string) { for (const n of readdirSync(join(repoRoot, d))) { const p = `${d}/${n}`; if (statSync(join(repoRoot, p)).isDirectory()) jelajah(p); else if (/\.tsx?$/.test(n)) hasil.push(p); } })("src");
  return hasil;
}

/** every refusal: a key by prefix or galat of a sign-in/recovery screen, or a key written in a file of an official surface */
export function periksaPagarKata(kunci: readonly string[], dipakaiDi: (k: string) => readonly string[]): string[] {
  const salah: string[] = [];
  for (const k of kunci) {
    if (AWALAN_RESMI.some((a) => k.startsWith(a))) salah.push(`a stage row on an official or sign-in key: ${k}`);
    if (/(^|\.)galat\./.test(k) && /^(auth|masuk|lupa|aktifkan|buka_kembali|akun)\./.test(k)) salah.push(`a stage row on a refusal of a sign-in or recovery screen: ${k}`);
    for (const f of dipakaiDi(k)) if (PERMUKAAN_RESMI.some((r) => r.test(f))) salah.push(`a stage row on a key drawn on an official surface: ${k} in ${f}`);
  }
  return salah;
}

export const k1KataTests: SelfTest[] = [
  {
    id: "K1-G01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      const kunci = kunciTahap(hle);
      c.expect(kunci.length >= 58, `the stage table holds ${kunci.length} keys; 58 are expected`);
      const berkas = semuaBerkas(repoRoot).filter((f) => f !== "src/lib/hle.ts");
      const isi = new Map(berkas.map((f) => [f, readFileSync(join(repoRoot, f), "utf8")]));
      const dipakai = (k: string) => berkas.filter((f) => isi.get(f)!.includes(`"${k}"`) || isi.get(f)!.includes(`'${k}'`) || isi.get(f)!.includes(`\`${k}\``));
      const nyata = periksaPagarKata(kunci, dipakai);
      c.expect(nyata.length === 0, nyata.join("; "));
      c.expect(!kunci.includes("sertifikat.sedang_disiapkan"), "the stage row on sertifikat.sedang_disiapkan is back");
      // the guard sees each class (one plant per class)
      const kosong = () => [] as string[];
      const tanam: Array<[string, string[], (k: string) => string[]]> = [
        ["a certificate key", ["sertifikat.judul"], kosong], ["a verification key", ["verifikasi.status.DITINJAU"], kosong], ["an e-mail key", ["email.sambut.judul"], kosong],
        ["a print key", ["cetak.judul"], kosong], ["an auth key", ["auth.masuk.judul"], kosong], ["a sign-in key", ["masuk.judul"], kosong],
        ["a recovery key", ["lupa.judul"], kosong], ["an activation key", ["aktifkan.judul"], kosong], ["a reopening key", ["buka_kembali.judul"], kosong],
        ["a refusal of a recovery screen", ["lupa.galat.kode"], kosong],
        ["a key used in an e-mail file", ["umum.judul"], () => ["src/components/email/bingkai.ts"]],
        ["a key used on the certificate pages", ["umum.judul"], () => ["src/app/belajar/[tugas]/sertifikat/page.tsx"]],
        ["a key used on the sign-in screen", ["umum.judul"], () => ["src/components/masuk/LayarMasuk.tsx"]],
        ["a key used in a card", ["umum.judul"], () => ["src/components/kartu/MerekKartu.tsx"]],
        ["a key used in a route", ["umum.judul"], () => ["src/app/api/akun/kartu/route.ts"]],
      ];
      for (const [kata, kk, pakai] of tanam) c.expect(periksaPagarKata(kk, pakai).length > 0, `plant not caught: ${kata}`);
      c.expect(periksaPagarKata(["siklus.kartu.ditahan"], () => ["src/app/belajar/page.tsx"]).length === 0, "a learner key used on a learner page was refused");
      return c.verdict(`no stage row sits on an official, sign-in, recovery, printed or mailed key (${kunci.length} keys read, each looked up by prefix and by every file that writes it); fifteen plants (a certificate, verification, e-mail, print, auth, sign-in, recovery, activation and reopening key, a recovery screen's refusal, and a key used in an e-mail file, the certificate pages, the sign-in screen, a card and a route) are each caught`);
    },
  },
  {
    id: "K1-G02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      const kunci = kunciTahap(hle) as HleEvent[];
      const blok = hle.slice(hle.indexOf("const stageTable:"), hle.indexOf("\n};\n", hle.indexOf("const stageTable:")));
      const sd = kunci.filter((k) => { const a = blok.indexOf(`  "${k}": {`); return blok.slice(a, blok.indexOf("\n  },", a)).includes("SD: {"); });
      // S3b, an honest restatement (Daisy's S3B-KATA.md; the count only): OLD: 58 of Daisy's K1 rows plus the shipped posttest.intro (59); NEW: and her four S3b rows (hasil.syarat.terpenuhi, hasil.syarat.persen_belum_arti,
      // hasil.syarat.gerbang_belum_arti, hasil.tepat_dari.catatan; their text is held by S3B-U09), 63. WHY: block 05 and the tally add four primary-school rows to the stage table. The assertion is unchanged: a stage row
      // exists only where the words were approved, no more and no fewer.
      // Assessment page words, an honest restatement (the count only). OLD: `sd.length === 58 + 1 + 4` (63). NEW: 62. WHY, two reasons: Daisy's final
      // sentences for siklus.di.penguasaan_dikumpulkan_arti, sync.offline and sync.belum_terkirim carry no «Anda», so one sentence serves every level and
      // their three primary-school rows are removed; and her new pengerjaan.berakhir.izin and pengerjaan.berakhir.pilih_lagi have their own «kamu» form,
      // so they add two. The rule below is unchanged: a primary-school row differs from the general one and holds no «Anda».
      c.expect(sd.length === 58 + 1 + 4 - 3 + 2, `${sd.length} keys with an SD row; 55 of Daisy's K1 rows, the shipped posttest.intro, her four S3b rows and her two ended-session rows are expected`);
      for (const k of kunci) {
        for (const persona of ["public", "educator", "staff"] as const) for (const locale of ["id", "en"] as const) {
          c.expect(t(k, persona, { locale, stage: "SD" }) === t(k, persona, { locale }), `${persona} was given a stage row for ${k} (${locale})`);
        }
      }
      for (const k of sd) {
        const dasarId = t(k, "learner", { locale: "id" }), dasarEn = t(k, "learner", { locale: "en" });
        const sdId = t(k, "learner", { locale: "id", stage: "SD" }), sdEn = t(k, "learner", { locale: "en", stage: "SD" });
        if (k !== "posttest.intro") c.expect(!/\bAnda\b/.test(sdId), `an SD text says «Anda»: ${k}`);
        if (k !== "posttest.intro") c.expect(sdId !== dasarId, `an SD row says what the base says: ${k}`);
        if (k !== "posttest.intro" && k !== "cycle.title" && k !== "cycle.none" && k !== "pretest.intro") c.expect(sdEn === dasarEn, `the English of an SD row is not the neutral English: ${k}`);
        c.expect(t(k, "learner", { locale: "id", stage: "SMP" }) === dasarId, `a stage that is not SD changes the text of ${k}`);
        c.expect(t(k, "learner", { locale: "id", stage: undefined }) === dasarId, `no stage changes the text of ${k}`);
      }
      return c.verdict(`only the learner persona is given a stage row (public, educator and staff read the base text whatever stage is passed, ${kunci.length} keys in both languages); ${sd.length} keys have an SD row, none says «Anda», each differs from the base, a stage that is not SD or no stage reads the base text, and the English of Daisy's rows is the neutral English`);
    },
  },
];
