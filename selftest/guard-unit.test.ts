/**
 * AR-79 · THE GUARD UNIT (spec docs/post-4.1/GUARD-UNIT-SPEC.md on claude/guard-unit-spec; Sharon's conditions). A check that can quietly stop checking is closed by a guard that fails loudly and is itself proved red first.
 *
 *   GU-I01  (Part D) scripts/guard/rules.mjs refuses a platform session, trigger, environment, pool or agent identifier (the closed prefixes session, cse, trig, env, ccpool, agent, an underscore and a tail that
 *           begins with a digit and has at least nineteen more letters or digits) anywhere in the tree: one case per prefix, in plain text, a code block, a table cell, JSON, a comment and quotes; the controls
 *           that must stay clean (a snake_case name with a word tail, a short tail, a tail that begins with a letter however long, a UUID, a bare hash, a digits-only run id, a prefix that is the end of a longer name); a
 *           line break at the underscore is NOT caught (a known limit, said by the test); the tree has none (the count is quoted); and this file itself passes the rule (its identifiers are built at run time from parts).
 *
 *   GU-S01  (Part B) `scripts/dev/preflight.sh --statik` runs exactly the steps that need no database (all steps minus DB_STEPS, read from the same list), starts no stack, and answers with a last line
 *           that cannot be mistaken for the full answer: it begins `preflight: STATIC PASS (` and names what did not run; the bare `preflight: PASS` never appears; the exit code is exactly 10. Run against the
 *           real script in a fixture clone; plants: the step list hard-coded (a database step added to DB_STEPS is then missed), the last line without its «not run» clause, the exit code 0, 1 and 3.
 *
 *   GU-P01  (Part A) scripts/dev/parity.json names, for every preflight step (the ALL= list of scripts/dev/preflight.sh), the ci.yml job and step it mirrors, and, for every ci.yml job, the preflight step that mirrors
 *           it or an explicit «CI only» row; each «CI only» or «local only» row has a reason and how it is shown. The test fails when a step or a job has no row, a row names a step or a job that does not exist, a mirrored CI
 *           step is not found in its job (a rename), or a reason or «shown» is empty. The failure names the step or job. Plants: a step added to preflight.sh, a job added to ci.yml, a CI step renamed, a reason emptied,
 *           a «shown» emptied, a row for a removed step. The guard proves the two files name each other consistently; not that two steps do the same work.
 *
 *   GU-T01  (Part C) selftest/floor.json holds a floor of tests per runner (db, static, app) that equals the manifest's count; selftest/run.ts compares each runner's EXECUTED count with it at the end of a whole
 *           run (the check is wired: a plant that removes the call is red); the pure check fails with the runner, the floor and the count when a runner runs fewer tests (a test removed from file and manifest together),
 *           runs zero tests, has a floor of zero, or has a stale floor; and a floor that FELL against the previous committed one needs one reasoned removal per lost test. The failure message is asserted, not only the exit.
 *
 *   GU-T09  (the owner's workflow change, 22 Dec) the red cases of ci.yml and the journey steps of audit-journeys.yml are required BY NAME (floor.json «names», npm run floor): each job runs
 *           scripts/dev/nama-wajib.mjs; a required one skipped, gone, swapped for another or never run is red and named.
 *
 *   GU-L01  (Part E) selftest/ikatan.ts, by binding (TypeScript compiler API): a log call that passes a bound error whole or as text is red whatever the name: a catch clause bound as `ex` and as `exception` logged whole,
 *           an `error` destructured and renamed on the way, the error interpolated into a template literal, String(e), `e + ""`, JSON.stringify(e), e.toString(), inside an array, a spread, an object literal
 *           (shorthand or not), a promise `.catch((x) => log(x))`, a `.catch(console.error)`, the `.reason` of a rejected allSettled result; the failure message names the file, the line and the call. Controls that stay
 *           green: a log of `.code`; a closed token; `.name` after `instanceof Error`; a binding rethrown; a binding passed to catatGalat or catatGalatAuth; a binding never logged. The real tree has none, and L1-N01 runs the rule.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Checks, type SelfTest } from "./lib";
import { periksaBerkas, periksaIkatan } from "./ikatan";
import { bacaSrc, periksaPesan } from "./l1-log.test";
import { bacaAsal, bacaFloor, periksaFloor, periksaTurun, type Floor } from "./floor";

type Temuan = { aturan: string; kelas: string; path: string; sidik: string };
type Modul = {
  pindaiBerkas: (path: string, buf: Buffer, izin: unknown) => Temuan[];
  putuskan: (t: Temuan[], izin: unknown) => { ditolak: Temuan[]; diizinkan: number; f4: string[] };
  pindaiRepo: (root: string, mode: string) => { ditolak: Temuan[]; diizinkan: number; f4: string[] };
  muatIzin: () => { nilai_sidik: unknown[]; berkas_kerja_terdaftar: unknown[] };
};
const modul = (root: string) => import(pathToFileURL(join(root, "scripts/guard/sensitive-scan.mjs")).href) as Promise<Modul>;

/** the closed prefixes of the rule (Sharon's constant), one test per prefix */
export const AWALAN = ["session", "cse", "trig", "env", "ccpool", "agent"] as const;
const IDENTIFIER_RULE = "pengenal-platform";
/** a synthetic tail: begins with a digit, twenty-four letters and digits, no underscore; built at run time */
const ekor = (n = 24) => `7${"Ab3Cd5Ef7Gh9Jk2Lm4Np6Qr8St".repeat(2).slice(0, n - 1)}`;
const id = (awalan: string, e = ekor()) => [awalan, e].join("_");

