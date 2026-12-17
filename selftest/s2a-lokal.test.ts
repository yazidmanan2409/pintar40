/**
 * AR-79 · S2a · KONFIGURASI DRAWS ITS WORDS AND ITS DATES IN THE READER'S LANGUAGE (the English sweep; the shared ratchet scanner of W1-L01 applied to the Konfigurasi files alone).
 *
 *   S2A-L01  by the type checker, over every file under src/app/konfigurasi and the components Konfigurasi draws (struktur, konfigurasi, kesempatan, kenaikan, keamanan, email-uji,
 *            sertifikat, peran, koleksi): no lookup without a locale and no call of a function whose locale defaults to Indonesian without it; src/app/konfigurasi/page.tsx is off the
 *            known list and has no module-level Indonesian-only reader `s`. Plants (an in-memory copy of the page): the module reader `s` put back is found; a lookup without a locale is found.
 */
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { MASIH_ADA, periksaProgram } from "./arc-lokal.test";

const LINGKUP = ["src/app/konfigurasi", "src/components/struktur", "src/components/konfigurasi", "src/components/kesempatan", "src/components/kenaikan", "src/components/keamanan",
  "src/components/email-uji", "src/components/sertifikat", "src/components/peran", "src/components/koleksi"];

function berkas(root: string): string[] {
  const out: string[] = [];
  const jalan = (d: string) => {
    for (const e of readdirSync(join(root, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) jalan(p);
      else if (/\.tsx?$/.test(e.name)) out.push(join(root, p));
    }
  };
  for (const d of LINGKUP) jalan(d);
  return out;
}

export const s2aLokalTests: SelfTest[] = [
  {
    id: "S2A-L01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const cfg = ts.readConfigFile(join(repoRoot, "tsconfig.json"), ts.sys.readFile);
      const opsi = { ...ts.parseJsonConfigFileContent(cfg.config, ts.sys, repoRoot).options, incremental: false, noEmit: true };
      const files = berkas(repoRoot);
      const halaman = join(repoRoot, "src/app/konfigurasi/page.tsx");
      const asli = readFileSync(halaman, "utf8");
      const dalam = (b: string) => LINGKUP.some((d) => b.startsWith(`${d}/`));
      const jalankan = (ganti: Record<string, string>) => {
        const host = ts.createCompilerHost({});
        const baca = host.getSourceFile.bind(host);
        host.getSourceFile = (nama, ...r) => (ganti[nama] ? ts.createSourceFile(nama, ganti[nama]!, ts.ScriptTarget.Latest, true, nama.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS) : baca(nama, ...r));
        host.readFile = ((orig) => (nama: string) => ganti[nama] ?? orig(nama))(host.readFile.bind(host));
        return periksaProgram(ts, ts.createProgram(files, opsi, host), repoRoot).filter((t) => dalam(t.berkas));
      };
      const nyata = jalankan({});
      c.expect(nyata.length === 0, `Konfigurasi draws words or dates without the reader's language: ${nyata.slice(0, 4).map((t) => `${t.berkas}:${t.baris} ${t.teks}`).join(" | ")}`);
      c.expect(!("src/app/konfigurasi/page.tsx" in MASIH_ADA), "the ratchet still lists src/app/konfigurasi/page.tsx");
      c.expect(!/^const s = \(event: HleEvent\) => t\(event, "staff"\);/m.test(asli), "src/app/konfigurasi/page.tsx has a module-level Indonesian-only reader s");
      c.expect(files.length > 40, `the scan read only ${files.length} files`);
      // plants
      const balik = asli.replace("const short = ", 'const s = (event: HleEvent) => t(event, "staff");\nconst short = ');
      c.expect(balik !== asli && jalankan({ [halaman]: balik }).some((t) => t.berkas === "src/app/konfigurasi/page.tsx"), "plant not caught: the module reader s put back");
      const tanpa = asli + '\nexport const tanpaBahasa = () => t("nav.konfigurasi" as HleEvent, "staff");\n';
      c.expect(jalankan({ [halaman]: tanpa }).some((t) => t.jenis === "t-tanpa-locale"), "plant not caught: a lookup without a locale");
      return c.verdict("reads the source of every .ts and .tsx file of those folders with the type-checker scanner of W1-L01 over src/app/konfigurasi and the components Konfigurasi draws and finds no lookup without a locale and no call that leaves a defaulted locale out; src/app/konfigurasi/page.tsx is off the known list and has no module-level Indonesian-only reader s; two plants (the module reader put back, a lookup without a locale) are each found");
    },
  },
];
