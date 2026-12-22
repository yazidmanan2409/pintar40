# Pre-run check, PR #155 · read at 5b338246 · FINAL

Reviewer: Sharon. **#155 @ 5b33824663e437e69a4e443ddb2a0ed4f2147fd9**, base main 35fac7b1. Read 2026-12-22.

## The three fixes of the first read
| Asked | At this head |
|---|---|
| Only a database test picks a suite | done. `AWAL-K01` **run by me**: red with af4178a3's `run.ts`, green here. `AWAL-K02` green. The five static red-case jobs concluded **success** |
| Reset before `redcase` too | done (diff). The builder's `preflight --langkah=plants,redcase` on this head: RUN GREEN |
| Complete the F3 «not detected» list | done in the PR text (the file's header still has the short list; no change asked) |

## Faults I made for real
On a throwaway local PostgreSQL 16 with a stand-in migration history, **not the Supabase stack**, calling the check itself: F1 nothing listening; F2 one migration removed; F3 a row left, and a function written after the reset; F4 a session left in a transaction, and a server on the app port; F6 another listener on the port; F7 `psql` not on PATH; F8 the lock held. Each refused with its own code; where the fault was removed and the command repeated (F2, F3 function, F4 session, F8) it passed. The Auth, REST and mail-sink faults and the full F1 to F8 table remain the builder's (made on c332d8f8).

## The stated remainder: acceptable, but it is more than stated
A targeted run of **static** ids with a database set still loads the suites' definitions, unchecked. **Run by me:** with the database stopped, `--only=F03-S01` prints «this selection reads no database: none was checked» and then **536 database rows FAIL, RED**. It can only go red, never green; a targeted run is never acceptance evidence; no CI job has this shape; main behaves the same today. So it does not hold this change. **Follow-up, one line:** in `runDb`, return before loading definitions when no database test was picked. It also stops such a run writing into a database another run holds.

## Verdict
~~**Nothing to change at this head. Not yet FINAL:** at 11:02:30Z the API showed 13 check runs concluded success and 4 database red-case runs in progress, and the strict suite had not reported. FINAL follows when every run on this sha concludes success and head and base are unmoved.~~

**FINAL** for #155 @ `5b33824663e437e69a4e443ddb2a0ed4f2147fd9` on base `35fac7b1676b7143ede715b25a20d34f7a3c8cfa`. Read from the API at 11:40:26Z: workflow run 51038539187 concluded **success** (attempt 1); 19 of 19 check runs concluded **success**, the verdict among them; head and base unmoved, main still 35fac7b1. The strict suite's log at 11:38:01Z: 1971 passed, 0 failed, 0 skipped, 0 contract problems. A move of head or base lapses this FINAL. The follow-up above stands and does not hold it. The F1 to F8 table remains the builder's, beyond the faults named above.