// ---------------------------------------------------------------------------------------------------------------- Part B
const SKRIP = ["preflight.sh", "migrasi.sh", "kelas.sh", "tapis.sh"];
function git(cwd: string, ...args: string[]) {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
}
/** a fixture clone with the real scripts (with a text replacement for a plant) and stand-ins for what the static steps call, so each of them passes at once */
function klon(root: string, repoRoot: string, tanam?: Array<[string, string]>): string {
  const o = join(root, "origin");
  mkdirSync(join(o, "supabase", "migrations"), { recursive: true });
  mkdirSync(join(o, "scripts", "dev"), { recursive: true });
  mkdirSync(join(o, "scripts", "guard"), { recursive: true });
  git(o, "init", "-q", "-b", "main");
  for (const f of SKRIP) {
    let src = readFileSync(join(repoRoot, "scripts", "dev", f), "utf8");
    if (f === "preflight.sh") for (const [dari, ke] of tanam ?? []) { if (!src.includes(dari)) throw new Error(`PLANT_MISSED: «${dari.slice(0, 50)}» not found in preflight.sh`); src = src.split(dari).join(ke); }
    writeFileSync(join(o, "scripts", "dev", f), src);
  }
  writeFileSync(join(o, "package.json"), JSON.stringify({ scripts: { lint: "true", typecheck: "true", "selftest:build-identity": "true", build: "true" } }));
  writeFileSync(join(o, "scripts", "guard", "sensitive-scan.mjs"), "process.exit(0);\n");
  writeFileSync(join(o, "scripts", "baseline-parity.mjs"), "console.log('baseline stand-in');\n");
  writeFileSync(join(o, "supabase", "migrations", "20270101000000_a.sql"), "select 1;\n");
  git(o, "add", "-A"); git(o, "commit", "-qm", "A");
  writeFileSync(join(o, "supabase", "migrations", "20270102000000_b.sql"), "select 2;\n");
  git(o, "add", "-A"); git(o, "commit", "-qm", "B");
  const k = join(root, "klon");
  git(root, "clone", "-q", o, k);
  return k;
}
type Jalan = { kode: number; keluar: string; akhir: string; ringkas: string };
function statik(cwd: string): Jalan {
  const out = join(cwd, "..", "out-statik");
  const r = spawnSync("bash", ["scripts/dev/preflight.sh", "--statik", `--keluar=${out}`], { cwd, encoding: "utf8", env: { ...process.env, SIAP_JEJAK_DIR: join(cwd, "..", "jejak") } });
  let ringkas = ""; try { ringkas = readFileSync(join(out, "SUMMARY.txt"), "utf8"); } catch { /* the check says so */ }
  const baris = (r.stdout ?? "").split("\n").filter((l) => l.trim() !== "");
  return { kode: r.status ?? -1, keluar: r.stdout ?? "", akhir: baris[baris.length - 1] ?? "", ringkas };
}
/** what a static run must look like; empty when it does */
function periksaStatik(j: Jalan, semua: string, dbSteps: string): string[] {
  const salah: string[] = [];
  const mau = semua.split(",").filter((x) => !` ${dbSteps.trim()} `.includes(` ${x} `)).join(",");
  const nyata = /^steps (.*)$/m.exec(j.ringkas)?.[1] ?? "(none)";
  if (j.kode !== 10) salah.push(`the exit code is ${j.kode}, expected exactly 10`);
  if (!j.akhir.startsWith("preflight: STATIC PASS (")) salah.push(`the last line is «${j.akhir.slice(0, 80)}», expected «preflight: STATIC PASS (…»`);
  if (!/not run: [^)]*migrations/.test(j.akhir)) salah.push("the last line does not name what did not run");
  if (/^preflight: PASS/m.test(j.keluar)) salah.push("the bare «preflight: PASS» line was printed");
  if (nyata !== mau) salah.push(`the steps run are «${nyata}», expected «${mau}» (all steps minus DB_STEPS)`);
  if (/^(PASS|FAIL|INFRA|NOT RUN) +(migrations|upgrade|suite|plants|redcase)\b/m.test(j.ringkas)) salah.push("a database step has a row");
  return salah;
}

// ---------------------------------------------------------------------------------------------------------------- Part A
type Baris = { job?: string; ci_step?: string; reason?: string; shown?: string };
type Tabel = { steps: Record<string, Baris>; ci_only: Record<string, Baris>; local_only: Record<string, Baris> };

/** the top-level jobs of ci.yml, each with its text */
export function pekerjaan(ci: string): Record<string, string> {
  const hasil: Record<string, string> = {};
  const baris = ci.split("\n");
  let dalam = false, nama = "", isi: string[] = [];
  const tutup = () => { if (nama) hasil[nama] = isi.join("\n"); };
  for (const l of baris) {
    if (/^jobs:\s*$/.test(l)) { dalam = true; continue; }
    if (!dalam) continue;
    const m = /^  ([A-Za-z0-9_-]+):\s*$/.exec(l);
    if (m) { tutup(); nama = m[1]!; isi = []; continue; }
    if (/^\S/.test(l) && l.trim() !== "") { tutup(); nama = ""; dalam = false; continue; }
    isi.push(l);
  }
  tutup();
  return hasil;
}

