#!/usr/bin/env node
/**
 * Says whether one commit has its evidence (retrospective measures O3 and O4): every check concluded and successful,
 * and both journeys parts concluded on THAT sha (RELEASE_SHA in the job log) with no FAIL and no BLOCKED. Reads the
 * API through `gh api`; writes nothing and starts nothing. What it cannot read, it refuses.
 * One exception, and only that one (the Chief Architect, 22 Dec): the production watch, skipped by its own condition.
 * It is printed each time, never passed over silently.
 *
 *   node scripts/closure/periksa-sha.mjs --sha <40 characters> [--repo owner/name]
 *   exit 0 evidence complete · 1 something is missing, named · 2 could not read
 */
import { opsiAsing } from "./periksa-catatan.mjs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const semua = (teks, pola) => [...teks.matchAll(pola)].map((m) => m[1]);
const shaDalam = (job) => [...new Set(semua(job.log ?? "", /RELEASE_SHA: ([0-9a-f]{40})/g))];
const bagian = (run, huruf) => run.jobs.find((j) => j.name.startsWith(`${huruf} `));

const PANTAU = { name: "production, from outside, read only", workflow: ".github/workflows/production-watch.yml" };
const pantauDilewati = (c) => c.name === PANTAU.name && c.workflow === PANTAU.workflow && c.conclusion === "skipped";

/** `runs` is newest first and may be lazy; only as many are read as it takes to reach this sha's run */
export function nilai({ sha, checks, runs, catatan = [] }) {
  const salah = [];
  if (!checks.length) salah.push("no check exists for this sha");
  for (const c of checks) {
    if (pantauDilewati(c)) catatan.push(`not run: production watch is off (check «${c.name}», skipped; the one named exception)`);
    else if (c.status !== "completed" || c.conclusion !== "success") salah.push(`check «${c.name}»: ${c.status === "completed" ? c.conclusion : c.status}`);
  }

  let run = null;
  for (const r of runs) {
    const shas = r.jobs.flatMap(shaDalam);
    if (shas.includes(sha)) { run = r; break; }
    // a newer run that does not say what it audits could be this sha's: it is not stepped over for an older one
    if (!shas.length || r.jobs.some((j) => j.status !== "completed")) { salah.push(`a newer journeys run ${r.id} is still going or cannot be read`); return salah; }
  }
  if (!run) return [...salah, "no journeys run audited this sha"];
  if (run.status !== "completed") salah.push(`journeys run ${run.id}: not concluded, still going`);
  else if (run.conclusion !== "success") salah.push(`journeys run ${run.id}: ${run.conclusion}`);

  for (const huruf of ["A", "B"]) {
    const j = bagian(run, huruf);
    if (!j) { salah.push(`journeys part ${huruf} is missing from run ${run.id}`); continue; }
    if (j.status !== "completed") { salah.push(`journeys part ${huruf}: not concluded, ${j.status}`); continue; }
    if (j.conclusion !== "success") salah.push(`journeys part ${huruf}: ${j.conclusion}`);
    const shas = shaDalam(j), log = j.log ?? "";
    if (shas.length !== 1 || shas[0] !== sha) salah.push(`journeys part ${huruf} audited ${shas.join(", ") || "an unnamed sha"}, not this one`);
    if (semua(log, /AUDIT_PLANT: (\S+)/g).some((p) => p !== "none")) salah.push(`journeys part ${huruf} is a planted run, not evidence`);
    if (huruf === "A") {
      const hitung = [...log.matchAll(/\b(\d+)\/(\d+) PASS\b/g)];
      if (!hitung.length) salah.push("journeys part A shows no count");
      for (const [, ya, dari] of hitung) if (ya !== dari) salah.push(`journeys part A: ${ya}/${dari} PASS`);
    } else {
      const tally = semua(log, /##\[notice\](\{(?:"[A-Z_ ]+":\d+,?)+\})/g).map((x) => JSON.parse(x)).filter((x) => "PASS" in x || "FAIL" in x || "BLOCKED" in x);
      if (!tally.length) salah.push("journeys part B shows no tally");
      for (const t of tally) for (const k of ["FAIL", "BLOCKED"]) if (t[k]) salah.push(`journeys part B: ${k} ${t[k]}`);
    }
    if (/##\[error\]/.test(log)) salah.push(`journeys part ${huruf} logged an error`);
  }
  return salah;
}

const gh = (jalur) => execFileSync("gh", ["api", jalur], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
const json = (jalur) => JSON.parse(gh(jalur));
function halaman(jalur, kunci) {
  const out = [];
  for (let p = 1; ; p++) {
    const d = json(`${jalur}${jalur.includes("?") ? "&" : "?"}per_page=100&page=${p}`);
    out.push(...d[kunci]);
    if (out.length >= d.total_count) return out;
    if (!d[kunci].length) throw new Error(`the list of ${kunci} stopped at ${out.length} of ${d.total_count}`);
  }
}
/** the journeys runs that could have audited the commit (created after it), newest first, logs read as they are reached */
function* jalannya(repo, sejak) {
  const runs = halaman(`repos/${repo}/actions/workflows/audit-journeys.yml/runs?created=%3E%3D${encodeURIComponent(sejak)}`, "workflow_runs");
  runs.sort((a, b) => b.created_at.localeCompare(a.created_at));
  for (const r of runs) {
    const jobs = halaman(`repos/${repo}/actions/runs/${r.id}/jobs`, "jobs").map((j) => {
      let log = null;
      if (j.status === "completed") { try { log = gh(`repos/${repo}/actions/jobs/${j.id}/logs`); } catch { log = null; } }
      return { name: j.name, status: j.status, conclusion: j.conclusion, log };
    });
    yield { id: r.id, status: r.status, conclusion: r.conclusion, jobs };
  }
}

function alurKerja(repo, c) {
  if (c.name !== PANTAU.name || c.conclusion !== "skipped") return c;
  const run = /\/actions\/runs\/(\d+)\//.exec(c.details_url ?? "")?.[1];
  return { ...c, workflow: run ? json(`repos/${repo}/actions/runs/${run}`).path : undefined };
}

function utama(argv) {
  const arg = (n) => { const i = argv.indexOf(n); return i < 0 ? undefined : argv[i + 1]; };
  const sha = arg("--sha") ?? "";
  const asing = opsiAsing(argv, ["--sha", "--repo"]);
  if (asing !== undefined) { console.error(`COULD NOT READ: an option it does not know, or without its value: ${asing}`); return 2; }
  let salah;
  const catatan = [];
  try {
    if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("--sha needs the full 40 characters");
    const repo = arg("--repo") ?? execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).trim().replace(/\.git$/, "").split(/[/:]/).slice(-2).join("/");
    const sejak = json(`repos/${repo}/commits/${sha}`).commit.committer.date;
    salah = nilai({ sha, checks: halaman(`repos/${repo}/commits/${sha}/check-runs`, "check_runs").map((c) => alurKerja(repo, c)), runs: jalannya(repo, sejak), catatan });
  } catch (e) { console.error(`COULD NOT READ: ${String(e.stderr || e.message).trim()}`); return 2; }
  const jam = new Date().toISOString().slice(0, 19) + "Z";
  for (const c of catatan) console.log(c);
  if (!salah.length) { console.log(`EVIDENCE COMPLETE for ${sha}, read ${jam}: every check and both journeys parts.`); return 0; }
  console.log(`NOT COMPLETE for ${sha}, read ${jam}:\n${salah.map((s) => `  ${s}`).join("\n")}`);
  return 1;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exitCode = utama(process.argv.slice(2));
