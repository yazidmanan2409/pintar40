# E4b1 + E4b4 (PR #73, branch ar79/e4b1), frozen e0f9c738eb6b98b47cfb1bfd3e74af18ac65cc2d: my one pass against the checklist (41672a10) · Sharon, 2026-12-11 00:40Z

Read from git and the API: head e0f9c738 (draft, open), base and main 808533ef, 5 ahead and 0 behind; 20 files, +930/-49; one migration, 20270131150000 (last, after 20270131140000); nothing under `.github`, `CLAUDE.md`, `.claude` or `supabase/config.toml`; no `ci.yml` change (no new plant in the workflow). I read the migration in full, the live `assign_release` it patches (the original in 20261010100000 plus the one later text patch, 20270120110000's `maintenance_jaga_tempat(p_node)` before the insert), `assign_refuse`, `refuse_exposed_assignment`, `kursus_akar`, the tests and the page.

## Content: MET. The checklist, point by point
1. **Migration last, pins 331 to 332: met** (`experience.test.ts`, both pins, with the RESTATED comments).
2. **`assign_line_held`: met.** Internal, closed to all four roles and asserted; DRAFT and ACTIVE hold, ENDED and WITHDRAWN do not; `la.plp_release_id <> p_release`; the root is the existing `kursus_akar` (bounded at depth 64): no third copy.
3. **`assign_release` asks the one rule after its authority: met.** The patch replaces the region from the class-validity check through the cycle-overlap refusal, so the authority check (`ASSIGN_NOT_ALLOWED`) stays FIRST and the lock is taken only after it; `v_from` is re-set; the later `maintenance_jaga_tempat` and the insert are outside the region and preserved (I read the live text, not the original, for this). The refusal order is the old one (class, not published, window, exists, then the new LINE_HELD, then the tests, then overlap, then D-183 exposed last): `order by ord limit 1` is first-wins as before. The new code is `ASSIGN_LINE_HELD` through `assign_refuse` (PR050, detail), the same pattern; `ASSIGN_EXPOSED_CONTENT` carries the trigger's own message, sqlstate and detail, and the trigger stays as the backstop. The move is not in the diff.
4. **The lock, two real connections: met, with one observation.** E4B4-C01: transaction 1 assigns R1 uncommitted; the second connection assigning R2 of the same line to the same class waits (an advisory lock not granted, read in `pg_locks`, never slept), is refused `PR050:ASSIGN_LINE_HELD` after the commit and succeeds after a rollback; a different line and a different class are not blocked. E4B4-C02 removes the lock from `assign_release` and the class ends holding two live releases (the plant is seen, and the function is restored and compared). **Observation (non-blocking):** the wait is read as a cluster-wide `count(*) ... locktype = 'advisory' and not granted`, not tied to connection 2's backend pid or to the lock's key, so an unrelated waiting session could satisfy it. The other assertions backstop it (without the lock the second answers `ok` and the count is 2, so the test still goes red), so it does not weaken the proof; scope it by `pg_backend_pid()` in the next change to that file.
5. **`assign_readiness`: met.** Authorises first (`current_person_id`, `CAN_ASSIGN_LEARNING` in the class's school, a release the school owns or holds by distribution); the same `[]` for every other reader and every missing object; codes only; it asks the same rule the press asks; takes exactly the press's own two arguments (a class and a release): no free argument; `client_rpc_registry` row STAFF / CAPABILITY / CAN_ASSIGN_LEARNING; grants asserted by `aclexplode` (default privileges re-grant on creation; each function is revoked from all four roles straight after its creation, and the read is granted to authenticated alone) and `has_function_privilege`; search_path pinned.
6. **Existing data untouched: met** (the rule guards new assignments only). The exact count is below.
7. **Tests D01 to D04 with plants: met in the diff** (the line check dropped, a check that counts only ACTIVE, an authorisation skipped, the exposure rule dropped; ENDED does not block, DRAFT does, another line is not blocked, no oracle).
8. **Siapkan asks the database: met.** The page reads `assign_readiness` per candidate (`kesiapanSedia`), draws the first code the press raises as a non-link row with Daisy's line beside it (`AlasanNonaktif`, button and field described by it), keeps no copy of the line and reads no `courses` for it. A failed read is `[]`, the button is offered as before and the press decides (said in the comment; the press remains the authority). One thing the checklist expected that did not happen, and why it is acceptable: `garisSekolah` and `akarGaris` are not removed, because `terbitan` still uses them (`terbaruPerGaris`, the current release per line from the school's OWN `courses` rows) and the owner's package page uses `akarGaris`. That `terbitan` read is the receiver-read hazard and is on E4d's sweep map (E4D-CONTENT-CHECKLIST); it is not this unit's.

## The RESTATED tests, for judgement
- **F27 (`fable27.sql`): accepted.** Precondition only: the class's own assignment of the exposed chapter is ENDED before its correction is asked for, since a class now holds ONE release of a line; every expectation is unchanged (the correction is refused as exposed, the regenerated one is given). The `ENDED` does not hold the line, which E4B1-D01 also tests.
- **BOB-04 plants 3, 5 and 8: accepted, retargeted.** The same clauses, now in `assign_release_blockers` (`return query select N, '…'`), each with its guard that raises if the clause is not reached; the replace strings match the migration's text (I compared them character for character against the new function). To be read from CI's own log on the exact sha: each of the three plants still turns its test RED.
- **`m10.test.ts` and `penugasan.test.ts`: accepted.** The screen-copy regex (`garisPunya`, `akar.get`) is replaced by a stronger requirement (the page asks `kesiapanSedia` and keeps no copy); `ASSIGN_LINE_HELD` is read from the rule's own source in the code-coverage test, so a renamed or removed code fails.
- **`c1w.test.ts` and `e4a-db.test.ts`: exports only** (reuse of the world builders), no assertion changed.

## The read-only count for staging BEFORE (point 6): the exact SQL
Counts only, no ids or names; run as the owner role (the helper is closed to client roles):
```sql
select count(*)                       as pairs_class_and_line,
       count(distinct node_id)        as classes,
       coalesce(sum(n_releases), 0)   as live_releases_in_those_lines,
       count(*) filter (where n_draft > 0) as pairs_with_a_draft
  from (
    select la.node_id,
           public.kursus_akar(r.course_id)                          as akar,
           count(distinct la.plp_release_id)                        as n_releases,
           count(*) filter (where la.status = 'DRAFT')              as n_draft
      from public.learning_assignments la
      join public.plp_releases r on r.id = la.plp_release_id
     where la.status in ('DRAFT', 'ACTIVE')
     group by la.node_id, public.kursus_akar(r.course_id)
    having count(distinct la.plp_release_id) > 1) x;
```
This is exactly the rule's own test (`assign_line_held`: DRAFT or ACTIVE, a different release, the same `kursus_akar`). If `pairs_class_and_line` is not 0, Bob brings the number to me before the merge: no data is rewritten without the owner.

## Open for FINAL on this exact sha (a head or base move lapses it)
ci concluded success (API conclusion, time read) with the BOB-04 plants' red lines read from CI's own log; journeys with `RELEASE_SHA` e0f9c738 in the job logs (run id); Z-UX's walk of Siapkan in the two-school world (the receiver's class holding the older release is NOT offered the canonical correction, nor an owned line; the row is not a link and says why; ID and EN at 1280/390/320; the head and the learner); Daisy's PASS on the two keys (`assign_line_held`, the revised `assign_exposed_content`: «Uji Penguasaan»); the staging BEFORE count above; then Bob's merge, AFTER (332 applied, latest 20270131150000; `assign_readiness` execute authenticated only, the registry row, `assign_line_held` and `assign_release_blockers` closed to all four roles, `assign_release` and `assign_refuse` ACLs equal to BEFORE, `assign_release` asks the rule and holds the lock), my S8.

