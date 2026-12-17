/**
 * AR-79 · THE GUARD UNIT (spec docs/post-4.1/GUARD-UNIT-SPEC.md on claude/guard-unit-spec; Sharon's conditions). A check that can quietly stop checking is closed by a guard that fails loudly and is itself proved red first.
 *
 *   GU-I01  (Part D) scripts/guard/rules.mjs refuses a platform session, trigger, environment, pool or agent identifier (the closed prefixes session, cse, trig, env, ccpool, agent, an underscore and a tail that
 *           begins with a digit and has at least nineteen more letters or digits) anywhere in the tree: one case per prefix, in plain text, a code block, a table cell, JSON, a comment and quotes; the controls
 *           that must stay clean (a snake_case name with a word tail, a short tail, a tail that begins with a letter however long, a UUID, a bare hash, a digits-only run id, a prefix that is the end of a longer name); a
 *           line break at the underscore is NOT caught (a known limit, said by the test); the tree has none (the count is quoted); and this file itself passes the rule (its identifiers are built at run time from parts).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Checks, type SelfTest } from "./lib";

type Temuan = { aturan: string; kelas: string; path: string; sidik: string };
type Modul = {
  pindaiBerkas: (path: string, buf: Buffer, izin: unknown) => Temuan[];
  putuskan: (t: Temuan[], izin: unknown) => { ditolak: Temuan[]; diizinkan: number; f4: string[] };
  pindaiRepo: (root: string, mode: string) => { ditolak: Temuan[]; diizinkan: number; f4: string[] };
  muatIzin: () => { nilai_sidik: unknown[]; berkas_kerja_terdaftar: unknown[] };
};
const modul = (root: string) => import(pathToFileURL(join(root, "scripts/guard/sensitive-scan.mjs")).href) as Promise<Modul>;

/** the closed prefixes of the rule (Sharon's constant), one test per prefix */
export const AWALAN = ["session", "cse", "trig", "env", "ccpool", "agent"] as const;
const IDENTIFIER_RULE = "pengenal-platform";
/** a synthetic tail: begins with a digit, twenty-four letters and digits, no underscore; built at run time */
const ekor = (n = 24) => `7${"Ab3Cd5Ef7Gh9Jk2Lm4Np6Qr8St".repeat(2).slice(0, n - 1)}`;
const id = (awalan: string, e = ekor()) => [awalan, e].join("_");

export const guardUnitTests: SelfTest[] = [
  {
    id: "GU-I01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await modul(repoRoot);
      const izin = { ...m.muatIzin(), nilai_sidik: [] };
      const kena = (path: string, teks: string) => m.putuskan(m.pindaiBerkas(path, Buffer.from(teks), izin), izin).ditolak.filter((t) => t.aturan === IDENTIFIER_RULE);
      for (const a of AWALAN) {
        const x = id(a);
        const bentuk: Array<[string, string, string]> = [
          ["plain text", "docs/a.md", `the owner session is ${x} today`],
          ["a code block", "docs/b.md", "```\n" + x + "\n```"],
          ["a table cell", "docs/c.md", `| who | ${x} |\n|---|---|`],
          ["JSON", "docs/d.json", `{"id": "${x}"}`],
          ["a comment", "src/e.ts", `// see ${x}`],
          ["backticks and brackets", "docs/f.md", `\`${x}\` [${x}] (${x})`],
        ];
        for (const [kata, path, teks] of bentuk) c.expect(kena(path, teks).length > 0, `${a}: an identifier in ${kata} was not refused`);
        c.expect(kena("docs/g.md", teks2(a)).length === 0, `${a}: an identifier split by a line break at the underscore was caught (the known limit says it is not)`);
        c.expect(kena("docs/h.md", id(a, ekor(20))).length > 0, `${a}: a tail of exactly twenty was not refused`);
        c.expect(kena("docs/i.md", id(a, ekor(19))).length === 0, `${a}: a tail of nineteen was refused (it is below the closed length)`);
        c.expect(kena("docs/j.md", `x${a}_${ekor()}`).length === 0 && kena("docs/j.md", `my_${a}_${ekor()}`).length === 0, `${a}: a prefix that is the end of a longer name was matched (a known limit says it is not)`);
        c.expect(kena("docs/k.md", id(a, `a${ekor().slice(1)}`)).length === 0, `${a}: a tail that begins with a letter was refused (it is clean)`);
      }
      const bersih: Array<[string, string]> = [
        ["a snake_case name with a word tail", "session_selesaikanpenilaianberjalanhariini and agent_perintahsangatpanjangsekali"],
        ["short tails", "session_cookie env_name trig_a1 ccpool_x"],
        ["a UUID", "00000000-0000-4000-8000-000000000001"],
        ["a bare 40-character hash", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4"],
        ["a digits-only run id", "run 50033301753 and 50019969757"],
      ];
      for (const [kata, teks] of bersih) c.expect(kena("docs/l.md", teks).length === 0, `a control that must stay clean was refused: ${kata}`);
      // the tree has none, and this very file passes the rule
      const pohon = m.pindaiRepo(repoRoot, "--tree");
      const dalamPohon = pohon.ditolak.filter((t) => t.aturan === IDENTIFIER_RULE);
      c.expect(dalamPohon.length === 0, `the tree holds ${dalamPohon.length} platform identifier(s): ${dalamPohon.slice(0, 3).map((t) => t.path).join(", ")}`);
      c.expect(kena("selftest/guard-unit.test.ts", readFileSync(join(repoRoot, "selftest/guard-unit.test.ts"), "utf8")).length === 0, "this test file itself carries an identifier");
      return c.verdict(`runs scripts/guard/sensitive-scan.mjs on planted text: for each of the six prefixes (${AWALAN.join(", ")}) an identifier in plain text, a code block, a table cell, JSON, a comment and quotes or brackets is refused; a tail of twenty is refused, nineteen is not; a prefix at the end of a longer name, a tail that begins with a letter, a snake_case word tail, a short tail, a UUID, a bare hash and a digits-only run id stay clean; a line break at the underscore is not caught (a known limit); the tree scan finds none and this file passes the rule`);
    },
  },
];

/** an identifier split by a line break at the underscore (the known limit) */
function teks2(a: string): string { return `${a}_\n${ekor()}`; }
