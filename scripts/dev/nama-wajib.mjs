#!/usr/bin/env node
/**
 * THE REQUIRED TESTS A COUNT CANNOT HOLD, BY NAME: the red cases of ci.yml and the journey steps of audit-journeys.yml
 * (selftest/floor.json, «names», written by `npm run floor`). A required one that was skipped, never ran or did not pass
 * is red and is named; so is one that ran and is not on record, so one lost and one added cannot pass for the same set.
 *
 *   node scripts/dev/nama-wajib.mjs redcase                  (env CASES = matrix.cases, STEPS = toJSON(steps))
 *   node scripts/dev/nama-wajib.mjs jalan A|B <audit-out>    (the job's result files)
 *
 * No dependency: the callers parse the workflows.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const JOB_JALAN = { A: "seeded-world", B: "production-posture" };

/** every «case/step id» the red-case job runs for a case of its matrix, and the names of such steps that have no id */
export function namaRedcase(workflow) {
  const job = workflow.jobs["red-case"];
  const kasus = job.strategy.matrix.include.flatMap((g) => g.cases.split(/\s+/).filter(Boolean));
  const nama = [], tanpaId = [];
  for (const k of kasus) {
    const langkah = job.steps.filter((s) => String(s.if ?? "").includes(`contains(matrix.cases, ' ${k} ')`));
    if (!langkah.length) tanpaId.push(`${k}: no step runs for it`);
    for (const s of langkah) if (s.id) nama.push(`${k}/${s.id}`); else tanpaId.push(`${k}: «${s.name}» has no id`);
  }
  return { nama: nama.sort(), tanpaId };
}

/** the problems of one group's run: each required step of each of its cases concluded «success» */
export function periksaRedcase(wajib, kasus, steps) {
  const salah = [];
  for (const k of String(kasus).split(/\s+/).filter(Boolean)) {
    const perlu = wajib.filter((n) => n.startsWith(`${k}/`));
    if (!perlu.length) salah.push(`red case «${k}» runs and is not in the required set: run npm run floor and commit selftest/floor.json`);
    for (const n of perlu) {
      const hasil = steps[n.slice(k.length + 1)]?.conclusion;
      if (hasil !== "success") salah.push(`required red case «${n}» ${hasil ? `was ${hasil}` : "has no step"}: it must run and succeed`);
    }
  }
  return salah;
}

/** the journey scripts of each job, named by the folder of audit-out each writes into */
export function skripJalan(workflow) {
  return Object.fromEntries(Object.entries(JOB_JALAN).map(([huruf, job]) => [huruf, workflow.jobs[job].steps
    .filter((s) => /^node [\w./-]+\.mjs$/.test(String(s.run ?? "").trim()) && /\/audit-out\/[\w-]+$/.test(String(s.env?.OUT_DIR ?? "")))
    .map((s) => s.env.OUT_DIR.split("/").pop())]));
}

/** one result file's checks: the steps of a walk, the roles the crawl walked, the first screens timed */
export function namaHasil(isi) {
  if (Array.isArray(isi?.rows)) return isi.rows.map((r) => ({ id: `${r.persona} ${r.path}`, hasil: r.lulus === true ? "PASS" : "FAIL" }));
  const baris = Array.isArray(isi) ? isi : isi?.steps ?? isi?.langkah ?? [];
  return baris.map((r) => r.pages ? { id: r.persona, hasil: !r.error && r.pages.length > 0 ? "PASS" : "FAIL" } : { id: r.id, hasil: r.verdict });
}

/** the problems of one job's results: `wajib` = {folder: names}, `hasil` = {folder: the result file's content, or absent} */
export function periksaJalan(wajib, hasil) {
  const salah = [];
  for (const [skrip, perlu] of Object.entries(wajib)) {
    if (hasil[skrip] === undefined) { salah.push(`journey «${skrip}» left no result: its ${perlu.length} required step(s) did not run (${perlu.join(", ")})`); continue; }
    const ada = namaHasil(hasil[skrip]);
    for (const id of perlu) {
      const r = ada.filter((x) => x.id === id);
      if (!r.length) salah.push(`journey «${skrip}»: required step «${id}» did not run`);
      else if (r.some((x) => x.hasil !== "PASS")) salah.push(`journey «${skrip}»: required step «${id}» did not pass (${r.map((x) => x.hasil).join(", ")})`);
    }
    for (const x of ada) if (!perlu.includes(x.id)) salah.push(`journey «${skrip}»: step «${x.id}» ran and is not in the required set: run npm run floor -- --jalan=<its audit-out> and commit selftest/floor.json`);
  }
  return salah;
}

export function bacaHasil(dir, skrip) {
  const hasil = {};
  for (const s of skrip) { const f = join(dir, s, `${s}.json`); if (existsSync(f)) hasil[s] = JSON.parse(readFileSync(f, "utf8")); }
  return hasil;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const nama = JSON.parse(readFileSync(fileURLToPath(new URL("../../selftest/floor.json", import.meta.url)), "utf8")).names;
  const [apa, huruf, dir] = process.argv.slice(2);
  let salah, lulus;
  if (apa === "redcase") {
    salah = periksaRedcase(nama.redcase, process.env.CASES, JSON.parse(process.env.STEPS));
    lulus = `every required step ran and succeeded for:${process.env.CASES}`;
  } else if (apa === "jalan" && nama.jalan[huruf] && dir) {
    const wajib = nama.jalan[huruf];
    salah = periksaJalan(wajib, bacaHasil(dir, Object.keys(wajib)));
    lulus = `job ${huruf}: all ${Object.values(wajib).reduce((n, l) => n + l.length, 0)} required journey steps ran and passed`;
  } else {
    process.stderr.write("usage: nama-wajib.mjs redcase | jalan A|B <audit-out>\n");
    process.exit(2);
  }
  for (const s of salah) console.log(`::error::${s}`);
  if (salah.length) process.exit(1);
  console.log(lulus);
}
