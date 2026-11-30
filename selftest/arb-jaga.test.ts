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
 *   ARB-JAGA-03  (Sharon SG-1) THE HTTP ROUTE: with a local database, a NEXT_PUBLIC_SUPABASE_URL naming a hosted project
 *                (or the local host on another port than the API's 54321) is refused the same way, since the Auth and
 *                service-key writes (akun-terkunci, ci2, dr150b) and the app suites' sign-ins go through it
 *   ARB-JAGA-04  (Sharon's suggestion; widened for SG-2) ONE TABLE OF ENDPOINTS: every endpoint variable read under
 *                selftest/ or scripts/dev/ (process.env.X or process.env["X"], in .ts, .mjs, .js and .cjs) is in the one
 *                table, scripts/dev/titik-lokal.mjs's TITIK_LOKAL, so a new endpoint is guarded by default
 *   ARB-JAGA-05  (Sharon SG-2) THE PLANT ROUTE: scripts/dev/plants.mjs (and reachability.mjs, which resolves its database the
 *                same way) checks the URL it actually uses: --db-url, PINTAR_PLANT_DB_URL or DB_URL naming a non-local host,
 *                the wrong port, or a local database carrying the world marker is refused, exit 3, REFUSED, before its
 *                first statement; and plants.mjs, reachability.mjs and redcase-local.mjs each ask the guard before they
 *                first reach psql
 *
 * Each case runs the real runner as a child with `--only` naming no id, so a run that is NOT refused does nothing but
 * print its header and a contract problem: the red case cannot touch a database either.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const LOKAL = "127.0.0.1:54322";

function jalankanPelari(repoRoot: string, dbUrl: string, lagi: Record<string, string> = {}): { kode: number | null; keluaran: string } {
  const env: NodeJS.ProcessEnv = { ...process.env, SUPABASE_DB_URL: dbUrl, ...lagi };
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
  {
    id: "ARB-JAGA-03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const asli = process.env.SUPABASE_DB_URL ?? "";
      for (const [nama, api] of [["a hosted project", "https://abcdefghijklmnop.supabase.co"], ["the local host on another port", "http://127.0.0.1:8000"],
        ["a non-local host on the API port", "http://10.0.0.1:54321"]]) {
        const h = jalankanPelari(repoRoot, asli, { NEXT_PUBLIC_SUPABASE_URL: api });
        c.expect(h.kode === 3 && /REFUSED/.test(h.keluaran) && !/PINTAR selftest —/.test(h.keluaran),
          `NEXT_PUBLIC_SUPABASE_URL ${nama}: exit ${h.kode}, ${h.keluaran.trim().split("\n").slice(0, 2).join(" / ")} (exit 3, REFUSED, before the run header)`);
      }
      const k = jalankanPelari(repoRoot, asli, { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" });
      c.expect(!/REFUSED/.test(k.keluaran) && /PINTAR selftest —/.test(k.keluaran), `the local API (127.0.0.1:54321): exit ${k.kode} (not refused)`);
      return c.verdict("executes selftest/run.ts as a child with the local database: a NEXT_PUBLIC_SUPABASE_URL naming a hosted project, the local host on another port, or another host on 54321 is refused with exit 3 before the run header; the local API runs");
    },
  },
  {
    id: "ARB-JAGA-04",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // SG-2: the one table lives in a plain module every entry point can import, run by node or by tsx
      const guard = (() => { try { return readFileSync(join(repoRoot, "scripts", "dev", "titik-lokal.mjs"), "utf8"); } catch { return ""; } })();
      const tabel = /export const TITIK_LOKAL[\s\S]*?\n\};/.exec(guard)?.[0] ?? "";
      c.expect(tabel !== "", "scripts/dev/titik-lokal.mjs has no table of the endpoints it guards (TITIK_LOKAL)");
      const dijaga = new Set([...tabel.matchAll(/^\s*([A-Z][A-Z0-9_]*):/gm)].map((m) => m[1]));
      const dibaca = new Map<string, string>();
      const jalan = (d: string): string[] => readdirSync(d, { withFileTypes: true })
        .flatMap((e) => e.isDirectory() ? jalan(join(d, e.name)) : /\.(ts|mjs|js|cjs)$/.test(e.name) ? [join(d, e.name)] : []);
      for (const f of [...jalan(join(repoRoot, "selftest")), ...jalan(join(repoRoot, "scripts", "dev"))]) {
        for (const m of readFileSync(f, "utf8").matchAll(/process\.env(?:\.([A-Z][A-Z0-9_]*URL[A-Z0-9_]*)|\[\s*["'`]([A-Z][A-Z0-9_]*URL[A-Z0-9_]*)["'`]\s*\])/g)) {
          const v = m[1] ?? m[2];
          if (!dibaca.has(v)) dibaca.set(v, f.slice(repoRoot.length + 1));
        }
      }
      const lepas = [...dibaca].filter(([v]) => !dijaga.has(v));
      c.expect(lepas.length === 0, `endpoint variables read under selftest/ or scripts/dev/ and not in TITIK_LOKAL: ${lepas.map(([v, f]) => `${v} (${f})`).join(", ")}`);
      return c.verdict(`reads the source: every endpoint variable read under selftest/ or scripts/dev/ (${[...dibaca.keys()].sort().join(", ")}) is in scripts/dev/titik-lokal.mjs's TITIK_LOKAL table`);
    },
  },
  {
    id: "ARB-JAGA-05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const asli = process.env.SUPABASE_DB_URL ?? "";
      const u = new URL(asli);
      const kredensial = `${u.protocol}//${u.username}:${u.password}@`;
      // a plant gate that defines and plants against whatever it was given; a refused run never gets that far
      const jalankan = (skrip: string, args: string[], env: Record<string, string>) => {
        const e: NodeJS.ProcessEnv = { ...process.env, PGCONNECT_TIMEOUT: "3", ...env };
        delete e.PINTAR_PLANT_DB_URL; delete e.DB_URL;
        Object.assign(e, env);
        const r = spawnSync(process.execPath, [join(repoRoot, "scripts", "dev", skrip), ...args], { cwd: repoRoot, env: e, encoding: "utf8", timeout: 120_000 });
        return { kode: r.status, keluaran: `${r.stdout ?? ""}${r.stderr ?? ""}` };
      };
      const ditolak = (h: { kode: number | null; keluaran: string }) => h.kode === 3 && /REFUSED/.test(h.keluaran);
      const kasus: Array<[string, string, string[], Record<string, string>]> = [
        ["plants.mjs --db-url naming a non-local host", "plants.mjs", ["run", "--gate=db-bob12-gates", `--db-url=${kredensial}10.0.0.1:54322${u.pathname}`], {}],
        ["plants.mjs with DB_URL naming a hosted project", "plants.mjs", ["run", "--gate=db-bob12-gates"], { DB_URL: `${kredensial}db.abcdefghijklmnop.supabase.co:5432${u.pathname}` }],
        ["plants.mjs with PINTAR_PLANT_DB_URL on the local host's wrong port", "plants.mjs", ["run", "--gate=db-bob12-gates"], { PINTAR_PLANT_DB_URL: `${kredensial}127.0.0.1:5432${u.pathname}` }],
        ["reachability.mjs --db-url naming a non-local host", "reachability.mjs", [`--db-url=${kredensial}10.0.0.1:54322${u.pathname}`], {}],
      ];
      for (const [nama, skrip, args, env] of kasus) {
        const h = jalankan(skrip, args, env);
        c.expect(ditolak(h), `${nama}: exit ${h.kode}, ${h.keluaran.trim().split("\n").slice(0, 2).join(" / ").slice(0, 200)} (exit 3, REFUSED, before its first statement)`);
      }
      // the marker, on the local stack: written only if absent, dropped after
      const ada = psql(asli, "select count(*) from pg_namespace where nspname = 'dunia'").out === "1";
      if (!ada) {
        const w = psql(asli, "create schema dunia; create table dunia.penanda (dimuat_pada timestamptz not null default now())");
        if (c.expect(w.ok, `writing the marker: ${w.out}`)) {
          try {
            const h = jalankan("plants.mjs", ["run", "--gate=db-bob12-gates", `--db-url=${asli}`], {});
            c.expect(ditolak(h), `plants.mjs on the local stack carrying dunia.penanda: exit ${h.kode} (exit 3, REFUSED)`);
          } finally {
            psql(asli, "drop schema dunia cascade");
          }
        }
      }
      // each entry point asks the guard before it first reaches psql
      for (const skrip of ["plants.mjs", "reachability.mjs", "redcase-local.mjs"]) {
        const kode = readFileSync(join(repoRoot, "scripts", "dev", skrip), "utf8");
        const tanya = kode.search(/\btolakanUrl\(/), psqlPertama = kode.search(/\bpsql\(\[|\bpsql\(`|\bsh\(/);   // the first CALL (a helper defined above is not a call)
        c.expect(/from "\.\/titik-lokal\.mjs"/.test(kode) && tanya >= 0 && (psqlPertama < 0 || tanya < psqlPertama),
          `${skrip} asks titik-lokal.mjs's guard before it first reaches psql`);
      }
      return c.verdict("executes scripts/dev/plants.mjs and reachability.mjs: a --db-url, DB_URL or PINTAR_PLANT_DB_URL naming a non-local host or the wrong port, or a local database carrying dunia.penanda, is refused with exit 3 before the first statement; and reads the source: plants.mjs, reachability.mjs and redcase-local.mjs ask the guard before they first reach psql");
    },
  },
];
