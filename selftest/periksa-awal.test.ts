/**
 * WHEN THE PRE-RUN CHECK ASKS FOR A DATABASE (scripts/dev/periksa-awal.mjs, wired in selftest/run.ts). It must not let a
 * run with a db test through without one, and must not refuse a selection that reads none: CI's static red cases have no
 * database by design, and a targeted run picks db suites by id prefix, so a static id can pick one.
 *
 *   AWAL-K01  the real runner as a child, with no database: a static id that shares a db suite's prefix runs; a db id is
 *             refused VOID
 *   AWAL-K02  every db id of the manifest is claimed by a suite prefix in selftest/run.ts: an unclaimed one would pick no
 *             suite, and the check would ask for no database
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

function pelari(repoRoot: string, only: string, dbUrl: string): { kode: number | null; keluaran: string } {
  // empty, not absent: run.ts would otherwise read one back from .env.local
  const env: NodeJS.ProcessEnv = { ...process.env, SUPABASE_DB_URL: dbUrl, PGCONNECT_TIMEOUT: "3" };
  delete env.PINTAR_SELFTEST_RSC;
  delete env.SELFTEST_TIMING_FILE;
  const r = spawnSync(process.execPath, [join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs"), join(repoRoot, "selftest", "run.ts"), "--accept-justified-skips", `--only=${only}`],
    { cwd: repoRoot, env, encoding: "utf8", timeout: 180_000 });
  return { kode: r.status, keluaran: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

const akhir = (keluaran: string) => keluaran.trim().split("\n").slice(-4).join(" / ");
const batal = (h: { kode: number | null; keluaran: string }) => h.kode === 3 && /PRE-RUN CHECK: VOID/.test(h.keluaran) && !/PINTAR selftest —/.test(h.keluaran);

export const periksaAwalTests: SelfTest[] = [
  {
    id: "AWAL-K01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const statis = pelari(repoRoot, "F03-S01", "");
      c.expect(statis.kode === 0 && !/PRE-RUN CHECK: VOID/.test(statis.keluaran) && /F03-S01\s+PASS/.test(statis.keluaran),
        `a static selection with no database does not run: exit ${statis.kode}, ${akhir(statis.keluaran)}`);
      const db = pelari(repoRoot, "F03-T01", "");
      c.expect(batal(db) && /F5 +SUPABASE_DB_URL is not set/.test(db.keluaran), `a db selection with no database is not refused: exit ${db.kode}, ${akhir(db.keluaran)}`);
      return c.verdict("executes selftest/run.ts as a child with no database: a static id that shares a db suite's prefix runs and passes; a db id is refused VOID before the run header");
    },
  },
  {
    id: "AWAL-K02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const run = readFileSync(join(repoRoot, "selftest", "run.ts"), "utf8");
      const tabel = /const DB_RUNNERS = \[([\s\S]*?)\n\] as const;/.exec(run)?.[1] ?? "";
      const awalan = [...tabel.matchAll(/emits: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
      const tanpaSuite = (ids: string[]) => ids.filter((id) => !awalan.some((p) => id.startsWith(p)));
      const manifes = JSON.parse(readFileSync(join(repoRoot, "selftest", "manifest.json"), "utf8")) as { tests: { id: string; runner: string }[] };
      const db = manifes.tests.filter((t) => t.runner === "db").map((t) => t.id);
      c.expect(awalan.length > 30 && db.length > 500, `${awalan.length} prefix(es) and ${db.length} db id(s) read`);
      c.expect(tanpaSuite(db).length === 0, `db id(s) claimed by no suite, so a run of one would be checked for no database: ${tanpaSuite(db).join(", ")}`);
      c.expect(tanpaSuite([...db, "TANPA-SUITE-01"]).join() === "TANPA-SUITE-01", "planted: an unclaimed db id is not found");
      return c.verdict("reads selftest/run.ts and the manifest: every db id is claimed by a suite's prefix, and a planted unclaimed id is found");
    },
  },
];