/** the problems of the parity table against the two files, each naming its step or job */
export function periksaParitas(preflight: string, ci: string, tabel: Tabel): string[] {
  const salah: string[] = [];
  const langkah = (/^ALL="([^"]+)"/m.exec(preflight)?.[1] ?? "").split(",").filter(Boolean);
  const kerja = pekerjaan(ci);
  if (langkah.length < 5) salah.push(`preflight.sh: the ALL= list could not be read (${langkah.length} steps)`);
  if (Object.keys(kerja).length < 5) salah.push(`ci.yml: the jobs could not be read (${Object.keys(kerja).length})`);
  const alasan = (nama: string, b: Baris | undefined, jenis: string) => {
    if (!b || !String(b.reason ?? "").trim()) salah.push(`${jenis} row «${nama}» has no reason`);
    if (!b || !String(b.shown ?? "").trim()) salah.push(`${jenis} row «${nama}» says nothing of how it is shown`);
  };
  for (const st of langkah) {
    const b = tabel.steps[st];
    if (!b && !tabel.local_only[st]) { salah.push(`preflight step «${st}» has no row in parity.json`); continue; }
    if (!b) { alasan(st, tabel.local_only[st], "local only"); continue; }
    if (!b.job || !(b.job in kerja)) { salah.push(`preflight step «${st}» mirrors job «${b.job}», which is not a job of ci.yml`); continue; }
    if (!b.ci_step || !kerja[b.job]!.includes(b.ci_step)) salah.push(`preflight step «${st}»: the CI step «${b.ci_step}» is not found in job «${b.job}» (a rename leaves a stale pairing)`);
  }
  for (const nama of [...Object.keys(tabel.steps), ...Object.keys(tabel.local_only).filter((k) => k in tabel.steps === false && langkah.includes(k) === false && false)]) {
    if (!langkah.includes(nama)) salah.push(`parity.json has a row for the step «${nama}», which preflight.sh does not have`);
  }
  const dicermin = new Set(Object.values(tabel.steps).map((b) => b.job));
  for (const j of Object.keys(kerja)) {
    if (dicermin.has(j)) continue;
    if (!tabel.ci_only[j]) salah.push(`ci.yml job «${j}» has no row in parity.json (neither mirrored by a step nor a «CI only» row)`);
    else alasan(j, tabel.ci_only[j], "CI only");
  }
  for (const j of Object.keys(tabel.ci_only)) if (!(j in kerja)) salah.push(`parity.json has a «CI only» row for the job «${j}», which ci.yml does not have`);
  for (const k of Object.keys(tabel.local_only)) alasan(k, tabel.local_only[k], "local only");
  return salah;
}

