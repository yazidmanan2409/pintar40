# M1-r1 @ 4c65424c (PR #89, ar79/m1-masuk): FINAL

Given 16 Dec 04:20Z. Freshness: the plan of record's last ACTIVE REVISIONS block (15 Dec 01:51Z) leaves M1 at M1-r1 (and the 16 Dec status entries name M1-r1 @ 4c65424c); read before and after. PR #89 head 4c65424c17c867f1421c8f111a8c80b7b51a019e, base 710b51487 = main, mergeable_state clean; read from the API at 04:14Z.

## Runs, read from the API
- **ci** run 49708654286 (pull_request, head_sha 4c65424c), **attempt 2**: conclusion **success**, completed 04:10:22Z, 19 of 19 jobs success, including «selftest contract (strict, local stack)» 03:44:35Z to 04:10:16Z (25.7 min), «red case · db · tour r1 fable05 bob12 bob03» (03:35:38Z to 03:44:33Z) and the verdict job (04:10:21Z). **Attempt 1:** 16 jobs success, 2 failure, 1 skipped: the tour red-case job failed at 03:22Z on the docker bind of the database container (the 54322 port: CI-W54322, a runner fault with no test result in its log, which I read), and the verdict job failed with it. That is Bob's one permitted re-run; attempt 2 is quoted, attempt 1 beside it.
- **journeys** run 49708663626 (workflow_dispatch from ar79/m1-masuk; head_sha 4c65424c): conclusion **success**, completed 03:51:14Z; `RELEASE_SHA: 4c65424c…` in both jobs' logs (14 and 24 lines); job B TALLY PASS 86, no FAIL line.
- **S2:** none on this sha; the suite on it is ci's selftest contract job (my ruling), which includes M1-L01..L03, M1-F01..F04, M1-D01 (121 entries, equal to main apart from the two new keys, two plants), and the restated Z-S12-01, Z-S12-02 and F1-B04.

## Content, against my seven conditions (record M1-STEP0-REVIEW-18f6b377.md) and the file list
13 files: src/app/api/masuk/buka-kembali/kirim/route.ts, src/app/masuk/buka-kembali/page.tsx, src/lib/buka-kembali.ts, src/lib/hle.ts (+5, two keys), and nine selftest files. No tier-B or tier-C file, no workflow, migration, grant, proxy or protected path (`git diff --stat 5576e3e6 460b0f89` over the tier-B paths is empty; the PR adds nothing there).
1. One function (`bidangIsianBukaKembali`, the database's space-only trim and character count), after the same fixed wait, before the pace: MET (read; Z-S12-01 order, M1-F04 executes it).
2. The redirect carries only the code: MET (M1-F02 with its plants).
3. The closed set of codes: MET (M1-F03).
4. `terkirim` one text for every identity; GAGAL from the server alone; TUNGGU from the caller's address alone: MET (unchanged code).
5. The field line by the form foundation (noValidate, GarisBidang, aria-invalid, aria-describedby, server-rendered autoFocus, no client state; the page stays stateless): MET (read; Z-UX's walk).
6. Both fields wrong: one line, the first field (identity), decided from typed input alone: MET.
7. M1-D01 with plants; the CI2 family, L76-S01, E3B-D01, arb-masuk green on the final sha: MET (ci attempt 2, 19/19).
The restated tests are restatements (accepted at 03:20Z). The door's 1000-character read: the check counts characters after the space-only trim as the database does; the database keeps its own last line. The reader sweep of audit/, scripts/ and .github/ (Bob's and Second Eye's): zero hits for the old reopening text, `kode=ISIAN` and `buka-kembali`; no journey posts to the form.

## Walk and words
Z-UX (claude/audit-79-world aff01c20, audit/79/tangkapan/4c65424c/m1-walk/VERDICT.md, which I read): run 2, ID and EN, 1280, 390 and 320, 14 steps per width, 0 red; head SAME at the start and end; every field refusal one announced line by its field with aria-invalid and aria-describedby, focus once and stable, typed value kept, nothing typed in the URL, no browser bubble; held and unknown identity give the identical line and URL; the other codes one top line; a good send ends in terkirim. Run 1 (superseded, kept) had 4 red per width, all errors of his walk, disclosed. Daisy: WORDS PASS and §2 screens PASS on this sha (Bob's report of her message; I did not open her record).

## Disclosed limits (none blocks)
The screen reader is read through the accessibility tree, not a live reader; «no layout shift» is judged by stable focus and scrollY; the sameness of the `terkirim` line across identities is Second Eye's test, not a walk; a valid send was made once per width with a synthetic address in Z-UX's local world; a pre-existing limit stays: the walks are of synthetic data.

## Merge conditions
Bob merges sha-pinned to 4c65424c, FIRST of the two (order change of 04:12Z: M1, then CI-T1), after a fresh check that the head and main (710b5148) have not moved; a move lapses this FINAL. No migration, no grant, so no staging step and no S8. The main ci on M1's merge commit may meet the thirty-minute limit (K1's did); my rule stands: no re-run for a timeout with tests running. M1, like K1, closes on the first main ci run that concludes success on a main commit holding M1 (by the plan: the CI-T1 merge commit), read from the API with the commits recorded.

## Closure (16 Dec 06:08Z): M1 is CLOSED
Main's ci run 49725251202 (push, run_attempt 1, head_sha 901a6647bc2487011474f718ab1f9f07b68257f9 = the CI-T1 #90 merge, which holds M1) concluded **success** at 06:00:13Z: 19 of 19 jobs success, selftest 05:36:45Z to 06:00:08Z (23.4 min), verdict success 06:00:12Z; read from the API at 06:05Z. M1 merge e9df266c782ba85a59c2d3ff3d86dc4282012618 (#89, pinned 4c65424c) is an ancestor of main (checked); its own main run 49717493288 was CANCELLED at the 30-minute limit with tests running (selftest 04:38:20Z to 05:08:36Z, verdict failed) and was not re-run; this later complete run is the closing evidence by the owner's rule. No migration, no S8.


## Forward note (16 Dec 07:10Z)
The statement above that the suite on this sha is ci's selftest contract job «by my ruling» is an acceptance of evidence for MY verdict in this case. It is not authority to replace the full local preflight that ACTIVE-GOVERNANCE §4 (owner, 7 Dec) requires before a candidate is pushed, and it does not say that preflight is unnecessary. Nothing above is deleted.

**Second forward note (16 Dec 07:25Z).** The rule in force from 16 Dec 07:10Z (owner) is ACTIVE-GOVERNANCE §4 as amended: the builder runs the required local static checks before push, and the complete PR CI on the exact frozen candidate is the full-suite evidence, under its seven conditions, one of which (coverage equivalence, condition 4) Second Eye and I must still confirm. Until both confirm, S1 keeps the full local preflight before push. The evidence acceptance recorded above was case-specific and was not authority at the time; it is not reopened (its complete evidence exists).
