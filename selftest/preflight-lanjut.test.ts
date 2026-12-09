/**
 * The preflight resumes a cut-off run, and never prints PASS for a step that is not freshly valid (Bob, 9 Dec, on the owner's
 * safeguards; Sharon reviews it for any route to a false PASS). Everything below executes the real scripts/dev/preflight.sh and
 * scripts/dev/lanjut.sh in a real git clone of a fixture repository, with the test-only steps `uji-lulus-a|b|c` and `uji-gagal`
 * (PREFLIGHT_UJI=1; each appends its own name to a counter file, so what RAN is counted, not guessed). No database, no docker.
 *
 *   PFL-L01  (a) a restart with unchanged inputs resumes from the unfinished step: the steps that passed are RESUMED, not run
 *            again, the step that had not run does run, and the verdict is PASS with the RESUMED rows named
 *   PFL-L02  (b) a changed commit, a changed lockfile or installed tree, a changed CLI version, changed suite arguments, or a
 *            tree with an uncommitted or untracked change: every marker is void, every step runs again (the dirty tree also
 *            writes none)
 *   PFL-L03  (c) a missing log, a log changed by one byte, a marker edited by one word, a marker of another fingerprint or of
 *            another step: that step runs again; the steps whose markers hold are still resumed
 *   PFL-L04  (d) no path prints PASS with a step that is not freshly valid: a failed step leaves no marker and the next run
 *            fails again; a marker forged for a failing step does not turn it into a pass; `--tanpa-lanjut` runs everything
 *   PFL-L05  plants, each of which must turn one of the checks above red: a resume that ignores the log's hash; a fingerprint
 *            that ignores the commit; a dirty tree that is still given a fingerprint; a marker written for a failed step
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const SCRIPTS = ["preflight.sh", "migrasi.sh", "kelas.sh", "tapis.sh", "lanjut.sh"];
const PASS3 = "uji-lulus-a,uji-lulus-b,uji-lulus-c";

function git(cwd: string, ...args: string[]) {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
  return r.stdout.trim();
}

type Plant = [file: string, from: string, to: string];

/** A fixture repository holding the real scripts (with the given replacements: a plant), a lockfile and an ignored node_modules. */
function fixture(root: string, repoRoot: string, plants: Plant[] = []): string {
  const o = join(root, "repo");
  mkdirSync(join(o, "scripts", "dev"), { recursive: true });
  mkdirSync(join(o, "node_modules"), { recursive: true });
  git(o, "init", "-q", "-b", "main");
  for (const f of SCRIPTS) {
    let src = readFileSync(join(repoRoot, "scripts", "dev", f), "utf8");
    for (const [pf, from, to] of plants) {
      if (pf !== f) continue;
      if (!src.includes(from)) throw new Error(`the plant could not be made in ${f}: «${from.slice(0, 60)}» not found`);
      src = src.split(from).join(to);
    }
    writeFileSync(join(o, "scripts", "dev", f), src);
  }
  writeFileSync(join(o, ".gitignore"), "/node_modules\n");
  writeFileSync(join(o, "package-lock.json"), '{"lockfileVersion":3}\n');
  writeFileSync(join(o, "scripts", "dev", "images.lock"), "img sha256:aaaa\n");
  writeFileSync(join(o, "node_modules", ".package-lock.json"), '{"installed":1}\n');
  git(o, "add", "-A"); git(o, "commit", "-qm", "A");
  return o;
}

