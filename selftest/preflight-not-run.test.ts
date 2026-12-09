/**
 * The preflight never prints PASS for a row that did not run (Sharon, ENV-GHCR-HOSTS.md, «Two items from Bob's gap-2 test
 * drive», item 1: an evidence-integrity defect in a safeguard), red first. A shallow clone has no previous schema and no
 * previous baseline manifest, so the forward-only row, the upgrade row and baseline assertions 4 and 5 cannot run. The
 * rule is: such a row says NOT RUN with its reason, and the overall result is never PASS and never exit 0 while a
 * requested row is NOT RUN (it is VOID, exit 3, naming what did not run). Everything below executes the real scripts in a
 * real git clone; nothing needs a database or docker.
 *
 *   PFL-01  a fixture repository, cloned shallow and cloned full: the shallow clone gives «NOT RUN forward-only»,
 *           `preflight: VOID (… not run: forward-only …)`, exit 3 and no PASS row; the full clone still passes
 *   PFL-02  plants, each in the same fixture, each must turn PFL-01's shallow check red: the NOT RUN exit code turned into
 *           a pass; the verdict that ignores a row that did not run; a NOT RUN row printed as PASS
 *   PFL-03  this repository, cloned shallow (depth 1): baseline assertions 4 and 5 cannot be evaluated, so the baseline
 *           row is NOT RUN and the run is VOID (the real baseline-parity.mjs over a real shallow clone)
 *   PFL-04  no local stack (a siap.sh that says INFRA): every [db] row is NOT RUN, the stack-free row still runs and
 *           passes, and the run is VOID, exit 3, never `preflight: PASS (not run: …)` with exit 0
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const SCRIPTS = ["preflight.sh", "migrasi.sh", "kelas.sh", "tapis.sh"];

function git(cwd: string, ...args: string[]) {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
  return r.stdout.trim();
}

/** A tiny origin with two commits; its scripts are the real ones, with the given text replacements (a plant). */
function origin(root: string, repoRoot: string, plant?: [string, string, string] | Array<[string, string, string]>, extra: Record<string, string> = {}): string {
  const o = join(root, "origin");
  mkdirSync(join(o, "supabase", "migrations"), { recursive: true });
  mkdirSync(join(o, "scripts", "dev"), { recursive: true });
  git(o, "init", "-q", "-b", "main");
  for (const f of SCRIPTS) {
    let src = readFileSync(join(repoRoot, "scripts", "dev", f), "utf8");
    for (const pl of plant ? (Array.isArray(plant[0]) ? (plant as Array<[string, string, string]>) : [plant as [string, string, string]]) : []) {
      if (pl[0] !== f) continue;
      if (!src.includes(pl[1])) throw new Error(`the plant could not be made in ${f}: «${pl[1].slice(0, 60)}» not found`);
      src = src.split(pl[1]).join(pl[2]);
    }
    writeFileSync(join(o, "scripts", "dev", f), src);
  }
  for (const [f, text] of Object.entries(extra)) writeFileSync(join(o, "scripts", "dev", f), text);
  writeFileSync(join(o, "supabase", "migrations", "20270101000000_a.sql"), "select 1;\n");
  git(o, "add", "-A"); git(o, "commit", "-qm", "A");
  writeFileSync(join(o, "supabase", "migrations", "20270102000000_b.sql"), "select 2;\n");
  git(o, "add", "-A"); git(o, "commit", "-qm", "B");
  return o;
}

type Run = { code: number; out: string; last: string; summary: string };
/** `preflight.sh --langkah=<steps>` inside a clone, with its own trace folder (nothing under the real home). */
function preflight(cwd: string, steps: string): Run {
  const keluar = join(cwd, "..", `out-${steps.replace(/\W/g, "")}`);
  const r = spawnSync("bash", ["scripts/dev/preflight.sh", `--langkah=${steps}`, `--keluar=${keluar}`], {
    cwd, encoding: "utf8", env: { ...process.env, SIAP_JEJAK_DIR: join(cwd, "..", "jejak") },
  });
  let summary = "";
  try { summary = readFileSync(join(keluar, "SUMMARY.txt"), "utf8"); } catch { /* reported by the check */ }
  const lines = (r.stdout ?? "").split("\n").filter((l) => l.trim() !== "");
  return { code: r.status ?? -1, out: r.stdout ?? "", last: lines[lines.length - 1] ?? "", summary };
}

/** What a shallow clone's run must look like for `step`; null when it does, else what is wrong. */
function cekShallow(run: Run, step: string): string | null {
  const salah: string[] = [];
  if (run.code !== 3) salah.push(`exit ${run.code}, expected 3 (VOID)`);
  if (!new RegExp(`^preflight: VOID \\(.*not run: .*${step}`).test(run.last)) salah.push(`the last line is «${run.last}», expected «preflight: VOID (… not run: … ${step} …)»`);
  if (/^preflight: PASS/m.test(run.out)) salah.push("a «preflight: PASS» line was printed");
  if (!new RegExp(`^NOT RUN +${step}\\b`, "m").test(run.summary)) salah.push(`no «NOT RUN ${step}» row`);
  if (new RegExp(`^PASS +${step}\\b`, "m").test(run.summary)) salah.push(`a «PASS ${step}» row for a step that could not run`);
  return salah.length ? salah.join("; ") : null;
}

function leave(dir: string) { rmSync(dir, { recursive: true, force: true }); }

