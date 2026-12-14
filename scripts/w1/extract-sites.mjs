#!/usr/bin/env node
/**
 * W1 step 0: every template-fill site in src/ (a `.replace`/`.replaceAll` chain with a {word} placeholder in ANY link,
 * so a chain whose last link takes its token from a conditional is not lost), every other use of a placeholder literal,
 * the placeholders the copy table declares for the site's key, the class of the value filled, and the sink of the sentence.
 *
 *   node scripts/w1/extract-sites.mjs [root=.] [out.json]
 *
 * Read-only. The same extractor runs again on the converted tree (L1): the set of (sentence expression, placeholder -> value
 * expression) per site must equal this run's, difference by difference.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(process.argv[2] ?? ".");
const outFile = process.argv[3];
const PH = /\{([a-z_0-9]+)\}/g;
const phs = (s) => [...s.matchAll(PH)].map((m) => m[1]);
const PERSON = /^(nama|alasan|kelas|kursus|sekolah|daftar|nomor|pesan|catatan|murid)$/;
const REP = ["replace", "replaceAll"];

function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
  }
  return out;
}
const parse = (f) =>
  ts.createSourceFile(f, fs.readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const rel = (f) => path.relative(root, f).split(path.sep).join("/");
const files = walk(path.join(root, "src")).sort();

// the copy table: key -> placeholders declared over all its strings (default, en, variants)
const table = new Map();
{
  const visit = (n) => {
    if (ts.isPropertyAssignment(n) && ts.isStringLiteral(n.name) && ts.isObjectLiteralExpression(n.initializer)) {
      const set = new Set();
      const g = (m) => {
        if (ts.isStringLiteralLike(m)) for (const p of phs(m.text)) set.add(p);
        ts.forEachChild(m, g);
      };
      g(n.initializer);
      if (!table.has(n.name.text)) table.set(n.name.text, set);
    }
    ts.forEachChild(n, visit);
  };
  visit(parse(path.join(root, "src/lib/hle.ts")));
}

const isRep = (n) => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && REP.includes(n.expression.name.text);
const patOf = (a) => (!a ? null : ts.isStringLiteralLike(a) || ts.isRegularExpressionLiteral(a) ? a.text : ts.isTemplateExpression(a) ? a.getText() : null);
// a token in a regular expression such as /{4}/ is a quantifier, not a placeholder: require a letter or underscore first
const hasToken = (p) => p !== null && (/\{[a-z_][a-z_0-9]*\}/.test(p) || /\\\{[a-z_(]/.test(p) || /\{\$\{/.test(p));
const anyToken = (n) => {
  for (let c = n; isRep(c); c = c.expression.expression) if (hasToken(patOf(c.arguments[0]))) return true;
  return false;
};

function sinkOf(n, relPath) {
  let p = n.parent;
  while (
    p &&
    (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isNonNullExpression(p) || ts.isConditionalExpression(p) ||
      (ts.isBinaryExpression(p) && ["??", "||", "+"].includes(p.operatorToken.getText())))
  )
    p = p.parent;
  if (p && ts.isJsxExpression(p)) {
    if (ts.isJsxAttribute(p.parent)) return /^(href|src|action|formAction)$/.test(p.parent.name.getText()) ? "href or URL" : "attribute (JSX)";
    return "JSX text";
  }
  if (p && ts.isJsxAttribute(p)) return "attribute (JSX)";
  if (/(email|surel|mail|cetak|pdf|xlsx|csv|unduh)/i.test(relPath) || relPath.startsWith("src/components/sertifikat/")) return "plain text (email, print, PDF or file): by file path";
  return "string value, to trace";
}

const norm = (x) => x.replace(/\s+/g, " ").trim();
// the sentence expression without the translator wrapper: s("k"), sl("k") and a bare "k" are the same sentence
const normKey = (n) => (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && ["s", "sl"].includes(n.expression.text) && n.arguments.length === 1 ? norm(n.arguments[0].getText()) : norm(n.getText()));
const propsOf = (o) => o.properties.map((p) => (ts.isShorthandPropertyAssignment(p) ? "{" + p.name.text + "}=" + p.name.text : ts.isPropertyAssignment(p) ? "{" + p.name.getText().replace(/^["']|["']$/g, "") + "}=" + norm(p.initializer.getText()) : "?")).sort().join(" ; ");
const sites = [];
const other = [];
const isiCalls = [];
const helperDefs = [];
for (const f of files) {
  const sf = parse(f);
  const rp = rel(f);
  const line = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const visit = (n) => {
    if (isRep(n) && anyToken(n)) {
      const parent = n.parent;
      const inner = ts.isPropertyAccessExpression(parent) && REP.includes(parent.name.text) && ts.isCallExpression(parent.parent) && parent.parent.expression === parent;
      if (!inner) {
        const links = [];
        let c = n;
        while (isRep(c)) {
          links.unshift(c);
          c = c.expression.expression;
        }
        const recv = c;
        let kind = "other-expression", key = null;
        if (ts.isCallExpression(recv) && ts.isIdentifier(recv.expression)) {
          const a = recv.arguments[0];
          if (a && (ts.isStringLiteralLike(a) || ts.isNoSubstitutionTemplateLiteral(a))) {
            kind = "literal";
            key = a.text;
          }
          else kind = "call-dynamic-key";
        } else if (ts.isIdentifier(recv) || ts.isPropertyAccessExpression(recv)) kind = "variable";
        else if (ts.isStringLiteralLike(recv)) kind = "string-literal";
        const fills = links.map((l) => {
          const a = l.arguments[0];
          const pat = patOf(a);
          const ph = pat !== null && hasToken(pat) ? (pat.match(/[a-z_][a-z_0-9]*/g) ?? [""])[0] : "?";
          return { ph, value: l.arguments[1] ? l.arguments[1].getText().slice(0, 90) : "", line: line(l.expression.name.getStart()) };
        });
        const declared = key && table.has(key) ? [...table.get(key)].sort() : null;
        const filled = [...new Set(fills.map((x) => x.ph))].sort();
        const mismatch = declared !== null && (declared.join() !== filled.join());
        sites.push({
          file: rp,
          line: Math.min(...fills.map((x) => x.line)),
          lines: [...new Set(fills.map((x) => x.line))].sort((a, b) => a - b),
          kind,
          key,
          sentence: recv.getText().slice(0, 100),
          fills,
          declared,
          l2: declared === null ? "key not literal" : mismatch ? "MISMATCH" : "match",
          sig: normKey(recv) + " | " + links.map((l) => norm(patOf(l.arguments[0]) ?? "?") + "=" + norm(l.arguments[1]?.getText() ?? "")).sort().join(" ; "),
          person: fills.some((x) => PERSON.test(x.ph)),
          sink: sinkOf(n, rp),
        });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  // the converted form: isi(sentence, { a: x, b: y }) of src/lib/isi.ts; its signature equals the chain's for the same fills
  // the helpers that fill a sentence in the base tree: the shared one (src/lib/isi.ts), the old pengerjaan-tampil.isi, isiKalimat,
  // and a local arrow named isi that fills by split/join or replaceAll. Their calls are sites of the same kind, compared by the same signature.
  const importsOld = /import \{[^}]*\bisi\b[^}]*\} from "(@\/lib|\.)\/pengerjaan-tampil"/.test(sf.text);
  const localHelper = /const isi = \([^)]*\) =>[\s\S]{0,160}\{\$\{/.test(sf.text) || /const isi = \(teks: string, v: Record<string, string>\)/.test(sf.text);
  const vd = (n) => {
    // a hand-rolled filler: .split(`{${k}}`) or .replaceAll(`{${k}}`, v) with the token built at run time
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && ["split", "replaceAll", "replace"].includes(n.expression.name.text) && n.arguments[0] && ts.isTemplateExpression(n.arguments[0]) && /\{\$\{/.test(n.arguments[0].getText()))
      helperDefs.push({ file: rp, line: line(n.getStart()), text: norm(n.getText()).slice(0, 120) });
    ts.forEachChild(n, vd);
  };
  vd(sf);
  const vi = (n) => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && ["isi", "isiKalimat"].includes(n.expression.text) && n.arguments.length === 2 && ts.isObjectLiteralExpression(n.arguments[1])
        && (/from "@\/lib\/isi"/.test(sf.text) || importsOld || localHelper || n.expression.text === "isiKalimat")) {
      isiCalls.push({ file: rp, line: line(n.getStart()), sig: normKey(n.arguments[0]) + " | " + propsOf(n.arguments[1]) });
    }
    ts.forEachChild(n, vi);
  };
  vi(sf);

  if (rp !== "src/lib/hle.ts") {
    const v2 = (n) => {
      if (ts.isStringLiteralLike(n) && /^\{[a-z_][a-z_0-9]*\}$/.test(n.text)) {
        const p = n.parent;
        let inSite = false;
        for (let a = p; a && !inSite; a = a.parent) if (isRep(a) && anyToken(a)) inSite = true;
        if (isRep(p) && p.arguments[0] === n) inSite = true;
        if (!inSite) other.push({ file: rp, line: line(n.getStart()), text: n.text, via: (p.parent ?? p).getText().slice(0, 100) });
      }
      ts.forEachChild(n, v2);
    };
    v2(sf);
  }
}

