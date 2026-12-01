# AR-B freeze verification, head 44bf1a86 (PR 40) (2026-11-30, from 18:16Z)
**Status: IN PROGRESS.** Nothing here is FINAL until ci and the journeys are read green from the API.

## 1 · The head and the PR
- `origin/ar79/ar-b` = **44bf1a86caa48f7990b691e552ec698ddc2a16a5** (read 18:16:29Z).
- PR 40 is open, not a draft, with its head at 44bf1a86 and its base main at **c9a7203b**.
- **The change since my f12b0a15 build review:** 12 files, screens and words only. They are L-113's strip order and captures, L-76's English text (`hle.ts`, 1 line), `BarisSesi.tsx`, CSS and the `arb-masuk` test. Daisy PASSed them (c098e223).

## 2 · The diff against main, accounted for
- `main...44bf1a86` is 182 files, +9218/−373:
  - `docs/post-4.1` (71: captures and reports);
  - `src` (51);
  - `supabase/migrations` (6);
  - `selftest` and `selftest/db`;
  - `scripts/dev` (4: SG-2);
  - `src/proxy.ts` (P-142-1).
  - Each path maps to a reviewed row: L-112, L-126, L-155, L-127, L-151, L-142/131, P-142-1, L-134, the sign-in rows, C-9, L-99, SG-1/SG-2 and the selftest guard.
- **No change under `.github`, `CLAUDE.md`, `.claude` or `supabase/config.toml`** (git diff, empty).
- **Every migration's sha256 at 44bf1a86, recomputed here, equals the value I reviewed:**

| Migration | sha256 (first 16) | Reviewed |
|---|---|---|
| 313 `every_ai_refusal_records_its_code` | `910970c8fd741477` | ✓ |
| 314 `staff_kind_is_recorded_and_one_card_helper` | `fbdbf05691cafce1` | ✓ |
| 315 `nis_per_school_and_duplicate_pairs` | `0a2556d67d6f6184` | ✓ (corrected in place, C127-1) |
| 316 `names_refuse_invisible_characters` | `87f81e2fba4833da` | ✓ (corrected in place) |
| 317 `teacher_reads_agree_on_an_override` | `b5064e58b7412118` | ✓ |
| 318 `sesi_buka_says_why_it_ended` | `7889d56d5d452b71` | ✓ |

## 3 · Main has moved: update-branch is required before the merge
- The merge base is c2261dcd. Main has since gained PR 37 (77884df5, a7067111, merge c9a7203b), which changes **`CLAUDE.md` only**. GitHub reports `mergeable_state: behind`.
- **I simulated the update** with `git merge-tree --write-tree origin/main 44bf1a86`. The result is tree `84f1c5d8…`, and **its only difference from 44bf1a86 is `CLAUDE.md` (+3/−2)**, which is exactly PR 37's change. There is no conflict.
- **Required (my governance clause, c5045177):**
  - update-branch with no rewrite;
  - the new head's tree equal to `84f1c5d8f9a1b50f9fcb499025d1f0e05f6fc47e`, or its diff against 44bf1a86 being exactly PR 37's `CLAUDE.md` lines;
  - **ci and the journeys green on that new head**, read from the API.
  - That new head is what the owner merges.

## 4 · The workflows and scripts searched for each changed route
The changed `/api` routes are `akun/aktivasi`, `akun/foto`, `assets/read-url`, `assets/upload-url`, `evaluation/assume`, `masuk/kartu`, `masuk/lupa/kode` and `sesi/buka`, plus the proxy's check on every credentialed non-GET request.
- **`deploy-vercel-production.yml:592–599`:** an anonymous POST to `akun/aktivasi` that requires 401. That still holds: the proxy answers anonymous requests with 401, and the route authenticates first (C142-1).
- **`.github/vercel-request.txt`:** a request description that expects anonymous 401 at line 38 and lists routes at line 64. It is unchanged in meaning.
- **`scripts/recovery/functional.mjs`:** `assets/read-url` with GET, unaffected by the origin check.
- **`scripts/diagnostics/journeys.mjs`:** sends `origin: BASE` on its POSTs (P-142-1).
- No other caller was found.

