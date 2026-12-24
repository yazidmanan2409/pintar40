/**
 * PROD-GUARD (4.1, stage 0): NOTHING REACHES PRODUCTION BY ITSELF. Production changes by hand only, from main, in a GitHub
 * environment where the owner approves the run. What starts by itself (a timer, a push, a pull request) holds no credential
 * that can change production, and the request files start nothing.
 *
 * It reads the workflow files with a YAML reader, as GitHub does, so how a line is written makes no difference, and a file
 * it can't read, or a part it doesn't expect, is a finding. What it can't see is GitHub itself: whether the environments exist,
 * who approves, and whether a credential still stands at repository level. Those are the owner's settings and have trials of
 * their own. A job that names an environment without rules is not protected, whatever this test says.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

/** EVERY credential, and the environments where it may stand. A name that isn't here is a finding: whoever adds one says here what may hold it. */
const drill = ["staging-recovery-drill"];
const STANDS: Record<string, string[]> = {
  // production
  VERCEL_PRODUCTION_TOKEN: ["production", "production-recovery", "escrow"],
  PRODUCTION_SUPABASE_SETTINGS_TOKEN: ["production", "escrow"],
  PRODUCTION_SUPABASE_DB_PASSWORD: ["production"],
  PRODUCTION_SMTP_PASSWORD: ["production"],
  PRODUCTION_SUPABASE_BACKUPS_TOKEN: ["production", "production-read"],   // reads the list of backups, nothing else
  RECOVERY_PRIVATE_KEY: ["production-recovery"], RECOVERY_KEY_PASSPHRASE: ["production-recovery"],
  // staging. What can change it stands behind the owner's approval; the nightly check has a login of its own that only reads
  STAGING_FACTS_DB_URL: ["staging-read"],
  VERCEL_STAGING_TOKEN: ["staging", ...drill], STAGING_SMTP_PASSWORD: ["staging", ...drill], GS_MAILBOX_PASSWORD: ["staging", ...drill],
  STAGING_SUPABASE_ACCESS_TOKEN: ["staging"], STAGING_SUPABASE_DB_URL: ["staging", "backup", ...drill],
  // the suspended backup, and the rehearsal
  AWS_BACKUP_WRITER_KEY_ID: ["backup", "escrow", "production"], AWS_BACKUP_WRITER_SECRET: ["backup", "escrow", "production"],
  AWS_BACKUP_READER_KEY_ID: ["production-recovery", ...drill], AWS_BACKUP_READER_SECRET: ["production-recovery", ...drill],
  PRODUCTION_DB_BACKUP_PASSWORD: ["production"], STAGING_DB_BACKUP_PASSWORD: ["backup"],
  PRODUCTION_SUPABASE_STORAGE_S3_KEY_ID: ["production"], PRODUCTION_SUPABASE_STORAGE_S3_SECRET: ["production"],
  STAGING_SUPABASE_STORAGE_S3_KEY_ID: ["backup"], STAGING_SUPABASE_STORAGE_S3_SECRET: ["backup"],
  STAGING_DRILL_PRIVATE_KEY: drill, REHEARSAL_STORAGE_S3_KEY_ID: drill, REHEARSAL_STORAGE_S3_SECRET: drill, REHEARSAL_SUPABASE_ACCESS_TOKEN: drill,
  REHEARSAL_SUPABASE_DB_URL: drill, REHEARSAL_VERCEL_BYPASS: drill,
};
/** Every environment a job may name. GitHub makes an unknown one by itself, without any rule. */
const ENVIRONMENTS = ["production", "production-read", "production-recovery", "escrow", "staging", "staging-read", "backup", ...drill];
/** The environments a workflow with a timer may name. The first two hold only what reads, because nobody approves a run there. The rehearsal's holds more:
 * its one timer is off, and BY_TIMER says what that timer may ask for: nothing that can change staging. */
const FOR_TIMERS = ["staging-read", "production-read", ...drill];
/** Who may start or stop other workflows with GitHub's own token: CI's first job, to cancel its own run. */
const ACTIONS_WRITE = ["ci.yml/reuse"];
/** What that job runs, word for word; and the one thing its script may send: the cancelling of its own run. */
const REUSE = { command: "node audit/ci/proof-reuse.mjs", uses: ["actions/checkout", "actions/setup-node"], script: "audit/ci/proof-reuse.mjs", sends: 'api(`/actions/runs/${GITHUB_RUN_ID}/cancel`, "POST")' };
/** Staging takes only a commit that is on main: this step, word for word, right after the checkout in each of its jobs, and no other change of commit after it. */
const ON_MAIN = `set -euo pipefail
[[ "$COMMIT" =~ ^[0-9a-f]{40}$ ]] || { echo "::error::give the full commit: 40 signs, 0 to 9 and a to f"; exit 1; }
git fetch --quiet origin main
git merge-base --is-ancestor "$COMMIT" origin/main || { echo "::error::$COMMIT is not on main"; exit 1; }
git checkout --quiet --detach "$COMMIT"
echo "commit $COMMIT, $(ls supabase/migrations/*.sql | wc -l) migrations"`;
/** The environments where the owner approves each run. */
const PROTECTED = ["production", "production-recovery", "escrow"];
/** The jobs that serve either side: how their environment follows the side, and which credentials each side may ask for. Written out, so another expression or name is a
 * finding. Production's may be asked for only behind the same comparison that chooses production's environment; so a run for staging never gets one, wherever it stands. */