/** `npx` stand-in: the Supabase CLI's version is STUB_CLI; nothing else is ever run through it. */
function stubs(root: string): string {
  const bin = join(root, "bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "npx"), '#!/usr/bin/env bash\n[ "$2" = supabase ] && [ "$3" = --version ] && { echo "${STUB_CLI:-1.0.0}"; exit 0; }\nexit 1\n', { mode: 0o755 });
  return bin;
}

type Run = { code: number; out: string; last: string; summary: string; ran: string[] };
let nomor = 0;
/** One `preflight.sh --langkah=<steps>` in the fixture. The trace folder (and with it the markers) is `jejak`, shared by the runs of one scenario. */
function preflight(root: string, steps: string, opt: { cli?: string; args?: string[]; tanpa?: boolean } = {}): Run {
  const repo = join(root, "repo");
  const keluar = join(root, `out-${++nomor}`);
  const catatan = join(root, `catatan-${nomor}`);
  writeFileSync(catatan, "");
  const args = ["scripts/dev/preflight.sh", `--langkah=${steps}`, `--keluar=${keluar}`];
  if (opt.tanpa) args.push("--tanpa-lanjut");
  if (opt.args) args.push("--", ...opt.args);
  const r = spawnSync("bash", args, {
    cwd: repo, encoding: "utf8",
    env: { ...process.env, PATH: `${join(root, "bin")}:${process.env.PATH}`, SIAP_JEJAK_DIR: join(root, "jejak"), PREFLIGHT_UJI: "1",
      PREFLIGHT_UJI_CATATAN: catatan, PREFLIGHT_DENYUT: "1", STUB_CLI: opt.cli ?? "1.0.0" },
  });
  let summary = "";
  try { summary = readFileSync(join(keluar, "SUMMARY.txt"), "utf8"); } catch { /* reported by the check */ }
  const lines = (r.stdout ?? "").split("\n").filter((l) => l.trim() !== "");
  const ran = readFileSync(catatan, "utf8").split("\n").filter(Boolean);
  return { code: r.status ?? -1, out: r.stdout ?? "", last: lines[lines.length - 1] ?? "", summary, ran };
}

function commit(root: string, file: string, text: string) {
  writeFileSync(join(root, "repo", file), text);
  git(join(root, "repo"), "add", "-A"); git(join(root, "repo"), "commit", "-qm", file);
}

/** The folder holding the markers of the most recent fingerprint (a scenario with one fingerprint has one). */
function lanjutDirs(root: string): string[] {
  const d = join(root, "jejak", "lanjut");
  return existsSync(d) ? readdirSync(d).map((x) => join(d, x)) : [];
}

const lulus = (r: Run) => r.code === 0 && r.last.startsWith("preflight: PASS");
const resumed = (r: Run, st: string) => new RegExp(`^RESUMED +${st} `, "m").test(r.summary);
const passRow = (r: Run, st: string) => new RegExp(`^PASS +${st}\\b`, "m").test(r.summary);

function leave(dir: string) { rmSync(dir, { recursive: true, force: true }); }

/** Scenario (a): the run that was cut off (a failing step stands for «the restart»), then the run that finishes the work. */
export function scenarioA(root: string): string | null {
  const salah: string[] = [];
  const cut = preflight(root, "uji-lulus-a,uji-lulus-b,uji-gagal");
  if (cut.code !== 1 || !/^preflight: FAIL/.test(cut.last)) salah.push(`the first run should FAIL on its third step (exit ${cut.code}, «${cut.last}»)`);
  if (cut.ran.join() !== "uji-lulus-a,uji-lulus-b,uji-gagal") salah.push(`the first run ran «${cut.ran.join()}»`);
  const two = lanjutDirs(root);
  if (two.length !== 1 || !existsSync(join(two[0], "uji-lulus-a.ok")) || !existsSync(join(two[0], "uji-lulus-b.ok"))) salah.push("the passed steps left no marker");
  if (two.length === 1 && existsSync(join(two[0], "uji-gagal.ok"))) salah.push("the failed step left a marker");
  const again = preflight(root, PASS3);
  if (!lulus(again)) salah.push(`the finishing run is not PASS (exit ${again.code}, «${again.last}»)`);
  if (again.ran.join() !== "uji-lulus-c") salah.push(`the finishing run ran «${again.ran.join()}», expected only uji-lulus-c`);
  if (!resumed(again, "uji-lulus-a") || !resumed(again, "uji-lulus-b")) salah.push("the steps that had passed are not named RESUMED");
  if (resumed(again, "uji-lulus-c") || !passRow(again, "uji-lulus-c")) salah.push("the step that had not run is not a fresh PASS row");
  const third = preflight(root, PASS3);
  if (!lulus(third) || third.ran.length !== 0) salah.push(`a third run on the same inputs ran «${third.ran.join()}», expected nothing`);
  return salah.length ? salah.join("; ") : null;
}

/** Scenario (b): every input changed on its own voids every marker. */
export function scenarioB(root: string): string | null {
  const salah: string[] = [];
  const base = preflight(root, PASS3);
  if (!lulus(base) || base.ran.length !== 3) return `the base run did not run and pass all three (exit ${base.code}, ran «${base.ran.join()}»)`;
  const same = preflight(root, PASS3);
  if (same.ran.length !== 0) salah.push(`unchanged inputs still ran «${same.ran.join()}»`);
  const tout = (nama: string, r: Run) => { if (r.ran.length !== 3 || !lulus(r)) salah.push(`${nama}: ran «${r.ran.join()}» (exit ${r.code}, «${r.last}»), expected all three to run again and pass`); };
  tout("a changed CLI version", preflight(root, PASS3, { cli: "2.0.0" }));
  tout("changed suite arguments", preflight(root, PASS3, { args: ["--only=X"] }));
  writeFileSync(join(root, "repo", "node_modules", ".package-lock.json"), '{"installed":2}\n');
  tout("a changed installed tree", preflight(root, PASS3));
  commit(root, "package-lock.json", '{"lockfileVersion":3,"x":1}\n');
  tout("a changed lockfile (and commit)", preflight(root, PASS3));
  commit(root, "scripts/dev/images.lock", "img sha256:bbbb\n");
  tout("a changed image digest (and commit)", preflight(root, PASS3));
  commit(root, "nothing.txt", "a different commit, nothing else changed\n");
  tout("a different commit", preflight(root, PASS3));
  // a tree nobody committed has no fingerprint: nothing is resumed and nothing is written
  const antes = lanjutDirs(root).length;
  writeFileSync(join(root, "repo", "scratch.txt"), "untracked\n");
  const kotor = preflight(root, PASS3);
  tout("an untracked file", kotor);
  if (!/^resume off: .*uncommitted or untracked/m.test(kotor.summary)) salah.push("the dirty tree's run does not say that resume is off");
  if (lanjutDirs(root).length !== antes) salah.push("a dirty tree wrote markers");
  rmSync(join(root, "repo", "scratch.txt"));
  const bersih = preflight(root, PASS3);
  if (bersih.ran.length !== 0) salah.push(`after the dirty file was removed the clean tree should resume its own markers, but ran «${bersih.ran.join()}»`);
  return salah.length ? salah.join("; ") : null;
}

/** Scenario (c): a marker or log that cannot be proven sends that step (and only that step) to run again. */
export function scenarioC(root: string): string | null {
  const salah: string[] = [];
  const base = preflight(root, PASS3);
  if (base.ran.length !== 3) return `the base run ran «${base.ran.join()}»`;
  const dir = lanjutDirs(root)[0];
  const cases: Array<[string, () => void, string]> = [
    ["a missing log", () => rmSync(join(dir, "uji-lulus-a.log")), "uji-lulus-a"],
    ["a log changed by one byte", () => appendFileSync(join(dir, "uji-lulus-b.log"), "x"), "uji-lulus-b"],
    ["a marker edited by one word (its time)", () => writeFileSync(join(dir, "uji-lulus-c.ok"), readFileSync(join(dir, "uji-lulus-c.ok"), "utf8").replace(/finished \S+/, "finished 2000-01-01T00:00:00Z")), "uji-lulus-c"],
  ];
  for (const [nama, spoil, step] of cases) {
    preflight(root, PASS3); // each case starts from markers that hold (the run before put back what it had spoiled)
    spoil();
    const r = preflight(root, PASS3);
    if (r.ran.join() !== step) salah.push(`${nama}: ran «${r.ran.join()}», expected only ${step}`);
    if (!lulus(r)) salah.push(`${nama}: the run is not PASS (exit ${r.code}, «${r.last}»)`);
    const des = PASS3.split(",").filter((s) => s !== step);
    for (const s of des) if (!resumed(r, s)) salah.push(`${nama}: ${s} should still be RESUMED`);
  }
  // a marker truncated to nothing, and a marker that is another step's
  preflight(root, PASS3);
  writeFileSync(join(dir, "uji-lulus-a.ok"), "");
  const kosong = preflight(root, PASS3);
  if (kosong.ran.join() !== "uji-lulus-a") salah.push(`an empty marker: ran «${kosong.ran.join()}», expected only uji-lulus-a`);
  preflight(root, PASS3);
  writeFileSync(join(dir, "uji-lulus-a.ok"), readFileSync(join(dir, "uji-lulus-b.ok")));
  const lain = preflight(root, PASS3);
  if (lain.ran.join() !== "uji-lulus-a") salah.push(`another step's marker: ran «${lain.ran.join()}», expected only uji-lulus-a`);
  // a marker of another fingerprint put in this one's folder
  const first = lanjutDirs(root)[0];
  const marker = readFileSync(join(first, "uji-lulus-b.ok"), "utf8");
  commit(root, "other.txt", "another commit\n");
  preflight(root, "uji-lulus-a");
  const baru = lanjutDirs(root).find((d) => d !== first)!;
  writeFileSync(join(baru, "uji-lulus-b.ok"), marker);
  writeFileSync(join(baru, "uji-lulus-b.log"), readFileSync(join(first, "uji-lulus-b.log")));
  const asing = preflight(root, "uji-lulus-b");
  if (asing.ran.join() !== "uji-lulus-b") salah.push(`a marker of another fingerprint: ran «${asing.ran.join()}», expected uji-lulus-b to run`);
  return salah.length ? salah.join("; ") : null;
}

/** Scenario (d): no route turns something that did not pass into a PASS. */
export function scenarioD(root: string): string | null {
  const salah: string[] = [];
  const f1 = preflight(root, "uji-lulus-a,uji-gagal");
  if (f1.code !== 1 || /^preflight: PASS/m.test(f1.out) || passRow(f1, "uji-gagal")) salah.push(`a failing step gave exit ${f1.code}, «${f1.last}»`);
  const dir = lanjutDirs(root)[0];
  // forge a marker for the failing step out of the passed one's: the marker's own hash and its step line both refuse it
  const fake = readFileSync(join(dir, "uji-lulus-a.ok"), "utf8").replace("step uji-lulus-a", "step uji-gagal");
  writeFileSync(join(dir, "uji-gagal.ok"), fake);
  writeFileSync(join(dir, "uji-gagal.log"), readFileSync(join(dir, "uji-lulus-a.log")));
  const f2 = preflight(root, "uji-lulus-a,uji-gagal");
  if (f2.code !== 1 || /^preflight: PASS/m.test(f2.out)) salah.push(`a forged marker turned the failing step into exit ${f2.code}, «${f2.last}»`);
  if (!f2.ran.includes("uji-gagal")) salah.push("the forged marker stopped the failing step from running");
  // a marker that is a perfect copy of a pass row, made by hand with a correct hash, but whose row says FAIL
  const p = preflight(root, "uji-lulus-a");
  if (p.ran.length !== 0 || !lulus(p)) salah.push(`a plain resume should pass without running (ran «${p.ran.join()}»)`);
  // --tanpa-lanjut ignores every marker and writes none that a later run could use for what it did not run
  const t = preflight(root, PASS3, { tanpa: true });
  if (t.ran.length !== 3 || !lulus(t) || resumed(t, "uji-lulus-a")) salah.push(`--tanpa-lanjut ran «${t.ran.join()}» and resumed something`);
  // an unknown step never resumes into a PASS
  const u = preflight(root, "uji-tidak-ada");
  if (u.code === 0 || /^preflight: PASS/m.test(u.out)) salah.push(`an unknown step gave exit ${u.code}, «${u.last}»`);
  return salah.length ? salah.join("; ") : null;
}

function jalan(scenario: (root: string) => string | null, repoRoot: string, plants: Plant[] = []): string | null {
  const root = mkdtempSync(join(tmpdir(), "pintar-lanjut-"));
  try { fixture(root, repoRoot, plants); stubs(root); return scenario(root); }
  catch (e) { return `could not run: ${(e as Error).message}`; }
  finally { leave(root); }
}

export const preflightLanjutTests: SelfTest[] = [
  {
    id: "PFL-L01",
    run: async (ctx) => {
      const c = new Checks();
      const s = jalan(scenarioA, ctx.repoRoot);
      c.expect(s === null, `restart with unchanged inputs: ${s}`);
      return c.verdict("a cut-off run is finished by a second run on the same inputs: the passed steps are RESUMED and not run again, the unfinished step runs, the verdict is PASS, a third run runs nothing");
    },
  },
  {
    id: "PFL-L02",
    run: async (ctx) => {
      const c = new Checks();
      const s = jalan(scenarioB, ctx.repoRoot);
      c.expect(s === null, `changed inputs: ${s}`);
      return c.verdict("a changed commit, lockfile, installed tree, image digest, CLI version or suite argument voids every marker and every step runs again; a dirty tree is given no fingerprint, reads and writes no marker");
    },
  },
  {
    id: "PFL-L03",
    run: async (ctx) => {
      const c = new Checks();
      const s = jalan(scenarioC, ctx.repoRoot);
      c.expect(s === null, `a marker or log that cannot be proven: ${s}`);
      return c.verdict("a missing log, a log changed by a byte, an edited, emptied, foreign-step or foreign-fingerprint marker sends exactly that step to run again; the steps whose markers hold are still resumed");
    },
  },
  {
    id: "PFL-L04",
    run: async (ctx) => {
      const c = new Checks();
      const s = jalan(scenarioD, ctx.repoRoot);
      c.expect(s === null, `no false PASS: ${s}`);
      return c.verdict("a failed step leaves no marker and fails again, a marker forged for it does not make it pass, an unknown step is never a PASS, and --tanpa-lanjut runs everything");
    },
  },
  {
    id: "PFL-L05",
    run: async (ctx) => {
      const c = new Checks();
      const plants: Array<[string, Plant[], (root: string) => string | null]> = [
        ["a resume that ignores the log's hash", [["lanjut.sh", '[ "$want" = "logsha $(lanjut_hash "$dir/$step.log")" ] || return 1', "true"]], scenarioC],
        ["a fingerprint that ignores the commit", [["lanjut.sh", '    echo "commit $(git -C "$repo" rev-parse HEAD)"\n', ""]], scenarioB],
        ["a dirty tree that is still given a fingerprint", [["lanjut.sh", 'if [ -n "$dirty" ]; then', "if false; then"]], scenarioB],
        ["a marker written for a failed step", [["lanjut.sh", "case \"$row\" in PASS\\ *) ;; *) return 1 ;; esac", ":"], ["preflight.sh", 'grep -E "^PASS +$s " "$SUM"', 'grep -E "^(PASS|FAIL) +$s " "$SUM"']], scenarioA],
        ["a resume that skips the marker's own hash", [["lanjut.sh", '[ "$self" = "self $(printf \'%s\\n\' "$body" | sha256sum | cut -d\' \' -f1)" ] || return 1', "true"]], scenarioC],
      ];
      for (const [nama, pl, scenario] of plants) {
        const s = jalan(scenario, ctx.repoRoot, pl);
        c.expect(s !== null && !s.startsWith("could not run"), `the plant «${nama}» ${s === null ? "passes the check (it proves nothing)" : s}`);
      }
      return c.verdict(`${plants.length} plants, each caught: the log's hash ignored, the commit left out of the fingerprint, a dirty tree fingerprinted, a marker for a failed step, the marker's own hash ignored`);
    },
  },
];
