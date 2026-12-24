/**
 * AR-79 · K1 · THE LEARNER'S STAGE (src/lib/tahap-belajar.ts): «SD» only when every safeguard of Daisy's amendment holds, under Sharon's conditions (a) to (e);
 * anything else is null, which every caller reads as «Anda».
 *
 *   K1-T01  the name parser executes over Daisy's table row by row (every shape read as SD, every shape refused) and over the shapes the closed set adds
 *   K1-T02  the five rules execute over what was read: placements, the institution's Tingkat names and the institution's name; a plant per safeguard
 *   K1-T03  the reader executes against a stand-in for the client: own open memberships, the nodes by those ids, that one institution's Tingkat nodes
 *           (id, name, kind only), the institution's name; every failure or empty read ends in null; the minimum reads are the only reads
 *
 * Each has plants: the source with one rule broken, compiled and run, which must turn the table red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";
import { tahapDariNama, tahapBelajar, tahapPembelajar, type PembacaTahap } from "../src/lib/tahap-belajar";

type Modul = { tahapDariNama: typeof tahapDariNama; tahapBelajar: typeof tahapBelajar; tahapPembelajar: typeof tahapPembelajar };
const NYATA: Modul = { tahapDariNama, tahapBelajar, tahapPembelajar };

function muat(src: string): Modul {
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const mod = { exports: {} as Record<string, unknown> };
  new Function("module", "exports", js)(mod, mod.exports);
  return mod.exports as unknown as Modul;
}
const SUMBER = "src/lib/tahap-belajar.ts";
const baca = (repoRoot: string) => readFileSync(join(repoRoot, SUMBER), "utf8");
function tanam(src: string, dari: string, ke: string): string {
  if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${dari}`);
  return src.replace(dari, ke);
}

/** Daisy's table (KEPUTUSAN-KAMU-SD-TAMBAHAN), then the shapes the closed set adds: name → number 1 to 6, or null */
const NAMA: Array<[string | null | undefined, number | null]> = [
  ["1", 1], ["6", 6], ["Kelas 1", 1], ["Kelas 6", 6], ["kelas 3", 3], ["Kls 4", 4], ["Tingkat 5", 5], ["Grade 2", 2],
  ["Kelas I", 1], ["Kelas IV", 4], ["Kelas VI", 6], ["I", 1], ["III", 3], ["VI", 6],
  ["Kelas 1 SD", 1], ["1 SD", 1], ["SD Kelas 4", 4], ["Kelas 1A", 1], ["Kelas 4-B", 4],
  ["Kelas VII", null], ["VIII", null], ["IX", null], ["7", null], ["9", null], ["Kelas X", null], ["XI", null], ["XII", null], ["10", null], ["12", null],
  ["Kelas 1 SMP", null], ["1 SMP", null], ["Kelas 2 MTs", null], ["Kelas 1 SMA", null], ["Kelas 3 SMK", null],
  ["Kelas Ceria", null], ["Tingkat Dasar", null], ["Kelompok A", null], ["TK B", null],
  ["Kelas 1 dan 2", null], ["1-3", null], ["Kelas 0", null], ["Kelas 13", null], ["Kelas 7A", null],
  // the closed set: what Daisy's table does not list is not read
  ["Kelas 5 Pagi", null], ["kelas iv", null], ["Kelas 07", null], ["Kelas 05", null], ["03", null], ["Kelas -5", 5], ["Kelas 5.0", null], ["Kelas lima", null], ["Kelas 4 V", null],
  ["Tingkat 5 — 2026/27", 5], ["", null], ["   ", null], [null, null], [undefined, null], ["Kelas" + " ".repeat(70) + "5", null], ["Kelas 5; drop table", null],
  ["Kelas \uFF17", null], ["Kelas \u2166", null], ["viii", null], ["Kelas viii", null], ["Kelas 5 " + "x".repeat(34), null], ["Kelas 5 \u2014 2026/27", 5], ["Kelas 5 \u2013 2026/27", 5], ["Kelas 5", 5], ["Kelas 5 \u2011 x", null], ["Kelas\u20115", null], ["Kelas5", null], ["Kelas\u200b5", null], ["Kelas \u22125", null], ["Kelas\u30005", null],
  ["Tk 4", 4], ["  Kelas   2  ", 2], ["Kelas 4 Ibtidaiyah", 4], ["Kelas 4 Sekolah Dasar", 4],
  // the Tingkat names measured on staging (Bob, 00:47Z): only «Kelas 5» is a grade
  ["Angkatan Guru 2026", null], ["Tingkat Beban B8", null], ["Tingkat Beban L1", null], ["Tingkat Uji Kinerja", null],
  // inherited object names are not roman numerals (Sharon, C1)
  ["constructor", null], ["__proto__", null], ["hasOwnProperty", null], ["toString", null], ["valueOf", null], ["Kelas constructor", null], ["Kelas 5 __proto__", null],
  // a school-year suffix is set aside first (the structure writes «Kelas 8 — TA 2026/2027»); one that is not a consecutive range is not a known suffix
  ["Kelas 4 — TA 2026/2027", 4], ["Kelas 4 TA 2026/2027", 4], ["Kelas 4 2026/2027", 4], ["4 - 2026/27", 4], ["Kelas VI — TA 2026/2027", 6], ["Kelas 8 — TA 2026/2027", null],
  ["Kelas 4 TA 2026", null], ["Kelas 4 — TA 2026/2029", null], ["Kelas 4 — TA 2026/28", null], ["Kelas 4 2026/2027 2027/2028", null], ["2026/2027", null], ["Kelas 4 — TA 2026 / 2027 x", null],
  // Sharon's closed set: ASCII digits and letters only; a Unicode digit or a look-alike is not read
  ["Kelas \uFF15", null], ["Kelas \u0665", null], ["Kelas \u2163", null], ["\u041Aelas 5", null], ["\u212Aelas 5", null], ["Kelas\u00a05", 5],
  ["Kelas 5\u200b", null], ["Kelas \u0035\u0301", null],
  // a name over 40 characters is not read
  ["Kelas 5 " + "A ".repeat(18), null], ["1".repeat(41), null],
];
const JERUK = ["1".repeat(10_000), "Kelas ".repeat(2_000), "A-".repeat(5_000), "1-".repeat(5_000) + "x", " ".repeat(10_000) + "5", "((((".repeat(2_500), "IV".repeat(5_000)];
const LEMBAGA_SD = "SD Sintetis Cendana";