const EITHER_SIDE: Record<string, { when: string; env: string; sides: string[]; production: string[]; staging: string[] }> = {
  "backup-credential.yml": { when: "inputs.target == 'production'", production: ["PRODUCTION_SUPABASE_DB_PASSWORD", "PRODUCTION_DB_BACKUP_PASSWORD"], staging: ["STAGING_SUPABASE_DB_URL", "STAGING_DB_BACKUP_PASSWORD"],
    env: "${{ inputs.target == 'production' && 'production' || 'backup' }}", sides: ["production", "backup"] },
  "recovery-target.yml": { when: "inputs.env == 'production'", production: ["PRODUCTION_SUPABASE_SETTINGS_TOKEN"], staging: ["STAGING_SUPABASE_ACCESS_TOKEN"],
    env: "${{ inputs.env == 'production' && 'production' || 'staging' }}", sides: ["production", "staging"] },
  "recovery-facts.yml": { when: "matrix.side == 'production'", production: ["PRODUCTION_SUPABASE_BACKUPS_TOKEN"], staging: ["STAGING_SUPABASE_ACCESS_TOKEN"],
    env: "${{ matrix.side == 'production' && 'production-read' || 'staging' }}", sides: ["production-read", "staging"] },
};
/** What a workflow with a timer may hold: nothing that can change production. */
const BY_TIMER: Record<string, { secrets: string[]; only?: string }> = {
  "environment-facts.yml": { secrets: ["STAGING_FACTS_DB_URL"] },
  "production-watch.yml": { secrets: ["PRODUCTION_SUPABASE_BACKUPS_TOKEN"], only: "PINTAR_PRODUCTION_WATCH" },
  "restore-drill.yml": { secrets: ["AWS_BACKUP_READER_KEY_ID", "AWS_BACKUP_READER_SECRET", "STAGING_DRILL_PRIVATE_KEY"], only: "PINTAR_RECOVERY_DRILL" },
};
/** The one name GitHub itself gives every run. */
const OWN = "GITHUB_TOKEN";
const STARTS = ["push", "pull_request", "schedule", "workflow_dispatch", "workflow_call"];
const MAIN = "github.ref == 'refs/heads/main'";
/** The whole condition of a job with a credential: main, or main AND one comparison, or main AND a bracket of comparisons joined by «or». Nothing else. */
const ATOM = "(?:inputs|vars|github)\\.\\w+ [!=]= '[\\w-]*'";
const FROM_MAIN = new RegExp(`^${MAIN.replace(/[.]/g, "\\.")}(?: && (?:${ATOM}|\\(${ATOM}(?: \\|\\| ${ATOM})*\\)))?$`);
/** What may stand in a command as it is: GitHub's own facts about the run, which nobody can type. */
const OWN_FACTS = /^\$\{\{\s*github\.(repository|server_url|run_id|run_attempt|sha)\s*\}\}$/;

export type Tree = { workflows: Record<string, string>; actions: Record<string, string>; requests: string[]; claude: string; reuse: string };

