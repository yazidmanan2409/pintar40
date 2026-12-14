#!/usr/bin/env node
/**
 * W1 G2a, part (i): every call of the copy lookup `t(...)` of src/lib/hle.ts is given a locale (third argument an object
 * with a `locale` key, or not a literal, which is read as given). Without it the lookup speaks Indonesian whatever the
 * reader chose (ctx.locale ?? "id").
 *   node scripts/w1/lookup-check.mjs            report: findings, and the pinned list of files that pass today
 * The check that ships (selftest) is enforced on the PINNED list, a positive list each unit extends; the full-set findings
 * are the red-first record in the unit's evidence, not a test left red.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const cfg = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, root);
const program = ts.createProgram(parsed.fileNames.filter((f) => f.includes(`${path.sep}src${path.sep}`)), { ...parsed.options, incremental: false, noEmit: true });
const checker = program.getTypeChecker();
const HLE = path.join(root, "src/lib/hle.ts");
const findings = [];
let calls = 0;
const files = [];
for (const sf of program.getSourceFiles()) {
  if (!sf.fileName.startsWith(path.join(root, "src") + path.sep) || sf.fileName === HLE) continue;
  const rel = path.relative(root, sf.fileName).split(path.sep).join("/");
  files.push(rel);
  const visit = (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "t") {
      let sym = checker.getSymbolAtLocation(n.expression);
      if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
      const decl = sym?.declarations?.[0];
      if (decl && path.resolve(decl.getSourceFile().fileName) === HLE) {
        calls++;
        const ctx = n.arguments[2];
        let given = false;
        if (ctx) {
          if (ts.isObjectLiteralExpression(ctx)) given = ctx.properties.some((p) => ts.isSpreadAssignment(p) || (p.name && p.name.getText() === "locale"));
          else given = true; // a variable or an expression: read as given; the type is TellingContext
        }
        if (!given) findings.push({ file: rel, line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1, call: n.getText().slice(0, 100) });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
const bad = new Set(findings.map((f) => f.file));
const pinned = files.filter((f) => !bad.has(f)).sort();
console.log(JSON.stringify({ lookupCalls: calls, withoutLocale: findings.length, findings, filesChecked: files.length, pinnedFiles: pinned.length, pinned }, null, 1));
