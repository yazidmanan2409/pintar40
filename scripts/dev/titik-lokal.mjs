/**
 * THE ONE TABLE OF ENDPOINTS AND THE ONE GUARD (AR-79 AR-B; Sharon SG-1 and SG-2, her one-table suggestion; ARB-JAGA-01
 * to -05). The selftests and the plant harness write fixtures, plant schema defects, pause pg_cron jobs, disable
 * triggers and write through Auth: pointed at a shared database or project, staging or production through a wrong URL,
 * they would change real state. Every entry point that connects asks here before its first statement and stops with
 * exit 3 on a refusal:
 *   - selftest/run.ts and selftest/a2a-skala.ts (through selftest/basis-lokal.ts): every endpoint in TITIK_LOKAL;
 *   - scripts/dev/plants.mjs, reachability.mjs and redcase-local.mjs: the database URL each actually uses (tolakanUrl).
 * A local database carrying ruling 79's audit-world marker (dunia.penanda) is refused too; that read is the only
 * statement sent before a refusal, and it reads only the catalogue. Plain JavaScript, so node runs it as it is and the
 * TypeScript suite imports it.
 */
import { spawnSync } from "node:child_process";

const HOST_LOKAL = new Set(["127.0.0.1", "localhost"]);
/** the local stack's database, and golden-db.sh's own local server for plant clones (npm run db:clone) */
const PORT_BASIS_DATA = ["54322", "55432"];

/**
 * EVERY ENDPOINT A SUITE OR A SCRIPT UNDER scripts/dev/ CAN REACH, with the local ports it may name; null means any
 * local port (the app under test runs on whichever port is free). A new process.env.*URL* read under selftest/ or
 * scripts/dev/ that is not here fails ARB-JAGA-04, so the next endpoint is guarded by default.
 */
export const TITIK_LOKAL = {
  SUPABASE_DB_URL: { port: ["54322"], arti: "the database every db suite writes to" },
  ADMIN_DB_URL: { port: ["54322"], arti: "the owner's connection dr150b uses" },
  NEXT_PUBLIC_SUPABASE_URL: { port: ["54321"], arti: "the API: Auth admin and service-key writes, and every sign-in" },
  NEXT_PUBLIC_APP_URL: { port: null, arti: "the app under test" },
  DB_URL: { port: PORT_BASIS_DATA, arti: "the database plants.mjs, reachability.mjs and redcase-local.mjs use" },
  PINTAR_PLANT_DB_URL: { port: PORT_BASIS_DATA, arti: "the database plants.mjs and reachability.mjs plant into" },
};

function bukanLokal(nama, nilai, port) {
  let host = "(unreadable)", p = "";
  try {
    const u = new URL(nilai);
    host = u.hostname;
    p = u.port;
  } catch { /* an unreadable URL is not the local stack */ }
  if (HOST_LOKAL.has(host) && (port === null || port.includes(p))) return null;
  return [
    `REFUSED: ${nama} names ${host}${p ? `:${p}` : " with no port"}, not the local stack (127.0.0.1 or localhost${port ? `, port ${port.join(" or ")}` : ""}).`,
    "  The selftests and the plants write fixtures, plant defects, pause pg_cron jobs, disable triggers and write through Auth; they run on the local stack only.",
  ];
}

function bertanda(dbUrl) {
  const r = spawnSync("psql", ["-XqAt", "-c", "select count(*) from pg_catalog.pg_tables where schemaname = 'dunia' and tablename = 'penanda'", dbUrl], { encoding: "utf8" });
  if (r.status === 0 && Number(r.stdout.trim()) > 0) {
    return [
      "REFUSED: this database holds the ruling 79 audit world (dunia.penanda). The selftests and the plants run on a reset database only:",
      "  supabase db reset --local (or npm run db:clone), then run again.",
    ];
  }
  return null;
}

/** The refusal's lines, or null when every endpoint set names the local stack and its database is clean. */
export function tolakanLingkungan(env) {
  for (const [nama, { port }] of Object.entries(TITIK_LOKAL)) {
    const nilai = env[nama];
    if (!nilai) continue;
    const t = bukanLokal(nama, nilai, port);
    if (t) return t;
  }
  return env.SUPABASE_DB_URL ? bertanda(env.SUPABASE_DB_URL) : null;
}

/** For a script that resolved its own database URL (--db-url or the environment): the refusal's lines, or null. */
export function tolakanUrl(dbUrl, nama = "the database URL") {
  return bukanLokal(nama, dbUrl, PORT_BASIS_DATA) ?? bertanda(dbUrl);
}
