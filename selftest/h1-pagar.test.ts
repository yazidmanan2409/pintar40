/**
 * AR-79 · H1 · the guard's own test (selftest/h1-pagar.ts).
 *
 *   H1-G01  the guard executes over fixtures: clean layout and CSS diffs pass; every forbidden path shape, every forbidden line shape, an importer of
 *           the no-store helper and a path outside an allow-list each fail; and the real importers of the helper are read from src/
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";
import { periksaPagar, type MasukanPagar } from "./h1-pagar";

function importerHelper(repoRoot: string): string[] {
  const hasil: string[] = [];
  (function jelajah(d: string) {
    for (const n of readdirSync(join(repoRoot, d))) {
      const p = `${d}/${n}`;
      if (statSync(join(repoRoot, p)).isDirectory()) jelajah(p);
      else if (/\.tsx?$/.test(n) && p !== "src/app/api/aktifkan/_jawab.ts" && /from\s+["'][^"']*aktifkan\/_jawab["']/.test(readFileSync(join(repoRoot, p), "utf8"))) hasil.push(p);
    }
  })("src");
  return hasil.sort();
}

const BERSIH: MasukanPagar[] = [
  { berkas: ["src/app/experience.css"], patch: "+.pin-tautan-x { text-decoration: underline; }\n-a { color: red; }" },
  { berkas: ["src/app/experience.css", "src/components/BarisSesi.tsx"], patch: "+<div className=\"pin-sesi\">", izin: ["src/app/experience.css", "src/components/BarisSesi.tsx"] },
  { berkas: ["selftest/h1-pagar.test.ts"], patch: "+  // a comment about layout", izin: ["selftest/"] },
];
const SALAH: Array<[string, MasukanPagar]> = [
  ["the proxy", { berkas: ["src/proxy.ts"], patch: "" }],
  ["next.config", { berkas: ["next.config.ts"], patch: "" }],
  ["an api route", { berkas: ["src/app/api/akun/foto/route.ts"], patch: "" }],
  ["the helper itself", { berkas: ["src/app/api/aktifkan/_jawab.ts"], patch: "" }],
  ["the supabase client", { berkas: ["src/lib/supabase/server.ts"], patch: "" }],
  ["a route file outside api", { berkas: ["src/app/mulai/route.ts"], patch: "" }],
  ["a server-action file", { berkas: ["src/app/mengajar/pengerjaan-aksi.ts"], patch: "" }],
  ["an actions file", { berkas: ["src/app/akun/actions.ts"], patch: "" }],
  ["an importer of the helper", { berkas: ["src/components/laporan/Kosong.tsx"], patch: "", pengimpor: ["src/components/laporan/Kosong.tsx"] }],
  ["an added Cache-Control", { berkas: ["src/app/experience.css"], patch: "+  headers: { 'Cache-Control': 'x' }" }],
  ["a removed no-store", { berkas: ["src/app/experience.css"], patch: "-  cache: \"no-store\"" }],
  ["a headers( call", { berkas: ["src/app/experience.css"], patch: "+const h = await headers();" }],
  ["a Vary", { berkas: ["src/app/experience.css"], patch: "+  Vary: Cookie" }],
  ["outside the allow-list", { berkas: ["src/components/Kosong.tsx"], patch: "", izin: ["src/app/experience.css"] }],
];

export const h1PagarTests: SelfTest[] = [
  {
    id: "H1-G01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const jalan = (f: (m: MasukanPagar) => string[]) => ({
        bersihSalah: BERSIH.filter((m) => f(m).length > 0).length,
        salahLolos: SALAH.filter(([, m]) => f(m).length === 0).map(([k]) => k),
      });
      const nyata = jalan(periksaPagar);
      c.expect(nyata.bersihSalah === 0, "a clean layout/CSS diff was refused");
      c.expect(nyata.salahLolos.length === 0, `forbidden diffs that passed: ${nyata.salahLolos.join(", ")}`);
      const pengimpor = importerHelper(repoRoot);
      c.expect(pengimpor.length >= 1 && pengimpor.every((p) => p.startsWith("src/app/api/") || p.startsWith("src/components/")), `importers of the helper: ${pengimpor.join(", ")}`);
      for (const p of pengimpor) c.expect(periksaPagar({ berkas: [p], patch: "", pengimpor }).length > 0, `an importer passed: ${p}`);
      // plants: the guard's source with one rule broken, compiled and run, must let a forbidden diff through
      const src = readFileSync(join(repoRoot, "selftest/h1-pagar.ts"), "utf8");
      const rusak = (dari: string, ke: string) => {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${dari}`);
        const js = ts.transpileModule(src.replace(dari, ke), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
        const mod = { exports: {} as Record<string, unknown> };
        new Function("module", "exports", js)(mod, mod.exports);
        return jalan(mod.exports.periksaPagar as typeof periksaPagar);
      };
      const tanam: Array<[string, string, string]> = [
        ["the proxy is allowed", "  /^src\\/proxy\\.ts$/,\n", ""],
        ["api routes are allowed", "  /^src\\/app\\/api\\//,\n", ""],
        ["server-action files are allowed", "  /(^|\\/)[^/]*-aksi\\.[jt]sx?$/,\n", ""],
        ["no-store lines are allowed", "cache-control|no-store|headers\\(|\\bVary\\b", "cache-control|headers\\(|\\bVary\\b"],
        ["removed lines are not read", "/^[+-](?![+-])/", "/^\\+(?![+-])/"],
        ["importers are allowed", "else if ((m.pengimpor ?? []).includes(f))", "else if (false)"],
        ["the allow-list is ignored", "if (m.izin && ", "if (false && m.izin && "],
      ];
      for (const [kata, dari, ke] of tanam) {
        const r = rusak(dari, ke);
        c.expect(r.salahLolos.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the guard refuses every cache or auth path shape (proxy, next.config, api, supabase, route, action, the helper and its importers), every changed line that mentions a cache or header rule (added or removed) and a path outside the commit's allow-list, and passes layout and CSS diffs; seven plants each let a forbidden diff through and are caught");
    },
  },
];
