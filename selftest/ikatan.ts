/**
 * AR-79 · guard unit, Part E: L1's CARRIED NOTE, THE BARE-OBJECT LOG RULE, BY BINDING (Sharon's Option 2). L1-N01's pattern finds a log call that passes the database's message, details, hint, stack or a bare error
 * object, but its bare-object part knows only the names `error`, `e` and `err`. A catch clause that binds another name and logs it whole carries the same message.
 *
 * This reads each .ts/.tsx file with the TypeScript compiler API the repository already uses (no new dependency), collects every name an error is BOUND to (a catch clause's variable, an `error` destructured from a
 * call result, renamed or not, the first parameter of a promise `.catch(...)` callback whatever its name) and every `.reason` of a settled result, and refuses a log call (console.*, logger.*, log.info/warn/error/debug)
 * that passes such a binding WHOLE or turned into TEXT: as the argument, in a template literal, through String(), `+ ""`, JSON.stringify(), `.toString()`, inside an array, a spread, an object literal (shorthand or
 * not). A property of it (`.code`, `.name`) and a call that is not a log call (catatGalat and catatGalatAuth are the only sinks that may receive a whole error) are not findings.
 */
import ts from "typescript";

const LOG = /^(?:console\.[a-z]+|logger\.[a-z]+|log\.(?:info|warn|error|debug))$/;

function namaLog(e: ts.Expression): string {
  if (ts.isPropertyAccessExpression(e)) return `${namaLog(e.expression)}.${e.name.text}`;
  if (ts.isIdentifier(e)) return e.text;
  return "";
}

function kumpulIkatan(sf: ts.SourceFile): Set<string> {
  const nama = new Set<string>();
  const dariPola = (p: ts.BindingName) => { if (ts.isIdentifier(p)) nama.add(p.text); else p.elements.forEach((el) => { if (ts.isBindingElement(el)) dariPola(el.name); }); };
  const kunjungi = (n: ts.Node) => {
    if (ts.isCatchClause(n) && n.variableDeclaration) dariPola(n.variableDeclaration.name);
    // `error` destructured from a call result, renamed or not: { error }, { error: dbError }, { data, error: e }
    if (ts.isVariableDeclaration(n) && ts.isObjectBindingPattern(n.name)) {
      for (const el of n.name.elements) {
        const sumber = el.propertyName && ts.isIdentifier(el.propertyName) ? el.propertyName.text : ts.isIdentifier(el.name) ? el.name.text : "";
        if (sumber === "error" || sumber === "galat") dariPola(el.name);
      }
    }
    // a promise `.catch((x) => ...)`: the first parameter, whatever its name
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "catch") {
      const f = n.arguments[0];
      if (f && (ts.isArrowFunction(f) || ts.isFunctionExpression(f)) && f.parameters[0]) dariPola(f.parameters[0].name);
    }
    ts.forEachChild(n, kunjungi);
  };
  kunjungi(sf);
  return nama;
}

/** does this expression carry the error whole, or as text? */
function membawa(e: ts.Expression, ikatan: Set<string>): boolean {
  const e0 = ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) ? e.expression : e;
  if (e0 !== e) return membawa(e0, ikatan);
  if (ts.isIdentifier(e)) return ikatan.has(e.text);
  // the .reason of a settled result
  if (ts.isPropertyAccessExpression(e) && e.name.text === "reason") return true;
  if (ts.isTemplateExpression(e)) return e.templateSpans.some((s) => membawa(s.expression, ikatan));
  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken) return membawa(e.left, ikatan) || membawa(e.right, ikatan);
  if (ts.isArrayLiteralExpression(e)) return e.elements.some((x) => membawa(ts.isSpreadElement(x) ? x.expression : x, ikatan));
  if (ts.isSpreadElement(e)) return membawa(e.expression, ikatan);
  if (ts.isObjectLiteralExpression(e)) return e.properties.some((p) => (ts.isShorthandPropertyAssignment(p) && ikatan.has(p.name.text)) || (ts.isPropertyAssignment(p) && membawa(p.initializer, ikatan)) || (ts.isSpreadAssignment(p) && membawa(p.expression, ikatan)));
  if (ts.isCallExpression(e)) {
    const f = e.expression;
    // String(e), JSON.stringify(e), e.toString()
    if (ts.isIdentifier(f) && f.text === "String") return e.arguments.some((a) => membawa(a, ikatan));
    if (ts.isPropertyAccessExpression(f) && namaLog(f) === "JSON.stringify") return e.arguments.some((a) => membawa(a, ikatan));
    if (ts.isPropertyAccessExpression(f) && f.name.text === "toString") return membawa(f.expression, ikatan);
  }
  return false;
}

/** the log calls of one file that pass a bound error whole or as text */
export function periksaBerkas(path: string, teks: string): string[] {
  const salah: string[] = [];
  const sf = ts.createSourceFile(path, teks, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const ikatan = kumpulIkatan(sf);
  const kunjungi = (n: ts.Node) => {
    if (ts.isCallExpression(n) && LOG.test(namaLog(n.expression))) {
      for (const a of n.arguments) {
        if (membawa(a, ikatan)) {
          const baris = sf.getLineAndCharacterOfPosition(a.getStart()).line + 1;
          salah.push(`${path}:${baris}: ${namaLog(n.expression)}(…) passes a bound error whole or as text («${a.getText(sf).replace(/\s+/g, " ").slice(0, 50)}»): only its code may be logged (or catatGalat)`);
        }
      }
    }
    // a promise `.catch(log)`-style call: a log function handed the error by the promise itself
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "catch") {
      const f = n.arguments[0];
      if (f && LOG.test(namaLog(f))) salah.push(`${path}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}: .catch(${namaLog(f)}) logs the error whole`);
    }
    ts.forEachChild(n, kunjungi);
  };
  kunjungi(sf);
  return salah;
}

export function periksaIkatan(berkas: Record<string, string>): string[] {
  return Object.entries(berkas).filter(([f]) => /\.tsx?$/.test(f)).flatMap(([f, t]) => periksaBerkas(f, t));
}