export const preflightNotRunTests: SelfTest[] = [
  {
    id: "PFL-01",
    run: async (ctx) => {
      const c = new Checks();
      const root = mkdtempSync(join(tmpdir(), "pintar-pfl-"));
      try {
        const o = origin(root, ctx.repoRoot);
        git(root, "clone", "-q", `file://${o}`, join(root, "full"));
        const full = join(root, "full");
        const kecil = join(root, "shallow");
        git(root, "clone", "-q", "--depth", "1", `file://${o}`, kecil);
        c.expect(git(kecil, "rev-parse", "--is-shallow-repository") === "true", "the fixture clone is not shallow");
        const s = preflight(kecil, "forward-only");
        const salah = cekShallow(s, "forward-only");
        c.expect(salah === null, `shallow clone: ${salah}`);
        c.expect(/shallow|previous schema/i.test(s.summary), `the NOT RUN row does not say why: ${s.summary.split("\n").filter((l) => /NOT RUN/.test(l)).join(" | ")}`);
        const f = preflight(full, "forward-only");
        c.expect(f.code === 0 && /^preflight: PASS \(only the steps asked: forward-only\)$/.test(f.last) && /^PASS +forward-only\b/m.test(f.summary),
          `full clone: forward-only must still run and pass (exit ${f.code}, last «${f.last}»)`);
        return c.verdict("in a shallow clone the forward-only row says NOT RUN with its reason and the run is VOID, exit 3, with no PASS anywhere; in a full clone the same row runs and passes");
      } finally { leave(root); }
    },
  },
  {
    id: "PFL-02",
    run: async (ctx) => {
      const c = new Checks();
      const plants: Array<[string, [string, string, string] | Array<[string, string, string]>]> = [
        ["the NOT RUN exit code turned into a pass", ["migrasi.sh", "NOTRUN_RC=3", "NOTRUN_RC=0"]],
        // the resume's final guard (every requested step needs a PASS row) is a second defence against the same fault, so the plant takes it out too: each layer is shown to matter on its own in PFL-L05
        ["a verdict that ignores a row that did not run", [["preflight.sh", "$(( VOID | NOTRUN ))", "$VOID"], ["preflight.sh", 'if [ "$verdict" = GREEN ]; then', "if false; then"]]],
        ["a NOT RUN row printed as PASS", ["preflight.sh", 'row "NOT RUN $1  ($2)"', 'row "PASS   $1  ($2)"']],
      ];
      for (const [nama, plant] of plants) {
        const root = mkdtempSync(join(tmpdir(), "pintar-pfl-"));
        try {
          const o = origin(root, ctx.repoRoot, plant);
          const kecil = join(root, "shallow");
          git(root, "clone", "-q", "--depth", "1", `file://${o}`, kecil);
          c.expect(cekShallow(preflight(kecil, "forward-only"), "forward-only") !== null, `the plant «${nama}» passes the shallow-clone check (it proves nothing)`);
        } catch (e) {
          c.expect(false, `the plant «${nama}» could not run: ${(e as Error).message}`);
        } finally { leave(root); }
      }
      return c.verdict(`${plants.length} plants, each caught: a NOT RUN that exits 0, a verdict that ignores NOT RUN, a NOT RUN row printed as PASS`);
    },
  },
  {
    id: "PFL-03",
    run: async (ctx) => {
      const c = new Checks();
      const root = mkdtempSync(join(tmpdir(), "pintar-pfl-"));
      try {
        const kecil = join(root, "shallow");
        git(root, "clone", "-q", "--depth", "1", `file://${ctx.repoRoot}`, kecil);
        // this working tree's scripts over the clone's: the check is of what is being changed, committed or not
        for (const f of SCRIPTS) copyFileSync(join(ctx.repoRoot, "scripts", "dev", f), join(kecil, "scripts", "dev", f));
        const s = preflight(kecil, "baseline");
        const salah = cekShallow(s, "baseline");
        c.expect(salah === null, `shallow clone of this repository: ${salah}`);
        c.expect(/4-5|4 and 5/.test(s.summary), `the baseline NOT RUN row does not name assertions 4 and 5: ${s.summary.split("\n").filter((l) => /NOT RUN/.test(l)).join(" | ")}`);
        return c.verdict("in a depth-1 clone of this repository baseline-parity cannot evaluate assertions 4 and 5, so the baseline row says NOT RUN and the run is VOID, exit 3");
      } finally { leave(root); }
    },
  },
  {
    id: "PFL-04",
    run: async (ctx) => {
      const c = new Checks();
      const root = mkdtempSync(join(tmpdir(), "pintar-pfl-"));
      try {
        // a readiness gate that finds no stack, as siap.sh does on a machine whose images or runtime are not there
        const o = origin(root, ctx.repoRoot, undefined, {
          "siap.sh": '#!/usr/bin/env bash\necho "siap: planted"\necho "INFRA stack: planted, no local stack"\nexit 3\n',
          "bersih.sh": '#!/usr/bin/env bash\necho "bersih: planted"\n',
        });
        const full = join(root, "full");
        git(root, "clone", "-q", `file://${o}`, full);
        const r = preflight(full, "forward-only,migrations");
        c.expect(r.code === 3, `exit ${r.code}, expected 3 (VOID): a database row did not run`);
        c.expect(/^preflight: VOID \(not run: migrations: no local stack: .*planted/.test(r.last), `the last line is «${r.last}»`);
        c.expect(!/^preflight: PASS/m.test(r.out), "a «preflight: PASS» line was printed with a database row not run");
        c.expect(/^NOT RUN +migrations\b/m.test(r.summary) && !/^PASS +migrations\b/m.test(r.summary), "the migrations row is not NOT RUN");
        c.expect(/^PASS +forward-only\b/m.test(r.summary), "the stack-free row did not still run and pass");
        return c.verdict("with no local stack the database rows say NOT RUN, the stack-free rows still run, and the run is VOID, exit 3, never a PASS with exit 0");
      } finally { leave(root); }
    },
  },
];
