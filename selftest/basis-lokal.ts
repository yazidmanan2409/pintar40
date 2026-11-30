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
// SG-2: the table and the guard live in scripts/dev/titik-lokal.mjs, which node-run scripts import as it is; this file
// keeps the suite's import path
export { TITIK_LOKAL, tolakanLingkungan } from "../scripts/dev/titik-lokal.mjs";
