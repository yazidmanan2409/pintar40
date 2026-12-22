# Knowledge-base PR #153 @ `645e11ddef3d3577cec1a84c3d6f530f62edc0f6`: read, one correction needed

22 December, read at 07:26Z. Base `b6a7f2a9`, one commit, 18 files, docs only. **Not FINAL.** CI had not concluded (3 check-runs `success`, one `in_progress`).

**The two rows for #152's stated limits: accurate.** They match PR #152, Z-UX's walk (`ee710fc20`) and the walk on `main` (`d09936533`). Run figures for «Mulai» match the API (19 of 19 jobs; 1969/0/0; journeys `success`). No restricted material, session id or model identifier in the added lines.

## To correct before merge

`DECISIONS-AND-REASONS.md` (the UX-41 row) and `H-KOSAKATA.md` say the heading is «built in S4 (not yet merged)». It is not built: no pushed branch has «Capaian Pembelajaran» in `src/lib/hle.ts`, there is no S4 branch, and `HANDOVER.md` in the same change puts S4 after the pre-run check. Say «to be built in S4».

## Notes (not blocking)

1. The keep list for the branch clean-up (`CLOSURE-RECORD` §3c) omits branches the records rest on: `claude/gracious-lamport-0m1qjr` (named by `CLAUDE.md` for the reviewer's records), `claude/ledger-recon`, `lane-daisy-k1-prep`, `claude/audit-79-world`. The list is marked to be completed at closure; adding them now is one line.
2. `HANDOVER` cites the S4 specification at `be6db73a0`. The final one is `150dfb074`.
3. The unnamed-refusal row could add that a suspended person is never named, by ruling.
4. On rows that hold several items (the 01 design register, the W2.12 row), the annotation reads as answering the whole row. Begin it «UX-41 answered».

## FINAL, 22 December, 08:19Z: PR #154 @ `c7805cf19c8d59a1fd296d466768c154c903a2c1` (replaces #153): PASS

- The delta from `645e11dd` is the correction and the four notes, nothing else (read 07:28Z).
- CI run `51000377689`, attempt 1: `success`, 19 of 19 check-runs `success`, verdict 08:18:09Z; the contract job reads 1969 passed, 0 failed, 0 skipped. Read at 08:18Z.
- Head unmoved; 0 behind `main` (`b6a7f2a9`). Docs only.

NOTE, not blocking: it was written before the ended-session unit was approved, so «next: the pre-run check, then S4» is one unit short. The next refresh adds it.

This FINAL lapses if the head or the base moves.
