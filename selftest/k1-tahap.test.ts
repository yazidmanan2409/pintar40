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
import { tahapDariNama, tahapBelajar, tahapPembelajar, BATAS_TINGKAT, type PembacaTahap } from "../src/lib/tahap-belajar";

type Modul = { tahapDariNama: typeof tahapDariNama; tahapBelajar: typeof tahapBelajar; tahapPembelajar: typeof tahapPembelajar; BATAS_TINGKAT: number };
const NYATA: Modul = { tahapDariNama, tahapBelajar, tahapPembelajar, BATAS_TINGKAT };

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
  ["Tk 4", 4], ["  Kelas   2  ", 2],
  // the Tingkat names measured on staging (Bob, 00:47Z): only «Kelas 5» is a grade
  ["Angkatan Guru 2026", null], ["Tingkat Beban B8", null], ["Tingkat Beban L1", null], ["Tingkat Uji Kinerja", null],
  // inherited object names are not roman numerals (Sharon, C1)
  ["constructor", null], ["__proto__", null], ["hasOwnProperty", null], ["toString", null], ["valueOf", null], ["Kelas constructor", null], ["Kelas 5 __proto__", null],
  // a school-year suffix is set aside first (the structure writes «Kelas 8 — TA 2026/2027»); one that is not a consecutive range is not a known suffix
  ["Kelas 4 — TA 2026/2027", 4], ["Kelas 4 TA 2026/2027", 4], ["Kelas 4 2026/2027", 4], ["4 - 2026/27", 4], ["Kelas VI — TA 2026/2027", 6], ["Kelas 8 — TA 2026/2027", null],
  ["Kelas 4 TA 2026", null], ["Kelas 4 — TA 2026/2029", null], ["Kelas 4 — TA 2026/28", null], ["Kelas 4 2026/2027 2027/2028", null], ["2026/2027", null], ["Kelas 4 — TA 2026 / 2027 x", null],
  // Sharon's closed set: ASCII digits and letters only; a Unicode digit or a look-alike is not read
  ["Kelas \uFF15", null], ["Kelas \u0665", null], ["Kelas \u2163", null], ["\u041Aelas 5", null], ["\u212Aelas 5", null], ["Kelas\u00a05", null],
  ["Kelas 5\u200b", null], ["Kelas \u0035\u0301", null],
  // a name over 40 characters is not read
  ["Kelas 5 " + "A ".repeat(18), null], ["1".repeat(41), null],
];
const JERUK = ["1".repeat(10_000), "Kelas ".repeat(2_000), "A-".repeat(5_000), "1-".repeat(5_000) + "x", " ".repeat(10_000) + "5", "((((".repeat(2_500), "IV".repeat(5_000)];
const TINGKAT_1_6 = ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6"];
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
        ["a look-alike letter is folded (the Kelvin sign)", "const kecil = (s: string) => s.replace(/[A-Z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 32));", "const kecil = (s: string) => s.toLowerCase();"],
        ["a non-breaking space splits a name", "nama.split(/[ \\t\\-–—_.,;:/()]+/)", "nama.split(/[\\s\\-–—_.,;:/()]+/)"],
        ["lower-case roman is read", "if (Object.hasOwn(ROMAWI, k)) { angka.push(ROMAWI[k]!); continue; }", "if (k.toUpperCase() in ROMAWI) { angka.push(ROMAWI[k.toUpperCase()]!); continue; }"],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("Daisy's table is read row by row (every SD shape reads, every refused shape does not) and the closed set refuses what it does not list, returning a digit and nothing of the name; eleven plants (a school-year suffix kept, a non-consecutive suffix set aside, roman VII as 6, a second numeral, no class letter, an unknown word allowed, a leading zero, no length cap, lower-case roman, a folded look-alike, a non-breaking space) each turn the table red");
    },
  },
  {
    id: "K1-T02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type K = [string, unknown, unknown, unknown, "SD" | null];
      const kasus: K[] = [
        ["one Kelas 5, a school of Tingkat 1 to 6", ["Kelas 5"], TINGKAT_1_6, LEMBAGA_SD, "SD"],
        ["two placements that agree", ["Kelas 4", "Tingkat 5"], TINGKAT_1_6, LEMBAGA_SD, "SD"],
        ["roman Tingkat names 1 to 6", ["Kelas IV"], ["I", "II", "III", "IV", "V", "VI"], "SD Negeri 1", "SD"],
        ["the school also has a Tingkat that is no grade and makes no claim to be one (ignored)", ["Kelas 5"], [...TINGKAT_1_6, "Kelompok Bermain"], LEMBAGA_SD, "SD"],
        // Daisy's rule 3 cases (00:58Z)
        ["a school with only «Kelas 5»", ["Kelas 5"], ["Kelas 5"], LEMBAGA_SD, "SD"],
        ["«Kelas 5» and «Angkatan Guru 2026»", ["Kelas 5"], ["Kelas 5", "Angkatan Guru 2026"], LEMBAGA_SD, "SD"],
        ["the Tingkat of staging as measured", ["Kelas 5"], ["Kelas 5", "Angkatan Guru 2026", "Tingkat Beban B8", "Tingkat Beban L1", "Tingkat Uji Kinerja"], LEMBAGA_SD, "SD"],
        ["«Kelas 1» to «Kelas 3» only", ["Kelas 2"], ["Kelas 1", "Kelas 2", "Kelas 3"], LEMBAGA_SD, null],
        ["«Kelas 5» and «Kelas 7»", ["Kelas 5"], ["Kelas 5", "Kelas 7"], LEMBAGA_SD, null],
        ["an SMP institution with «Kelas 5»", ["Kelas 5"], ["Kelas 5"], "SMP Sintetis Rajawali", null],
        ["a school whose highest is 4", ["Kelas 2"], ["Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4"], LEMBAGA_SD, "SD"],
        ["a school Tingkat «Kelas 7 Pagi»", ["Kelas 5"], [...TINGKAT_1_6, "Kelas 7 Pagi"], LEMBAGA_SD, null],
        ["a school Tingkat «Grade 7 Honors»", ["Kelas 5"], [...TINGKAT_1_6, "Grade 7 Honors"], LEMBAGA_SD, null],
        ["a school Tingkat «Pra-Kelas» (no grade-like token: ignored; Sharon to confirm)", ["Kelas 5"], [...TINGKAT_1_6, "Pra-Kelas"], LEMBAGA_SD, "SD"],
        ["a school Tingkat «Kelas VII Pagi» (a roman claim)", ["Kelas 5"], [...TINGKAT_1_6, "Kelas VII Pagi"], LEMBAGA_SD, null],
        ["a school Tingkat «7 Pagi» (a bare claim)", ["Kelas 5"], [...TINGKAT_1_6, "7 Pagi"], LEMBAGA_SD, null],
        ["a school Tingkat «constructor» (an inherited name, no claim: ignored)", ["Kelas 5"], [...TINGKAT_1_6, "constructor"], LEMBAGA_SD, "SD"],
        ["a school Tingkat «__proto__» (ignored)", ["Kelas 5"], [...TINGKAT_1_6, "__proto__"], LEMBAGA_SD, "SD"],
        ["a school Tingkat «hasOwnProperty» (ignored)", ["Kelas 5"], [...TINGKAT_1_6, "hasOwnProperty"], LEMBAGA_SD, "SD"],
        ["the school's Tingkat carry the year as the structure writes it", ["Kelas 4 — 2026/27"], TINGKAT_1_6.map((n) => `${n} — 2026/27`), LEMBAGA_SD, "SD"],
        ["one SD and one non-SD placement (safeguard: every placement)", ["Kelas 5", "Kelas 7"], TINGKAT_1_6, LEMBAGA_SD, null],
        ["one SD and one placement that does not read", ["Kelas 5", "Kelas Ceria"], TINGKAT_1_6, LEMBAGA_SD, null],
        ["a placement named with a stage word", ["Kelas 2 SMP"], TINGKAT_1_6, LEMBAGA_SD, null],
        ["an SMP institution with a Kelas 2 and Tingkat 1 to 3", ["Kelas 2"], ["Kelas 1", "Kelas 2", "Kelas 3"], "SMP Sintetis Rajawali", null],
        ["an SMP institution whose structure is Tingkat 1 to 6 (safeguard: the institution's name)", ["Kelas 2"], TINGKAT_1_6, "SMP Sintetis Rajawali", null],
        ["a school of Tingkat 1 to 3 only (safeguard: a Tingkat 6)", ["Kelas 2"], ["Kelas 1", "Kelas 2", "Kelas 3"], LEMBAGA_SD, null],
        ["a school that numbers 1 to 3 and a Tingkat Beban", ["Kelas 2"], ["Kelas 1", "Kelas 2", "Kelas 3", "Tingkat Beban L1"], LEMBAGA_SD, null],
        ["a school with a Tingkat above 6 (safeguard: none above 6)", ["Kelas 5"], [...TINGKAT_1_6, "Kelas 7"], LEMBAGA_SD, null],
        ["a school with a Tingkat 10", ["Kelas 5"], [...TINGKAT_1_6, "10"], LEMBAGA_SD, null],
        ["a school with a Tingkat «Kelas X» (roman 10)", ["Kelas 5"], [...TINGKAT_1_6, "Kelas X"], LEMBAGA_SD, null],
        ["a school with a Tingkat carrying a stage word", ["Kelas 5"], [...TINGKAT_1_6, "Kelas 7 SMP"], LEMBAGA_SD, null],
        ["an institution named with a stage word in a madrasah form", ["Kelas 5"], TINGKAT_1_6, "MTsN 2 Sintetis", null],
        ["an institution with no name", ["Kelas 5"], TINGKAT_1_6, "  ", null],
        ["an institution name that was not read", ["Kelas 5"], TINGKAT_1_6, null, null],
        ["no placement (a card account)", [], TINGKAT_1_6, LEMBAGA_SD, null],
        ["no Tingkat of the school read", ["Kelas 5"], [], LEMBAGA_SD, null],
        ["not a list", null, TINGKAT_1_6, LEMBAGA_SD, null],
        ["placements that throw", new Proxy(["Kelas 5"], { get() { throw new Error("x"); } }), TINGKAT_1_6, LEMBAGA_SD, null],
        ["a Tingkat of the school with a name over 40 characters", ["Kelas 5"], [...TINGKAT_1_6, "Kelas 6" + " ".repeat(40)], LEMBAGA_SD, null],
        ["an institution name over 120 characters", ["Kelas 5"], TINGKAT_1_6, "SD " + "Sintetis ".repeat(14), null],
        ["the school's Tingkat that throw", ["Kelas 5"], new Proxy(TINGKAT_1_6, { get() { throw new Error("x"); } }), LEMBAGA_SD, null],
      ];
      const jalan = (m: Modul) => kasus.filter(([, p, t, l, hasil]) => { let r: unknown; try { r = m.tahapBelajar(p as never, t as never, l as never); } catch { r = "THREW"; } return r !== hasil; }).map(([k]) => k);
      const nyata = jalan(NYATA);
      c.expect(nyata.length === 0, `cases read wrongly: ${nyata.join("; ")}`);
      if (nyata.length > 0) return c.verdict("");
      const src = baca(repoRoot);
      const plants: Array<[string, string, string]> = [
        ["SD on an error", "    return \"SD\";\n  } catch {\n    return null;\n  }\n}\n\ntype Baris", "    return \"SD\";\n  } catch {\n    return \"SD\";\n  }\n}\n\ntype Baris"],
        ["some placement, not every", "namaPenempatan.every((n)", "namaPenempatan.some((n)"],
        ["the none-above-6 rule is ignored", "if (!(tertinggi >= 4 && tertinggi <= 6)) return null;", "if (!(tertinggi >= 4)) return null;"],
        ["a highest Tingkat under 4 is read", "if (!(tertinggi >= 4 && tertinggi <= 6)) return null;", "if (!(tertinggi <= 6)) return null;"],
        ["the institution's stage word is ignored", " || adaKataBukanSD(namaLembaga)) return null; // rule 4", ") return null; // rule 4"],
        ["no placement reads SD", "if (!Array.isArray(namaPenempatan) || namaPenempatan.length === 0) return null;", "if (!Array.isArray(namaPenempatan)) return null;"],
        ["a long institution name is read", "namaLembaga.length > 120 || ", ""],
        ["a Tingkat that claims to be a grade but does not read is ignored", "      else if (mengakuTingkat(n as string)) return null;\n", ""],
        ["inherited object names read as roman numerals", "if (Object.hasOwn(ROMAWI, k)) {", "if (k in ROMAWI) {"],
        ["madrasah forms are not stage words", "\"mts\", \"mtsn\", \"mtss\",", ""],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("«SD» only when every placement reads 1 to 6, among the school's Tingkat the highest is 4, 5 or 6 and none reads above 6, no stage word is in a placement, a Tingkat of the school or the institution's name, and every read was made; no placement, an unreadable name or a thrown error give null; ten plants (SD on error, some for every, the none-above-6 rule, the need for a 6, the institution's stage word, an empty placement list, a Tingkat that claims to be a grade and is ignored, a highest under 4, inherited names read as numerals, the madrasah forms, a long institution name) each turn the table red");
    },
  },
  {
    id: "K1-T03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type Baris = Record<string, unknown>;
      type Dunia = {
        memberships?: Baris[] | "galat" | "lempar"; nodes: Record<string, Baris>; tingkat?: Baris[] | "galat" | "kosong";
        lembaga?: Baris[] | "galat"; bacaan?: string[];
      };
      const palsu = (d: Dunia): PembacaTahap => {
        const catat = (s: string) => (d.bacaan ??= []).push(s);
        return {
          from: (tabel: string) => ({
            select: (kolom: string) => {
              const isi = (): Baris[] => [];
              void isi;
              return {
                is: async () => {
                  catat(`${tabel}.select(${kolom}).is`);
                  if (tabel !== "memberships") throw new Error("only memberships are read unscoped, and only own open ones");
                  if (d.memberships === "lempar") throw new Error("boom");
                  return d.memberships === "galat" ? { data: null, error: new Error("e") } : { data: d.memberships ?? [], error: null };
                },
                in: async (k: string, nilai: string[]) => {
                  catat(`${tabel}.select(${kolom}).in(${k})`);
                  if (tabel !== "org_nodes" || k !== "id") throw new Error("nodes are read by id");
                  return { data: nilai.map((i) => d.nodes[i]).filter(Boolean) as Baris[], error: null };
                },
                eq: (k1: string, v1: string | boolean) => {
                  const rantai: Array<[string, string | boolean]> = [[k1, v1]];
                  const akhir = {
                    limit: async (n: number) => {
                      catat(`${tabel}.select(${kolom}).eq(${rantai.map((r) => r[0]).join(",")}).limit(${n})`);
                      if (tabel === "org_nodes") {
                        if (d.tingkat === "galat") return { data: null, error: new Error("e") };
                        if (d.tingkat === "kosong") return { data: [], error: null };
                        const baris = (d.tingkat ?? []).filter((r) => rantai.every(([k, v]) => !(k in r) || r[k] === v));
                        return { data: baris.slice(0, n), error: null };
                      }
                      if (tabel === "institutions") return d.lembaga === "galat" ? { data: null, error: new Error("e") } : { data: d.lembaga ?? [], error: null };
                      throw new Error("unexpected read");
                    },
                  };
                  const lagi = (k: string, v: string | boolean) => { rantai.push([k, v]); return { ...akhir, eq: lagi } as never; };
                  return { ...akhir, eq: lagi } as never;
                },
              };
            },
          }),
        } as unknown as PembacaTahap;
      };
      const I = "inst1";
      const P = "per1";
      const tk = (id: string, nama: string, inst = I, per = P): Baris => ({ id, kind: "COHORT", parent_id: I, name: nama, institution_id: inst, academic_period_id: per });
      const kl = (id: string, induk: string, inst = I, per = P): Baris => ({ id, kind: "CLASS", parent_id: induk, name: "5A", institution_id: inst, academic_period_id: per });
      const baris = (id: string, nama: string, per = P): Baris => ({ id, name: nama, kind: "COHORT", institution_id: I, is_active: true, academic_period_id: per });
      const sekolahSD: Baris[] = TINGKAT_1_6.map((n, i) => baris(`t${i + 1}`, n));
      const sd: Baris[] = [{ name: LEMBAGA_SD }];
      const dasar = (): Dunia => ({ memberships: [{ node_id: "k1" }], nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5") }, tingkat: sekolahSD, lembaga: sd });
      const kasus: Array<[string, () => Dunia, "SD" | null]> = [
        ["a Kelas under Kelas 5 in a school of 1 to 6", dasar, "SD"],
        ["placed directly on a Tingkat", () => ({ ...dasar(), memberships: [{ node_id: "t5" }] }), "SD"],
        ["two Kelas under 4 and 5", () => ({ ...dasar(), memberships: [{ node_id: "k1" }, { node_id: "k2" }], nodes: { k1: kl("k1", "t4"), k2: kl("k2", "t5"), t4: tk("t4", "Kelas 4"), t5: tk("t5", "Kelas 5") } }), "SD"],
        ["placements 6 and 7", () => ({ ...dasar(), memberships: [{ node_id: "k1" }, { node_id: "k2" }], nodes: { k1: kl("k1", "t6"), k2: kl("k2", "t7"), t6: tk("t6", "Kelas 6"), t7: tk("t7", "Kelas 7") } }), null],
        ["a school of Tingkat 1 to 3", () => ({ ...dasar(), tingkat: sekolahSD.slice(0, 3) }), null],
        ["a school with a Kelas 7", () => ({ ...dasar(), tingkat: [...sekolahSD, baris("t7", "Kelas 7")] }), null],
        ["an SMP institution", () => ({ ...dasar(), lembaga: [{ name: "SMP Sintetis Rajawali" }] }), null],
        ["no open placement (a card account)", () => ({ ...dasar(), memberships: [] }), null],
        ["a Tingkat with no number", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Reguler") } }), null],
        ["a Kelas whose parent is not a Tingkat", () => ({ ...dasar(), nodes: { k1: kl("k1", "d1"), d1: { id: "d1", kind: "DEPARTMENT", name: "Kelas 5", institution_id: I, academic_period_id: P } } }), null],
        ["a Kelas whose parent cannot be read", () => ({ ...dasar(), nodes: { k1: kl("k1", "hilang") } }), null],
        ["a Kelas whose parent is in another institution", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5", "inst2") } }), null],
        ["nodes in two institutions", () => ({ ...dasar(), memberships: [{ node_id: "t5" }, { node_id: "u5" }], nodes: { t5: tk("t5", "Kelas 5"), u5: tk("u5", "Kelas 5", "inst2") } }), null],
        ["a membership whose node cannot be read", () => ({ ...dasar(), memberships: [{ node_id: "x" }] }), null],
        ["a membership with no node id", () => ({ ...dasar(), memberships: [{ node_id: null }] }), null],
        ["the memberships read fails", () => ({ ...dasar(), memberships: "galat" }), null],
        ["the memberships read throws", () => ({ ...dasar(), memberships: "lempar" }), null],
        ["the Tingkat read fails", () => ({ ...dasar(), tingkat: "galat" }), null],
        ["the Tingkat read is empty", () => ({ ...dasar(), tingkat: "kosong" }), null],
        ["a Tingkat of the school has no name", () => ({ ...dasar(), tingkat: [...sekolahSD, { id: "t0", kind: "COHORT", institution_id: I, is_active: true, academic_period_id: P }] }), null],
        ["more Tingkat nodes than the cap", () => ({ ...dasar(), tingkat: Array.from({ length: BATAS_TINGKAT + 1 }, (_, i) => baris(`n${i}`, TINGKAT_1_6[i % 6]!)) }), null],
        ["exactly the cap, all valid", () => ({ ...dasar(), tingkat: Array.from({ length: BATAS_TINGKAT }, (_, i) => baris(`n${i}`, TINGKAT_1_6[i % 6]!)) }), "SD"],
        ["Tingkat 4 to 6 exist only in an old period (the current period holds 1 to 3)", () => ({ ...dasar(), tingkat: [...TINGKAT_1_6.slice(0, 3).map((n, i) => baris(`c${i}`, n)), ...TINGKAT_1_6.slice(3).map((n, i) => baris(`o${i}`, n, "lama"))] }), null],
        ["the learner's placements are in two periods", () => ({ ...dasar(), memberships: [{ node_id: "t5" }, { node_id: "t4" }], nodes: { t5: tk("t5", "Kelas 5"), t4: tk("t4", "Kelas 4", I, "lama") } }), null],
        ["a placement node with no period", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5", I, null as never), t5: tk("t5", "Kelas 5", I, null as never) } }), null],
        ["a parent Tingkat in another period than its Kelas", () => ({ ...dasar(), nodes: { k1: kl("k1", "t5"), t5: tk("t5", "Kelas 5", I, "lama") } }), null],
        ["the institution read fails", () => ({ ...dasar(), lembaga: "galat" }), null],
        ["the institution read is empty", () => ({ ...dasar(), lembaga: [] }), null],
        ["the institution has no name", () => ({ ...dasar(), lembaga: [{ name: null }] }), null],
      ];
      const jalan = async (m: Modul) => { const salah: string[] = []; for (const [k, buat, hasil] of kasus) { const r = await m.tahapPembelajar(palsu(buat())).catch(() => "THREW"); if (r !== hasil) salah.push(k); } return salah; };
      const nyata = await jalan(NYATA);
      c.expect(nyata.length === 0, `read wrongly: ${nyata.join("; ")}`);
      // the minimum reads, and only those: the learner's own open memberships, the nodes by id, one institution's Tingkat (id, name, kind), its name
      const d = dasar();
      await tahapPembelajar(palsu(d));
      const bacaan = (d.bacaan ?? []).join(" | ");
      const diharapkan = [
        "memberships.select(node_id).is",
        "org_nodes.select(id, kind, parent_id, name, institution_id, academic_period_id).in(id)",
        "org_nodes.select(id, kind, parent_id, name, institution_id, academic_period_id).in(id)",
        `org_nodes.select(id, name, kind).eq(institution_id,kind,is_active,academic_period_id).limit(${BATAS_TINGKAT + 1})`,
        "institutions.select(name).eq(id).limit(1)",
      ].join(" | ");
      c.expect(bacaan === diharapkan, `the reads were not the minimum: ${bacaan}`);
      c.expect(!/select\(\*\)|person|display_name|email/i.test(bacaan), "a read touched a column that is not a node's id, name, kind, parent or institution, or an institution's name");
      if (nyata.length > 0) return c.verdict("");
      const src = baca(repoRoot);
      const plants: Array<[string, string, string]> = [
        ["SD on an error", "    return tahapBelajar(penempatan, namaTingkat, typeof nama === \"string\" ? nama : null);\n  } catch {\n    return null;\n  }", "    return tahapBelajar(penempatan, namaTingkat, typeof nama === \"string\" ? nama : null);\n  } catch {\n    return \"SD\";\n  }"],
        ["nodes in two institutions are read as one", "return ids.size === 1 && typeof id === \"string\" ? id : null;", "return typeof id === \"string\" ? id : null;"],
        ["a parent in another institution is read", "baris.institution_id === lembaga && ", ""],
        ["the cap is not applied", " || t.data.length > BATAS_TINGKAT) return null;", ") return null;"],
        ["every period is read, not the current one", ".eq(\"is_active\", true).eq(\"academic_period_id\", periode)", ".eq(\"is_active\", true)"],
        ["placements in two periods are read as one", "return ids.size === 1 && typeof id === \"string\" ? id : null;\n}\n\n/**\n * The learner's stage", "return typeof id === \"string\" ? id : null;\n}\n\n/**\n * The learner's stage"],
        ["a parent in another period is read", "baris.academic_period_id === periode && ", ""],
        ["a non-Tingkat parent is read by its name", "baris && baris.kind === \"COHORT\" && ", "baris && "],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = await jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the reader makes the minimum reads (own open memberships, the nodes by id, one institution's Tingkat by id, name and kind, the institution's name) and gives null for every failure or empty read, for nodes in two institutions, a parent that is not a Tingkat of the same institution and more Tingkat nodes than the cap; eight plants (SD on an error, two institutions as one, a foreign parent, no cap, every period, two periods as one, a parent in another period, a non-Tingkat parent) each turn the table red");
    },
  },
];
