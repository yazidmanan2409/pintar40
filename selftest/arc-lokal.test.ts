/**
 * AR-79 · W1 G2a (Sharon's W1 call-site review, condition 7): A PAGE'S WORDS ARE DRAWN IN THE READER'S LANGUAGE.
 * Without a locale the copy lookup speaks Indonesian whatever the reader chose (`ctx.locale ?? "id"`), which is the ledger's
 * L-135 / L-136 / L-140 pattern. By AST and the type checker, over every file of src/:
 *
 *   (i)   every call of the lookup `t(...)` of src/lib/hle.ts is given a locale (a third argument that is an object with a
 *         `locale` key or spreads one, or that is not a literal and is read as given)
 *   (iii) a function whose parameter `locale` defaults to "id" or is optional is not CALLED without that argument from a page or
 *         component (src/app outside api, src/components outside email); the defaults stay for the email builders and the routes
 *
 * NOT covered, said here so nobody reads more into the check: a component PROP `locale` that defaults to "id" and a caller that
 * does not pass it (a JSX attribute, not an argument); parts (ii) and (iv) of W1-DESIGN.md §6 (one reader per page; literal visible
 * text) are not in this check.
 *
 * The check is enforced on every file EXCEPT the files that fail today. That list is the red-first record of the unit and the
 * repair list of the units that own those pages (S1, S2a, S4 and the shell and the lesson page); each unit removes its entries,
 * so a new file cannot join it unnoticed: the test fails when a file outside the list has a finding, and when a listed file has
 * more or fewer findings than its recorded count (the list may only shrink, one repair at a time).
 *
 *   W1-L01  no finding outside the known list; the known list holds exactly today's findings
 *   W1-L02  the plants: a t() with no locale, a defaulted-locale function called without it, and a call that does give it
 */
import { join, relative, sep } from "node:path";
import { createRequire } from "node:module";
import { Checks, type SelfTest } from "./lib";

type Temuan = { berkas: string; baris: number; jenis: "t-tanpa-locale" | "bawaan-id"; teks: string };

/**
 * The files that carry a finding today (8598a1e5): the COUNT of findings per file (a ratchet, Sharon's ruling on 074d2eb0) and
 * the unit that owns the repair. A new finding in a listed file turns the check red, and so does a repair, until the number is
 * lowered: the list can only shrink, and no one extends it without the owner.
 */
export const MASIH_ADA: Record<string, { jumlah: number; pemilik: string }> = {
  "src/app/studio/_lib.ts": { jumlah: 1, pemilik: "S1 (the unused reader s at line 20 and the date helpers that default to id)" },
  "src/app/layout.tsx": { jumlah: 2, pemilik: "the shell (app.name, drawn in the document language)" },
  "src/components/pelajaran/Halaman.tsx": { jumlah: 1, pemilik: "the lesson page (pelajaran.visual.pecahan)" },
  "src/app/evaluasi/page.tsx": { jumlah: 1, pemilik: "S4 (the whole page is Indonesian)" },
  "src/app/konfigurasi/page.tsx": { jumlah: 2, pemilik: "S2a (the reader s, 182 uses, and the transfers language L-135, L-136, L-140)" },
};

/** the problems of a set of findings against a known list; empty when they agree exactly, file by file and count by count */
export function bandingkanDenganDaftar(temuan: Temuan[], daftar: Record<string, { jumlah: number; pemilik: string }>): string[] {
  const per = new Map<string, Temuan[]>();
  for (const t of temuan) per.set(t.berkas, [...(per.get(t.berkas) ?? []), t]);
  const out: string[] = [];
  for (const [f, ts] of per) {
    if (!(f in daftar)) out.push(`a file outside the known list draws words without the reader's language: ${ts.slice(0, 3).map((t) => `${f}:${t.baris} ${t.teks}`).join(" | ")}`);
    else if (ts.length > daftar[f].jumlah) out.push(`${f} has ${ts.length} finding(s), the list records ${daftar[f].jumlah}: a new finding in an exempt file (${ts.slice(0, 6).map((t) => `${t.baris} ${t.teks}`).join(" | ")})`);
    else if (ts.length < daftar[f].jumlah) out.push(`${f} has ${ts.length} finding(s), the list records ${daftar[f].jumlah}: a repair; lower the number in MASIH_ADA (or remove the entry at 0)`);
  }
  for (const f of Object.keys(daftar)) if (!per.has(f)) out.push(`a file on the known list no longer has a finding; remove it from MASIH_ADA: ${f}`);
  return out;
}

