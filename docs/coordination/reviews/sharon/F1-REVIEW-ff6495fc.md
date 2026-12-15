# F1 · PR #84 · head ff6495fcfde4744f79ec799bffcceab65e0f7acb (base main 1c3d6829) · Sharon's whole-diff review

Read 14 Dec ~21:50Z from the tree. 16 files: `src/` (8 files, the form foundation and one function) and `selftest/` (8 files); no migration, workflow, guidance path or request file.

## Content: MET
- **Proofs (selftest/rand-db.test.ts, eight ids):** as reviewed at 5c1f2a7b (golden vector verified independently), plus the addition I required: with the pinned seed a sitting is assembled again and the stored paper order and the drawn set equal what `seeded_index(seed,'paper',…)` and `seeded_index(seed,'item',…)` rank; each salt has its own plant (the joiner; the option salt; `'paper'` → `'papez'` and `'item'` → `'itex'` inside `assemble_session`'s text).
- **Form foundation (UbahJadwal only):** the rule stays in the server action and the database; the refusal comes back as form state, not a redirect (the code no longer travels in the URL); `tolakBentuk` returns only the NAMED fields' typed values and throws on a secret-like name (`RAHASIA`, now also recovery, one-time, card and exact `pin` names, with look-alikes such as `pinggir` returned); F1-B01 loops twelve secret names that throw and five look-alikes that do not; F1-B04 reads every call of the helper in `src/` with its field names, six plants including a secret name added to a form's list; A1-A01 posts the form without script: empty reason, 4 characters, 301 characters, empty opening, every field empty, unreadable closing time, closed window: each a 200 page with the form's refusal, no audit row written for a refusal, response not cacheable, no cookie.
- **Refusal text:** `kalimatKode` is the one new `src` function: the code's own sentence with the class name filled, and the neutral «could not be saved» for any code that is not the contract's; F1-B05 holds all 36 codes' texts equal to what they were (digest). The one text change is that unknown fallback (before, nothing was shown).
- The L-76/L-78 class (sign-in, activation, recovery, card forms) is untouched; the foundation is shown on one form.

## Still needed for FINAL (the sha as it stands)
1. ci run 49399055752 conclusion and a journeys run with RELEASE_SHA = this sha (Bob).
2. S2 (Second Eye: PASS read 21:36Z, 1806 passed, plants and redcase PASS) and S3 = the ci run, same commit.
3. Z-UX's keyboard and screen-reader pass on the form, in both languages and at the three widths; Daisy's line for the text change.
4. PR #83 (register row PR-28) merges after this PR.

## FINAL on ff6495fcfde4744f79ec799bffcceab65e0f7acb (PR #84, base main 1c3d6829 unmoved, mergeable clean), read 14 Dec ~22:25Z
- ci run 49399055752: success (updated 22:17:25Z), attempt 1, 19 of 19 jobs. Selftest log: RAND-POS, RAND-SEED, RAND-GOLD, RAND-F1, RAND-F2, RAND-F3, RAND-F4A, RAND-F4C, F1-B01..B05, A1-A01, D2R-H18, W1-R01/R02, W1-L01/L02 PASS; **1807 passed, 0 failed, 0 skipped** (main 1794 at W1; the local run read 1806 + 1 justified local skip).
- journeys run 49399755099: success; jobs A and B both log RELEASE_SHA ff6495fcfde4744f79ec799bffcceab65e0f7acb (read by me).
- S2: `preflight: PASS` read 21:36Z by Second Eye on the exact tree (1806 passed, 0 failed; plants and redcase PASS); S3 = the ci run above; one commit.
- Z-UX: UbahJadwal walked on ff6495fc, ID and EN, 1280/390/320, keyboard only, no findings, red first on main, focus and value plants red, the unknown-code line announced and focused (82be7ff8). Daisy: the fallback line accepted (21:52Z).
- Golden literals verified independently (F1-PROOFS-REVIEW-5c1f2a7b); the salts addition and the form notes are in, as reviewed. No migration: no S8. **FINAL.** Merge sha-pinned is Bob's, then #83.

## F1 CLOSED (15 Dec, read from the API ~00:20Z)
PR #84 merged sha-pinned: merge commit 81eaafd88d379e5d52760b65d624202e5fd241ef (head ff6495fc). PR #83 (register row PR-28) merged on top: 5576e3e6c632e3fd23f20be4c26946196034fec6. Main ci run 49417829408 on 5576e3e6 (which contains F1 in full): success, 19 of 19 jobs, concluded 23:59:42Z. The earlier main run on 81eaafd8 (49410322162) was cancelled at 23:17:57Z by the concurrency rule when #83's merge started a newer run: superseded, not failed; 49417829408 is the main evidence that replaces it. No migration: no S8.