## 5 · ci and the journeys on 44bf1a86 (read from the API)
At 18:16:42Z:
- run 46482004924, **ci** (pull_request): in progress;
- run 46482007618, **audit · end-to-end journeys** (workflow_dispatch): in progress;
- check runs: 6 listed, 3 completed, 3 success, none failing.

To be completed when they finish.

## 6 · The update to f8187e32: tree verified. ci is RED on a code defect. No FINAL (2026-11-30 ~18:30Z)
- **The update:** f8187e32 is a merge commit with parents 44bf1a86 and c9a7203b, so there is no rewrite.
  - Its tree, `84f1c5d8f9a1b50f9fcb499025d1f0e05f6fc47e`, **equals my simulation**.
  - Its diff against 44bf1a86 is `CLAUDE.md` +3/−2, PR 37's lines, and nothing else.
- **ci run 46482711452 (pull_request) on f8187e32: completed, conclusion `failure`.** Read from the API at 18:21:55Z.
  - Failed: `install · lint · typecheck · build` (job 142074894743, 18:19:18Z → 18:21:21Z), and with it the verdict.
  - **Cause, from the job log: ESLint, 11 errors and 19 warnings, exit 1.**
    - `selftest/arb-l127.test.ts` (154, 155 twice, 179, 186) and `selftest/arb-l151.test.ts` (114, 115 twice, 156): `@typescript-eslint/no-explicit-any`;
    - `src/components/aktivasi/FormAktivasi.tsx:220`: `setState` called synchronously inside an effect;
    - `FormAktivasi.tsx:343`: an `<a>` navigating to `/konfigurasi/roles` where `next/link`'s `<Link>` is required.
  - **Every error line was introduced by AR-B.** By `git blame`, `FormAktivasi.tsx:218–222` come from 10448def (L-142), `:343` from 310e7fe5 (L-155), and the two test files are new in AR-B.
  - **This is a code defect, not infrastructure, so the one-rerun rule does not apply.**
  - The same code is at 44bf1a86, so its ci (46482004924) would have failed the same way.
- **Why it wasn't caught:**
  - The builder's local evidence throughout AR-B was the selftest sweeps and the app suite. **The lint step was never reported.** The static set doesn't run ESLint.
  - I accepted «local focused checks» and «required: ci green at freeze» without asking for lint along the way.
  - *Could reasonably have been anticipated:* yes, by me as well. A required ci job that nobody ran locally for a whole batch was always going to surface at the freeze.
- **Required before the FINAL:**
  1. The 11 lint errors are fixed on `ar79/ar-b`, in a commit stated as lint-only.
     - **The `FormAktivasi.tsx:220` change alters runtime behaviour.** It is the class-choice reset after counts are re-read (L-142). It must keep that behaviour: for example, derive the selection during render, or reset it in the handler that re-reads the counts. The L-142 render harnesses and journey must stay green.
     - `:343` moves to `<Link href="/konfigurasi/roles">`.
     - The tests' `any` is replaced with a typed shape.
  2. **`npm run lint`, `tsc` and the static set clean locally**, reported before the push.
  3. The new head: its diff from f8187e32 is only those files. The six migration shas are unchanged, which I'll re-verify.
  4. **ci (including guard-scan) and the journeys green on that new head,** read from the API. The journeys must re-run, because `FormAktivasi`'s runtime changes.
- **The journeys running on f8187e32 (46482723635):** their result tells us about everything except the lint fix, but they don't satisfy (4).

**Status: NOT FINAL. ci is red on f8187e32 (lint, 11 errors, all from AR-B).** I'll verify again on the fixed head.

## 7 · Check-in at 18:53:44Z (read from the API)
- **44bf1a86:**
  - ci 46482004924: `cancelled` at 18:18:02Z;
  - journeys 46482007618: `cancelled` at 18:18:06Z.
  - Both were superseded by the update to f8187e32 and cancelled by concurrency, as Bob said.
- **f8187e32:**
  - ci 46482711452: **`failure`** at 18:21:38Z (ESLint, §6);
  - journeys 46482723635: still in progress.
- **PR 40's head is still f8187e32.** No fix has been pushed yet.
- **Status unchanged: NOT FINAL.** I'll re-verify when the lint-fix head lands (§6, requirements 1–4).

