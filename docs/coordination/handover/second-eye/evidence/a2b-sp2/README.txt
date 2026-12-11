A2B-SP2 on PR #73 (CI job 149625902634, run 48676628613): root cause and reproduction, local stack only.

Cause: E4B4-C01/C02 (selftest/e4b1-db.test.ts, e0f9c738) commit a world and its cleanup removed only the first package. The leftover includes an OPEN PRE_TEST
assessment assignment of a class of the Siklus school, `Kelas E4b4 3 <tag>`. A2B-SP2's standalone fixture (adhocSql) copies `the school's OPEN PRE_TEST assignment
order by aa.id limit 1` with no membership filter; ids are random, so when the leftover sorts first the learner is refused NO_ACTIVE_MEMBERSHIP, mulaiAsesmen does not
map that code and rethrows, and the page answers 500.

Files here:
- app-sp2-red.log: the app's own stdout/stderr (a preload that tees it; the selftest runner keeps it in memory and never prints it, which is why the CI log had no error line)
  for A2B-SP2 on the e0f9c738 test file, the leftover sorting first (a6df5a66... < f1f2b5e3...): 6 lines «⨯ Error: cannot start this assessment: NO_ACTIVE_MEMBERSHIP (INV-27)»
  with the stack through assessment-engine startSession and belajar/actions mulaiAsesmen; A2B-SP2 FAIL, standalone status 500 in all three cases, the cycle leg passing.
- app-sp2-green-leftover-second.log: the same state with the leftover's id set to ffffffff-... (sorts second, harness hand): A2B-SP2 PASS, 0 error lines.
- app-sp2-green-after-fix.log: the fixed E4B4 cleanup, E4B4-C01/C02 then A2B-SP2: PASS, 0 error lines; the Siklus school holds 1 open pre-test.
- (the CI job log is on GitHub, job 149625902634; it has no server error line and is not copied here)

What the e0f9c738 cleanup left behind (the snapshot assertion, red on that cleanup, a fresh database, E4B4-C01):
auth.users 26→35; public.account_setup 19→28; accounts 26→35; assessment_assignments 6→8; assessment_definitions 9→11; audit_log 114→165; content_check_runs 26→34;
content_review_outcomes 7→8; courses 9→10; ingest_batches 0→2; item_options 320→332; items 82→88; learning_assignments 5→6; lessons 10→11; mcq_quality_findings 0→6;
modules 8→9; org_nodes 33→37; persons 26→35; plp_releases 7→8; role_assignments 18→27; school_pass_marks 5→6.
After the fix the same assertion (before and after row counts of every base table in public, auth and telemetry) is empty.

Why the snapshot assertion cannot flake on a background writer (Bob's check a): the schemas it covers (public, auth, telemetry) have two background writers in the
local and CI database, both pg_cron jobs: `pintar-pengerjaan-tutup-terjadwal` (every five minutes, call public.pengerjaan_tutup_berkala(): closes expired sittings
and writes the maintenance bookkeeping audit rows) and `pintar-akuntabilitas-buang-lama` (daily 19:17 UTC, purges accountability events). The app is idle during the
test (it writes only on a request), the selftest runner is serial (one test at a time), and nothing else writes. So the committed world holds the two jobs still by
name for the seconds it lives (cron.alter_job active := false, a run in flight waited out, switched back on in `finally`; the test fails if they are not back on).
