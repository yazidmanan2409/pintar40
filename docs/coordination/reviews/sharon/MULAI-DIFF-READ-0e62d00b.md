# «Mulai» candidate: diff read (Sharon, 22 Dec 06:25Z)

**Unit @ sha:** «Mulai» @ `0e62d00b8201e8056a60fd050f836879f3ac69d5` (draft PR #152, base main `49201880c`). Not frozen.

**Verdict: the diff is read and has no blocker. Not FINAL.** FINAL needs, on this exact head: CI complete with all jobs and the verdict `success`, both journeys jobs `success` (they carry `MULAI-J1`), the builder's full local run stated with the mail variables set, and a head not behind main. At 06:23Z CI had four jobs `success` and the rest running.

**Read, not run by me:** all of `src/`, the new test file, manifest, floor, journeys step, the PR body. Test and plant results are the builder's.

## Against the specification
- The closed list is two sentence beginnings, mapped to one token that carries no reason, after `PASSED_IN_FORCE`. Only `start_learning_session` raises them. A fault still throws.
- The return address is still validated (`tujuanInternal`) before the flag is added.
- A reason is named only with the flag and only where the assignment is the reader's (their list, or a sitting filtered on their own person). `currentViewer().personId` is the same answer as `current_person_id()` (`my_profile` is read through it). Otherwise one heading, no second line, `/belajar`.
- No «Mulai» after a refused press. Participant and staff: no second line under a named reason.
- The five words equal Daisy's final expected words. Manifest and floor (app 149 → 156) match seven new cases.
- Tests: the spec's cases and plants are present; the replaced-function case is last, pinned, restored and read back.

## The guard question (`UX1-S2-MELIHAT-01`)
**Moving the call to `TolakMulai.tsx` does not weaken the guard in practice. No change required.** The surface chooses that screen from the fixed flag and the orientation only; the component returns a screen, not a value, so nothing can branch on its answer; it holds no form, button or `mulaiAsesmen`. The source assertion only ever scanned `PermukaanAsesmen.tsx`, while `may_start_assessment` was already asked elsewhere. The property itself is held by behaviour: `MULAI-U01` and `U05` read the after-press page where a start is allowed and find no «Mulai» (the builder reports both red under the plant). This replaces my 06:15Z note that the guard should name the component.

## Note for S4
`MULAI-U01` and its neighbours assert the learner's second line «Jika ini keliru, tanyakan kepada guru Anda.». S4 row C1 changes that sentence, so S4 restates it in `selftest/mulai-tolak.test.ts`.

## Ruling on Z-UX's walk (06:52Z; `claude/audit-79-world` ee710fc20, this head, with JavaScript)
Every refusal the database gives is said as specified. One case draws the error page: **a suspended person's press**. The request never reaches the start: `src/proxy.ts`, unchanged by this unit, redirects an ended session to sign-in, and a server action cannot follow that.

**I agree with the Chief Architect: not a blocker.** The specification counts as a refused start one closed list of the database's sentences (the «C is in» section); this is an ended session, not one of them. No sitting is made and nothing names the suspension. **It is a stated limit, LATER**, said in the PR, the knowledge base and the closure record, and the owner is told.

What the tests prove, said plainly: `MULAI-U06` presses without JavaScript and reads the sign-in page. It does not prove the press with JavaScript, and I did not ask for that when I specified it.

A refusal page reloaded after the teacher reopens still says there is nothing to start: as specified (no «Mulai» after a refused press). LATER, S.

**CI at 06:50Z:** 17 jobs `success`, 3 running (the selftest contract and both journeys).

## FINAL, 22 December, ~~07:17Z~~ 07:16Z: «Mulai» @ `0e62d00b8201e8056a60fd050f836879f3ac69d5`: PASS, no blocker

Conclusions read from the API at 07:16Z.

- CI run `50989115880`, attempt 1: `success`, 21 of 21 check-runs `success`, verdict at 07:15:20Z. The contract job's log: 1969 passed, 0 failed, 0 skipped; `MULAI-U01` to `U07` and `F01-R04` pass there.
- Journeys run `50989352153`: `success`.
- Builder's full local run as stated: 1968 passed, 0 failed, 1 skip that runs in CI only (`F01-R04`), mail variables set.
- Head unmoved; 0 behind `main` (`49201880c`).
- 15 files; nothing under `supabase/`, `.github`, `CLAUDE.md`, `.claude`, `.githooks` or `scripts/guard`.
- Z-UX walk `ee710fc20`: PASS. The suspended person's error page is drawn on `main` too (`d09936533`, `audit/79/tangkapan/49201880/c4m-ditangguhkan/`): not a regression.

Stated limits, LATER: a suspended person's press with JavaScript draws the error page, as on `main` (`MULAI-U06` presses without JavaScript); a refusal page reloaded after the teacher reopens still says there is nothing to start.

NOTE: the PR body still says CI has not concluded and that `main` is being walked. Correct the body only; the head stays.

This FINAL lapses if the head or the base moves.
