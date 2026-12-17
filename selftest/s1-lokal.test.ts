/**
 * AR-79 · S1 · STUDIO DRAWS ITS WORDS AND ITS DATES IN THE READER'S LANGUAGE (Sharon's S1 ruling 4; Bob's Q4: a Studio-scoped
 * assertion in S1's own test; the shared ratchet scanner stays out of S1).
 *
 *   S1-L01  by the type checker, over every file under src/app/studio, src/components/studio and the drafting route: no lookup without
 *           a locale and no call of a function whose locale defaults to Indonesian without it (the scanner of W1-L01, applied to
 *           Studio alone); src/app/studio/_lib.ts is not on the known list and has no Indonesian-only reader `s`; `when` and
 *           `outcomeLine` take the locale as a required argument. Plants (an in-memory copy of _lib.ts): the reader `s` put back is
 *           found; the default put back on `when` plus a call without a locale is found.
 */
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { MASIH_ADA, periksaProgram } from "./arc-lokal.test";

function berkasStudio(root: string): string[] {
  const out: string[] = [];
  const jalan = (d: string) => {
    for (const e of readdirSync(join(root, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) jalan(p);
      else if (/\.tsx?$/.test(e.name)) out.push(join(root, p));
    }
  };
  for (const d of ["src/app/studio", "src/components/studio", "src/app/api/draf-ai"]) jalan(d);
  return out;
}

export const s1LokalTests: SelfTest[] = [
  {
    id: "S1-L01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const cfg = ts.readConfigFile(join(repoRoot, "tsconfig.json"), ts.sys.readFile);
      const opsi = { ...ts.parseJsonConfigFileContent(cfg.config, ts.sys, repoRoot).options, incremental: false, noEmit: true };
      const files = berkasStudio(repoRoot);
      const lib = join(repoRoot, "src/app/studio/_lib.ts");
      const asli = readFileSync(lib, "utf8");
      const jalankan = (ganti: Record<string, string>) => {
        const host = ts.createCompilerHost({});
        const baca = host.getSourceFile.bind(host);
        host.getSourceFile = (nama, ...r) => (ganti[nama] ? ts.createSourceFile(nama, ganti[nama]!, ts.ScriptTarget.Latest, true, nama.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS) : baca(nama, ...r));
        host.readFile = ((orig) => (nama: string) => ganti[nama] ?? orig(nama))(host.readFile.bind(host));
        const program = ts.createProgram(files, opsi, host);
        return periksaProgram(ts, program, repoRoot).filter((t) => t.berkas.startsWith("src/app/studio/") || t.berkas.startsWith("src/components/studio/") || t.berkas.startsWith("src/app/api/draf-ai"));
      };
      const nyata = jalankan({});
      c.expect(nyata.length === 0, `Studio draws words or dates without the reader's language: ${nyata.slice(0, 4).map((t) => `${t.berkas}:${t.baris} ${t.teks}`).join(" | ")}`);
      c.expect(!("src/app/studio/_lib.ts" in MASIH_ADA), "the ratchet still lists src/app/studio/_lib.ts");
      c.expect(!/export const s = /.test(asli), "src/app/studio/_lib.ts still exports the Indonesian-only reader s");
      c.expect(/export function outcomeLine\(q: QueryHasil, locale: Locale\)/.test(asli) && /export const when = \(iso: string \| null, locale: Locale, zona/.test(asli),
        "outcomeLine or when does not take the locale as a required argument");
      // plants
      const sBalik = asli + '\nexport const s = (event: HleEvent) => t(event, "staff");\n';
      c.expect(jalankan({ [lib]: sBalik }).some((t) => t.berkas === "src/app/studio/_lib.ts"), "plant not caught: the Indonesian-only reader s put back");
      const bawaanBalik = asli.replace("export const when = (iso: string | null, locale: Locale, zona", 'export const when = (iso: string | null, locale: Locale = "id", zona')
        + '\nexport const tanpaBahasa = () => when("2026-10-09T00:30:00Z");\n';
      c.expect(bawaanBalik !== asli && jalankan({ [lib]: bawaanBalik }).some((t) => t.jenis === "bawaan-id"), "plant not caught: when's default put back and called without a locale");
      return c.verdict("runs the type-checker scanner of W1-L01 over src/app/studio, src/components/studio and src/app/api/draf-ai alone and finds no lookup without a locale and no call that leaves a defaulted locale out; src/app/studio/_lib.ts is off the known list, exports no Indonesian-only reader s, and gives when and outcomeLine a required locale; two plants (an in-memory _lib.ts with s put back; when's default put back and called without a locale) are each found");
    },
  },
];
