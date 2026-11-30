/**
 * THE SELFTESTS RUN ON THE LOCAL STACK ONLY (AR-79 AR-B; Sharon and Bob, 30 Nov 2026; ARB-JAGA-01, ARB-JAGA-02). They
 * write fixtures, pause pg_cron jobs (A1-S08, a2a-skala) and disable triggers (purge_certificates): pointed at a shared
 * database, staging or production through a wrong URL, they would change real state. Every entry point that connects
 * (selftest/run.ts, selftest/a2a-skala.ts) asks this before its first statement and stops with exit 3 on a refusal:
 *   - any endpoint in TITIK_LOKAL (the database, the owner's connection, the API, the app) that does not name
 *     127.0.0.1 or localhost on its local port (SG-1: the API is a write route too);
 *   - a local database carrying ruling 79's audit-world marker (dunia.penanda), which holds rows no selftest expects.
 * The marker read is the only statement sent before a refusal, and it only reads the catalogue.
 */
import { spawnSync } from "node:child_process";

const HOST_LOKAL = new Set(["127.0.0.1", "localhost"]);

/**
 * EVERY ENDPOINT THE SUITE CAN REACH, with the local port it must name (Sharon SG-1 and her one-table suggestion;
 * ARB-JAGA-03, -04). Each variable, when set, must name 127.0.0.1 or localhost on its port; null means any local port
 * (the app under test is started on whichever port is free). A new process.env.*URL* read under selftest/ that is not
 * here fails ARB-JAGA-04, so the next endpoint is guarded by default.
 */
export const TITIK_LOKAL: Record<string, { port: string | null; arti: string }> = {
  SUPABASE_DB_URL: { port: "54322", arti: "the database every db suite writes to" },
  ADMIN_DB_URL: { port: "54322", arti: "the owner's connection dr150b uses" },
  NEXT_PUBLIC_SUPABASE_URL: { port: "54321", arti: "the API: Auth admin and service-key writes, and every sign-in" },
  NEXT_PUBLIC_APP_URL: { port: null, arti: "the app under test" },
};

/** The refusal's lines, or null when every endpoint set names the local stack and its database is clean. */
export function tolakanLingkungan(env: Record<string, string | undefined>): string[] | null {
  for (const [nama, { port: harus }] of Object.entries(TITIK_LOKAL)) {
    const nilai = env[nama];
    if (!nilai) continue;
    let host = "(unreadable)", port = "";
    try {
      const u = new URL(nilai);
      host = u.hostname;
      port = u.port;
    } catch { /* an unreadable URL is not the local stack */ }
    if (!HOST_LOKAL.has(host) || (harus !== null && port !== harus)) {
      return [
        `REFUSED: ${nama} names ${host}${port ? `:${port}` : " with no port"}, not the local stack (127.0.0.1 or localhost${harus ? `, port ${harus}` : ""}).`,
        "  The selftests write fixtures, pause pg_cron jobs, disable triggers and write through Auth; they run on the local stack only.",
      ];
    }
  }
  const db = env.SUPABASE_DB_URL;
  if (!db) return null;
  const r = spawnSync("psql", ["-XqAt", "-c", "select count(*) from pg_catalog.pg_tables where schemaname = 'dunia' and tablename = 'penanda'", db], { encoding: "utf8" });
  if (r.status === 0 && Number(r.stdout.trim()) > 0) {
    return [
      "REFUSED: this database holds the ruling 79 audit world (dunia.penanda). The selftests run on a reset database only:",
      "  supabase db reset --local, then run the selftests again.",
    ];
  }
  return null;
}
