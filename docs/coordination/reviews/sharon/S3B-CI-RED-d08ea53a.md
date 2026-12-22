# S3b · CI red at d08ea53a2: one BLOCKER, one unexplained failure

22 Dec 2026 00:36Z. CI run 50925274508 (`pull_request`, attempt 1): **failure**, concluded 00:18:12Z; job «selftest contract (strict, local stack)», 1960 passed, 2 failed. Job log read. No FINAL is possible on this head.

## 1. S3B-U12: BLOCKER (my «no BLOCKER» for this head is withdrawn)
~~Delta read: no BLOCKER.~~ `selftest/s3b-peserta.test.ts` still writes a debug transcript to a path on one machine, before its cleanup. In CI the folder does not exist, so the test fails and **its cleanup never runs**. The path also puts a tool name and a session number in the repository, against «no model or AI identifiers». It is the only such line the branch adds; its commits carry none. No credential or personal data.
**My miss:** the line has been there since 16:26Z on 21 Dec, through my pre-freeze and delta reads.
**Fix (test only):** delete the write; keep the cleanup. The line stays in the branch's history, which is already public; a merge commit carries it to main. I do not ask for a new branch.

## 2. A2B-SP2: unexplained, still a separate item
On the standalone start screen only, the three presses inside a maintenance window or before one answer 500. CI: **passed at 7f40583e4, failed at 381459fb6 and d08ea53a2.** Between the first two only `TallyTepat.tsx`, `experience.css` and one static test changed, none on the start path, so no change in S3b's code between them explains it. S3b is not excluded as a whole: S3B-U12 runs before this test and left its fixtures in place on all three runs, including the one that passed.
**Capture, so the next failure answers it (test only, no product or workflow change):** on a 500, `selftest/a2b-mulai.test.ts` prints what `may_start_assessment` answers for that learner and assignment, and how many sittings the learner has on it. Closed values, synthetic data, safe in a public log. It claims no fix.
