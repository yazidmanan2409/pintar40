/**
 * AR-79 · W1 G1 (Sharon's W1 call-site review, conditions 1 and 6; P-151-1): NO SENTENCE OF THE COPY TABLE IS FILLED, CUT OR
 * TESTED FOR A GAP ANYWHERE BUT src/lib/isi.ts. One AST scan over every file of src/ (a call split over lines, or aliased,
 * escapes a regular expression):
 *
 *   R1  .replace / .replaceAll whose first argument holds a {word} gap (a string, a regular expression, a template)
 *   R2  .split .indexOf .lastIndexOf .includes .match .matchAll .search .startsWith .endsWith whose first argument holds a
 *       gap, and RegExp(...) / new RegExp(...) with a gap in a literal argument
 *   R3  a string literal or a template's text that holds a {word} gap, anywhere in src/ outside the copy table and the helper
 *   R4  .replace .replaceAll .split .indexOf on the value of a copy-lookup call (s(...), sl(...), t(...), kata(...)), whatever
 *       the arguments are, so a pattern held in a variable is caught
 *   R5  a gap built at run time inside a template: `{${k}}`, the shape of every hand-rolled filler (the reduce over replaceAll)
 *   R6  a pattern that names no gap literal: RegExp / new RegExp with a first argument that is not a literal, .replace /
 *       .replaceAll / .split reached through .call, .apply or .bind, element access x["replace"], and an alias or a
 *       destructuring of replace / replaceAll
 *
 * Allowed exactly: src/lib/hle.ts (the table) and src/lib/isi.ts (the helper). No exception list.
 *
 *   W1-R01  the real tree has no finding
 *   W1-R02  one plant per rule: a scratch source with the bypass written in is refused by exactly that rule
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { createRequire } from "node:module";
import { Checks, type SelfTest } from "./lib";

type Salah = { regel: string; berkas: string; baris: number; teks: string };
const ALLOWED = new Set(["src/lib/hle.ts", "src/lib/isi.ts"]);
const CELAH = /\{[a-z_][a-z_0-9]*\}/;
const REP = ["replace", "replaceAll"];
const R2_NAMA = ["split", "indexOf", "lastIndexOf", "includes", "match", "matchAll", "search", "startsWith", "endsWith"];
const LOOKUP = ["s", "sl", "t", "kata"];

function berkasSrc(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) berkasSrc(p, out);
    else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

/** the rules over one source text; `ts` is the TypeScript module of the repository */
export function periksaIsi(ts: typeof import("typescript"), berkas: string, teks: string): Salah[] {
  if (ALLOWED.has(berkas)) return [];
  const sf = ts.createSourceFile(berkas, teks, ts.ScriptTarget.Latest, true, berkas.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: Salah[] = [];
  const baris = (n: import("typescript").Node) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const lapor = (regel: string, n: import("typescript").Node) => out.push({ regel, berkas, baris: baris(n), teks: n.getText().replace(/\s+/g, " ").slice(0, 90) });
  /** the literal text of an argument (string, regular expression, template parts joined by NUL) or null when it is not a literal */
  const literal = (a: import("typescript").Node | undefined): string | null => {
    if (!a) return null;
    if (ts.isStringLiteralLike(a)) return a.text;
    if (ts.isRegularExpressionLiteral(a)) return a.text;
    if (ts.isTemplateExpression(a)) return [a.head.text, ...a.templateSpans.map((s) => s.literal.text)].join("\u0000");
    return null;
  };
  const punyaCelah = (x: string | null) => x !== null && (CELAH.test(x) || /\{\u0000\}/.test(x) || /\\\{[a-z_(]/.test(x));
  const bangunan = (x: string | null) => x !== null && /\{\u0000\}/.test(x);
  const namaPanggilan = (n: import("typescript").CallExpression) => (ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : ts.isIdentifier(n.expression) ? n.expression.text : "");
  const visit = (n: import("typescript").Node) => {
    if (ts.isCallExpression(n) || ts.isNewExpression(n)) {
      const nama = ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : "";
      const a0 = n.arguments?.[0];
      const lit = literal(a0);
      if (REP.includes(nama) && punyaCelah(lit)) lapor("R1", n);
      if (R2_NAMA.includes(nama) && punyaCelah(lit)) lapor("R2", n);
      if (nama && [...REP, "split"].includes(nama) && bangunan(lit)) lapor("R5", n);
      const regexp = ts.isNewExpression(n) ? ts.isIdentifier(n.expression) && n.expression.text === "RegExp" : ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "RegExp";
      if (regexp) {
        if (a0 && lit === null) lapor("R6", n);
        else if (punyaCelah(lit)) lapor("R2", n);
      }
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
        // R4: a replace / split / indexOf on the value of a copy-lookup call
        if ([...REP, "split", "indexOf"].includes(nama)) {
          let r: import("typescript").Expression = n.expression.expression;
          while (ts.isParenthesizedExpression(r) || ts.isNonNullExpression(r) || ts.isAsExpression(r)) r = r.expression;
          if (ts.isCallExpression(r) && ts.isIdentifier(r.expression) && LOOKUP.includes(r.expression.text)) lapor("R4", n);
        }
        // R6: Reflect.apply(String.prototype.replace, …)
        if (n.expression.expression.getText() === "Reflect" && n.expression.name.text === "apply" && a0 && ts.isPropertyAccessExpression(a0) && [...REP, "split"].includes(a0.name.text)) lapor("R6", n);
        // R6: through .call / .apply / .bind
        if (["call", "apply", "bind"].includes(nama)) {
          const inner = n.expression.expression;
          if (ts.isPropertyAccessExpression(inner) && [...REP, "split"].includes(inner.name.text)) lapor("R6", n);
        }
      }
      void namaPanggilan;
    }
    // R3: a gap in a literal anywhere
    if (ts.isStringLiteralLike(n) && !ts.isImportDeclaration(n.parent) && CELAH.test(n.text)) lapor("R3", n);
    if (ts.isTemplateExpression(n) && punyaCelah(literal(n))) lapor("R3", n);
    // R6: element access and alias / destructuring of replace / replaceAll / split
    if (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression) && [...REP, "split"].includes(n.argumentExpression.text)) lapor("R6", n);
    if (ts.isVariableDeclaration(n) && n.initializer && ts.isPropertyAccessExpression(n.initializer) && [...REP, "split"].includes(n.initializer.name.text) && !ts.isCallExpression(n.initializer.parent.parent ?? n)) {
      if (n.initializer.parent === n) lapor("R6", n);
    }
    if (ts.isBindingElement(n) && ts.isObjectBindingPattern(n.parent)) {
      const nm = n.propertyName ? n.propertyName.getText() : n.name.getText();
      if ([...REP, "split"].includes(nm)) lapor("R6", n);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

const PLANTS: Array<[string, string, string]> = [
  ["R1", 's("x.y").replace("{nama}", v)', "a chained .replace with a gap"],
  ["R2", 's("x.y").split("{n}").join(v)', "split on a gap"],
  ["R3", 'const T = "{n}"; use(T);', "a gap kept in a variable"],
  ["R4", "const p = /a/; s('x.y').replace(p, v);", "a pattern held in a variable on a copy sentence"],
  ["R5", "const f = (k: string, o: Record<string, string>) => Object.entries(o).reduce((x, [a, b]) => x.replaceAll(`{${a}}`, b), k);", "the reduce over replaceAll"],
  ["R6", "const re = new RegExp(\"\\\\{\" + k + \"\\\\}\", \"g\"); x.replace(re, v);", "a pattern built at run time"],
  ["R6", "String.prototype.replace.call(s('x.y'), a, b);", ".replace reached through .call"],
  ["R6", "const r = s('x.y')[\"replace\"](a, b);", "element access to replace"],
  ["R6", "const { replace } = text; replace.call(text, a, b);", "a destructured replace"],
  ["R6", "Reflect.apply(String.prototype.replace, s('x.y'), [a, b]);", "Reflect.apply of replace"],
  ["R1", "s('x.y').replace?.('{n}', v);", "an optional call of replace"],
  ["R1", "s('x.y')?.replace('{n}', v);", "an optional chain to replace"],
];

export const arcIsiTests: SelfTest[] = [
  {
    id: "W1-R01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      const salah: Salah[] = [];
      for (const f of berkasSrc(join(repoRoot, "src"))) salah.push(...periksaIsi(ts, relative(repoRoot, f).split("\\").join("/"), readFileSync(f, "utf8")));
      c.expect(salah.length === 0, `${salah.length} sentence(s) of the copy table are filled, cut or tested outside src/lib/isi.ts: ${salah.slice(0, 8).map((s) => `${s.regel} ${s.berkas}:${s.baris} ${s.teks}`).join(" | ")}`);
      return c.verdict("no file of src/ fills, cuts or tests a gap of a copy-table sentence except the helper (R1–R6)");
    },
  },
  {
    id: "W1-R02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ts = createRequire(join(repoRoot, "package.json"))("typescript") as typeof import("typescript");
      for (const [regel, kode, apa] of PLANTS) {
        const ketemu = periksaIsi(ts, "src/lib/tanam.ts", kode).map((s) => s.regel);
        c.expect(ketemu.includes(regel), `PLANT_MISSED: ${regel} (${apa}) is not caught: ${JSON.stringify(ketemu)}`);
      }
      c.expect(periksaIsi(ts, "src/lib/isi.ts", PLANTS[0][1]).length === 0 && periksaIsi(ts, "src/lib/hle.ts", PLANTS[0][1]).length === 0, "the helper and the table are the only files the rules allow");
      c.expect(periksaIsi(ts, "src/lib/biasa.ts", 'const a = isi(s("x.y"), { nama: v }); const b = x.replace(/a+/g, "b"); const c = `${a}`;').length === 0, "ordinary code, a plain regular expression and an isi call give no finding");
      return c.verdict("each rule is caught by its own plant; the helper and the table are allowed; ordinary code passes");
    },
  },
];
