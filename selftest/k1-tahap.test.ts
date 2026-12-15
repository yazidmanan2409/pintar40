/**
 * AR-79 · K1 · THE LEARNER'S STAGE (src/lib/tahap-belajar.ts): «SD» only when every open placement is a Tingkat numbered 1 to 6 by a closed set of
 * name shapes; anything else is null, which every caller reads as «Anda». Sharon's conditions (K1-STEP0-RULINGS-548bddfa) and Bob's rule (15 Dec 00:07Z).
 *
 *   K1-T01  tahapDariNama executes over a table: one case per shape it reads and per shape it refuses; it returns a digit and nothing of the name
 *   K1-T02  tahapBelajar executes: no placement, one, two that agree, two that differ in number, one that does not read, a non-list; never throws
 *   K1-T03  the reader (tahapPembelajar) executes against a stand-in for the client: own open memberships, nodes fetched by those ids only, a Kelas read
 *           through its parent, and every failure (an error, a missing node, a non-Tingkat parent, a thrown error) ends in null; and its source holds no
 *           unscoped read of the school's nodes
 *
 * Each has plants: the function's source with one rule broken, compiled and run, which must turn the table red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";
import { tahapDariNama, tahapBelajar, tahapPembelajar, type PembacaTahap } from "../src/lib/tahap-belajar";

type Modul = { tahapDariNama: typeof tahapDariNama; tahapBelajar: typeof tahapBelajar; tahapPembelajar: typeof tahapPembelajar };

/** compile a (planted) copy of the source and run it as a module */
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

/** name → number, or null: every shape read and every shape refused (Bob's closed set) */
const NAMA: Array<[string | null | undefined, number | null]> = [
  ["Kelas 5", 5], ["kelas 1", 1], ["KELAS 6", 6], ["Tingkat 5", 5], ["Tingkat 3", 3], ["Grade 4", 4], ["Class 2", 2], ["Level 6", 6], ["5", 5], ["  4  ", 4],
  ["Tingkat 5 — 2026/27", 5], ["Tingkat 5 - TA 2026/2027", 5], ["5 2026/2027", 5], ["Kelas 3 – 2026/27", 3],
  ["Kelas 5A", null], ["Kelas A", null], ["Kelas V", null], ["Kelas 10", null], ["Kelas 07", null], ["Kelas 0", null], ["Kelas 7", null], ["7", null],
  ["Kelas 5 dan 6", null], ["5-6", null], ["Kelas -5", null], ["Kelas +5", null], ["Kelas 5.0", null], ["Kelas 52026/27", null], ["Kelas lima", null],
  ["Pelatihan guru", null], ["", null], ["   ", null], [null, null], [undefined, null], ["Kelas" + " ".repeat(70) + "5", null], ["Kelas 5; drop table", null],
];

