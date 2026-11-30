/**
 * AR-79 · AR-B, the selftest guard (Sharon 09:45Z, Bob 09:51Z; the successor to the audit branch's probe). THE SUITE
 * RUNS ON THE LOCAL STACK ONLY. It writes fixtures, pauses pg_cron jobs (A1-S08, a2a-skala) and disables triggers
 * (purge_certificates); pointed at a shared database it would change real state. So selftest/run.ts refuses to start,
 * with exit 3 and a named error, before the run header and before any suite connects:
 *
 *   ARB-JAGA-01  a database URL whose host is not 127.0.0.1 or localhost, or whose port is not the local stack's
 *                (54322), is refused; a local database carrying the audit world's marker (dunia.penanda) is refused;
 *                the clean local stack is not refused (the control)
 *   ARB-JAGA-02  selftest/a2a-skala.ts, which pauses pg_cron's closer and runs as its own entry point (not through
 *                run.ts), refuses the same way: a non-local host and the wrong port, exit 3, before its first statement
 *
 * Each case runs the real runner as a child with `--only` naming no id, so a run that is NOT refused does nothing but
 * print its header and a contract problem: the red case cannot touch a database either.
 */
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const LOKAL = "127.0.0.1:54322";

function jalankanPelari(repoRoot: string, dbUrl: string): { kode: number | null; keluaran: string } {
  const env: NodeJS.ProcessEnv = { ...process.env, SUPABASE_DB_URL: dbUrl };
  delete env.PINTAR_SELFTEST_RSC;
  const r = spawnSync(process.execPath, [join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs"), join(repoRoot, "selftest", "run.ts"), "--only=ARB-JAGA-TIDAK-ADA"],
    { cwd: repoRoot, env, encoding: "utf8", timeout: 120_000 });
  return { kode: r.status, keluaran: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

function jalankanSkala(repoRoot: string, dbUrl: string): { kode: number | null; keluaran: string } {
  const env: NodeJS.ProcessEnv = { ...process.env, SUPABASE_DB_URL: dbUrl, PGCONNECT_TIMEOUT: "3", A2A_SKALA_N: "1", A2A_SKALA_SIKLUS: "1" };
  const r = spawnSync(process.execPath, [join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs"), join(repoRoot, "selftest", "a2a-skala.ts")],
    { cwd: repoRoot, env, encoding: "utf8", timeout: 120_000 });
  return { kode: r.status, keluaran: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

function psql(dbUrl: string, sql: string): { ok: boolean; out: string } {
  const r = spawnSync("psql", ["-XqAt", "-v", "ON_ERROR_STOP=1", "-c", sql, dbUrl], { encoding: "utf8" });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
}

const ditolak = (h: { kode: number | null; keluaran: string }) =>
  h.kode === 3 && /REFUSED/.test(h.keluaran) && !/PINTAR selftest —/.test(h.keluaran);

export const arbJagaTests: SelfTest[] = [
  {
    id: "ARB-JAGA-01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const asli = process.env.SUPABASE_DB_URL ?? "";
      const u = new URL(asli);
      const lokal = `${u.protocol}//${u.username}:${u.password}@`;
      const kasus: [string, string][] = [
        ["a non-local host", `${lokal}10.0.0.1:54322${u.pathname}`],
        ["a remote-looking host", `${lokal}db.contoh.supabase.co:5432${u.pathname}`],
        ["localhost on another port", `${lokal}127.0.0.1:5432${u.pathname}`],
        ["localhost with no port", `${lokal}localhost${u.pathname}`],
      ];
      for (const [nama, url] of kasus) {
        const h = jalankanPelari(repoRoot, url);
        c.expect(ditolak(h), `${nama}: exit ${h.kode}, ${h.keluaran.split("\n").slice(0, 2).join(" / ")} (exit 3, REFUSED, before the run header)`);
      }
      // the world-loaded marker, on the local stack: written only if absent, and removed after
      const ada = psql(asli, "select count(*) from pg_namespace where nspname = 'dunia'").out === "1";
      let tanda = "";
      if (!ada) {
        const w = psql(asli, "create schema dunia; create table dunia.penanda (dimuat_pada timestamptz not null default now())");
        if (!c.expect(w.ok, `writing the marker: ${w.out}`)) return c.verdict("");
        try {
          const h = jalankanPelari(repoRoot, `${lokal}${LOKAL}${u.pathname}`);
          tanda = `exit ${h.kode}`;
          c.expect(ditolak(h), `the local stack with dunia.penanda: exit ${h.kode}, ${h.keluaran.split("\n").slice(0, 2).join(" / ")} (exit 3, REFUSED)`);
        } finally {
          psql(asli, "drop schema dunia cascade");
        }
      }
      // the control: the clean local stack is not refused
      const k = jalankanPelari(repoRoot, `${lokal}${LOKAL}${u.pathname}`);
      c.expect(!/REFUSED/.test(k.keluaran) && /PINTAR selftest —/.test(k.keluaran), `the clean local stack: exit ${k.kode}, ${k.keluaran.split("\n").slice(0, 2).join(" / ")} (not refused)`);
      return c.verdict(`executes selftest/run.ts as a child: a non-local host, a remote host, port 5432 and no port are refused with exit 3 before the run header; the local stack carrying dunia.penanda is refused (${tanda || "marker already present"}); the clean local stack runs`);
    },
  },
  {
    id: "ARB-JAGA-02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const u = new URL(process.env.SUPABASE_DB_URL ?? "");
      const lokal = `${u.protocol}//${u.username}:${u.password}@`;
      for (const [nama, url] of [["a non-local host", `${lokal}10.0.0.1:54322${u.pathname}`], ["localhost on another port", `${lokal}127.0.0.1:5432${u.pathname}`]]) {
        const h = jalankanSkala(repoRoot, url);
        c.expect(h.kode === 3 && /REFUSED/.test(h.keluaran), `a2a-skala with ${nama}: exit ${h.kode}, ${h.keluaran.trim().split("\n").slice(0, 2).join(" / ")} (exit 3, REFUSED)`);
      }
      return c.verdict("executes selftest/a2a-skala.ts as a child: a non-local host and the wrong port are refused with exit 3 before its first statement (it pauses pg_cron's closer, so it carries the same guard as run.ts)");
    },
  },
];