sites.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
sites.forEach((s, i) => (s.id = "W1-S" + String(i + 1).padStart(3, "0")));
other.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
other.forEach((o, i) => (o.id = "W1-U" + String(i + 1).padStart(3, "0")));

// every physical line that holds a `.replace(` with a {word} first argument must belong to a site
const matchLines = [];
for (const f of files) fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => { if (/\.replace(All)?\(\s*["'`/]\\?\{[a-z_($]/.test(l)) matchLines.push(rel(f) + ":" + (i + 1)); });
const covered = new Set(sites.flatMap((s) => s.lines.map((l) => s.file + ":" + l)));
const lineWithoutSite = matchLines.filter((k) => !covered.has(k));

const count = (arr, f) => arr.reduce((m, x) => ((m[f(x)] = (m[f(x)] ?? 0) + 1), m), {});
const summary = {
  root: path.basename(root),
  tableKeys: table.size,
  sites: sites.length,
  siteFiles: new Set(sites.map((s) => s.file)).size,
  matchingLines: matchLines.length,
  matchingLinesWithoutASite: lineWithoutSite,
  otherUses: other.length,
  otherUseFiles: new Set(other.map((o) => o.file)).size,
  byKind: count(sites, (s) => s.kind),
  l2: count(sites, (s) => s.l2),
  personTypedSites: sites.filter((s) => s.person).length,
  bySink: count(sites, (s) => s.sink),
};
summary.isiCalls = isiCalls.length;
summary.helperDefs = helperDefs.length;
if (outFile) fs.writeFileSync(outFile, JSON.stringify({ summary, sites, other, isiCalls, helperDefs }, null, 1) + "\n");
console.log(JSON.stringify(summary, null, 1));