export const k1TahapTests: SelfTest[] = [
  {
    id: "K1-T01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const jalan = (m: Modul) => NAMA.filter(([n, hasil]) => m.tahapDariNama(n) !== hasil).map(([n]) => JSON.stringify(n));
      c.expect(jalan({ tahapDariNama, tahapBelajar, tahapPembelajar }).length === 0, `names read wrongly: ${jalan({ tahapDariNama, tahapBelajar, tahapPembelajar }).join(", ")}`);
      c.expect(NAMA.every(([n]) => { const r = tahapDariNama(n); return r === null || (Number.isInteger(r) && r >= 1 && r <= 6); }), "the result is a digit 1 to 6 or null, nothing of the name");
      const src = baca(repoRoot);
      const plants: Array<[string, string, string]> = [
        ["a wider digit class reads «Kelas 10» as a Tingkat", "([1-6])(?:(?:", "(\\d+)(?:(?:"],
        ["a name with a letter after the digit is read", "\\d{2,4})?$/i", "\\d{2,4})?\\w*$/i"],
        ["the year needs no separator", "(?:(?:\\s*[—–-]\\s*|\\s+)(?:TA", "(?:(?:\\s*[—–-]?\\s*)(?:TA"],
        ["0 is a Tingkat", "([1-6])(?:(?:", "([0-6])(?:(?:"],
        ["a name of any length is read", "nama.length > 60", "nama.length > 6000"],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the closed set of name shapes reads exactly the Tingkat names 1 to 6 (with an optional year range) and refuses everything else, returning a digit and nothing of the name; five plants (a wider digit class, a letter after the digit, a year with no separator, 0, no length cap) each turn the table red");
    },
  },
  {
    id: "K1-T02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus: Array<[unknown, "SD" | null, string]> = [
        [[], null, "no placement"], [["Kelas 5"], "SD", "one placement"], [["Kelas 4", "Tingkat 5"], "SD", "two that agree on SD"], [["Kelas 4", "Kelas 4"], "SD", "the same twice"],
        [["Kelas 6", "Kelas 7"], null, "6 and 7 disagree"], [["Kelas 5", "Kelas A"], null, "one does not read"], [["Kelas 5", null], null, "one is null"], [["Kelas 7"], null, "7"],
        [null, null, "not a list"], [undefined, null, "undefined"], ["Kelas 5", null, "a string, not a list"], [new Proxy(["Kelas 5"], { get() { throw new Error("x"); } }), null, "a list whose read throws"],
      ];
      const jalan = (m: Modul) => kasus.filter(([masuk, hasil]) => { let r: unknown; try { r = m.tahapBelajar(masuk as never); } catch { r = "THREW"; } return r !== hasil; }).map(([, , k]) => k);
      c.expect(jalan({ tahapDariNama, tahapBelajar, tahapPembelajar }).length === 0, `cases read wrongly: ${jalan({ tahapDariNama, tahapBelajar, tahapPembelajar }).join(", ")}`);
      const src = baca(repoRoot);
      const plants: Array<[string, string, string]> = [
        ["SD on an error", "  } catch {\n    return null;\n  }\n}\n\ntype Baris", "  } catch {\n    return \"SD\";\n  }\n}\n\ntype Baris"],
        ["SD when any name reads, not every", "namaTingkat.every((n)", "namaTingkat.some((n)"],
        ["SD for no placement", "namaTingkat.length === 0) return null;", "namaTingkat.length === 0) return \"SD\";"],
      ];
      for (const [kata, dari, ke] of plants) c.expect(jalan(muat(tanam(src, dari, ke))).length > 0, `plant not caught: ${kata}`);
      return c.verdict("«SD» only for a non-empty list in which every name reads; no placement, a disagreement, a name that does not read, a non-list and a list whose read throws all give null and none throws; three plants (SD on error, some instead of every, SD for no placement) each turn the table red");
    },
  },
  {
    id: "K1-T03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type Dunia = { memberships?: Baris[] | "galat" | "lempar" | "galat-dengan-baris"; nodes: Record<string, Baris>; bacaanNode?: string[][] };
      type Baris = Record<string, unknown>;
      const palsu = (d: Dunia): PembacaTahap => ({
        from: (tabel: string) => ({
          select: () => ({
            is: async () => {
              if (tabel !== "memberships") throw new Error("only memberships are read unscoped, and only own open ones");
              if (d.memberships === "lempar") throw new Error("boom");
              if (d.memberships === "galat-dengan-baris") return { data: [{ node_id: "t5" }], error: new Error("e") };
              return d.memberships === "galat" ? { data: null, error: new Error("e") } : { data: d.memberships ?? [], error: null };
            },
            in: async (kolom: string, nilai: string[]) => {
              if (tabel !== "org_nodes" || kolom !== "id") throw new Error("nodes are read by id");
              (d.bacaanNode ??= []).push(nilai);
              return { data: nilai.map((i) => d.nodes[i]).filter(Boolean), error: null };
            },
          }),
        }),
      });
      const tingkat = (id: string, nama: string): Baris => ({ id, kind: "COHORT", parent_id: "sekolah", name: nama });
      const kelas = (id: string, induk: string, nama = "5A"): Baris => ({ id, kind: "CLASS", parent_id: induk, name: nama });
      const kasus: Array<[string, Dunia, "SD" | null]> = [
        ["one Kelas under Tingkat 5", { memberships: [{ node_id: "k1" }], nodes: { k1: kelas("k1", "t5"), t5: tingkat("t5", "Tingkat 5") } }, "SD"],
        ["placed directly on a Tingkat 3", { memberships: [{ node_id: "t3" }], nodes: { t3: tingkat("t3", "Kelas 3") } }, "SD"],
        ["two Kelas under 4 and 5", { memberships: [{ node_id: "k1" }, { node_id: "k2" }], nodes: { k1: kelas("k1", "t4"), k2: kelas("k2", "t5"), t4: tingkat("t4", "Kelas 4"), t5: tingkat("t5", "Kelas 5") } }, "SD"],
        ["two Kelas under 6 and 7", { memberships: [{ node_id: "k1" }, { node_id: "k2" }], nodes: { k1: kelas("k1", "t6"), k2: kelas("k2", "t7"), t6: tingkat("t6", "Kelas 6"), t7: tingkat("t7", "Kelas 7") } }, null],
        ["no open placement", { memberships: [], nodes: {} }, null],
        ["a Tingkat with no number", { memberships: [{ node_id: "t1" }], nodes: { t1: tingkat("t1", "Reguler") } }, null],
        ["a Kelas whose parent is not a Tingkat", { memberships: [{ node_id: "k1" }], nodes: { k1: kelas("k1", "d1"), d1: { id: "d1", kind: "DEPARTMENT", name: "Kelas 5" } } }, null],
        ["a Kelas whose parent cannot be read", { memberships: [{ node_id: "k1" }], nodes: { k1: kelas("k1", "hilang") } }, null],
        ["a membership whose node cannot be read", { memberships: [{ node_id: "x" }], nodes: {} }, null],
        ["a membership with no node id", { memberships: [{ node_id: null }], nodes: {} }, null],
        ["the memberships read fails", { memberships: "galat", nodes: {} }, null],
        ["the memberships read fails but still returns a row", { memberships: "galat-dengan-baris", nodes: { t5: tingkat("t5", "Kelas 5") } }, null],
        ["the memberships read throws", { memberships: "lempar", nodes: {} }, null],
        ["a node of another kind", { memberships: [{ node_id: "i1" }], nodes: { i1: { id: "i1", kind: "INSTITUTION", name: "Kelas 5" } } }, null],
      ];
      const jalan = async (m: Modul) => { const salah: string[] = []; for (const [k, d, hasil] of kasus) { const r = await m.tahapPembelajar(palsu({ ...d, bacaanNode: [] })).catch(() => "THREW"); if (r !== hasil) salah.push(k); } return salah; };
      const nyata = await jalan({ tahapDariNama, tahapBelajar, tahapPembelajar });
      c.expect(nyata.length === 0, `read wrongly: ${nyata.join("; ")}`);
      // the nodes are fetched by the ids of the learner's own memberships, never by listing: read the ids given, for the first case
      const d: Dunia = { memberships: [{ node_id: "k1" }], nodes: { k1: kelas("k1", "t5"), t5: tingkat("t5", "Tingkat 5"), lain: tingkat("lain", "Kelas 9") } };
      await tahapPembelajar(palsu(d));
      c.expect(JSON.stringify(d.bacaanNode) === '[["k1"],["t5"]]', `nodes were fetched by other ids than the membership's and its parent's: ${JSON.stringify(d.bacaanNode)}`);
      const src = baca(repoRoot);
      c.expect((src.match(/from\("org_nodes"\)/g) ?? []).length === (src.match(/from\("org_nodes"\)\.select\("[^"]*"\)\.in\(/g) ?? []).length, "an org_nodes read is not scoped by `.in(` ids");
      const plants: Array<[string, string, string]> = [
        ["SD on an error", "    return tahapBelajar(nama);\n  } catch {\n    return null;\n  }", "    return tahapBelajar(nama);\n  } catch {\n    return \"SD\";\n  }"],
        ["a non-Tingkat parent is read by its name", "baris.kind === \"COHORT\" && typeof", "typeof"],
        ["a membership read error is ignored", "if (m.error || !m.data || m.data.length === 0) return null;", "if (!m.data || m.data.length === 0) return null;"],
      ];
      for (const [kata, dari, ke] of plants) {
        const rusak = await jalan(muat(tanam(src, dari, ke)));
        c.expect(rusak.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the reader reads the learner's own open memberships, fetches the nodes by those ids and a Kelas's parent by its id, and gives null for every failure (an error, a thrown error, a missing node or parent, a parent that is not a Tingkat, a node of another kind); four plants each turn the table red");
    },
  },
];
