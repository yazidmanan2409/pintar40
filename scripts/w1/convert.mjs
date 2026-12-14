#!/usr/bin/env node
/**
 * W1 conversion by tool: a `.replace("{a}", x).replace("{b}", y)` chain on a literal-key sentence becomes
 * `isi(s("key"), { a: x, b: y })`. Only the sites the extractor classes as codemod are touched: a literal key, fills equal to
 * the key's placeholders, every pattern a plain "{word}" string, no function replacer, no placeholder twice in one chain, and
 * no other binding of the name `isi` in the file. Everything else is left for the hand conversion and listed.
 *
 *   node scripts/w1/convert.mjs <sites.json of the BASE tree> <dir-prefix under src/, e.g. lib/ or components/laporan/> [--write]
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const [sitesFile, prefix, ...flags] = process.argv.slice(2);
const write = flags.includes("--write");
const any = flags.includes("--any"); // also computed-key, variable and other-shape sentences (the fills are checked structurally by L1; L2 for a computed key is the hand check)
const skip = new Set((flags.find((f) => f.startsWith("--skip=")) ?? "").slice(7).split(",").filter(Boolean));
const flat = flags.includes("--flat"); // only the files directly in the directory, not its subdirectories
const root = process.cwd();
const d = JSON.parse(fs.readFileSync(sitesFile, "utf8"));
const REP = ["replace", "replaceAll"];
const isRep = (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && REP.includes(n.expression.name.text);
const byFile = new Map();
for (const s of d.sites) {
  if (!s.file.startsWith("src/" + prefix)) continue;
  if (flat && s.file.slice(("src/" + prefix).length).includes("/")) continue;
  (byFile.get(s.file) ?? byFile.set(s.file, []).get(s.file)).push(s);
}
const skipped = [];
let converted = 0;
for (const [file, sites] of [...byFile].sort()) {
  const abs = path.join(root, file);
  const text = fs.readFileSync(abs, "utf8");
  const sf = ts.createSourceFile(abs, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  let bound = false;
  const hasOurImport = sf.statements.some((st) => ts.isImportDeclaration(st) && st.moduleSpecifier.getText().slice(1, -1) === "@/lib/isi");
  const scan = (n) => {
    if (ts.isImportSpecifier(n) && n.name.text === "isi" && n.parent.parent.parent.moduleSpecifier.getText().slice(1, -1) === "@/lib/isi") return;
    if ((ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isParameter(n) || ts.isImportSpecifier(n) || ts.isBindingElement(n)) && n.name && ts.isIdentifier(n.name) && n.name.text === "isi") bound = true;
    ts.forEachChild(n, scan);
  };
  scan(sf);
  const edits = [];
  const mine = new Map(sites.map((s) => [s.line, s]));
  const visit = (n) => {
    if (isRep(n) && !(ts.isPropertyAccessExpression(n.parent) && REP.includes(n.parent.name.text) && ts.isCallExpression(n.parent.parent) && n.parent.parent.expression === n.parent)) {
      const links = [];
      let c = n;
      while (isRep(c)) { links.unshift(c); c = c.expression.expression; }
      const first = Math.min(...links.map((l) => sf.getLineAndCharacterOfPosition(l.expression.name.getStart()).line + 1));
      const s = mine.get(first);
      if (s && !skip.has(s.file.replace(/^src\//, "") + ":" + s.line) && ((s.kind === "literal" && s.l2 === "match") || (any && s.l2 !== "MISMATCH"))) {
        const why = [];
        if (bound) why.push("the name isi is bound in the file");
        const phs = [];
        for (const l of links) {
          const a = l.arguments[0], v = l.arguments[1];
          if (!a || !ts.isStringLiteral(a) || !/^\{[a-z_0-9]+\}$/.test(a.text)) why.push("pattern is not a plain {word} string");
          else phs.push(a.text.slice(1, -1));
          if (!v || ts.isFunctionLike(v)) why.push("function replacer or no value");
        }
        if (new Set(phs).size !== phs.length) why.push("a placeholder twice in the chain");
        if (why.length) skipped.push({ id: s.id, file, line: s.line, why: [...new Set(why)].join("; ") });
        else {
          const lineStart = text.lastIndexOf("\n", c.getStart()) + 1;
          const indent = text.slice(lineStart).match(/^\s*/)[0];
          const parts = links.map((l, i) => {
            const v = l.arguments[1].getText();
            return v === phs[i] ? phs[i] : `${phs[i]}: ${v}`;
          });
          const one = `isi(${c.getText()}, { ${parts.join(", ")} })`;
          const out = one.length + indent.length > 140 && !one.includes("\n")
            ? `isi(${c.getText()}, {\n${parts.map((p) => `${indent}  ${p},`).join("\n")}\n${indent}})`
            : one;
          edits.push({ from: c.getStart(), to: n.getEnd(), out });
          converted++;
        }
      }
      // do not descend into this chain's links (nested sites are separate chains inside the VALUES: visit them)
      for (const l of links) for (const a of l.arguments) visit(a);
      visit(c);
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  if (!edits.length) continue;
  // inner edits first would overlap outer ones: skip an edit that sits inside another and report it for a second pass
  edits.sort((a, b) => b.from - a.from);
  let outText = text;
  const applied = [];
  for (const e of edits) {
    if (applied.some((x) => e.from >= x.from && e.to <= x.to)) { skipped.push({ file, line: sf.getLineAndCharacterOfPosition(e.from).line + 1, why: "nested in another converted chain: run again" }); continue; }
    if (applied.some((x) => x.from >= e.from && x.to <= e.to)) { skipped.push({ file, line: sf.getLineAndCharacterOfPosition(e.from).line + 1, why: "contains another converted chain: run again" }); continue; }
    outText = outText.slice(0, e.from) + e.out + outText.slice(e.to);
    applied.push(e);
  }
  const imports = [...sf.statements].filter(ts.isImportDeclaration);
  const last = imports.at(-1);
  const delta = applied.reduce((n2, e) => n2 + (e.out.length - (e.to - e.from)), 0);
  const insertAt = last ? last.getEnd() : 0;
  // the import goes after the last import (its end is before every edit unless an edit is inside the import list, which it is not)
  const shifted = applied.filter((e) => e.to <= insertAt).reduce((n2, e) => n2 + (e.out.length - (e.to - e.from)), 0);
  const at = insertAt + shifted;
  if (!hasOurImport) outText = outText.slice(0, at) + `\nimport { isi } from "@/lib/isi";` + outText.slice(at);
  void delta;
  if (write) fs.writeFileSync(abs, outText);
}
console.log(JSON.stringify({ prefix, converted, skipped: skipped.length, skippedList: skipped }, null, 1));
