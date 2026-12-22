/**
 * WHEN THE PRE-RUN CHECK ASKS FOR A DATABASE (scripts/dev/periksa-awal.mjs, wired in selftest/run.ts). It must not let a
 * run with a db test through without one, and must not refuse a selection that reads none: CI's static red cases have no
 * database by design, and a targeted run picks db suites by id prefix, so a static id can pick one.
 *
 *   AWAL-K01  the real runner as a child, in three shapes: a static id that picks a suite, no database → runs; a db id,
 *             no database → VOID; the static id with a database that does not answer → VOID, the suite would execute
 */
import { spawnSync } from "node:child_process";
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
      // suites execute only where psql is; without it nothing of the suite would run
      if (spawnSync("psql", ["--version"], { stdio: "ignore" }).status === 0) {
        const mati = pelari(repoRoot, "F03-S01", "postgresql://postgres:postgres@127.0.0.1:54322/pintar_tidak_ada");
        c.expect(batal(mati), `a suite that would execute on a database that does not answer is let through: exit ${mati.kode}, ${akhir(mati.keluaran)}`);
      }
      return c.verdict("executes selftest/run.ts as a child: a static selection runs with no database, a db selection without one is VOID, and a static id that picks a suite is VOID when the database given does not answer");
    },
  },
];
