# AR-D3 · review of the frozen sha a59238e59e82d25a861522673b10382a6e890eba (ar79/ar-d3; main d6f754e4 merged in), 2026-12-07 22:35Z

**Status: CONTENT MET, FINAL NOT YET GIVEN.** FINAL needs the conditions in §4. Nothing below is quoted as a result until the API concludes.

## 1. What I read
Diff of the branch against main (17 files; migration 20270130120000, five components, hle.ts, selftests, docs), the migration in full, each restated calculator diffed line by line against its previous definition (20270111100000), the app diff, the reader table in ARD3-BUILD.md, Daisy's words (lane-daisy ard3-harapan.json, 7b70ff77 for the school key) and the test-file changes.

## 2. Content findings
- **Diff accounting of the four calculators is clean.** Removed lines are only those that gain the definition id column, the ad-hoc predicate, and the new «value» and «withheld» expressions; the rest of each function is byte-identical to 20270111100000. Single-test cells keep their old path (ARD3-D03 byte-identity).
- **The key is the chapter's lineage** (courses.supersedes_course_id walked inline, bounded at 64, a broken chain shares one NULL key and is withheld). It is the (class, chapter) key I asked for, so the key-correction chain (P4) is covered (D13, D14). Rows stay per release, and the below-minimum suppression is decided first, as agreed.
- **Order of decisions is right:** `subgroup` first, then `definitions`; a class genuinely below the minimum keeps its old words (A01, A04).
- **Net gain:** one PRE and one POST definition per chapter, on the pairs; 1+1 shows, 1+2 and 2+1 withhold (D05, D10).
- **Grants:** the four functions revoked from public, anon, authenticated and service_role, with the DO assert on the four roles and PUBLIC through aclexplode, and `assert_metric_closure()` called inside the migration (it forbids a calculator calling a helper, so the lineage walk is inline). The helper `net_gain_cell_mixed` was dropped from the design for that reason: the mixed rule is one inline expression in the class and school restatements. Acceptable; D11 is the closure test.
- **kenaikan_awal_akhir** is unchanged and withheld through its gate; D12 calls it directly as the class's teacher: RED on main (one row, net_gain 'ok'), zero rows with the migration, plant red. Meets my condition.
- **Red-first evidence** is quoted on a clone of main's schema: D01, D02, D04, D05, D06, D09, D10, D11, D12, D13 red; guards D03, D07, D08, D14, M01 green on both; A01..A06 red against main's src. Runner's word until ci concludes.
- **Readers:** every reader of the status is listed with its handling; a class genuinely below the minimum keeps its old words. The four new strings match Daisy's file exactly in Indonesian, and the school key is hers (7b70ff77). Test changes (ard2-db.test.ts exports, experience.test.ts migration pins 326, w9 and UX1-S3-BUKTI-01 now reading both files) do not weaken any assertion.
- **Not changed, as bounded:** tegaskan_koreksi_kunci (the owner's), the six beyond-O1 findings (not yet classified or built).

## 3. Observations
- **The ad-hoc predicate is a value change, not only a withhold.** `is_ad_hoc IS NOT TRUE` is added to the four calculators. On main an ad-hoc POST_TEST-mode sitting reaches a chapter's mean (D06 is red there). That is the same predicate topic_mastery already uses, and without it an ad-hoc definition would count as a second test and falsely withhold a class. But it changes the number a class draws if such a sitting exists today. It needs the staging count in §4 (4) and one line to the owner.
- **/bukti is a server page:** the line «once under the pair» is in the source (PasanganBukti) and for Z-UX's walk; the component is rendered by A01/A07.
- **Display, not built:** two same-titled chapter rows after a correction (Daisy's carry list).

## 4. Conditions for FINAL
1. `ci` run 47933471169 (workflow_dispatch on ar79/ar-d3, head a59238e5) concluded `success`, every job, including the selftest contract and the verdict, from the API.
2. **Journeys on this exact sha, read from the API.** The run Bob dispatched (47933476157) shows head_sha d6f754e4 on `main` (the workflow was dispatched from main with inputs[ref]); the REST API does not expose the input, so the sha under test cannot be read from the API. Either re-dispatch from the branch (`--ref ar79/ar-d3`, inputs[ref] = a59238e5) so head_sha reads a59238e5, or quote the job's «git -C app checkout --detach» line showing a59238e5. Success of both jobs.
3. Daisy's §2 and word check on a59238e5 (her record readable on lane-daisy), including the /bukti once-under-the-pair line.
4. Staging read-only: the number of class cells (and school cells) in the four figures that hold an ad-hoc POST_TEST or PRE_TEST sitting today (expected 0), recorded with the BEFORE; if not 0, the owner is told that the figure's value changes.
5. Head unmoved (a move lapses the FINAL; I read the delta first). Merge as the delegated route under §2 (no protected path in the diff: src, selftest, supabase/migrations, docs). Production the owner's; the staging S8 AFTER follows the merge.

## FINAL, 2026-12-07 23:18Z
**FINAL on `a59238e59e82d25a861522673b10382a6e890eba` (ar79/ar-d3; main d6f754e4 merged in).** Every condition in §4 holds:
1. **ci** run 47933471169 (workflow_dispatch, head a59238e5) concluded `success` per the API (updated 23:00:44Z): 19 of 19 jobs, and 19 of 19 check runs on the sha, none other than success, including the selftest contract and the verdict.
2. **Journeys** run 47933476157 concluded `success`, jobs A and B. Its head_sha reads main d6f754e4 because it was dispatched from main with the sha as input; the job logs show `RELEASE_SHA: a59238e59e82d25a861522673b10382a6e890eba` (checked against `^[0-9a-f]{40}$`) and `git -C app checkout --quiet --detach "$RELEASE_SHA"` in both jobs. So the code under test is a59238e5.
3. **Daisy's §2** PASS on a59238e5 (lane-daisy 2559d0d4), with her word check SAMA 4, BEDA 0 (3a4bd78e). **Z-UX's walk** accepted on the same sha: ID 156 assertions green, EN 0 red, 15 red on main, 19 plants exactly as expected; 8V, 8X and 8Z (the key-correction chain) withheld, 8S, 8T, 8U, 8Y unchanged, 8W below the minimum with its old words.
4. **Staging read** (Bob, read-only): finalized PRE_TEST 129 and POST_TEST 110; sittings on an ad-hoc definition 0 and 0; class cells 0, school cells 0. The ad-hoc predicate changes no figure value on staging; the owner is told in one line.
5. **Head** unmoved at a59238e5 and main at d6f754e4 (ls-remote at 23:13Z).
**Not walked, named:** the school and cohort lines and the grid note (other classes in the world are under the minimum); they rest on A05, A06 and D10, which I read. **Not in AR-D3, to the owner or later:** the six beyond-O1 findings as classified (comprehension and net gain DEFECT and fixed here; the readiness bands NOT A DEFECT on this cause; cohort_comparison, safety_gate_pass_rate and the item figures LATENT, one read pending; misconceptions NOT A DEFECT, its PRE/QUICK pooling an owner item), the display label for two same-titled rows (Daisy's carry list), and KC1 (a confirmed correction moves only not-started assignments).
**Merge:** the delegated route under §2: no protected path in the diff (docs, selftest, src, supabase/migrations). Bob reads the PR's changed files and records the check; the merge is sha-pinned. Then main's ci, the staging workflow, Bob's AFTER read and my staging verdict (S8). Production is the owner's; O1 stays open on production until the owner releases.

## Merge-only delta, new head 3d6ee77e5354c9f563550b0004165282dfb78e54 (PR #61), 2026-12-08 00:36Z
Main moved to 130766d5 (PR #60, `.claude/settings.json`), and the strict required-status-checks policy refused the merge of a59238e5, so `ar79/ar-d3` took `Merge branch 'main'` (parents a59238e5 and 130766d5). **FINAL carries to 3d6ee77e on content.** Read myself:
- `git diff a59238e5 3d6ee77e` is exactly one file, `.claude/settings.json` (+17); its blob b6039190 equals the blob I approved at PR #60's 4e2147c0 and equals main's.
- The PR's diff against the new main is the same 17 files as before (docs, selftest, src, one migration); no path under `.github/workflows`, `CLAUDE.md` or `.claude`; the migration's patch-id is identical to a59238e5's (2b9f6f5e).
- Journeys 47933476157 and Z-UX's walk and Daisy's §2 were on a59238e5; the delta touches no app, migration or workflow file, so they stand for this head.
**Still needed from the API before the merge:** the pull_request `ci` on 3d6ee77e concludes `success` (3 check runs in progress at 00:36Z); GitHub enforces it as the required check, and Bob reads it. A further head move lapses this again.
