/**
 * CI-T2 (c): THE RUN'S TIMES, ONE JSON LINE EACH. When SELFTEST_TIMING_FILE names a file, selftest/run.ts appends one line per
 * test (id, runner, status, ms), one per section (db, build, static, app) and one for the whole run; with it unset nothing is
 * written and nothing is measured beyond a clock read. A line is never a reason to fail a run: a write that fails is dropped.
 * The results, their order and their text are not touched. db rows run inside one SQL statement per suite, so a db test has no
 * time of its own: the db section's total is the figure.
 */
import { appendFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

export type CatatanWaktu =
  | { kind: "run"; contract: string; started_at: string }
  | { kind: "test"; id: string; runner: string; status: "PASS" | "FAIL" | "SKIP"; ms: number }
  | { kind: "section"; name: "db" | "build" | "static" | "app" | "total"; ms: number };

export const baris = (r: CatatanWaktu): string => JSON.stringify(r);
export const sejak = (dari: number): number => Math.round(performance.now() - dari);
export const kini = (): number => performance.now();

export function catat(berkas: string | undefined, r: CatatanWaktu): void {
  if (!berkas) return;
  try {
    appendFileSync(berkas, baris(r) + "\n");
  } catch {
    /* the timing is never a reason to fail a run */
  }
}