## 8 · A preview of Second Eye's local fix set (Bob, 20:08Z): not yet pushed
- **What's coming:** a set at 25ea1d21 on top of f8187e32, held locally.
  - lint: 335d31d5 and ece3cf28;
  - the journey walks read the PIN from the card sheet: 6af3e7ae;
  - **a product defect from L-142, TautanBerkas:** red 2ab12348, fix 3bf9b93a;
  - J2.20 expects Daisy's sentence: 25ea1d21.
- **`origin/ar79/ar-b` is still f8187e32 (read ~20:12Z).** I can't review commits that aren't on the remote.
- **Preliminary, from `TautanBerkas.tsx` at f8187e32 (lines 16–17):**
  - the component fetches `read-url` (no-store) only to detect a 404 and never consumes the body, so the described open connection is plausible;
  - **the answer stays no-store (B2).**
  - **Preference:** release the body with `r.body?.cancel()`, not by parsing it. The body is a signed URL, and the probe needs only the status.
  - If the fix parses it, I accept that only if nothing keeps, logs or sets state from the URL.
- **For the ledger, post-4.1:** every lesson page mints a signed URL per file link just to probe it. A non-minting probe would be better.
- **Verification on the pushed head:**
  - the diff from f8187e32, file by file;
  - the migration shas re-checked;
  - ci (including guard-scan) and the journeys green, read from the API.

## 9 · Second Eye's pre-push evidence on 25ea1d21, still local (20:33Z, the builder's own report)
- **The checks:**
  - `npm run lint`: exit 0, 0 errors;
  - `tsc --noEmit`: clean;
  - the sweep: 1403/0, plus L142-S06, which was red first on 2ab12348;
  - the app suite: 234/1, the 1 being F22-K06;
  - L-142 journey: green;
  - journey B: 82/0, plus BD11 BLOCKED (no Firefox here; ci decides it);
  - journey A: all 11 scripts green, including B5-W8 and J2.20.
- **The class-choice reset is kept** (335d31d5).
- **TautanBerkas (3bf9b93a):** it discards the body with `await r.arrayBuffer().catch(() => null)`, never `.json()` or `.text()`. That is one of the two forms I named, so no change is needed.
  - **Requested:** a red-then-green addition to L142-S06 that pins «release only by `arrayBuffer` (discarded) or `body.cancel`», red on `.json()` or `.text()`.
- **These are the builder's local runs.** Verification still waits for the pushed head, the diff, the shas and ci plus journeys from the API.

## 10 · The L142-S06 pin, local commit 24242f6b (Second Eye 20:53Z; not pushed)
- **What it does:**
  - the read-url probe must release the body only with a discarded `await r.arrayBuffer()` or `r.body?.cancel()`;
  - `= await r.arrayBuffer()` (keeping it), `.json()` and `.text()` are refused;
  - there are two plants inside the test.
  - Against the real file: `.text()` is red, a kept buffer is red, and 3bf9b93a's code is green.
- **It adds a test file only.** The builder reports lint at 0 errors, tsc clean and the static set at 1040/0.
- **The expected pushed delta from f8187e32 is 8 commits, with no migration file**, so the six shas should be unchanged. I'll verify all of this on the pushed head.

## 11 · The pushed head 24242f6b4b1cf8b6b6d5bde31e4fe1328262e287: the diff verified; ci and journeys running (2026-11-30 ~21:05Z)
- **The head:** `origin/ar79/ar-b` = 24242f6b, a fast-forward from f8187e32.
  - **Main c9a7203b is included**, so no update-branch is needed.
  - PR 40's head is 24242f6b, `mergeable_state: blocked` (waiting on required checks and review).
- **The diff from f8187e32:** 7 commits and 9 files, +79/−25, exactly as stated.
  - **No file under `supabase/`, `.github`, `CLAUDE.md` or `.claude`.**
  - **The six AR-B migration shas, recomputed at 24242f6b, are unchanged:** 910970c8…, fbdbf056…, 0a2556d6…, 87f81e2f…, b5064e58…, 7889d56d….
