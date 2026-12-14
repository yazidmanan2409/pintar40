#!/usr/bin/env node
/**
 * W1 step 0 analyses that need the type checker, over the extractor's JSON.
 *   node scripts/w1/analyse.mjs sites.json > analysis.json
 * (a) value-nullability: for each fill, the checker's type of the value expression; a fill whose type includes null or
 *     undefined writes the word «undefined» or «null» today (String.replace stringifies it).
 * (b) repeated placeholders: copy-table sentences that repeat a placeholder (String.replace fills the first only).
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const data = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const root = process.cwd();
const cfg = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
const program = ts.createProgram(parsed.fileNames.filter((f) => f.includes(`${path.sep}src${path.sep}`)), { ...parsed.options, incremental: false, noEmit: true });
const checker = program.getTypeChecker();
const REP = ["replace", "replaceAll"];
const isRep = (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && REP.includes(n.expression.name.text);

const byFile = new Map();
for (const s of data.sites) (byFile.get(s.file) ?? byFile.set(s.file, []).get(s.file)).push(s);
const nullable = [];
let checked = 0;
for (const [file, sites] of byFile) {
  const sf = program.getSourceFile(path.join(root, file));
  if (!sf) continue;
  const want = new Map(sites.map((s) => [s.id, s]));
  const visit = (n) => {
    if (isRep(n) && !(ts.isPropertyAccessExpression(n.parent) && REP.includes(n.parent.name.text))) {
      const line = sf.getLineAndCharacterOfPosition(n.expression.name.getStart()).line + 1;
      // the chain's links, innermost first
      const links = [];
      for (let c = n; isRep(c); c = c.expression.expression) links.unshift(c);
      const site = sites.find((s) => s.fills.some((f) => f.line === line) || s.lines.includes(line));
      if (site) {
        for (const l of links) {
          const a = l.arguments[1];
          if (!a || ts.isFunctionLike(a)) continue;
          checked++;
          const ty = checker.getTypeAtLocation(a);
          const flags = [];
          const parts = ty.isUnion() ? ty.types : [ty];
          if (parts.some((p) => p.flags & ts.TypeFlags.Undefined)) flags.push("undefined");
          if (parts.some((p) => p.flags & ts.TypeFlags.Null)) flags.push("null");
          if (parts.some((p) => p.flags & ts.TypeFlags.Any)) flags.push("any");
          if (flags.length) nullable.push({ site: site.id, file, line: sf.getLineAndCharacterOfPosition(l.getStart()).line + 1, value: a.getText().slice(0, 80), can_be: flags.join("+") });
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
// (b) repeated placeholders in the copy table
const hle = fs.readFileSync(path.join(root, "src/lib/hle.ts"), "utf8");
const repeated = [];
const sfh = ts.createSourceFile("hle.ts", hle, ts.ScriptTarget.Latest, true);
const seen = new Set();
const v = (n) => {
  if (ts.isPropertyAssignment(n) && ts.isStringLiteral(n.name) && ts.isObjectLiteralExpression(n.initializer) && !seen.has(n.name.text)) {
    seen.add(n.name.text);
    const g = (m, path2) => {
      if (ts.isStringLiteralLike(m)) {
        const c = {};
        for (const x of m.text.matchAll(/\{([a-z_0-9]+)\}/g)) c[x[1]] = (c[x[1]] ?? 0) + 1;
        for (const [k, c2] of Object.entries(c)) if (c2 > 1) repeated.push({ key: n.name.text, where: path2, placeholder: k, times: c2 });
      }
      ts.forEachChild(m, (z) => g(z, ts.isPropertyAssignment(m) ? m.name.getText() : path2));
    };
    g(n.initializer, "");
  }
  ts.forEachChild(n, v);
};
v(sfh);
const usedKeys = new Set(data.sites.filter((s) => s.key).map((s) => s.key));
const out = { fillsChecked: checked, nullableFills: nullable, repeatedPlaceholders: repeated.map((r) => ({ ...r, usedBySite: usedKeys.has(r.key) })) };
console.log(JSON.stringify(out, null, 1));
