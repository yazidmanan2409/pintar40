/**
 * THE SELFTESTS RUN ON THE LOCAL STACK ONLY (AR-79 AR-B; Sharon and Bob, 30 Nov 2026; ARB-JAGA-01, ARB-JAGA-02). They
 * write fixtures, pause pg_cron jobs (A1-S08, a2a-skala) and disable triggers (purge_certificates): pointed at a shared
 * database, staging or production through a wrong URL, they would change real state. Every entry point that connects
 * (selftest/run.ts, selftest/a2a-skala.ts) asks this before its first statement and stops with exit 3 on a refusal:
 *   - a database URL whose host is not 127.0.0.1 or localhost, or whose port is not the local stack's (54322);
 *   - a local database carrying ruling 79's audit-world marker (dunia.penanda), which holds rows no selftest expects.
 * The marker read is the only statement sent before a refusal, and it only reads the catalogue.
 */
import { spawnSync } from "node:child_process";

const HOST_LOKAL = new Set(["127.0.0.1", "localhost"]);
const PORT_LOKAL = "54322";

/** The refusal's lines, or null when the database is the clean local stack (or no URL is set: nothing connects). */
export function tolakanBasisData(dbUrl: string | undefined): string[] | null {
  if (!dbUrl) return null;
  let host = "(unreadable)", port = "";
  try {
    const u = new URL(dbUrl);
    host = u.hostname;
    port = u.port;
  } catch { /* an unreadable URL is not the local stack */ }
  if (!HOST_LOKAL.has(host) || port !== PORT_LOKAL) {
    return [
      `REFUSED: SUPABASE_DB_URL names ${host}${port ? `:${port}` : " with no port"}, not the local stack (127.0.0.1 or localhost, port ${PORT_LOKAL}).`,
      "  The selftests write fixtures, pause pg_cron jobs and disable triggers; they run on the local stack only.",
    ];
  }
  const r = spawnSync("psql", ["-XqAt", "-c", "select count(*) from pg_catalog.pg_tables where schemaname = 'dunia' and tablename = 'penanda'", dbUrl], { encoding: "utf8" });
  if (r.status === 0 && Number(r.stdout.trim()) > 0) {
    return [
      "REFUSED: this database holds the ruling 79 audit world (dunia.penanda). The selftests run on a reset database only:",
      "  supabase db reset --local, then run the selftests again.",
    ];
  }
  return null;
}