export function periksaLokal(ts: typeof import("typescript"), root: string, daftarBerkas: string[]): Temuan[] {
  const cfg = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
  const program = ts.createProgram(daftarBerkas.length ? daftarBerkas : parsed.fileNames.filter((f) => f.includes(`${sep}src${sep}`)), { ...parsed.options, incremental: false, noEmit: true });
  return periksaProgram(ts, program, root);
}

function periksaProgram(ts: typeof import("typescript"), program: import("typescript").Program, root: string): Temuan[] {
  const checker = program.getTypeChecker();
  const HLE = join(root, "src/lib/hle.ts");
  const out: Temuan[] = [];
  for (const sf of program.getSourceFiles()) {
    const rel = relative(root, sf.fileName).split(sep).join("/");
    if (!rel.startsWith("src/") && !rel.startsWith("tanam/")) continue;
    // pages and components; the email builders and the API routes are not screens: their defaults stay (W1-DESIGN.md §6)
    const layar = (rel.startsWith("src/app/") && !rel.startsWith("src/app/api/")) || (rel.startsWith("src/components/") && !rel.startsWith("src/components/email/")) || rel.startsWith("tanam/");
    const baris = (n: import("typescript").Node) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
    const visit = (n: import("typescript").Node) => {
      if (ts.isCallExpression(n)) {
        let sym = checker.getSymbolAtLocation(n.expression);
        if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
        const decl = sym?.declarations?.[0];
        if (decl && ts.isIdentifier(n.expression) && n.expression.text === "t" && rel !== "src/lib/hle.ts" && decl.getSourceFile().fileName === HLE) {
          const ctx = n.arguments[2];
          let diberi = false;
          if (ctx) diberi = ts.isObjectLiteralExpression(ctx) ? ctx.properties.some((p) => ts.isSpreadAssignment(p) || (p.name && p.name.getText() === "locale")) : true;
          if (!diberi) out.push({ berkas: rel, baris: baris(n), jenis: "t-tanpa-locale", teks: n.getText().slice(0, 80) });
        } else if (decl && layar && (ts.isFunctionDeclaration(decl) || ts.isArrowFunction(decl) || ts.isFunctionExpression(decl) || ts.isVariableDeclaration(decl))) {
          const fn = ts.isVariableDeclaration(decl) ? decl.initializer : decl;
          if (fn && (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn) || ts.isFunctionDeclaration(fn)) && !n.arguments.some((a) => ts.isSpreadElement(a))) {
            const i = fn.parameters.findIndex((p) => ts.isIdentifier(p.name) && p.name.text === "locale" && (p.questionToken || (p.initializer && ts.isStringLiteral(p.initializer) && p.initializer.text === "id")));
            if (i >= 0 && n.arguments.length <= i) out.push({ berkas: rel, baris: baris(n), jenis: "bawaan-id", teks: n.getText().slice(0, 80) });
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

export const arcLokalTests: SelfTest[] = [
  {
    id: "W1-L01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const temuan = periksaLokal(ts, repoRoot, []);
      const masalah = bandingkanDenganDaftar(temuan, MASIH_ADA);
      c.expect(masalah.length === 0, masalah.join(" || "));
      return c.verdict(`${temuan.length} finding(s) in ${Object.keys(MASIH_ADA).length} file(s), exactly the known list with its counts; every other file of src/ draws its words in the reader's language`);
    },
  },
  {
    id: "W1-L02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const tanam = join(repoRoot, "tanam");
      const berkas: Record<string, string> = {
        [join(tanam, "a.tsx")]: [
          'import { t } from "../src/lib/hle";',
          'export const a = () => t("app.name", "public");',
          'export const b = (locale: "id" | "en") => t("app.name", "public", { locale });',
          'export const c = (locale: "id" | "en", ctx = {}) => t("app.name", "public", { ...ctx, locale });',
          'export function jam(x: string, locale: "id" | "en" = "id") { return x + locale; }',
          'export const d = () => jam("x");',
          'export const e = (l: "id" | "en") => jam("x", l);',
        ].join("\n"),
      };
      const host = ts.createCompilerHost({});
      const asli = host.getSourceFile.bind(host);
      host.getSourceFile = (nama, ...r) => (berkas[nama] ? ts.createSourceFile(nama, berkas[nama], ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX) : asli(nama, ...r));
      host.fileExists = ((orig) => (nama: string) => nama in berkas || orig(nama))(host.fileExists.bind(host));
      host.readFile = ((orig) => (nama: string) => berkas[nama] ?? orig(nama))(host.readFile.bind(host));
      const cfg = ts.readConfigFile(join(repoRoot, "tsconfig.json"), ts.sys.readFile);
      const opsi = { ...ts.parseJsonConfigFileContent(cfg.config, ts.sys, repoRoot).options, incremental: false, noEmit: true };
      const program = ts.createProgram([join(tanam, "a.tsx")], opsi, host);
      const temuan = periksaProgram(ts, program, repoRoot);
      const per = (j: string) => temuan.filter((t) => t.jenis === j).map((t) => t.baris);
      c.expect(JSON.stringify(per("t-tanpa-locale")) === "[2]", `PLANT_MISSED: a t() with no locale is caught, and the two that give one are not: ${JSON.stringify(per("t-tanpa-locale"))}`);
      c.expect(JSON.stringify(per("bawaan-id")) === "[6]", `PLANT_MISSED: a function whose locale defaults to id, called without it, is caught, and the call that gives it is not: ${JSON.stringify(per("bawaan-id"))}`);
      // the ratchet's own plants: a sixth file on the list, and an extra finding in an exempt file, are each caught; the exact list is not
      const f = (berkas: string, baris: number): Temuan => ({ berkas, baris, jenis: "t-tanpa-locale", teks: "t(x)" });
      const daftar = { "src/a.ts": { jumlah: 1, pemilik: "x" }, "src/b.ts": { jumlah: 2, pemilik: "y" } };
      const sama = [f("src/a.ts", 1), f("src/b.ts", 1), f("src/b.ts", 2)];
      c.expect(bandingkanDenganDaftar(sama, daftar).length === 0, "PLANT_MISSED: the list that agrees exactly is reported as a problem");
      c.expect(bandingkanDenganDaftar([...sama, f("src/c.ts", 1)], daftar).length === 1, "PLANT_MISSED: a sixth file with a finding, not on the list, is not caught");
      c.expect(bandingkanDenganDaftar(sama, { ...daftar, "src/c.ts": { jumlah: 1, pemilik: "z" } }).length === 1, "PLANT_MISSED: a sixth file added to the list with no finding is not caught");
      c.expect(bandingkanDenganDaftar([...sama, f("src/b.ts", 3)], daftar).length === 1, "PLANT_MISSED: an extra finding in an exempt file is not caught");
      c.expect(bandingkanDenganDaftar(sama.slice(0, 2), daftar).length === 1, "PLANT_MISSED: a repair (one finding fewer) is not caught");
      return c.verdict("the check sees a lookup without a locale and a defaulted-locale call without it, and passes the calls that give one; the counted list catches a sixth file, an extra finding in an exempt file and a repair");
    },
  },
];