export const k1TahapTests: SelfTest[] = [
  {
    id: "K1-T01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const jalan = (m: Modul) => NAMA.filter(([n, hasil]) => m.tahapDariNama(n) !== hasil).map(([n]) => JSON.stringify(n));
      const nyata = jalan(NYATA);
      c.expect(nyata.length === 0, `names read wrongly: ${nyata.join(", ")}`);
      const t0 = performance.now();
      for (let i = 0; i < 20; i++) for (const n of JERUK) c.expect(tahapDariNama(n) === null, "a long or pathological name was read");
      c.expect(performance.now() - t0 < 500, `reading 140 long names took ${(performance.now() - t0).toFixed(0)} ms`);
      c.expect(NAMA.every(([n]) => { const r = tahapDariNama(n); return r === null || (Number.isInteger(r) && r >= 1 && r <= 6); }), "the result is a digit 1 to 6 or null, nothing of the name");
      if (nyata.length > 0) return c.verdict("");
      const src = baca(repoRoot);
      const plants: Array<[string, string, string]> = [
        ["roman VII reads as 6", "VII: 7", "VII: 6"],
        ["a second numeral is ignored", "return angka.length === 1 ? angka[0]! : null;", "return angka.length >= 1 ? angka[0]! : null;"],
        ["a class letter is not allowed", "if (/^[A-Za-z]$/.test(k)) continue; // a class letter", "if (/^[A-Za-z]$/.test(k)) return null;"],
        ["a word that is not a level word is allowed", "    return null;\n  }\n  return angka", "    continue;\n  }\n  return angka"],
        ["a school-year suffix is not set aside", "return berurutan ? nama.slice(0, m.index) : nama;", "return nama;"],
        ["a suffix that is not consecutive is set aside", "m[2]!.length === 4 ? b === a + 1 : b === (a + 1) % 100", "true"],
        ["a leading zero is read", "(0|[1-9]\\d{0,1})", "(\\d{1,2})"],
        ["a name of any length is read", "nama.length > 40", "nama.length > 6000"],
        ["lower-case roman is read", "if (Object.hasOwn(ROMAWI, k)) { angka.push(ROMAWI[k]!); continue; }", "if (k.toUpperCase() in ROMAWI) { angka.push(ROMAWI[k.toUpperCase()]!); continue; }"],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("Daisy's table is read row by row (every SD shape reads, every refused shape does not) and the closed set refuses what it does not list, returning a digit and nothing of the name; ten plants (the normalisation reading more dashes, a school-year suffix kept, a non-consecutive suffix set aside, roman VII as 6, a second numeral, no class letter, an unknown word allowed, a leading zero, no length cap, lower-case roman) each turn the table red");
    },
  },
  {
    id: "K1-T02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type K = [string, unknown, unknown, "SD" | null];
      const kasus: K[] = [
        // Daisy's institution cases (KEPUTUSAN-KAMU-SD-TAMBAHAN, 01:08Z)
        ["«SD Sintetis» and «Kelas 5»", ["Kelas 5"], "SD Sintetis", "SD"],
        ["«SDN 1 Merdeka» and «Kelas 3»", ["Kelas 3"], "SDN 1 Merdeka", "SD"],
        ["«MI Nurul Huda» and «Kelas 2»", ["Kelas 2"], "MI Nurul Huda", "SD"],
        ["«Sekolah Cendekia» and «Kelas 5»: no affirmative evidence", ["Kelas 5"], "Sekolah Cendekia", null],
        ["«SMP Sintetis Rajawali» and «Kelas 2»", ["Kelas 2"], "SMP Sintetis Rajawali", null],
        ["«SD-SMP Satu Atap» and «Kelas 5»: both words", ["Kelas 5"], "SD-SMP Satu Atap", null],
        ["«SD Sintetis» and «Kelas 7»", ["Kelas 7"], "SD Sintetis", null],
        ["«Sekolah Cendekia» and «Kelas 4 SD»: the Tingkat name carries the evidence", ["Kelas 4 SD"], "Sekolah Cendekia", "SD"],
        ["one SD and one non-SD placement", ["Kelas 5", "Kelas 7"], LEMBAGA_SD, null],
        ["one SD and one placement that does not read", ["Kelas 5", "Kelas Ceria"], LEMBAGA_SD, null],
        ["two placements that agree", ["Kelas 4", "Tingkat 5"], LEMBAGA_SD, "SD"],
        ["no placement (a card account)", [], LEMBAGA_SD, null],
        ["a placement with a stage word under an SD institution", ["Kelas 2 SMP"], LEMBAGA_SD, null],
        // the institution's primary words, each as a whole word
        ["«Sekolah Dasar Negeri 1»", ["Kelas 5"], "Sekolah Dasar Negeri 1", "SD"],
        ["«Madrasah Ibtidaiyah Al-Hikmah»", ["Kelas 5"], "Madrasah Ibtidaiyah Al-Hikmah", "SD"],
        ["«SDIT Cahaya»", ["Kelas 5"], "SDIT Cahaya", "SD"], ["«SDS Harapan»", ["Kelas 5"], "SDS Harapan", "SD"], ["«MIN 2 Kota»", ["Kelas 5"], "MIN 2 Kota", "SD"],
        ["«sd negeri» in lower case: an abbreviation counts only in capitals", ["Kelas 5"], "sd negeri", null],
        ["«Sd Negeri» in mixed case", ["Kelas 5"], "Sd Negeri", null],
        ["«mi sedap» is a noodle, not a school", ["Kelas 5"], "Warung mi sedap", null],
        ["«sekolah dasar negeri» in lower case: the long form counts in any case", ["Kelas 5"], "sekolah dasar negeri", "SD"],
        ["«madrasah ibtidaiyah» in lower case", ["Kelas 5"], "madrasah ibtidaiyah al-hikmah", "SD"],
        ["a contrary stage word counts in any case: «SD smp satu atap»", ["Kelas 5"], "SD smp satu atap", null],
        ["«smp negeri 2» in lower case", ["Kelas 5"], "smp negeri 2", null],
        ["«sd negeri 1» in lower case: no evidence", ["Kelas 5"], "sd negeri 1", null],
        ["«SD Mas Agung»: «Mas» is a name element, not a stage word", ["Kelas 5"], "SD Mas Agung", "SD"],
        ["Sharon: «SD MA Negeri» is contrary", ["Kelas 5"], "SD MA Negeri", null],
        ["Sharon: «SD Ma Negeri» carries no stage word", ["Kelas 5"], "SD Ma Negeri", "SD"],
        ["«SD MAS Agung»: MAS in capitals is contrary", ["Kelas 5"], "SD MAS Agung", null],
        ["«SD man» in lower case is a word, not MAN", ["Kelas 5"], "SD man Agung", "SD"],
        ["«Pagi Mi Kasih» carries no stage word and no evidence", ["Kelas 5"], "Pagi Mi Kasih", null],
        ["«SD Pagi Mi Kasih»: evidence, and «Mi» is no stage word", ["Kelas 5"], "SD Pagi Mi Kasih", "SD"],
        ["«Ma Kelas 5» carries no stage word", ["Kelas 5"], "SD Ma Kelas 5", "SD"],
        ["«MA» in capitals is contrary", ["Kelas 5"], "SD MA Satu Atap", null],
        ["a long form is contrary in any case: «sekolah menengah»", ["Kelas 5"], "SD sekolah menengah", null],
        ["«Kelas 4 sd» in lower case carries no evidence in the Tingkat name", ["Kelas 4 sd"], "Sekolah Cendekia", null],
        ["a word that only contains SD («SDK Harapan»)", ["Kelas 5"], "SDK Harapan", null],
        ["a word that only contains MI («Mitra Belajar»)", ["Kelas 5"], "Mitra Belajar", null],
        ["«Sekolah Menengah Pertama» is contrary", ["Kelas 5"], "Sekolah Menengah SD", null],
        ["«Universitas ...» is contrary", ["Kelas 5"], "SD Universitas", null],
        ["«MTsN 2 Sintetis» with an SD word beside it", ["Kelas 5"], "SD MTsN 2 Sintetis", null],
        ["«SMAN 1»", ["Kelas 5"], "SD SMAN 1", null],
        // evidence in the Tingkat name needs every placement to carry it
        ["two placements, only one says SD, the institution says nothing", ["Kelas 4 SD", "Kelas 5"], "Sekolah Cendekia", null],
        ["two placements both say SD", ["Kelas 4 SD", "Kelas 5 SD"], "Sekolah Cendekia", "SD"],
        ["«Kelas 4 Ibtidaiyah»", ["Kelas 4 Ibtidaiyah"], "Sekolah Cendekia", "SD"],
        ["«Kelas 4 Sekolah Dasar»", ["Kelas 4 Sekolah Dasar"], "Sekolah Cendekia", "SD"],
        ["the Tingkat name says MI (only SD, Sekolah Dasar and Ibtidaiyah count there)", ["Kelas 4 MI"], "Sekolah Cendekia", null],
        // failures and doubts
        ["a Cyrillic S hides the contrary word: «SD-ЅMP Satu Atap» (Sharon)", ["Kelas 5"], "SD-\u0405MP Satu Atap", null],
        ["Sharon C4: «SD СMA Negeri» with a Cyrillic С", ["Kelas 5"], "SD \u0421MA Negeri", null],
        ["Sharon C4: «SD ＳMP» with a full-width S", ["Kelas 5"], "SD \uFF33MP", null],
        ["«SD Sintetis» stays SD", ["Kelas 5"], "SD Sintetis", "SD"],
        ["a full-width letter in the institution's name: «ＳＤ Negeri»", ["Kelas 5"], "\uFF33\uFF24 Negeri", null],
        ["a non-ASCII character anywhere in the institution's name, beside a real SD word", ["Kelas 5"], "SD Negeri 1 Pekanbaru\u00e9", null],
        ["a no-break space in the institution's name reads as a space (Sharon, 01:47Z)", ["Kelas 5"], "SD\u00a0Negeri", "SD"],
        ["an em dash in the institution's name reads as «-»: «SD—Negeri»", ["Kelas 5"], "SD\u2014Negeri", "SD"],
        ["an en dash beside a contrary word: «SD – SMP» is still contrary", ["Kelas 5"], "SD \u2013 SMP Satu Atap", null],
        ["a non-breaking hyphen is not a separator: «SD\u2011Negeri»", ["Kelas 5"], "SD\u2011Negeri", null],
        ["an ideographic space is not a separator: «SD\u3000Negeri»", ["Kelas 5"], "SD\u3000Negeri", null],
        ["K1-r5 closed list: U+2212 in the institution's name: «SD\u2212Negeri»", ["Kelas 5"], "SD\u2212Negeri", null],
        ["K1-r5 closed list: U+2011 in the institution's name beside the placement: «SD \u2011 Negeri»", ["Kelas 5"], "SD \u2011 Negeri", null],
        ["a zero-width space hides nothing: «SD\u200bNegeri»", ["Kelas 5"], "SD\u200bNegeri", null],
        ["«Admi» holds «mi» but not as a word", ["Kelas 5"], "Admi Sekolah", null],
        ["«SD Admi» carries the evidence by «SD» alone", ["Kelas 5"], "SD Admi", "SD"],
        ["«Sekolah Dasar» in lower case with an ASCII name", ["Kelas 5"], "sekolah dasar negeri 3", "SD"],
        ["an institution with no name", ["Kelas 5"], "  ", null],
        ["an institution name that was not read", ["Kelas 5"], null, null],
        ["an institution name over 120 characters", ["Kelas 5"], "SD " + "Sintetis ".repeat(14), null],
        ["not a list", null, LEMBAGA_SD, null],
        ["placements that throw", new Proxy(["Kelas 5"], { get() { throw new Error("x"); } }), LEMBAGA_SD, null],
      ];
      const jalan = (m: Modul) => kasus.filter(([, p, l, hasil]) => { let r: unknown; try { r = m.tahapBelajar(p as never, l as never); } catch { r = "THREW"; } return r !== hasil; }).map(([k]) => k);
      const nyata = jalan(NYATA);
      c.expect(nyata.length === 0, `cases read wrongly: ${nyata.join("; ")}`);
      if (nyata.length > 0) return c.verdict("");
      const src = baca(repoRoot);
      const plants: Array<[string, string, string]> = [
        ["SD on an error", "    return bukti ? \"SD\" : null;\n  } catch {\n    return null;\n  }", "    return bukti ? \"SD\" : null;\n  } catch {\n    return \"SD\";\n  }"],
        ["some placement, not every", "namaPenempatan.every((n) => tahapDariNama(n) !== null)", "namaPenempatan.some((n) => tahapDariNama(n) !== null)"],
        ["no affirmative evidence is needed", "return bukti ? \"SD\" : null;", "return \"SD\";"],
        ["the institution's stage word is ignored", " || adaKataBukanSD(normal(namaLembaga))) return null; // rule 2, rule 4", ") return null; // rule 2, rule 4"],
        ["evidence from one placement is enough", "namaPenempatan.every((n) => adaKataSD(n, KATA_SD_TINGKAT))", "namaPenempatan.some((n) => adaKataSD(n, KATA_SD_TINGKAT))"],
        ["no placement reads SD", "if (!Array.isArray(namaPenempatan) || namaPenempatan.length === 0) return null;", "if (!Array.isArray(namaPenempatan)) return null;"],
        ["the normalisation reads more dashes than the em and en dash", "s.replace(/[\\u2013\\u2014]/g, \"-\")", "s.replace(/[\\u2011\\u2013\\u2014]/g, \"-\")"],
        ["abbreviations count in any case", "asli[i] === asli[i]!.replace(/[a-z]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 32))", "true"],
        ["a non-ASCII institution name is read", " || !ASCII.test(normal(namaLembaga)) || adaKataBukanSD(normal(namaLembaga))", " || adaKataBukanSD(normal(namaLembaga))"],
        ["a word that only contains SD counts", "t.some((k, i) => kata.has(k) && (", "t.some((k, i) => [...kata].some((w) => k.includes(w)) && ("],
        ["madrasah forms are not stage words", "\"mts\", \"mtsn\", \"mtss\", ", ""],
        ["MAS is contrary in any case", "new Set([\"MA\", \"MAN\", \"MAS\"])", "new Set<string>([])"],
        ["the two words «Sekolah Dasar» are not read side by side", " || t.some((k, i) => k === \"sekolah\" && t[i + 1] === \"dasar\")", ""],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("«SD» only with affirmative evidence (an institution name that holds a primary word as a whole word, or every placement's Tingkat name holding SD, Sekolah Dasar or Ibtidaiyah), no contrary stage word in the institution's name or a placement, and every placement reading as a grade 1 to 6; Daisy's institution cases are rows of the table; no placement, a doubt, an unreadable or over-long name and a thrown error give null; ten plants (abbreviations counted in any case, SD on an error, some for every, no evidence needed, the institution's stage word, one placement's evidence, no placement, a word that only contains SD, the madrasah forms, «Sekolah Dasar» side by side) each turn the table red");
    },
  },
  {
    id: "K1-T03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type Baris = Record<string, unknown>;
      type Dunia = { memberships?: Baris[] | "galat" | "lempar"; nodes: Record<string, Baris>; lembaga?: Baris[] | "galat" | "galat-dengan-baris"; bacaan?: string[] };
      const palsu = (d: Dunia): PembacaTahap => ({
        from: (tabel: string) => ({
          select: (kolom: string) => ({
            is: async () => {
              (d.bacaan ??= []).push(`${tabel}.select(${kolom}).is`);
              if (tabel !== "memberships") throw new Error("only memberships are read unscoped, and only own open ones");
              if (d.memberships === "lempar") throw new Error("boom");
              return d.memberships === "galat" ? { data: null, error: new Error("e") } : { data: d.memberships ?? [], error: null };
            },
            in: async (k: string, nilai: string[]) => {
              (d.bacaan ??= []).push(`${tabel}.select(${kolom}).in(${k})`);
              if (tabel !== "org_nodes" || k !== "id") throw new Error("nodes are read by id");
              return { data: nilai.map((i) => d.nodes[i]).filter(Boolean) as Baris[], error: null };
            },
            eq: (k: string) => ({
              limit: async (n: number) => {
                (d.bacaan ??= []).push(`${tabel}.select(${kolom}).eq(${k}).limit(${n})`);
                if (tabel !== "institutions") throw new Error("only the institution's name is read by a filter");
                if (d.lembaga === "galat-dengan-baris") return { data: [{ name: LEMBAGA_SD }], error: new Error("e") };
                return d.lembaga === "galat" ? { data: null, error: new Error("e") } : { data: d.lembaga ?? [], error: null };
              },
            }),
          }),
        }),
      } as unknown as PembacaTahap);
      const I = "inst1";
      const P = "per1";
      const tk = (id: string, nama: string, inst = I, per: string | null = P): Baris => ({ id, kind: "COHORT", parent_id: I, name: nama, institution_id: inst, academic_period_id: per });
      const kl = (id: string, induk: string, inst = I, per: string | null = P): Baris => ({ id, kind: "CLASS", parent_id: induk, name: "5A", institution_id: inst, academic_period_id: per });
      const dasar = (): Dunia => ({ memberships: [{ node_id: "k1" }], nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5") }, lembaga: [{ name: LEMBAGA_SD }] });
      const kasus: Array<[string, () => Dunia, "SD" | null]> = [
        ["a Kelas under Kelas 5 in an SD institution", dasar, "SD"],
        ["placed directly on a Tingkat", () => ({ ...dasar(), memberships: [{ node_id: "t5" }] }), "SD"],
        ["two Kelas under 4 and 5", () => ({ ...dasar(), memberships: [{ node_id: "k1" }, { node_id: "k2" }], nodes: { k1: kl("k1", "t4"), k2: kl("k2", "t5"), t4: tk("t4", "Kelas 4"), t5: tk("t5", "Kelas 5") } }), "SD"],
        ["placements 6 and 7", () => ({ ...dasar(), memberships: [{ node_id: "k1" }, { node_id: "k2" }], nodes: { k1: kl("k1", "t6"), k2: kl("k2", "t7"), t6: tk("t6", "Kelas 6"), t7: tk("t7", "Kelas 7") } }), null],
        ["an institution without evidence", () => ({ ...dasar(), lembaga: [{ name: "Sekolah Cendekia" }] }), null],
        ["an institution without evidence, the Tingkat name says SD", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5 SD") }, lembaga: [{ name: "Sekolah Cendekia" }] }), "SD"],
        ["an SMP institution", () => ({ ...dasar(), lembaga: [{ name: "SMP Sintetis Rajawali" }] }), null],
        ["no open placement (a card account)", () => ({ ...dasar(), memberships: [] }), null],
        ["a Tingkat with no number", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Reguler") } }), null],
        ["a Kelas whose parent is not a Tingkat", () => ({ ...dasar(), nodes: { k1: kl("k1", "d1"), d1: { id: "d1", kind: "DEPARTMENT", name: "Kelas 5", institution_id: I, academic_period_id: P } } }), null],
        ["a Kelas whose parent cannot be read", () => ({ ...dasar(), nodes: { k1: kl("k1", "hilang") } }), null],
        ["a Kelas whose parent is in another institution", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5", "inst2") } }), null],
        ["nodes in two institutions", () => ({ ...dasar(), memberships: [{ node_id: "t5" }, { node_id: "u5" }], nodes: { t5: tk("t5", "Kelas 5"), u5: tk("u5", "Kelas 5", "inst2") } }), null],
        ["the learner's placements are in two periods", () => ({ ...dasar(), memberships: [{ node_id: "t5" }, { node_id: "t4" }], nodes: { t5: tk("t5", "Kelas 5"), t4: tk("t4", "Kelas 4", I, "lama") } }), null],
        ["a placement node with no period", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5", I, null), t5: tk("t5", "Kelas 5", I, null) } }), null],
        ["a parent Tingkat in another period than its Kelas", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5", I, "lama") } }), null],
        ["a membership whose node cannot be read", () => ({ ...dasar(), memberships: [{ node_id: "x" }] }), null],
        ["a membership with no node id", () => ({ ...dasar(), memberships: [{ node_id: null }] }), null],
        ["the memberships read fails", () => ({ ...dasar(), memberships: "galat" }), null],
        ["the memberships read throws", () => ({ ...dasar(), memberships: "lempar" }), null],
        ["the institution read fails", () => ({ ...dasar(), lembaga: "galat" }), null],
        ["the institution read fails but still returns a row", () => ({ ...dasar(), lembaga: "galat-dengan-baris" }), null],
        ["the institution read is empty", () => ({ ...dasar(), lembaga: [] }), null],
        ["the institution has no name", () => ({ ...dasar(), lembaga: [{ name: null }] }), null],
        ["a node of another kind", () => ({ ...dasar(), nodes: { k1: { id: "k1", kind: "INSTITUTION", name: "Kelas 5", institution_id: I, academic_period_id: P } } }), null],
      ];
      const jalan = async (m: Modul) => { const salah: string[] = []; for (const [k, buat, hasil] of kasus) { const r = await m.tahapPembelajar(palsu(buat())).catch(() => "THREW"); if (r !== hasil) salah.push(k); } return salah; };
      const nyata = await jalan(NYATA);
      c.expect(nyata.length === 0, `read wrongly: ${nyata.join("; ")}`);
      // the minimum reads, and only those: the learner's own open memberships, the nodes by id (and a Kelas's parent by id), the institution's name; no other Tingkat of the school
      const d = dasar();
      await tahapPembelajar(palsu(d));
      const bacaan = (d.bacaan ?? []).join(" | ");
      const diharapkan = [
        "memberships.select(node_id).is",
        "org_nodes.select(id, kind, parent_id, name, institution_id, academic_period_id).in(id)",
        "org_nodes.select(id, kind, parent_id, name, institution_id, academic_period_id).in(id)",
        "institutions.select(name).eq(id).limit(1)",
      ].join(" | ");
      c.expect(bacaan === diharapkan, `the reads were not the minimum: ${bacaan}`);
      c.expect(!/select\(\*\)|person|display_name|email/i.test(bacaan), "a read touched a column that is not a node's id, name, kind, parent or institution, or an institution's name");
      if (nyata.length > 0) return c.verdict("");
      const src = baca(repoRoot);
      c.expect(!/eq\("kind"|eq\("is_active"|eq\("institution_id"/.test(src), "the reader filters the school's nodes: no other Tingkat of the school may be read");
      const plants: Array<[string, string, string]> = [
        ["SD on an error", "    return tahapBelajar(penempatan, typeof nama === \"string\" ? nama : null);\n  } catch {\n    return null;\n  }", "    return tahapBelajar(penempatan, typeof nama === \"string\" ? nama : null);\n  } catch {\n    return \"SD\";\n  }"],
        ["nodes in two institutions are read as one", "return ids.size === 1 && typeof id === \"string\" ? id : null;", "return typeof id === \"string\" ? id : null;"],
        ["a parent in another institution is read", "baris.institution_id === lembaga && ", ""],
        ["a non-Tingkat parent is read by its name", "baris && baris.kind === \"COHORT\" && ", "baris && "],
        ["placements in two periods are read as one", "return ids.size === 1 && typeof id === \"string\" ? id : null;\n}\n\n/**\n * The learner's stage", "return typeof id === \"string\" ? id : null;\n}\n\n/**\n * The learner's stage"],
        ["a parent in another period is read", "baris.academic_period_id === periode && ", ""],
        ["the institution read error is ignored", "if (l.error || !l.data || l.data.length !== 1) return null;", "if (!l.data || l.data.length !== 1) return null;"],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = await jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the reader makes the minimum reads (own open memberships, the nodes by id and a Kelas's parent by id, the institution's name) and no other Tingkat of the school, and gives null for every failure or empty read, for nodes in two institutions, a parent that is not a Tingkat of the same institution, and an institution without affirmative evidence; seven plants (SD on an error, two institutions as one, a parent in another institution, a non-Tingkat parent, two periods as one, a parent in another period, an ignored institution read error) each turn the table red");
    },
  },
];