export const guardUnitTests: SelfTest[] = [
  {
    id: "GU-T02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const lain = (await import(pathToFileURL(join(repoRoot, "scripts/dev/floor-lain.mjs")).href)) as { periksaLain: (nama: string, hitung: number, f: Record<string, number>) => string[] };
      const f = JSON.parse(readFileSync(join(repoRoot, "selftest/floor.json"), "utf8")) as Floor;
      const lainnya = f.other ?? {};
      for (const k of ["plants", "redcase", "selftest-db"]) c.expect(Number.isInteger(lainnya[k]) && lainnya[k]! > 0, `selftest/floor.json has no floor for «${k}» in its «other» section`);
      const plants = (JSON.parse(readFileSync(join(repoRoot, "selftest/plants/plants.json"), "utf8")) as { plants: unknown[] }).plants.length;
      c.expect(lainnya.plants === plants, `the floor of the plants harness is ${lainnya.plants}, plants.json declares ${plants}: run npm run floor and commit selftest/floor.json`);
      const req = (await import("node:module")).createRequire(join(repoRoot, "package.json"));
      const yaml = req("js-yaml") as { load: (t: string) => { jobs: Record<string, { strategy: { matrix: { include: Array<{ cases: string }> } } }> } };
      const kasus = yaml.load(readFileSync(join(repoRoot, ".github/workflows/ci.yml"), "utf8")).jobs["red-case"]!.strategy.matrix.include.reduce((n, g) => n + g.cases.split(/\s+/).filter(Boolean).length, 0);
      c.expect(lainnya.redcase === kasus, `the floor of the red-case runner is ${lainnya.redcase}, the red-case job of ci.yml names ${kasus} cases: run npm run floor and commit selftest/floor.json`);
      // each runner calls the check with its own name and refuses to go on when it answers a problem
      const baca = (rel: string) => readFileSync(join(repoRoot, rel), "utf8");
      const kait: Array<[string, string, string]> = [["scripts/dev/plants.mjs", "plants", "plants"], ["scripts/dev/redcase-local.mjs", "redcase", "red-case"], ["scripts/dev/selftest-db.mjs", "selftest-db", "selftest:db"]];
      for (const [rel, nama, kata] of kait) {
        let t = "";
        try { t = baca(rel); } catch { c.expect(false, `${rel} does not exist (the ${kata} runner)`); continue; }
        const dipanggil = (x: string) => /from "\.\/floor-lain\.mjs"/.test(x) && new RegExp(`periksaLain\\("${nama}",`).test(x);
        c.expect(dipanggil(t), `${rel}: the ${kata} runner does not call periksaLain("${nama}", …) from ./floor-lain.mjs`);
        c.expect(!dipanggil(t.replace(/periksaLain\(/g, "dilewati(")), `plant not caught: the call removed from ${rel}`);
      }
      const pk = JSON.parse(baca("package.json")) as { scripts: Record<string, string> };
      c.expect(/scripts\/dev\/selftest-db\.mjs/.test(pk.scripts["selftest:db"] ?? ""), "npm run selftest:db does not go through scripts/dev/selftest-db.mjs");
      const tolak = (kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      for (const k of ["plants", "redcase", "selftest-db"]) {
        const b = lainnya[k]!;
        c.expect(lain.periksaLain(k, b, lainnya).length === 0, `the control: exactly the floor of «${k}» is refused`);
        tolak(`«${k}» with one test fewer`, lain.periksaLain(k, b - 1, lainnya), new RegExp(`«${k}».*found ${b - 1} test\\(s\\), below its floor of ${b}`));
        tolak(`«${k}» with one test more`, lain.periksaLain(k, b + 1, lainnya), new RegExp(`«${k}».*above its floor of ${b}.*stale`));
        tolak(`«${k}» that found none`, lain.periksaLain(k, 0, lainnya), /ZERO tests/);
        tolak(`«${k}» with no floor`, lain.periksaLain(k, b, { ...lainnya, [k]: 0 }), /no floor/);
      }
      const turun: Floor = { ...f, other: { ...lainnya, plants: lainnya.plants! - 3 } };
      tolak("the floor of the plants lowered without a removal on record", periksaTurun(f, turun), /«plants».*fell from \d+ to \d+ without a removal on record/);
      return c.verdict("reads selftest/floor.json (section other: the plants harness 195, the red-case runner 36 cases, selftest:db 187 rows) against selftest/plants/plants.json and the red-case matrix of .github/workflows/ci.yml, and reads the source of scripts/dev/plants.mjs, redcase-local.mjs and selftest-db.mjs: each calls periksaLain with its own name from floor-lain.mjs (a plant that removes the call is red) and npm run selftest:db goes through the script; the pure check fails with the runner, the floor and the count when a runner finds fewer tests, more tests, none, or has no floor, each plant asserted by its message; a floor lowered without a removal on record is red");
    },
  },
  {
    id: "GU-T03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const f = JSON.parse(readFileSync(join(repoRoot, "selftest/floor.json"), "utf8")) as Floor;
      const penuh = Object.fromEntries(Object.entries(f.floor).map(([k, v]) => [k, { executed: v, skipped: 0 }]));
      const tolak = (kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      // G1: a test lost by turning into a skip for a missing facility
      const hilang = { ...penuh, db: { executed: f.floor.db! - 1, skipped: 1 } };
      tolak("one db test lost as a skip, in strict mode", periksaFloor(hilang, f, true), /«db».*1 test\(s\) skipped.*strict/);
      c.expect(periksaFloor(hilang, f, false).length === 0, "the control: a partly skipped runner outside strict mode (a local run that accepts justified skips) is not compared");
      c.expect(periksaFloor(penuh, f, true).length === 0, "the control: a full run is accepted in strict mode");
      const run = readFileSync(join(repoRoot, "selftest/run.ts"), "utf8");
      c.expect(/periksaFloor\(hitung, sekarang, !acceptJustifiedSkips\)/.test(run), "run.ts does not run the floor check strict whenever justified skips are not accepted (CI never passes that flag)");
      // G2: the copy of main's floor
      const turunSah = { floor: { ...f.floor, static: f.floor.static! - 2 }, other: f.other, removed: f.removed } as Floor;
      const ada = { status: 0, stdout: JSON.stringify(f) };
      c.expect(bacaAsal(ada, f, true).salah.length === 0 && bacaAsal(ada, f, false).salah.length === 0, "the control: main's floor equal to this one is no problem");
      tolak("the floor fell and main's copy is there", bacaAsal(ada, turunSah, true).salah, /«static».*fell from/);
      const tanpa = { status: 128, stdout: "" };
      tolak("CI mode with no origin/main at all", bacaAsal(tanpa, f, true).salah, /no copy of main's floor.*strict/);
      const pertama = bacaAsal({ status: 128, stdout: "", refAda: true }, f, true);
      c.expect(pertama.salah.length === 0 && /introduces/.test(pertama.catatan ?? ""), `the control: origin/main exists and holds no floor yet (this change introduces it) must not be a problem even in strict mode (got: ${JSON.stringify(pertama)})`);
      const lokal = bacaAsal(tanpa, f, false);
      c.expect(lokal.salah.length === 0 && /not checked|skipped/.test(lokal.catatan ?? "") && /origin\/main/.test(lokal.catatan ?? ""), `a local clone without main is skipped WITH a printed line saying so (got: ${JSON.stringify(lokal)})`);
      tolak("CI mode with an unreadable copy", bacaAsal({ status: 0, stdout: "not json" }, f, true).salah, /unreadable.*strict/);
      c.expect(/process\.env\.CI/.test(run) && /bacaAsal\(/.test(run), "run.ts does not read main's floor through bacaAsal with a strict mode from CI or --strict");
      // G4: selftest:db goes red on a row that is not ok
      const lain = (await import(pathToFileURL(join(repoRoot, "scripts/dev/floor-lain.mjs")).href)) as { periksaBaris: (gagal: number, jumlah: number) => string[] };
      tolak("one suite row that is not ok", lain.periksaBaris(1, 187), /1 of 187 row\(s\) is not ok/);
      c.expect(lain.periksaBaris(0, 187).length === 0, "the control: no row failing is accepted");
      const sdb = readFileSync(join(repoRoot, "scripts/dev/selftest-db.mjs"), "utf8");
      c.expect(/periksaBaris\(/.test(sdb) && /filter \(where ok is not true\)/.test(sdb), "selftest-db.mjs does not count the rows that are not ok and hand them to periksaBaris");
      c.expect(!/periksaBaris\(/.test(sdb.replace(/periksaBaris\(/g, "dilewati(")), "plant not caught: the call removed from selftest-db.mjs");
      // Sharon's nit: a row whose ok is NULL is neither «ok» nor counted by «not ok»; it must be a failure too
      const sdbNull = sdb.replace("filter (where ok is not true)", "filter (where not ok)");
      c.expect(sdbNull !== sdb && !/filter \(where ok is not true\)/.test(sdbNull), "plant not caught: the count taken back to «where not ok» (a NULL row would pass)");
      c.expect(!/count\(\*\) filter \(where not ok\)/.test(sdb), "selftest-db.mjs counts failures with «where not ok»: a row whose ok is NULL is not counted");
      // G3: what CI enforces and what only a local run does, said in the output of both
      c.expect(/CI enforces/.test(sdb) && /local/.test(sdb), "selftest-db.mjs does not say in its output that CI does not run selftest:db");
      const fl = readFileSync(join(repoRoot, "selftest/floor.ts"), "utf8");
      c.expect(/CI enforces:/.test(fl) && /only a local run/i.test(fl), "npm run floor does not print which floors CI enforces and which only a local run does");
      return c.verdict("reads selftest/floor.ts and selftest/run.ts and runs the pure checks: in strict mode (a run that does not accept justified skips: every CI run) a test lost by turning into a skip for a missing facility is a problem of the floor check itself, outside strict mode it is not compared; main's floor missing or unreadable is a problem under CI or --strict and a printed line naming origin/main otherwise; reads scripts/dev/selftest-db.mjs: the rows that are not ok are counted and a failing one exits non-zero (a plant that removes the call is red); the output of selftest:db and of npm run floor say which floors CI enforces and which only a local run does");
    },
  },
  {
    id: "GU-L01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const merah: Array<[string, string]> = [
        ["a catch bound as ex, logged whole", "export function f() { try { g(); } catch (ex) { console.error('x', ex); } }"],
        ["a catch bound as exception, logged whole", "export function f() { try { g(); } catch (exception) { logger.warn('x', exception); } }"],
        ["a destructured error renamed on the way", "export async function f(d: any) { const { data, error: dbError } = await d.rpc('x'); if (dbError) console.error('x', dbError); }"],
        ["the error in a template literal", "export function f() { try { g(); } catch (cause) { console.error(`failed: ${cause}`); } }"],
        ["String(e)", "export function f() { try { g(); } catch (boom) { console.error(String(boom)); } }"],
        ["e + empty string", "export function f() { try { g(); } catch (boom) { console.error(boom + ''); } }"],
        ["JSON.stringify(e)", "export function f() { try { g(); } catch (boom) { console.error(JSON.stringify(boom)); } }"],
        ["e.toString()", "export function f() { try { g(); } catch (boom) { console.error(boom.toString()); } }"],
        ["inside an array", "export function f() { try { g(); } catch (boom) { console.error(['x', boom]); } }"],
        ["a spread", "export function f() { try { g(); } catch (boom) { console.error(...[boom]); } }"],
        ["the shorthand { error }", "export async function f(d: any) { const { error } = await d.rpc('x'); console.error('x', { error }); }"],
        ["an object literal", "export function f() { try { g(); } catch (boom) { console.error('x', { detail: boom }); } }"],
        ["a promise .catch((x) => log(x))", "export function f() { g().catch((x: unknown) => console.error('x', x)); }"],
        ["a promise .catch(console.error)", "export function f() { g().catch(console.error); }"],
        ["the .reason of a rejected allSettled result", "export async function f() { const r = await Promise.allSettled([g()]); for (const x of r) if (x.status === 'rejected') console.error('x', x.reason); }"],
      ];
      for (const [kata, kode] of merah) {
        const hasil = periksaBerkas("src/baru.ts", kode);
        c.expect(hasil.length > 0 && /src\/baru\.ts:\d+: .*(passes a bound error|logs the error whole)/.test(hasil[0]!), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      }
      // the gap, shown: L1-N01's own pattern (names error, e, err only) misses most of these, which is why the rule by binding exists
      const dilewatiL1 = merah.filter(([, kode]) => periksaPesan({ "src/baru.ts": kode }).length === 0).length;
      c.expect(dilewatiL1 >= 10, `L1-N01's own pattern already finds ${merah.length - dilewatiL1} of the ${merah.length} plants: the gap this rule closes is not shown (it should miss at least ten)`);
      const hijau: Array<[string, string]> = [
        ["a log of .code", "export function f() { try { g(); } catch (ex) { console.error('x', (ex as { code?: string }).code); } }"],
        ["a closed token", "export function f() { try { g(); } catch (ex) { console.error('failed', 'KODE_TERTUTUP'); } }"],
        [".name after instanceof Error", "export function f() { try { g(); } catch (ex) { console.error('x', ex instanceof Error ? ex.name : 'x'); } }"],
        ["a binding rethrown", "export function f() { try { g(); } catch (ex) { throw ex; } }"],
        ["a binding passed to catatGalat", "export function f() { try { g(); } catch (ex) { catatGalat('x', null, 'fn', ex); catatGalatAuth('x', null, 'fn', ex); } }"],
        ["a binding never logged", "export function f() { try { g(); } catch (ex) { return null; } }"],
        ["a log of text that is not a binding", "export function f(ex: string) { console.error('x', ex); }"],
      ];
      for (const [kata, kode] of hijau) c.expect(periksaBerkas("src/baru.ts", kode).length === 0, `a control that must stay green was refused: ${kata}: ${periksaBerkas("src/baru.ts", kode).join(" | ")}`);
      const nyata = periksaIkatan(bacaSrc(repoRoot));
      c.expect(nyata.length === 0, `the tree logs a bound error whole or as text: ${nyata.slice(0, 3).join(" | ")}`);
      const l1 = readFileSync(join(repoRoot, "selftest/l1-log.test.ts"), "utf8");
      c.expect(/periksaIkatan\(/.test(l1) && /from "\.\/ikatan"/.test(l1), "L1-N01 does not run the binding rule");
      return c.verdict("parses every file under src with the TypeScript compiler API and refuses a log call that passes an error bound by a catch clause, a destructured error (renamed or not), a promise catch callback parameter or the reason of a settled result, whole or as text (template literal, String, + empty string, JSON.stringify, toString, an array, a spread, an object literal), whatever its name, the message naming the file, line and call; fifteen plants are each red and seven controls (a code, a closed token, a name after instanceof, a rethrow, catatGalat and catatGalatAuth, a binding never logged, a plain string) stay green; the tree has none and L1-N01 runs the rule");
    },
  },
  {
    id: "GU-T01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let f: Floor;
      try { f = bacaFloor(repoRoot); } catch { c.expect(false, "selftest/floor.json does not exist or is not JSON"); return c.verdict(""); }
      const manifest = JSON.parse(readFileSync(join(repoRoot, "selftest/manifest.json"), "utf8")) as { tests: Array<{ runner: string }> };
      const hitung: Record<string, number> = {};
      for (const t of manifest.tests) hitung[t.runner] = (hitung[t.runner] ?? 0) + 1;
      for (const r of Object.keys(hitung)) c.expect(f.floor[r] === hitung[r], `the floor of «${r}» is ${f.floor[r]}, the manifest has ${hitung[r]} entries: run npm run floor and commit selftest/floor.json`);
      const penuh = Object.fromEntries(Object.entries(f.floor).map(([k, v]) => [k, { executed: v, skipped: 0 }]));
      c.expect(periksaFloor(penuh, f).length === 0, `a run that executes exactly the floor is refused: ${periksaFloor(penuh, f).join("; ")}`);
      const run = readFileSync(join(repoRoot, "selftest/run.ts"), "utf8");
      c.expect(/periksaFloor\(/.test(run) && /from "\.\/floor"/.test(run), "selftest/run.ts does not call periksaFloor at the end of a whole run");
      c.expect(!/periksaFloor\(/.test(run.replace(/periksaFloor\(/g, "dilewati(")), "plant not caught: the call removed from run.ts");
      const tolak = (kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      const kurang = { ...penuh, static: { executed: f.floor.static! - 1, skipped: 0 } };
      tolak("a test removed from the file and the manifest together", periksaFloor(kurang, f), new RegExp(`«static».*ran ${f.floor.static! - 1} test\\(s\\), below its floor of ${f.floor.static}`));
      tolak("a runner that ran zero tests", periksaFloor({ ...penuh, app: { executed: 0, skipped: 0 } }, f), /«app».*ZERO tests/);
      tolak("a runner that crashed before listing anything", periksaFloor({ db: penuh.db!, static: penuh.static! }, f), /«app».*no count at all/);
      tolak("a floor of zero", periksaFloor(penuh, { ...f, floor: { ...f.floor, app: 0 } }), /«app».*floor of zero/);
      tolak("a stale floor", periksaFloor({ ...penuh, db: { executed: f.floor.db! + 2, skipped: 0 } }, f), /«db».*above its floor.*npm run floor/);
      const turun: Floor = { floor: { ...f.floor, static: f.floor.static! - 2 }, other: f.other, removed: f.removed };
      tolak("the floor lowered without a removal on record", periksaTurun(f, turun), /«static».*fell from \d+ to \d+ without a removal on record/);
      const dengan = (n: number, alasan: string): Floor => ({ floor: turun.floor, other: f.other, removed: [...f.removed, ...Array.from({ length: n }, (_, i) => ({ runner: "static", id: `GU-X${i}`, reason: alasan, unit: "guard unit", date: "2026-12-17" }))] });
      c.expect(periksaTurun(f, dengan(2, "folded into another test")).length === 0, "the control: two reasoned removals for a floor lowered by two are refused");
      tolak("a removal with no reason", periksaTurun(f, dengan(2, "")), /has no reason/);
      return c.verdict("reads selftest/floor.json against the manifest (the floor of each runner equals its count of entries) and selftest/run.ts (the floor check is called at the end of a whole run); the pure check fails with the runner, the floor and the count when a runner runs fewer tests, zero tests, reports no count, has a floor of zero or a stale floor, and a floor that fell against the previous one needs one reasoned removal per lost test; six plants and one control, each asserted by its message");
    },
  },
  {
    id: "GU-P01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const preflight = readFileSync(join(repoRoot, "scripts/dev/preflight.sh"), "utf8");
      const ci = readFileSync(join(repoRoot, ".github/workflows/ci.yml"), "utf8");
      let tabel: Tabel;
      try { tabel = JSON.parse(readFileSync(join(repoRoot, "scripts/dev/parity.json"), "utf8")) as Tabel; } catch { c.expect(false, "scripts/dev/parity.json does not exist or is not JSON"); return c.verdict(""); }
      const nyata = periksaParitas(preflight, ci, tabel);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const klon = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
      const merah = (kata: string, p: string, k: string, t: Tabel, kunci: string) => {
        const hasil = periksaParitas(p, k, t);
        c.expect(hasil.some((x) => x.includes(kunci)), `plant not caught: ${kata} (expected a message naming «${kunci}», got ${hasil.slice(0, 2).join(" | ") || "none"})`);
      };
      merah("a step added to preflight.sh with no row", preflight.replace(/^ALL="/m, 'ALL="langkah-baru,'), ci, tabel, "langkah-baru");
      merah("a job added to ci.yml with no row", preflight, ci.replace(/^  verdict:/m, "  pekerjaan-baru:\n    runs-on: ubuntu-latest\n    steps:\n      - run: true\n\n  verdict:"), tabel, "pekerjaan-baru");
      const stepCi = tabel.steps.lint!.ci_step!;
      merah("a CI step renamed", preflight, ci.split(stepCi).join("npm run vet"), tabel, "lint");
      const t1 = klon(tabel); const k1 = Object.keys(t1.ci_only)[0]!; t1.ci_only[k1]!.reason = "";
      merah("a reason emptied", preflight, ci, t1, k1);
      const t2 = klon(tabel); const k2 = Object.keys(t2.ci_only)[0]!; t2.ci_only[k2]!.shown = " ";
      merah("a «shown» emptied", preflight, ci, t2, k2);
      const t3 = klon(tabel); t3.steps["langkah-lama"] = { job: "check", ci_step: "npm run lint" };
      merah("a row for a removed step", preflight, ci, t3, "langkah-lama");
      return c.verdict("reads scripts/dev/parity.json, the ALL= list of scripts/dev/preflight.sh and the jobs of .github/workflows/ci.yml: every preflight step has a row naming the ci.yml job and step it mirrors (the step is found in that job), every ci.yml job is mirrored or has a «CI only» row, every «CI only» and «local only» row has a reason and how it is shown; six plants (a step with no row, a job with no row, a CI step renamed, a reason emptied, a «shown» emptied, a row for a removed step) are each red, the message naming the step or job");
    },
  },
  {
    id: "GU-S01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const teks = readFileSync(join(repoRoot, "scripts/dev/preflight.sh"), "utf8");
      const semua = /^ALL="([^"]+)"/m.exec(teks)?.[1] ?? "";
      const dbSteps = /^DB_STEPS="([^"]+)"/m.exec(teks)?.[1] ?? "";
      c.expect(semua.includes("lint") && dbSteps.includes("suite"), "the two lists of preflight.sh could not be read");
      const jalan = (tanam?: Array<[string, string]>) => {
        const dir = mkdtempSync(join(tmpdir(), "gu-s01-"));
        try { return periksaStatik(statik(klon(dir, repoRoot, tanam)), semua, dbSteps); } finally { rmSync(dir, { recursive: true, force: true }); }
      };
      const nyata = jalan();
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, Array<[string, string]>]> = [
        ["the step list hard-coded while a database step is added to DB_STEPS", [['statik_langkah)"', 'echo lint,typecheck,build-identity,build,scan,baseline,forward-only)"'], ['DB_STEPS=" migrations upgrade suite plants redcase "', 'DB_STEPS=" migrations upgrade suite plants redcase build "']]],
        ["the last line without its «not run» clause", [['STATIC PASS (not run: ', 'STATIC PASS (all: ']]],
        ["the exit code 0", [["code=10", "code=0"]]],
        ["the exit code 1", [["code=10", "code=1"]]],
        ["the exit code 3", [["code=10", "code=3"]]],
      ];
      for (const [kata, pasangan] of tanam) {
        const hasil = jalan(pasangan);
        c.expect(hasil.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("reads the source of scripts/dev/preflight.sh and runs it with --statik in a fixture clone (stand-ins for the static steps' commands): exactly all steps minus DB_STEPS ran, no database step has a row, the last line begins «preflight: STATIC PASS (» and names what did not run, the bare «preflight: PASS» never appears and the exit code is exactly 10; five plants (the list hard-coded while a database step is added, the last line without its not-run clause, the exit codes 0, 1 and 3) are each red");
    },
  },
  {
    id: "GU-I01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await modul(repoRoot);
      const izin = { ...m.muatIzin(), nilai_sidik: [] };
      const kena = (path: string, teks: string) => m.putuskan(m.pindaiBerkas(path, Buffer.from(teks), izin), izin).ditolak.filter((t) => t.aturan === IDENTIFIER_RULE);
      for (const a of AWALAN) {
        const x = id(a);
        const bentuk: Array<[string, string, string]> = [
          ["plain text", "docs/a.md", `the owner session is ${x} today`],
          ["a code block", "docs/b.md", "```\n" + x + "\n```"],
          ["a table cell", "docs/c.md", `| who | ${x} |\n|---|---|`],
          ["JSON", "docs/d.json", `{"id": "${x}"}`],
          ["a comment", "src/e.ts", `// see ${x}`],
          ["backticks and brackets", "docs/f.md", `\`${x}\` [${x}] (${x})`],
        ];
        for (const [kata, path, teks] of bentuk) c.expect(kena(path, teks).length > 0, `${a}: an identifier in ${kata} was not refused`);
        c.expect(kena("docs/g.md", teks2(a)).length === 0, `${a}: an identifier split by a line break at the underscore was caught (the known limit says it is not)`);
        c.expect(kena("docs/h.md", id(a, ekor(20))).length > 0, `${a}: a tail of exactly twenty was not refused`);
        c.expect(kena("docs/i.md", id(a, ekor(19))).length === 0, `${a}: a tail of nineteen was refused (it is below the closed length)`);
        c.expect(kena("docs/j.md", `x${a}_${ekor()}`).length === 0 && kena("docs/j.md", `my_${a}_${ekor()}`).length === 0, `${a}: a prefix that is the end of a longer name was matched (a known limit says it is not)`);
        c.expect(kena("docs/k.md", id(a, `a${ekor().slice(1)}`)).length === 0, `${a}: a tail that begins with a letter was refused (it is clean)`);
      }
      const bersih: Array<[string, string]> = [
        ["a snake_case name with a word tail", "session_selesaikanpenilaianberjalanhariini and agent_perintahsangatpanjangsekali"],
        ["short tails", "session_cookie env_name trig_a1 ccpool_x"],
        ["a UUID", "00000000-0000-4000-8000-000000000001"],
        ["a bare 40-character hash", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4"],
        ["a digits-only run id", "run 50033301753 and 50019969757"],
      ];
      for (const [kata, teks] of bersih) c.expect(kena("docs/l.md", teks).length === 0, `a control that must stay clean was refused: ${kata}`);
      // the tree has none, and this very file passes the rule
      const pohon = m.pindaiRepo(repoRoot, "--tree");
      const dalamPohon = pohon.ditolak.filter((t) => t.aturan === IDENTIFIER_RULE);
      c.expect(dalamPohon.length === 0, `the tree holds ${dalamPohon.length} platform identifier(s): ${dalamPohon.slice(0, 3).map((t) => t.path).join(", ")}`);
      c.expect(kena("selftest/guard-unit.test.ts", readFileSync(join(repoRoot, "selftest/guard-unit.test.ts"), "utf8")).length === 0, "this test file itself carries an identifier");
      return c.verdict(`runs scripts/guard/sensitive-scan.mjs on planted text: for each of the six prefixes (${AWALAN.join(", ")}) an identifier in plain text, a code block, a table cell, JSON, a comment and quotes or brackets is refused; a tail of twenty is refused, nineteen is not; a prefix at the end of a longer name, a tail that begins with a letter, a snake_case word tail, a short tail, a UUID, a bare hash and a digits-only run id stay clean; a line break at the underscore is not caught (a known limit); the tree scan finds none and this file passes the rule`);
    },
  },
  {
    id: "GU-T09",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type Alur = { jobs: Record<string, { strategy: { matrix: { include: Array<{ group: string; cases: string }> } }; steps: Array<{ id?: string; name?: string; if?: string; run?: string; env?: Record<string, string>; "working-directory"?: string }> }> };
      const m = (await import(pathToFileURL(join(repoRoot, "scripts/dev/nama-wajib.mjs")).href)) as {
        namaRedcase: (w: Alur) => { nama: string[]; tanpaId: string[] }; skripJalan: (w: Alur) => Record<string, string[]>;
        periksaRedcase: (wajib: string[], kasus: string, steps: Record<string, { conclusion: string }>) => string[];
        periksaJalan: (wajib: Record<string, string[]>, hasil: Record<string, unknown>) => string[] };
      const yaml = (await import("node:module")).createRequire(join(repoRoot, "package.json"))("js-yaml") as { load: (t: string) => Alur };
      const alur = (n: string) => yaml.load(readFileSync(join(repoRoot, ".github/workflows", n), "utf8"));
      const ci = alur("ci.yml"), aj = alur("audit-journeys.yml");
      const f = bacaFloor(repoRoot);
      const nama = f.names;
      if (!nama) { c.expect(false, "selftest/floor.json has no required names: run npm run floor"); return c.verdict(""); }
      const beda = (a: string[], b: string[]) => a.filter((x) => !b.includes(x));

      // the record equals what the workflows declare
      const red = m.namaRedcase(ci);
      c.expect(red.tanpaId.length === 0, `red case(s) that cannot be required by name: ${red.tanpaId.join("; ")}`);
      c.expect(beda(red.nama, nama.redcase).length === 0 && beda(nama.redcase, red.nama).length === 0,
        `the required red cases differ from ci.yml: only in ci.yml ${beda(red.nama, nama.redcase).join(", ") || "none"}; only on record ${beda(nama.redcase, red.nama).join(", ") || "none"}: run npm run floor`);
      const skrip = m.skripJalan(aj);
      for (const job of ["A", "B"]) {
        const ada = Object.keys(nama.jalan[job] ?? {});
        c.expect(skrip[job]!.length > 0 && beda(skrip[job]!, ada).length === 0 && beda(ada, skrip[job]!).length === 0,
          `job ${job}'s journey scripts differ from the record: workflow ${skrip[job]!.join(", ")}; record ${ada.join(", ")}`);
        for (const [s, l] of Object.entries(nama.jalan[job] ?? {})) c.expect(l.length > 0, `journey «${s}» has no required step on record`);
      }

      // each job ends with its check, which runs even after a failed step
      const akhir = (w: Alur, job: string) => w.jobs[job]!.steps.at(-1)!;
      const r = akhir(ci, "red-case");
      c.expect(r.run === "node scripts/dev/nama-wajib.mjs redcase" && r.if === "${{ !cancelled() }}" && r.env?.STEPS === "${{ toJSON(steps) }}" && r.env?.CASES === "${{ matrix.cases }}",
        "the red-case job does not end with the check of its required cases");
      for (const [huruf, job] of [["A", "seeded-world"], ["B", "production-posture"]]) {
        const langkah = aj.jobs[job!]!.steps;
        const i = langkah.findIndex((l) => l.run === `node scripts/dev/nama-wajib.mjs jalan ${huruf} "$GITHUB_WORKSPACE/audit-out"` && l.if === "${{ !cancelled() }}" && l["working-directory"] === "harness");
        const terakhirJalan = langkah.map((l) => /^node [\w./-]+\.mjs$/.test(l.run ?? "")).lastIndexOf(true);
        c.expect(i > terakhirJalan && terakhirJalan >= 0, `the journeys job ${huruf} does not check its required steps after its last walk`);
      }

      const tolak = (kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      // red cases, executed on the record itself
      const grup = ci.jobs["red-case"]!.strategy.matrix.include.find((g) => g.cases.includes(" db-bob01-gates "))!.cases;
      const lulus = Object.fromEntries(nama.redcase.map((n) => [n.slice(n.indexOf("/") + 1), { conclusion: "success" }]));
      const satu = "db-bob01-gates/red-db-bob01-gates";
      c.expect(m.periksaRedcase(nama.redcase, grup, lulus).length === 0, "the control: every required step succeeded");
      tolak("a red case's step skipped", m.periksaRedcase(nama.redcase, grup, { ...lulus, "red-db-bob01-gates": { conclusion: "skipped" } }), new RegExp(`«${satu}» was skipped`));
      const tanpa = Object.fromEntries(Object.entries(lulus).filter(([k]) => k !== "red-db-bob01-gates"));
      tolak("a red case's step gone", m.periksaRedcase(nama.redcase, grup, tanpa), new RegExp(`«${satu}» has no step`));
      tolak("a case nobody recorded", m.periksaRedcase(nama.redcase, `${grup} db-baru-gates `, lulus), /«db-baru-gates» runs and is not in the required set/);
      const tukar = [...nama.redcase.filter((n) => n !== satu), "db-bob01-gates/red-lain"];
      tolak("one required step removed and another added, the record rewritten", periksaTurun(f, { ...f, names: { ...nama, redcase: tukar } }), new RegExp(`«redcase»: «${satu}» is gone`));
      c.expect(periksaTurun(f, { ...f, names: { ...nama, redcase: tukar }, removed: [{ runner: "redcase", id: satu, reason: "moved", unit: "u", date: "d" }] }).length === 0,
        "the control: a removal on record is accepted");

      // journeys, executed on results built from the record
      const wajib = nama.jalan.B!;
      const id = wajib.journey![1]!;
      const baris = (ids: string[], verdict = "PASS") => ({ steps: ids.map((x) => ({ id: x, verdict })) });
      c.expect(m.periksaJalan(wajib, { journey: baris(wajib.journey!) }).length === 0, "the control: every required step ran and passed");
      tolak("a required step gone", m.periksaJalan(wajib, { journey: baris(wajib.journey!.filter((x) => x !== id)) }), new RegExp(`required step «${id}» did not run`));
      const ganti = m.periksaJalan(wajib, { journey: baris([...wajib.journey!.filter((x) => x !== id), "S999"]) });
      tolak("one step removed and another added", ganti, new RegExp(`«${id}» did not run.*«S999» ran and is not in the required set`));
      tolak("a required step skipped", m.periksaJalan(wajib, { journey: { steps: wajib.journey!.map((x) => ({ id: x, verdict: x === id ? "SKIP" : "PASS" })) } }), new RegExp(`«${id}» did not pass \\(SKIP\\)`));
      tolak("the walk itself not run", m.periksaJalan(wajib, {}), new RegExp(`«journey» left no result: its ${wajib.journey!.length} required step\\(s\\) did not run`));
      tolak("a journey name removed, the record rewritten", periksaTurun(f, { ...f, names: { ...nama, jalan: { ...nama.jalan, B: { journey: wajib.journey!.filter((x) => x !== id) } } } }), new RegExp(`«jalan:B:journey»: «${id}» is gone`));

      return c.verdict(`reads ci.yml and audit-journeys.yml against selftest/floor.json: ${nama.redcase.length} required red-case steps and ${Object.values(nama.jalan).flatMap((x) => Object.values(x)).reduce((n, l) => n + l.length, 0)} required journey checks by name, `
        + "each job checking them with scripts/dev/nama-wajib.mjs after its runs; executes it and the floor's own fall rule: a required one skipped, gone, swapped for another or never run is refused and named, and all present is accepted");
    },
  },
];

/** an identifier split by a line break at the underscore (the known limit) */
function teks2(a: string): string { return `${a}_\n${ekor()}`; }
