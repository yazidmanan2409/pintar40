#!/usr/bin/env node
/**
 * `npm run selftest:db`: the nine SQL suites of selftest/db/fable0*.sql, loaded and run against $SUPABASE_DB_URL, their rows printed as before,
 * and (guard unit, Part C) the number of rows counted against the floor of selftest/floor.json (section other, «selftest-db»): a suite that lost rows,
 * or ran none, does not end green. `-- --tulis` writes the count it found as the new floor (the one place that value is written; it needs a database).
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { periksaLain, periksaBaris, bacaFloorLain } from "./floor-lain.mjs";
import { kalimatVoid, periksaAwal } from "./periksa-awal.mjs";

const repo = resolve(new URL("../..", import.meta.url).pathname);
const url = process.env.SUPABASE_DB_URL;
// the pre-run check, before the first statement (scripts/dev/periksa-awal.mjs)
{
  const { salah } = await periksaAwal({ perlu: ["db"], dbUrl: url });
  if (salah.length) { process.stderr.write(`${kalimatVoid(salah).join("\n")}\n`); process.exit(3); }
}
const psql = (args) => spawnSync("psql", ["-v", "ON_ERROR_STOP=1", ...args, url], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });
const SUITES = "select * from selftest.run_fable01() union all select * from selftest.run_fable02() union all select * from selftest.run_fable03() union all select * from selftest.run_fable04() union all select * from selftest.run_fable05() union all select * from selftest.run_quick_canonical() union all select * from selftest.run_evaluation() union all select * from selftest.run_fable06() union all select * from selftest.run_fable07()";

for (const f of readdirSync(join(repo, "selftest/db")).filter((n) => /^fable0.*\.sql$/.test(n)).sort()) {
  const r = psql(["-q", "-1", "-f", join(repo, "selftest/db", f)]);
  if (r.status !== 0) process.exit(1);
}
const table = psql(["-c", SUITES]);
process.stdout.write(table.stdout ?? "");
if (table.status !== 0) process.exit(1);
const n = psql(["-Atq", "-F", "|", "-c", `select count(*) filter (where ok is not true), count(*) from (${SUITES}) s(a, b, ok, d)`]);
const [gagal, jumlah] = (n.stdout ?? "").trim().split("|").map(Number);
if (process.argv.includes("--tulis")) {
  const path = join(repo, "selftest/floor.json");
  const f = JSON.parse(readFileSync(path, "utf8"));
  f.other = { ...f.other, "selftest-db": jumlah };
  writeFileSync(path, `${JSON.stringify(f, null, 2)}\n`);
  process.stdout.write(`selftest-db floor: ${jumlah}\n`);
  process.exit(0);
}
const salah = [...periksaBaris(gagal, jumlah), ...periksaLain("selftest-db", jumlah, bacaFloorLain(repo))];
if (salah.length) { for (const m of salah) process.stderr.write(`selftest:db: FAILED — ${m}\n`); process.exit(1); }
process.stdout.write(`selftest:db: ${jumlah} row(s), none failing, the floor met. A local check: CI enforces the manifest floors and GU-T02 (plants, red-case counts), but CI has no selftest:db step, so this row count is held only by a local run (a named residual for the owner: a workflow step).\n`);
