/**
 * FIXED WAITS IN audit/ AND selftest/ (D1 lesson, 23 Dec): a walk or a test that waits a set time, not for the event,
 * passes when the machine is quick enough and fails, or proves nothing, when it is not.
 *
 * A fixed wait without a reason is counted per file; selftest/fixed-wait.json holds the counts that already stood.
 * A reason is a comment on one of the wait's own lines:  // wait: <why time itself is needed>   (SQL: -- wait: ...)
 *
 * The list is written by this file, never by hand:  npx tsx selftest/fixed-wait.ts --write
 * It refuses to raise a count. After two branches are joined, explain the new waits, then run it again.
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
      if (/^\s*(\/\/|\*|\/\*|--|#)/.test(lines[first - 1])) continue; // a comment that names a wait is not one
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

/** Every file that holds more unexplained fixed waits than the list allows. */
export function waitProblems(root: string): string[] {
  const allowed = listed(root);
  return [...unexplained(root)].filter(([f, at]) => at.length > (allowed[f] ?? 0)).map(([f, at]) =>
    `${f}: ${at.length} fixed waits without «wait: <reason>», the list allows ${allowed[f] ?? 0} (lines ${at.join(", ")})`);
}

/** Writes the list. With a list already there, a count may only fall: rises are returned and nothing is written. */
export function writeList(root: string): string[] {
  const rises = existsSync(join(root, LIST)) ? waitProblems(root) : [];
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