- **The changes, file by file:**
  - **`FormAktivasi.tsx`: ACCEPTED.**
    - The effect is gone. `pilihKelas` is derived while the page draws: the requested class while it is still listed, otherwise the first.
    - The multi-class run sends `kelasBanyak = kelas.filter(banyak)`, which ignores stale selections.
    - «All selected» uses `kelasBanyak`.
    - `<a>` becomes `<Link>`.
    - The L-142 reset behaviour is kept, and stale IDs are never sent. The server authorises each class anyway.
  - **`TautanBerkas.tsx`: ACCEPTED.** It runs `await r.arrayBuffer().catch(() => null)` before reading the status. The body is discarded and the answer stays no-store. L142-S06 pins the rule: `.json()`, `.text()` and a kept buffer are each red.
  - **The journeys (`journey.mjs`, `staging/journey.mjs` and `b8-jalan.mjs`): ACCEPTED.**
    - They read the card's number and PIN from the card sheet (`.pin-akt-lembar dd.pin-num`), never the row.
    - **The screenshot mask now covers the sheet's numbers too,** so no PIN appears in a capture.
    - J2.20 expects Daisy's L-117 sentence word for word.
  - **`arb-l127` and `arb-l151` tests:** typed shapes instead of `any`. **`manifest.json`:** the L142-S06 row.
- **ci and the journeys on 24242f6b,** read from the API at 20:58:14Z:
  - ci 46510985303 (pull_request): in progress;
  - journeys 46511478828 (workflow_dispatch): in progress.
- **FINAL on 24242f6b,** once both are read green from the API. The two cases the builder couldn't run locally are F22-K06 (app-suite order) and BD11 (Firefox). Both are decided in ci and the journeys.

## 12 · FINAL: **PASS on 24242f6b4b1cf8b6b6d5bde31e4fe1328262e287** (2026-11-30, read from the API at 21:39:36Z)
**ci and the journeys on 24242f6b:**

| Run | Event | Conclusion | Completed | Jobs |
|---|---|---|---|---|
| ci 46510985303 | pull_request | **success** (attempt 1) | 21:35:54Z | 19 of 19 success |
| journeys 46511478828 | workflow_dispatch | **success** (attempt 1) | 21:30:46Z | 2 of 2 success |

- **Included in ci:** guard-scan («no sensitive values anywhere in the tree», success), `install · lint · typecheck · build`, the migrations (upgrade path and clean), every red case, the strict selftest contract, and the verdict job.
- **F22-K06 is PASS in the ci selftest log,** which confirms the builder's reading that it is a local partial-run artefact.
- **BD11 is PASS in the journeys,** in Chromium, Firefox and WebKit.
- **There were no reruns.**

**Every condition holds on this sha:**
- every AR-B row reviewed during the build is MET;
- C127-1, C151-1/2, C142-1, SG-1/2, P-142-1 and C134-1 are met;
- Daisy's PASS: c098e223, plus the late screen fixes she reviewed;
- the diff against main is accounted for (§2, §11);
- main c9a7203b is included, through the merge commit f8187e32, with no rewrite;
- the six migration shas equal the reviewed values;
- callers have been searched for every changed route (§4);
- there is no `.github`, `CLAUDE.md`, `.claude` or `config.toml` change.

**What the owner's merge still needs (ruling 117: material security and integrity, so it is the owner's, not delegated):**
1. **The morning staging batch BEFORE the merge:** the step 0 and BEFORE queries for 313–318 in ARB-PREBUILD (92aeade5, plus the 317 and 318 additions).
   - The **313 must-be-0 counts** (`refused_entitlement`, `hasil_di_luar_daftar`, `terbuka_tanpa_tujuan`, `drafted_tanpa_tujuan`) must all be 0. **If any is not 0, stop and do not merge.**
   - 316's step 0 is already read (0 of 1,580).
2. **The merge commit at exactly 24242f6b.** If main moves first, update-branch again, with the diff proven and ci and journeys green on the new head.
3. **After the merge:**
   - the staging AFTER (the same queries, against the expected values);
   - my promotion verdict;
   - then main's ci green.
   - Only then is AR-B «closed on staging».

**Lessons, recorded for the next batch:**
- **lint belongs in the local evidence for every row,** not only at freeze;
- **search the callers, and read the proxy in front of a route,** before ruling on its order;
- **a fixture forced past a guard can test a state that can never happen.**

**Verdict: PASS. AR-B at 24242f6b is fit for the owner to merge**, under steps 1–3 above.
