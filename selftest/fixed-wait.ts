/**
 * FIXED WAITS IN audit/ AND selftest/ (D1 lesson, 23 Dec): a walk or a test that waits a set time, not for the event,
 * passes when the machine is quick enough and fails, or proves nothing, when it is not.
 *
 * A fixed wait without a reason is counted per file; selftest/fixed-wait.json holds the counts that already stood.
 * A reason is a comment on one of the wait's own lines:  // wait: <why time itself is needed>   (SQL: -- wait: ...)
 *
 * The list is written by this file, never by hand:  npx tsx selftest/fixed-wait.ts --write
 * It refuses to raise a count. A file that holds fewer than the list allows fails too, so a removed wait leaves no room
 * for a new one: run the writer after removing one. After two branches are joined, explain the new waits, then run it
 * again. Any rise in the list is refused by the reviewer.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ROOTS = ["audit", "selftest"];
export const LIST = "selftest/fixed-wait.json";
/** This rule and its planted examples spell the very words they look for. */
const OWN = ["selftest/fixed-wait.ts", "selftest/fixed-wait.test.ts"];
const SOURCE = /\.(ts|tsx|mjs|cjs|js|sql|sh)$/;
const REASON = /(\/\/|\/\*|--|#)\s*wait:\s*\S{3,}/;

const WAITS = [
  /\bwaitForTimeout\s*\(/g,
  /\bpg_sleep(_for|_until)?\s*\(/g,
  /new Promise(<[^>\n]*>)?\s*\([^;{}]{0,60}=>\s*\{?\s*setTimeout\s*\(/g,
  /new Promise(<[^>\n]*>)?\s*\(\s*(async\s+)?function\b[^;{}]{0,60}\{\s*setTimeout\s*\(/g,
];
/** `const NAME = (…) => <a one-statement wait>`: every call of NAME is a wait too. */
const HELPER = /\b(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:\([^)\n]*\)|[\w$]+)(?:\s*:[^=\n]+)?\s*=>\s*(?!\{)([^\n]*)/g;

function files(root: string, dir: string): string[] {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? (d.name === "node_modules" ? [] : files(root, `${dir}/${d.name}`))
      : SOURCE.test(d.name) && !OWN.includes(`${dir}/${d.name}`) ? [`${dir}/${d.name}`] : []);
}

function helpers(text: string): string[] {
  return [...text.matchAll(HELPER)]
    .filter((m) => /\bwaitForTimeout\s*\(|^new Promise\b.*\bsetTimeout\s*\(/.test(m[2])).map((m) => m[1]);
}

/** whether the text before a match on its own line leaves the match inside a comment */
function inComment(file: string, before: string): boolean {
  let p = before.replace(/\/\*.*?\*\//g, " ").trim();
  if (p.includes("*/")) p = p.slice(p.lastIndexOf("*/") + 2).trim(); // a block comment from an earlier line ends here
  if (file.endsWith(".sh")) return p.startsWith("#");
  if (file.endsWith(".sql") && p.startsWith("--")) return true;
  return /^(\/\/|\/\*|\*(\s|$))/.test(p);
}

/** file → the lines (1-based) of its fixed waits that carry no reason */
export function unexplained(root: string): Map<string, number[]> {
  const texts = ROOTS.flatMap((d) => files(root, d)).sort().map((f) => [f, readFileSync(join(root, f), "utf8")] as const);
  const known = new Set(texts.flatMap(([, t]) => helpers(t)));
  const out = new Map<string, number[]>();
  for (const [f, text] of texts) {
    const lines = text.split("\n");
    const imported = [...text.matchAll(/\bimport\s*\{([^}]*)\}\s*from/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()));
    const names = [...new Set([...helpers(text), ...imported.filter((n) => known.has(n))])];
    const calls = names.map((n) => new RegExp(`(?<![.\\w$])${n.replace(/\$/g, "\\$")}\\s*\\(`, "g"));
    const found: number[] = [];
    for (const re of [...WAITS, ...calls]) for (const m of text.matchAll(re)) {
      const first = text.slice(0, m.index).split("\n").length;
      const last = first + m[0].split("\n").length - 1;
      const column = m.index - (text.lastIndexOf("\n", m.index - 1) + 1);
      if (inComment(f, lines[first - 1].slice(0, column))) continue; // a comment that names a wait is not one
      if (lines.slice(first - 1, last).some((l) => REASON.test(l))) continue;
      found.push(first);
    }
    if (found.length) out.set(f, found.sort((a, b) => a - b));
  }
  return out;
}

export function listed(root: string): Record<string, number> {
  return existsSync(join(root, LIST)) ? JSON.parse(readFileSync(join(root, LIST), "utf8")) : {};
}

type Count = { file: string; holds: number; allows: number; at: number[] };

/** Every file whose unexplained fixed waits are not the number the list allows. */
function differences(root: string): Count[] {
  const allowed = listed(root), found = unexplained(root);
  return [...new Set([...Object.keys(allowed), ...found.keys()])].sort()
    .map((file) => ({ file, holds: found.get(file)?.length ?? 0, allows: allowed[file] ?? 0, at: found.get(file) ?? [] }))
    .filter((c) => c.holds !== c.allows);
}
const rise = (c: Count) => `${c.file}: ${c.holds} fixed waits without «wait: <reason>», the list allows ${c.allows} (lines ${c.at.join(", ")})`;

export function waitProblems(root: string): string[] {
  return differences(root).map((c) => c.holds > c.allows ? rise(c)
    : `${c.file}: the list allows ${c.allows} and the file holds ${c.holds}; write the list again: npx tsx selftest/fixed-wait.ts --write`);
}

/** Writes the list. With a list already there, a count may only fall: rises are returned and nothing is written. */
export function writeList(root: string): string[] {
  const rises = existsSync(join(root, LIST)) ? differences(root).filter((c) => c.holds > c.allows).map(rise) : [];
  if (rises.length === 0) {
    const counts = Object.fromEntries([...unexplained(root)].map(([f, at]) => [f, at.length]));
    writeFileSync(join(root, LIST), `${JSON.stringify(counts, null, 2)}\n`);
  }
  return rises;
}

if (process.argv[1]?.endsWith("fixed-wait.ts") && process.argv.includes("--write")) {
  const rises = writeList(process.cwd());
  if (rises.length) { console.error(`not written, a count would rise:\n${rises.join("\n")}`); process.exit(1); }
  console.log(`${LIST}: ${Object.values(listed(process.cwd())).reduce((a, b) => a + b, 0)} unexplained fixed waits listed`);
}