type Node = Record<string, unknown>;
const isNode = (x: unknown): x is Node => typeof x === "object" && x !== null && !Array.isArray(x);
const { load } = createRequire(import.meta.url)("js-yaml") as { load: (t: string) => unknown };
/** A file as GitHub sees it, or null when it can't be read (a name written twice in one place counts as that too). */
const read = (t: string): Node | null => { try { const d = load(t); return isNode(d) ? d : null; } catch { return null; } };
/** Every text inside a part of a file, the names included. */
const texts = (x: unknown): string[] => typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(texts) : isNode(x) ? Object.entries(x).flatMap(([k, v]) => [k, ...texts(v)]) : [];
/** What stands in ${{ }}. Read twice, because a «}}» inside quotes doesn't end it. */
const expressions = (x: unknown) => texts(x).flatMap((t) => [/\$\{\{([\s\S]*?)\}\}/g, /\$\{\{((?:'[^']*'|[^'])*?)\}\}/g].flatMap((q) => [...t.matchAll(q)].map((m) => m[1])));
/** The credentials a part asks for, in any letter case, because GitHub makes no difference. */
const secretsIn = (x: unknown) => [...new Set(expressions(x).flatMap((e) => [...e.matchAll(/\bsecrets\.([A-Za-z0-9_-]+)/gi)].map((m) => m[1].toUpperCase())))].filter((n) => n !== OWN).sort();
/** The word «secrets» in an expression without a plain name behind it: all of them, or one worked out at run time. */
const unnamed = (x: unknown) => expressions(x).some((e) => /\bsecrets\b(?!\.[A-Za-z0-9_-]+)/i.test(e.replace(/'[^']*'/g, "''")));
const jobsOf = (d: Node | null): [string, Node][] => isNode(d?.jobs) ? Object.entries(d.jobs).filter((e): e is [string, Node] => isNode(e[1])) : [];
const stepsOf = (j: Node): Node[] => Array.isArray(j.steps) ? j.steps.filter(isNode) : [];
/** The text of every command (run, or a script handed to an action) in a list of steps. */
const commandsOf = (steps: Node[]) => steps.flatMap((s) => [s.run, isNode(s.with) ? s.with.script : ""]).filter((x) => typeof x === "string").join("\n");
/** Whether a set of permissions lets a run start other workflows. Nothing written = GitHub's own setting, which nobody can see here. */
const mayStart = (p: unknown) => p === undefined || p === null || p === "write-all" || (isNode(p) && p.actions === "write");
/** Whether a condition of the allowed shape holds for a timer's run while no variable is set. */
const byTimer = (cond: string) => { const atoms = cond.replace(MAIN, "").match(new RegExp(ATOM, "g")) ?? []; return atoms.length === 0 || atoms.some((a) => { const [, what, op, val] = /^(\S+) ([!=]=) '(.*)'$/.exec(a)!; return ((what === "github.event_name" ? "schedule" : "") === val) === (op === "=="); }); };

/** Outside programs a text fetches without one exact version. */
function loose(text: string, whole: string): string[] {
  const out: string[] = [];
  const exact = (v: string) => /@\d+\.\d+\.\d+$/.test(v) || (/@\$\{(\w+)\}$/.exec(v) !== null && new RegExp(`^\\s+${/\$\{(\w+)\}$/.exec(v)![1]}: ["']?\\d+\\.\\d+\\.\\d+["']?\\s*$`, "m").test(whole));
  for (const m of text.matchAll(/\bnpm\s+(?:i|install|add)\b([^\n;&|>]*)/g)) for (const w of m[1].trim().split(/\s+/)) if (w && !w.startsWith("-") && !exact(w)) out.push(`npm ${w}`);
  for (const m of text.matchAll(/\bnpx\s+([^\n;&|>]*)/g)) if (/(^|\s)(-y|--yes|-p|--package)\b/.test(m[1]) && !/@\d+\.\d+\.\d+/.test(m[1])) out.push(`npx ${m[1].trim().slice(0, 40)}`);
  for (const m of text.matchAll(/\bpip3?\s+install\b([^\n;&|>]*)/g)) for (const w of m[1].trim().split(/\s+/)) if (w && !w.startsWith("-") && !/==\d+(\.\d+)+$/.test(w)) out.push(`pip ${w}`);
  for (const m of text.matchAll(/\bdocker\s+(?:run|pull)\b[^\n;&|]*/g)) if (!/@sha256:[0-9a-f]{64}/.test(m[0])) out.push(m[0].slice(0, 60));
  for (const m of text.matchAll(/\b(?:curl|wget)\b[^\n;&]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/g)) out.push(m[0].slice(0, 60));
  return out;
}

/** Every way the tree lets production be reached unapproved. */
export function protectionProblems(t: Tree): string[] {
  const out: string[] = [];
  for (const [f, raw] of Object.entries({ ...t.workflows, ...t.actions })) {
    const d = read(raw);
    if (!d) { out.push(`${f}: it can't be read`); continue; }
    const uses = [...jobsOf(d).flatMap(([, j]) => [j, ...stepsOf(j)]), ...(isNode(d.runs) ? stepsOf(d.runs) : [])].filter((x) => "uses" in x).map((x) => String(x.uses));
    for (const u of uses) if (!u.startsWith("./") && !/@[0-9a-f]{40}$/.test(u)) out.push(`${f}: outside code is not fixed to one exact version: ${u}`);
    if (texts(d).some((x) => /request\.txt/.test(x.split("\n").filter((l) => !/^\s*#/.test(l)).join("\n")))) out.push(`${f}: it still starts from, or reads, a request file`);
  }
  for (const [f, raw] of Object.entries(t.workflows)) {
    const d = read(raw);
    if (!d) continue;                                                        // said above
    const starts = typeof d.on === "string" ? [d.on] : Array.isArray(d.on) ? d.on.map(String) : isNode(d.on) ? Object.keys(d.on) : [];
    if (starts.length === 0) out.push(`${f}: what starts it can't be read`);
    for (const s of starts) if (!STARTS.includes(s)) out.push(`${f}: started by ${s}, which no workflow here may use`);
    if (unnamed(d) || jobsOf(d).some(([, j]) => j.secrets === "inherit")) out.push(`${f}: it takes credentials without naming them`);
    const { jobs, ...rest } = d;
    if (!isNode(jobs) || jobsOf(d).length !== Object.keys(jobs).length || jobsOf(d).length === 0) out.push(`${f}: a job in it can't be read`);
    if (secretsIn(rest).length) out.push(`${f}: it holds ${secretsIn(rest).join(", ")} for the whole file, outside any job`);
    const held = secretsIn(d);
    if ((starts.includes("push") || starts.includes("pull_request")) && held.length) out.push(`${f}: a push or a pull request starts it, and it holds ${held.join(", ")}`);
    const may = BY_TIMER[f];
    if (starts.includes("schedule") && held.length) {
      const more = held.filter((n) => !may?.secrets.includes(n));
      if (more.length) out.push(`${f}: a timer starts it, and it holds ${more.join(", ")}`);
    }
    for (const [name, j] of jobsOf(d)) {
      const at = `${f}/${name}`, mine = secretsIn(j);
      const env = typeof j.environment === "string" ? j.environment.trim() : undefined;
      const caller = typeof j.uses === "string" && j.uses.startsWith("./");
      if (j.uses !== undefined && starts.some((s) => ["push", "pull_request", "schedule"].includes(s))) out.push(`${at}: it starts by itself and calls another workflow file, whose environments this guard would have to follow`);
      const starter = mayStart(j.permissions === undefined ? d.permissions : j.permissions);
      if (starter && !ACTIONS_WRITE.includes(at)) out.push(`${at}: it may start other workflows (actions: write, or no permissions written)`);
      if (j.environment !== undefined && env === undefined) out.push(`${at}: its environment is not written as one plain name`);
      const either = env !== undefined && EITHER_SIDE[f]?.env === env ? EITHER_SIDE[f].sides : undefined;
      if (env?.includes("${{") && !either) out.push(`${at}: its environment is worked out at run time: ${env}`);
      else if (env && !either && !ENVIRONMENTS.includes(env)) out.push(`${at}: ${env} is an environment this guard doesn't know`);
      if (starts.includes("schedule") && env && !(either ?? [env]).every((e) => FOR_TIMERS.includes(e))) out.push(`${at}: a timer starts it, and it names ${env}, where the owner approves each run`);
      if (mine.length === 0 && !env && !starter) continue;
      const cmd = commandsOf(stepsOf(j));
      if (f === "staging.yml") {
        const steps = stepsOf(j), taken = steps.map((s, i) => String(s.uses ?? "").startsWith("actions/checkout@") ? i : -1).filter((i) => i >= 0), next = steps[(taken[0] ?? -1) + 1] ?? {};
        const plain = Object.keys(next).every((k) => ["name", "env", "run"].includes(k)) && JSON.stringify(next.env) === JSON.stringify({ COMMIT: "${{ inputs.commit }}" });
        if (taken.length !== 1 || !plain || String(next.run).trim() !== ON_MAIN || [...cmd.matchAll(/\bgit\s+(?:checkout|switch|reset|pull|merge)\b(?!-)/g)].length !== 1) out.push(`${at}: staging would take a commit that isn't on main`);
      }
      if (starter && ACTIONS_WRITE.includes(at)) {
        const more = stepsOf(j).map((s) => String(s.uses ?? "").split("@")[0]).filter((u) => u && !REUSE.uses.includes(u));
        if (cmd.trim() !== REUSE.command || more.length) out.push(`${at}: it may stop other runs, so it runs «${REUSE.command}» and nothing else`);
      }
      for (const m of cmd.matchAll(/\$\{\{[\s\S]*?\}\}/g)) if (!OWN_FACTS.test(m[0])) out.push(`${at}: ${m[0]} is pasted into a command beside a credential`);
      if (mine.length === 0 && !env) continue;
      if (!env && !caller) out.push(`${at}: it holds ${mine.join(", ")} outside any environment`);
      const cond = String(j.if ?? "").trim().replace(/^\$\{\{\s*([\s\S]*?)\s*\}\}$/, "$1");
      if (!FROM_MAIN.test(cond)) out.push(`${at}: it doesn't run from main only: ${cond || "no condition"}`);
      if (starts.includes("schedule") && may?.only && byTimer(cond)) out.push(`${at}: its timer isn't off until ${may.only} is «on»`);
      const places = caller ? ["staging-read"] : either ?? (env ? [env] : []);
      if (either) {
        const side = EITHER_SIDE[f], behind = side.when.replace(/[.]/g, "\\.");
        const production = new RegExp(`^\\s*${behind} && secrets\\.\\w+ \\|\\| (?:''|secrets\\.(?:${side.staging.join("|")}))\\s*$`);
        for (const n of mine) if (![...side.production, ...side.staging].includes(n)) out.push(`${at}: ${n} is not one of the credentials written down for either side`);
        for (const e of expressions(j)) if (side.production.some((n) => new RegExp(`\\bsecrets\\.${n}\\b`, "i").test(e)) && !production.test(e)) out.push(`${at}: production's credential is asked for without «${side.when}» in front: ${e.trim()}`);
      }
      for (const n of mine) {
        if (!STANDS[n]) out.push(`${at}: it asks for ${n}, a credential this guard doesn't know`);
        else if (places.length && !places.some((p) => STANDS[n].includes(p))) out.push(`${at}: ${n} may not stand in ${places.join(" or ")}`);
      }
      for (const w of loose(cmd, raw)) out.push(`${at}: outside code is not fixed to one exact version: ${w}`);
      const images = [j.container, ...(isNode(j.services) ? Object.values(j.services) : [])].filter((x) => x !== undefined).map((x) => String(isNode(x) ? x.image : x));
      for (const m of images) if (!/@sha256:[0-9a-f]{64}$/.test(m)) out.push(`${at}: outside code is not fixed to one exact version: ${m}`);
      if (places.some((p) => PROTECTED.includes(p)) && starts.some((s) => s !== "workflow_dispatch")) out.push(`${at}: a job for production isn't started by hand only`);
    }
  }
  const sent = [...t.reuse.matchAll(/["'`](?:POST|PUT|PATCH|DELETE)["'`]/g)].length;
  if (sent !== 1 || !t.reuse.includes(REUSE.sends) || /dispatches|\bgh\s/.test(t.reuse)) out.push(`${REUSE.script}: it sends something else than the cancelling of its own run`);
  for (const r of t.requests) {
    if (!t.claude.includes(`\`${r.replace(/-request\.txt$/, "")}\``)) out.push(`CLAUDE.md doesn't name the request file ${r}`);
  }
  return out;
}

/** The tree on disk. */
export function readTree(root: string): Tree {
  const gh = join(root, ".github"), wf = join(gh, "workflows"), ac = join(gh, "actions");
  const yml = (f: string) => /\.ya?ml$/.test(f);
  return {
    workflows: Object.fromEntries(readdirSync(wf).filter(yml).map((f) => [f, readFileSync(join(wf, f), "utf8")])),
    actions: existsSync(ac) ? Object.fromEntries((readdirSync(ac, { recursive: true }) as string[]).filter(yml).map((f) => [`actions/${f}`, readFileSync(join(ac, f), "utf8")])) : {},
    requests: readdirSync(gh).filter((f) => f.endsWith("-request.txt")).sort(),
    claude: readFileSync(join(root, "CLAUDE.md"), "utf8"),
    reuse: existsSync(join(root, REUSE.script)) ? readFileSync(join(root, REUSE.script), "utf8") : "",
  };
}

/** The places where GitHub looks for the file that says whose approval counts, in its own order: the first one it finds decides. */
const OWNERS_FILE = [".github/CODEOWNERS", "CODEOWNERS", "docs/CODEOWNERS"];
/** Every file, and the owner alone. A second line could only take files away, because the last one that fits decides. */
const EVERY_FILE = "* @yazidmanan2409";

/** What is wrong with the files that say whose approval counts (by place; a place without a file isn't there). */
export function approvalProblems(found: Record<string, string>): string[] {
  const at = OWNERS_FILE.filter((p) => found[p] !== undefined);
  if (at.length !== 1 || at[0] !== OWNERS_FILE[0]) return [`the owners' file stands in ${at.join(" and ") || "no place"}, not in ${OWNERS_FILE[0]} alone`];
  const rules = found[at[0]].split(/\r?\n/).filter((l) => l.trim() !== "" && !l.startsWith("#"));
  return rules.length === 1 && rules[0] === EVERY_FILE ? [] : [`${at[0]} says «${rules.join(" / ") || "nothing"}», not «${EVERY_FILE}» alone`];
}

export const prodGuardTests: SelfTest[] = [
  {
    id: "PROD-GUARD-01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const t = readTree(repoRoot);
      const now = protectionProblems(t);
      c.expect(now.length === 0, `${now.length} way(s) past the protection: ${now.slice(0, 6).join("; ")}`);
      const count = Object.keys(t.workflows).length;
      const jobs = Object.values(t.workflows).flatMap((w) => jobsOf(read(w)));
      c.expect(count >= 40 && jobs.length >= 80 && t.requests.length >= 20, `the reader found only ${count} workflows, ${jobs.length} jobs and ${t.requests.length} request files: it isn't reading them`);
      // each rule catches its own breach: one planted change at a time
      const stray = (head: string) => `\n${head}\n    runs-on: ubuntu-latest\n    env:\n      T: \${{ secrets.VERCEL_PRODUCTION_TOKEN }}\n    steps:\n      - run: "true"\n`;
      const plants: [string, string, (s: string) => string, RegExp][] = [
        ["a request file starts the deployment", "deploy-vercel-production.yml", (s) => s.replace("on:\n", "on:\n  push:\n    branches: [main]\n    paths:\n      - .github/vercel-request.txt\n"), /request file/],
        ["a push starts staging's update", "staging.yml", (s) => s.replace("on:\n", "on:\n  push:\n    branches: [main]\n"), /staging\.yml: a push or a pull request starts it/],
        ["the deployment leaves its environment", "deploy-vercel-production.yml", (s) => s.replace("    environment: production\n", ""), /outside any environment/],
        ["the deployment moves to staging's environment", "deploy-vercel-production.yml", (s) => s.replace("    environment: production\n", "    environment: staging\n"), /VERCEL_PRODUCTION_TOKEN may not stand in staging/],
        ["the nightly check gets production's token", "environment-facts.yml", (s) => s.replaceAll("STAGING_FACTS_DB_URL", "VERCEL_PRODUCTION_TOKEN"), /a timer starts it, and it holds VERCEL_PRODUCTION_TOKEN/],
        ["the nightly check moves to staging's own environment", "environment-facts.yml", (s) => s.replace("    environment: staging-read\n", "    environment: staging\n"), /a timer starts it, and it names staging/],
        ["the nightly check gets the address that can write", "environment-facts.yml", (s) => s.replaceAll("secrets.STAGING_FACTS_DB_URL", "secrets.STAGING_SUPABASE_DB_URL"), /STAGING_SUPABASE_DB_URL may not stand in staging-read/],
        ["a timer reaches staging through another file", "actions-spend.yml", (s) => s + `\n  stray:\n    if: ${MAIN}\n    permissions: {contents: read, actions: read}\n    uses: ./.github/workflows/found-school.yml\n`, /actions-spend\.yml\/stray: it starts by itself and calls another workflow file/],
        ["staging takes a commit that isn't on main", "staging.yml", (s) => s.replace(/ {10}git merge-base .*\n/, ""), /staging\.yml\/staging: staging would take a commit that isn't on main/],
        ["the same in the website's job", "staging.yml", (s) => { const i = s.lastIndexOf("          git merge-base "); return s.slice(0, i) + s.slice(s.indexOf("\n", i) + 1); }, /staging\.yml\/website: staging would take a commit that isn't on main/],
        ["the step for main is skipped", "staging.yml", (s) => s.replace("      - name: The commit is on main\n", "      - name: The commit is on main\n        if: inputs.commit == ''\n"), /staging\.yml\/staging: staging would take a commit that isn't on main/],
        ["another commit is taken afterwards", "staging.yml", (s) => s.replace("      - name: Install the Vercel CLI", "      - run: git checkout --quiet other\n      - name: Install the Vercel CLI"), /staging\.yml\/website: staging would take a commit that isn't on main/],
        ["a push reaches it through a file at an old version", "ci.yml", (s) => s.replace("jobs:\n", `jobs:\n  x:\n    permissions: {contents: read}\n    uses: o/r/.github/workflows/staging.yml@${"a".repeat(40)}\n`), /ci\.yml\/x: it starts by itself and calls another workflow file/],
        ["the reading login in another environment", "staging-journey.yml", (s) => s.replace("secrets.VERCEL_STAGING_TOKEN", "secrets.STAGING_FACTS_DB_URL"), /STAGING_FACTS_DB_URL may not stand in staging/],
        ["a walk hands the check more than its login", "staging-golden-school.yml", (s) => s.replace("secrets.STAGING_FACTS_DB_URL", "secrets.VERCEL_STAGING_TOKEN"), /gs00: VERCEL_STAGING_TOKEN may not stand in staging-read/],
        ["the watch gets the deployment's token", "production-watch.yml", (s) => s.replaceAll("PRODUCTION_SUPABASE_BACKUPS_TOKEN", "PRODUCTION_SUPABASE_SETTINGS_TOKEN"), /production-watch\.yml: a timer starts it/],
        ["a timer on a production job", "configure-supabase-auth.yml", (s) => s.replace("on:\n", "on:\n  schedule:\n    - cron: '0 1 * * *'\n"), /isn't started by hand only/],
        ["the watch's timer no longer waits for its variable", "production-watch.yml", (s) => s.replace("vars.PINTAR_PRODUCTION_WATCH == 'on'", "github.event_name == 'schedule'"), /its timer isn't off/],
        ["the off-site backup gets a timer again", "backup-offsite.yml", (s) => s.replace("on:\n", "on:\n  schedule:\n    - cron: '0 20 * * *'\n"), /a timer starts it, and it holds .*PRODUCTION_SUPABASE_STORAGE_S3_SECRET/],
        ["production's backup by hand without the owner", "backup-offsite.yml", (s) => s.replace("    environment: production\n", "    environment: backup\n"), /PRODUCTION_SUPABASE_STORAGE_S3_SECRET may not stand in backup/],
        ["a production credential in a staging job", "staging-journey.yml", (s) => s.replace("secrets.VERCEL_STAGING_TOKEN", "secrets.PRODUCTION_SUPABASE_STORAGE_S3_SECRET"), /PRODUCTION_SUPABASE_STORAGE_S3_SECRET may not stand in staging/],
        ["a credential nobody wrote down", "staging-journey.yml", (s) => s.replace("secrets.VERCEL_STAGING_TOKEN", "secrets.SOMETHING_NEW"), /SOMETHING_NEW, a credential this guard doesn't know/],
        ["main, or anything", "configure-supabase-smtp.yml", (s) => s.replace(`    if: ${MAIN}\n`, `    if: ${MAIN} || true\n`), /doesn't run from main only: .*\|\| true/],
        ["main in brackets, or anything", "configure-supabase-smtp.yml", (s) => s.replace(`    if: ${MAIN}\n`, `    if: \${{ (${MAIN}) || inputs.x == 'y' }}\n`), /doesn't run from main only/],
        ["an outside container without a version", "configure-supabase-smtp.yml", (s) => s.replace("        run: |\n", "        run: |\n          docker run --rm someone/tool:latest\n"), /not fixed to one exact version: docker run/],
        ["a job that runs inside an outside container", "configure-supabase-smtp.yml", (s) => s.replace("    runs-on: ubuntu-latest\n", "    runs-on: ubuntu-latest\n    container: node:22\n"), /not fixed to one exact version: node:22/],
        ["a Python package in whatever version", "configure-supabase-smtp.yml", (s) => s.replace("dnspython==2.9.2", "dnspython"), /not fixed to one exact version: pip dnspython/],
        ["a script from the net, run at once", "configure-supabase-smtp.yml", (s) => s.replace("        run: |\n", "        run: |\n          curl -sSL https://example.com/x | bash\n"), /not fixed to one exact version: curl/],
        ["a setting pasted into a command", "deploy-vercel-production.yml", (s) => s.replace('ORIGIN="${APP_URL_VAR%/}"', 'ORIGIN="${{ vars.PINTAR_APP_URL }}"'), /vars\.PINTAR_APP_URL \}\} is pasted into a command/],
        ["an input pasted into a one-line command", "configure-supabase-smtp.yml", (s) => s.replace("    steps:\n", "    steps:\n      - run: echo ${{ inputs.x }}\n"), /inputs\.x \}\} is pasted/],
        ["a production job runs from any branch", "configure-supabase-smtp.yml", (s) => s.replace(`    if: ${MAIN}\n`, ""), /doesn't run from main only/],
        ["an environment worked out from an input", "staging-app-origin.yml", (s) => s.replace("    environment: staging\n", "    environment: ${{ inputs.rebuild }}\n"), /worked out at run time/],
        ["outside code at a moving version", "ci.yml", (s) => s.replace(/actions\/checkout@[0-9a-f]{40}/, "actions/checkout@v4"), /not fixed to one exact version: actions\/checkout@v4/],
        ["all credentials handed on at once", "found-school.yml", (s) => s.replace(/ {4}secrets:\n( {6}\S.*\n)+/, "    secrets: inherit\n"), /without naming them/],
        ["an old name of a production credential", "configure-supabase-auth.yml", (s) => s.replace("secrets.PRODUCTION_SUPABASE_SETTINGS_TOKEN", "secrets.PRODUCTION_SUPABASE_ACCESS_TOKEN"), /PRODUCTION_SUPABASE_ACCESS_TOKEN, a credential this guard doesn't know/],
        ["production's deployment takes staging's token", "deploy-vercel-production.yml", (s) => s.replace("secrets.VERCEL_PRODUCTION_TOKEN", "secrets.VERCEL_STAGING_TOKEN"), /VERCEL_STAGING_TOKEN may not stand in production/],
        ["a program in whatever version is newest", "deploy-vercel-production.yml", (s) => s.replace(/vercel@[0-9.]+/, "vercel@latest"), /not fixed to one exact version: npm vercel@latest/],
        ["a credential asked for in small letters", "ci.yml", (s) => s.replace("jobs:\n", "jobs:\n  x:\n    runs-on: ubuntu-latest\n    env:\n      T: ${{ secrets.vercel_production_token }}\n    steps:\n      - run: true\n"), /ci\.yml\/x: it holds VERCEL_PRODUCTION_TOKEN outside any environment/],
        // written so that a reader of lines misses it
        ["a job name with a comment behind it", "production-facts.yml", (s) => s + stray("  stray: # added"), /stray: it holds VERCEL_PRODUCTION_TOKEN outside any environment/],
        ["a job name in quotes", "deploy-vercel-production.yml", (s) => s + stray('  "stray":'), /stray: it holds VERCEL_PRODUCTION_TOKEN outside any environment/],
        ["main, and the next line says «or»", "configure-supabase-smtp.yml", (s) => s.replace(`    if: ${MAIN}\n`, `    if: ${MAIN}\n      || true\n`), /doesn't run from main only: .*\|\| true/],
        ["main with a second comparison behind an «or»", "configure-supabase-smtp.yml", (s) => s.replace(`    if: ${MAIN}\n`, `    if: ${MAIN} && inputs.a == 'b' || inputs.c != 'd'\n`), /doesn't run from main only/],
        ["a push written in quotes", "staging.yml", (s) => s.replace("on:\n", 'on:\n  "push": {branches: [main]}\n'), /staging\.yml: a push or a pull request starts it/],
        ["a credential for the whole file", "production-facts.yml", (s) => s.replace("\nenv:\n", "\nenv:\n  T: ${{ secrets.VERCEL_PRODUCTION_TOKEN }}\n"), /for the whole file, outside any job/],
        ["the backup's password in a staging job", "staging-journey.yml", (s) => s.replace("secrets.VERCEL_STAGING_TOKEN", "secrets.PRODUCTION_DB_BACKUP_PASSWORD"), /PRODUCTION_DB_BACKUP_PASSWORD may not stand in staging/],
        ["a push that may start other workflows", "ci.yml", (s) => s.replace("jobs:\n", "jobs:\n  x:\n    runs-on: ubuntu-latest\n    permissions: {actions: write}\n    steps:\n      - run: gh workflow run staging.yml\n"), /ci\.yml\/x: it may start other workflows/],
        ["CI's cancelling job starts another workflow", "ci.yml", (s) => s.replace("        run: node audit/ci/proof-reuse.mjs\n", "        run: node audit/ci/proof-reuse.mjs && gh workflow run staging.yml\n"), /ci\.yml\/reuse: it may stop other runs, so it runs/],
        ["staging's side gets production's password", "backup-credential.yml", (s) => s.replace("inputs.target == 'production' && secrets.PRODUCTION_DB_BACKUP_PASSWORD || ''", "secrets.PRODUCTION_DB_BACKUP_PASSWORD"), /without «inputs\.target == 'production'» in front/],
        ["the comparison is turned round", "recovery-target.yml", (s) => s.replaceAll("inputs.env == 'production' && secrets", "inputs.env != 'production' && secrets"), /without «inputs\.env == 'production'» in front/],
        ["either side gets the deployment's token", "recovery-target.yml", (s) => s.replaceAll("secrets.STAGING_SUPABASE_ACCESS_TOKEN", "secrets.VERCEL_PRODUCTION_TOKEN"), /VERCEL_PRODUCTION_TOKEN is not one of the credentials written down/],
        ["a file without written permissions", "check-front-door.yml", (s) => s.replace(/^permissions:\n( {2}.*\n)+/m, ""), /it may start other workflows/],
        ["all credentials as one text", "found-school.yml", (s) => s.replace(/secrets\.\w+ \}\}/, "toJSON(secrets) }}"), /without naming them/],
        ["a credential behind a false end", "staging-journey.yml", (s) => s.replace("secrets.VERCEL_STAGING_TOKEN", "format('}}{0}', secrets.VERCEL_PRODUCTION_TOKEN)"), /VERCEL_PRODUCTION_TOKEN may not stand in staging/],
        ["a credential named by an input", "configure-supabase-smtp.yml", (s) => s.replace("secrets.PRODUCTION_SMTP_PASSWORD", "secrets[inputs.x]"), /without naming them/],
        ["an environment nobody made", "configure-supabase-smtp.yml", (s) => s.replace("    environment: production\n", "    environment: prodution\n"), /prodution is an environment this guard doesn't know/],
        ["an environment written over two lines", "configure-supabase-smtp.yml", (s) => s.replace("    environment: production\n", "    environment:\n      name: production\n"), /not written as one plain name/],
        ["the watch's timer, let through by a second comparison", "production-watch.yml", (s) => s.replace("vars.PINTAR_PRODUCTION_WATCH == 'on'", "vars.PINTAR_PRODUCTION_WATCH != 'off'"), /its timer isn't off/],
        ["a file that can't be read", "production-facts.yml", (s) => s + "\n  : : [\n", /production-facts\.yml: it can't be read/],
        ["a start no workflow may use", "ci.yml", (s) => s.replace("  pull_request:", "  pull_request_target:"), /started by pull_request_target/],
      ];
      for (const [why, f, change, want] of plants) {
        const was = t.workflows[f] ?? "", then = change(was);
        const found = protectionProblems({ ...t, workflows: { ...t.workflows, [f]: then } });
        c.expect(then !== was && found.some((x) => want.test(x)), `planted «${why}» is not caught: ${then === was ? "the plant changed nothing" : found.slice(0, 2).join("; ") || "no problem found"}`);
      }
      const unlisted = protectionProblems({ ...t, claude: t.claude.replace("`deploy`", "") });
      c.expect(unlisted.some((x) => /doesn't name the request file deploy-request\.txt/.test(x)), "a request file CLAUDE.md doesn't name is not caught");
      const starting = protectionProblems({ ...t, reuse: t.reuse.replace("/cancel`, ", "/cancel`, \"POST\"); await api(`/actions/workflows/staging.yml/dispatches`, ") });
      c.expect(starting.some((x) => /it sends something else/.test(x)), "CI's cancelling script starts another workflow, and that is not caught");
      return c.verdict(`${count} workflows, ${jobs.length} jobs: no push, pull request, timer or request file starts anything that can change production, no timer uses staging's own environment, and nothing that starts by itself calls another workflow file; every job with a credential runs from ` +
        `main in an environment, those for production in a protected one and by hand only; every credential stands only where it is written that it may; staging takes only a commit from main; nothing typed or set is pasted into a command beside one; outside code is fixed to exact versions; only CI's first job may stop or start another run; CLAUDE.md names all ${t.requests.length} request files; ` +
        `${plants.length + 2} planted breaches are each caught. Not seen from here: GitHub's own settings; a program fetched in a way other than npm, npx, pip, docker or a download run at once; a step's own «shell:» or «working-directory:»; what a script that a job runs does in turn`);
    },
  },
  {
    id: "PROD-GUARD-02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const now = Object.fromEntries(OWNERS_FILE.filter((p) => existsSync(join(repoRoot, p))).map((p) => [p, readFileSync(join(repoRoot, p), "utf8")]));
      const wrong = approvalProblems(now);
      c.expect(wrong.length === 0, wrong.join("; "));
      const file = now[OWNERS_FILE[0]] ?? "";
      const plants: [string, Record<string, string>, RegExp][] = [
        ["the file is gone", {}, /in no place/],
        ["it moves to the root", { CODEOWNERS: file }, /in CODEOWNERS, not/],
        ["a second file beside it", { ...now, "docs/CODEOWNERS": file }, /and docs\/CODEOWNERS/],
        ["a later line gives the workflows to somebody else", { [OWNERS_FILE[0]]: `${file}/.github/workflows/ @somebody\n` }, /says .*@somebody/],
        ["a later line leaves a folder without an owner", { [OWNERS_FILE[0]]: `${file}/docs/\n` }, /says .*\/docs\//],
        ["only one folder needs the owner", { [OWNERS_FILE[0]]: file.replace("* @", "/src/ @") }, /says «\/src\/ @/],
        ["another account beside the owner", { [OWNERS_FILE[0]]: file.replace(EVERY_FILE, `${EVERY_FILE} @somebody`) }, /says .*@somebody/],
        ["the line is only a comment", { [OWNERS_FILE[0]]: file.replace(EVERY_FILE, `# ${EVERY_FILE}`) }, /says «nothing»/],
      ];
      for (const [why, then, want] of plants) c.expect(approvalProblems(then).some((x) => want.test(x)), `planted «${why}» is not caught: ${approvalProblems(then).join("; ") || "no problem found"}`);
      return c.verdict(`every file needs the owner's approval, in one line of ${OWNERS_FILE[0]}; ${plants.length} planted breaches are each caught. Not seen from here: GitHub's rule on main, which makes the line count, and who may change that rule.`);
    },
  },
];