## Runs on e0f9c738 (read 00:42Z): ci RED, FINAL held

- **ci run 48676628613 (pull_request): completed / failure** (updated 00:35:46Z). One job failed, «selftest contract (strict, local stack)», and the verdict with it: **A2B-SP2 FAIL** («standalone: inside a school window «Mulai» must send the learner back to … never an error: status 500» and the platform-wide and school-wide T−15 cases, status 500 each); every other row in that job passed, A2B-SP1 and A2B-SP3 included. The 17 other jobs are success.
- **BOB-04 plant red lines, read from CI's own log in the green db job «red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t»:** bob04-3 → F13-N01 red («a post-test sharing parallel groups with the pre-test answered»), bob04-5 → F13-N01 red («a second assignment to the class answered»), bob04-8 → F13-N01 red («a lesson with no pre-test answered»): each plant, now aimed at `assign_release_blockers`, still turns its test red.
- **Journeys 48677247454: completed / success**, 2/2 jobs (updated 00:33:45Z); both job logs print `RELEASE_SHA: e0f9c738…` (the run's own head_sha shows main).
- **Z-UX's walk (Bob's relay, 00:39Z; I have not read the verdict file):** PASS 21/21 per language, 1280/390/320, red first on main, plants seen (claude/audit-79-world 1dd2ed57).
- PR #73 head e0f9c738 and main 808533ef unmoved at 00:42Z.

**My read of the A2B-SP2 failure, a hypothesis until the root cause is shown.** The failing route is the learner's standalone «Mulai» (`/belajar/asesmen/<id>`, `mulaiAsesmen`); the cycle route passed in the same job. Nothing in this PR's diff touches that route, the start path (`start_learning_session`), the maintenance guard or its pages; the PR changes `assign_release`, `assign_refuse`, Siapkan, the paket page, two word keys and `kesiapanSedia`. All three cases failing alike with status 500 looks like the route failing before it reaches the case, which points at the harness or the world, not at the case's logic. But the migration does patch `assign_release`, and the standalone fixture builds an assignment, so I do not rule the PR out until the server-side error line of the 500 is read.

**Conditions I set for the fix (the freeze will move):**
1. **The root cause is shown from the job log**, the 500's own server-side error line, not inferred from a local pass. It says whether the failure is the PR's, the harness's or the machine's.
2. **No rerun of this sha is quoted as green for it**; the evidence for FINAL is ci and journeys concluded success on the NEW exact sha.
3. **Scope:** a fix to this PR's own code is in scope; a fix to a harness or fixture that is small and I read in the delta is acceptable; a change to unrelated production code is its own PR, not folded in here. No test is skipped, loosened or quarantined to get green.
4. **The delta from e0f9c738 to the new sha is sent to me**; my content MET stands for what the delta does not touch, and I read the delta as a delta (the migration must stay byte-identical unless the root cause is in it; if it changes, the migration review is redone in full and staging BEFORE is re-read).
