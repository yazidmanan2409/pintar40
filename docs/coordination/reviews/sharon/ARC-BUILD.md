# AR-C: reviews during the build (branch ar79/ar-c, stacked on 24242f6b)

## Row 0: the pre-commit hook runs eslint (`.githooks/pre-commit`). Design APPROVED with conditions (2026-11-30 ~22:20Z)
**Second Eye's design:**
- after the existing sensitive-scan, run `npx --no-install eslint` on the staged `*.ts`, `*.tsx`, `*.js`, `*.mjs` and `*.cjs` files;
- read them from the index (`git diff --cached --name-only --diff-filter=ACMR -z`, then `xargs -0`);
- any error refuses the commit, and warnings don't block;
- if no code file is staged, eslint isn't called;
- the new check is SEC-G03, red on 24242f6b.

**My conditions:**
1. **sensitive-scan stays first,** and its refusal still stops the commit. SEC-G03 plants **both** a staged explicit `any` (refused by eslint) **and** a key-shaped value (still refused by sensitive-scan).
2. **Fail closed:** if eslint can't run, the hook refuses with a named line. It never passes silently. This case is tested too.
3. It reads only staged files, from the index, safe with odd file names, and excludes deletions.
4. It is a new id, SEC-G03. SEC-G02 is unchanged.
5. **No change to `scripts/guard/**`,** the workflows or `CLAUDE.md`.
   - `--no-verify` can still skip the hook, so **ci stays the authority**, and the hook is an early warning.
6. **The local evidence includes lint, tsc and the static set,** the standing lesson from AR-B.

**Row 1:** C-1's helper and migration 319 come to me as a design first, per pre-review C. Its sha, and whether it writes data, follow as soon as the migration exists, so that step 0 and BEFORE are drafted the same hour.

## Row 1: C-1, the design of `sesi_berlaku`, `my_cycle_state` and migration 319. APPROVED, with rulings on questions 1 and 2 (2026-11-30 ~22:40Z)
- **Q1 (an internal helper with a person parameter): ACCEPTED, under two conditions.**
  - **(a) Make it `security invoker`, not definer.**
    - Its only callers (`hasil_belajar_sesi_orang`, `my_cycle_state`) are themselves SECURITY DEFINER, so it runs with their rights anyway.
    - If it were ever granted to a client by mistake, as an invoker function it would run under the caller's RLS, not as the owner. That makes a stray grant harmless.
    - It stays revoked from public, anon, authenticated and service_role.
    - *If an invoker helper can't read the rows under a definer caller, say so with the evidence, and definer stays, with (b) holding.*
  - **(b) The callers are pinned.** The terminal verification, or a db test, asserts that **the set of functions whose body calls `sesi_berlaku` is exactly** `{hasil_belajar_sesi_orang, my_cycle_state}`.
    - A new caller then fails red and comes to review, because each caller must authorise the person it passes.
    - Today, `my_cycle_state` passes `current_person_id()`, and `hasil_belajar_sesi_orang` passes a person its staff check has already authorised.
    - A plant (a third function calling it) must be caught.
  - A person-less helper would break condition 1 (one rule, shared), so the parameter stays.
- **Q2: BOTH `pre_in_force` and `post_in_force`.** C-5's map provenance needs the Pemetaan Awal's.
- **«In force» means which sitting, not whether it is countable.** The certificate consumers (L-66) still read eligibility only through the official reads, including L-134's override and the effective class. `sesi_berlaku` never replaces those. The consumer tests for sertifikat and asalSertifikat must show it with an overridden sitting.
- **Everything else is APPROVED as designed:**
  - the ordering is Z V2's (`finalized_at desc nulls last, created_at desc`), and the helper returns the id only;
  - `hasil_belajar_sesi_orang` calls the helper, with its shape, grants and registry row unchanged, and V2's assertion moved;
  - `my_cycle_state`:
    - its six columns are unchanged and two are appended;
    - CYCLE_NOT_ASSIGNED is unchanged, with no person parameter;
    - drop and create, `revoke … public, anon`, `grant … authenticated`, and the registry row upserted;
    - the terminal checks are as listed;
  - disclosure:
    - values only through `session_outcome`, `reading_map` and review, under `session_is_mine`;
    - a static check, with a plant, that no consumer passes the open retake's id;
    - Daisy's label;
  - red first per consumer (11), with the pinned case: attempt 1 FINALIZED, then the retake approved and attempt 2 IN_PROGRESS;
  - nothing else touched.
- **For staging:** send 319's sha, and whether it writes data, as soon as it exists.
  - From this design it **writes no data.** It creates a function, replaces one, and drops and creates one.
  - So step 0 is catalogue-only: `my_cycle_state`'s grants and the absence of `sesi_berlaku` BEFORE; the new grants and the helper's lack of any client execute AFTER.
- **Local evidence:** lint, tsc and the static set, with the row.

## Row 0: MET (red caae6f21, fix 3e48e03a; ar79/ar-c at 3e48e03a, fast-forwarded on main 40eb7cce) (2026-11-30 ~22:45Z)
- **The diff from 40eb7cce:** 3 files: `.githooks/pre-commit` (+24/−1), `selftest/secguard.test.ts` and `manifest.json`. **No change to `scripts/guard/**`, the workflows or `CLAUDE.md`.**
- **I read the hook in full. All conditions are MET:**
  1. `sensitive-scan --staged || exit 1` comes **first**. SEC-G03 plants a key-shaped value next to a staged `any`; the scan refuses it, and eslint is never reached.
  2. **It fails closed by name.** A missing or broken `node_modules/.bin/eslint` refuses with «eslint not available: run npm ci». Using the repository's own binary rather than `npx` is **better than I asked for**: no eslint from elsewhere on the machine can stand in.
  3. **It reads the index:** `--diff-filter=ACMR -z` into `xargs -0`, so deletions are excluded and odd names are safe.
     - With no code file staged, it exits 0 before touching eslint.
     - When `xargs` batches the files, any failing batch still fails the hook.
     - Warnings don't block.
  4. SEC-G03 is a new id, red on the old hook, then green. SEC-G01 (26 plants) and SEC-G02 are unchanged.
  5. `--no-verify` can still skip the hook. **ci stays the authority.**
- **The stated limit is accepted:** eslint reads a partly staged file as it stands on disk, not the index blob. Since this is an early warning and ci decides, it's acceptable.
- **SEC-G03's method:** it runs the hook as it is on disk, in a throwaway worktree with `node_modules` symlinked in, across 5 cases, then removes and prunes the worktree.
- **Local evidence (the builder's):** lint exit 0, with 0 errors and the same 19 warnings as main; tsc clean; the static set at 1041/0. There is no ci on the branch yet. required: ci green on AR-C's freeze head.

## Row 6: MET on code (red 974ea005 ARC-K01, red d9b5ff44 ARC-K02, fix a97fe30c, captures e424ba02) (2026-11-30 ~23:55Z)
- **The scope:** 17 files, words and logic only.
  - **No file under `supabase/`, `.github`, `CLAUDE.md`, `.claude`, `src/app/api` or `src/proxy.ts`** (checked with git diff 3e48e03a..e424ba02).
  - No migration, RPC, grant or route.
- **`putusan()`** (`siklus.ts:313`) is a pure function over the sitting's own outcome and its own `bersertifikasi`. It returns one verdict word, or null when the result is diagnostic or can't be told.
  - Its callers use **the read they already make** (`engine.outcome(post_session)`), with no new read and no new id.
  - **Which sitting is read is row 1's subject.** Today `post_session` can be an open retake, and row 1 moves the home and result page onto the result in force, under the static plant I required. So nothing here widens a read.
- **L-14 on Hasil Belajar:** a counting change only.
- **ARC-K01** enforces Daisy's `kata-terlarang.json` over `hle.ts`: AR-A, AR-B and AR-C rules fail the build, later batches report only. The words are Daisy's.
- **The restated pins (M3-K01, LAPORAN-MURID-01, C1W-K02 and Z-K01-02) are accepted,** as stated. The D2-R certifying row is unchanged.
- **Callers:** `journey.mjs` S21d is restated and passes locally. No workflow or script reads these words, and no route changed.
- **Evidence (the builder's local runs; I read `putusan` and the scope):** lint 0 errors, tsc clean, static 1043/0, sweep 1407/0, app 234/1 (F22-K06), journey B 82 PASS plus BD11 (environment).

## ~~Migration 319 (… sha256 `84f4804c…`, reported 23:56Z, local): step 0 and BEFORE, drafted the hour it exists~~ (superseded by the redraft below: new sha, and my expectations for `hasil_belajar_sesi_orang` were wrong)
- **Data:** DDL only, plus **one UPDATE of an existing `client_rpc_registry` metadata row** (the note on `my_cycle_state`). No learner or school data, and no row created or deleted. **So no data step 0 is needed.** The registry row is read BEFORE and AFTER.
- I'll verify the sha against the committed file when it's pushed.

```sql
-- 319, BEFORE and AFTER (read-only, catalogue plus one metadata row)
select exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = 'sesi_berlaku') as helper_exists;
select has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       pg_get_function_result(p.oid) as result_cols
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'my_cycle_state';
select has_function_privilege('authenticated', p.oid, 'execute') as auth_exec
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'hasil_belajar_sesi_orang';
select function_name, exposure, authorization_kind, authorization_requirement, length(note) as note_len
  from public.client_rpc_registry where function_name in ('my_cycle_state','hasil_belajar_sesi_orang');
```

- **Expected BEFORE:**
  - `helper_exists` is f;
  - `my_cycle_state` is auth t / anon f, with six result columns;
  - `hasil_belajar_sesi_orang` is auth t;
  - both registry rows are present.
- **Expected AFTER:**
  - `helper_exists` is t, and `sesi_berlaku` gives auth f / anon f, checked with `has_function_privilege` on it;
  - `my_cycle_state` is still auth t / anon f, with **eight** result columns, the last two being `pre_in_force` and `post_in_force` (uuid);
  - `hasil_belajar_sesi_orang` is still auth t;
  - the `my_cycle_state` registry row is present, with its exposure and authorisation unchanged and only its note changed.
- **The L-66 tests with an overridden sitting** belong to row 2, where the pages start reading `post_in_force`. I agree.

## Migration 319, redrafted. New sha256 `ac58f7606894047baec7e80dbf5131f71b87e172ab03d200a8070d1179a71ea8` (reported 00:09Z, still local and uncommitted) (2026-12-01 ~00:20Z)
- **Why it changed:** the builder's full local sweep caught two real defects before any commit.
  1. **F38-W07: `my_cycle_state` had been rebuilt from its last `create` (20261010100000).** That missed 20270113150000's in-place rewrite to `my_learning_history()`, which keeps a closed lesson's own result readable. It is fixed and asserted.
     - **The builder's lesson, adopted as a standing rule:** a restated function's body comes from `pg_get_functiondef` on a database at the base head, **never from the last `create` in the migrations**. That is the same failure as L-152 and C1: definitions changed in place.
  2. **F06-S01 (ADR-0021):** `hasil_belajar_sesi_orang`'s `create or replace` lacked its revoke. It now restates `revoke all … from public, anon, authenticated, service_role`, as on main (20270117150000:72, 20270123110000:85).
- **My correction:** my earlier draft expected `hasil_belajar_sesi_orang` to be auth `t`, with a registry row. **That was wrong.** On main it is revoked from every client role: an internal function, called only by definer code. I read the grants on main to confirm. I had written the expectation without checking.
- **Still DDL plus the `my_cycle_state` registry note, so no data step 0.**

```sql
-- 319, BEFORE and AFTER (read-only, catalogue plus one metadata row)
select p.proname,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('service_role', p.oid, 'execute') as service_exec,
       pg_get_function_result(p.oid) as result_cols,
       p.prosrc like '%my_learning_history%' as reads_history,
       p.prosrc like '%sesi_berlaku%' as calls_helper,
       p.prosecdef as definer
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.proname in ('my_cycle_state','hasil_belajar_sesi_orang','sesi_berlaku')
 order by 1;
select function_name, exposure, authorization_kind, authorization_requirement, length(note) as note_len
  from public.client_rpc_registry where function_name = 'my_cycle_state';
```

- **Expected BEFORE:**
  - **`my_cycle_state`:** auth `t`, anon `f`, six result columns, `reads_history` **t**, `calls_helper` f;
  - **`hasil_belajar_sesi_orang`:** auth `f`, anon `f`, service `f`, `calls_helper` f;
  - **`sesi_berlaku`:** absent;
  - the `my_cycle_state` registry row is present.
- **Expected AFTER:**
  - **`my_cycle_state`:** auth `t`, anon `f`, eight result columns (the last two `pre_in_force uuid` and `post_in_force uuid`), `reads_history` **t, still**, `calls_helper` t;
  - **`hasil_belajar_sesi_orang`:** auth `f`, anon `f`, service `f`, `calls_helper` t;
  - **`sesi_berlaku`:** present, auth / anon / service all `f`, `definer` **f** (invoker);
  - the registry row is present, with its exposure and authorisation unchanged and only its note changed.
- **The verification:** I'll check the committed file's sha against `ac58f760…` when it's pushed. F38-W07 on the full sweep is still pending, on the builder's side.

## Row 1 (C-1): MET (red 12877557, fix 22c936de, merge of main 93026b31) (2026-12-01 ~00:45Z)
- **319 at 93026b31: I recomputed the sha256, `ac58f7606894047baec7e80dbf5131f71b87e172ab03d200a8070d1179a71ea8`.** It equals the redrafted value, so the step 0 and BEFORE/AFTER redraft (00:20Z) stand.
- **The merge of main:** 93026b31's parents are 22c936de and 9f85c1cf, main after PR 39 (no rebase). The delta is PR 39's 8 files (`scripts/api`, `rules.mjs`, selftest), and the manifest conflict was resolved by keeping both sides. No route and no migration came in with it.
- **My conditions, read in the file:**
  - **(a) `sesi_berlaku`:** `security invoker` (line 18), revoked from public, anon, authenticated and service_role (27), and the verification raises unless it is invoker (149). **MET.**
  - **(b) Callers pinned to exactly the two:** the builder reports ARC-C102 includes the third-caller plant, found. **MET** on the builder's evidence.
  - **`hasil_belajar_sesi_orang`:** calls the helper, keeps its ADR-0021 revoke from every client role (92), reads `my_learning_history`. **MET.**
  - **`my_cycle_state`:**
    - drop and create, with the live body: it reads `my_learning_history()` (107), and the verification raises if not (169–170);
    - `revoke … public, anon` and `grant … authenticated` (133–134);
    - its grants are asserted (164);
    - both in-force columns are appended.
    - **MET. The F38-W07 regression is closed and pinned.**
  - Q2 (both columns) is MET.
- **Evidence (the builder's local runs):**
  - merged tree: lint 0 errors, tsc ok, static 1046/0, with SEC-G01/02/03, API-01, ARC-K01/K02 and ARC-C101/C102 passing;
  - on 22c936de, before the merge: sweep 1409/0 with F38-W07 passing, and app 234/1 (F22-K06).
  - required: sweep and app green in ci at AR-C's freeze head.
- **Still to come, in row 2:** the consumers move onto the in-force columns, under the static plant on the open retake's id, plus L-66's tests with an overridden sitting.

## Row 2 contract question, {m} in «Kesempatan ke-{m} sedang berjalan»: ruled (a) (2026-12-01 ~01:00Z)
- **Ruled (a): amend 319 in place.** It is on no shared database yet.
  - `my_cycle_state` gains a 9th column, `post_percobaan_ke smallint`: the ordinal of the current (latest begun) Uji Penguasaan sitting.
- **Why it's safe to disclose:** it is the learner's **own** attempt number, which the learner started and already knows. It is a count only, with no score, answer, state or timing, and it comes through the same owner-checked read (`my_learning_history`).
  - It lets the page avoid calling any outcome, map or review on the open retake's id, so **C-1's disclosure rule stays intact.**
- **(c) is refused,** as the builder says: deriving m = n + 1 is a second rule in the app, and it's wrong whenever the ordinals aren't consecutive.
- **(b) is refused:** a second drop and create of the same function in the next migration splits one shape across two files for no gain.
- **Required:**
  - ARC-C101 gains the column's cases. The pinned case: retake open → `post_percobaan_ke` 2 and `post_in_force` the attempt-1 sitting. Also no retake (it equals the in-force sitting's ordinal), and no sitting (null).
  - 319's terminal verification asserts the nine columns.
  - **The new sha comes to me the hour it exists.** I'll redraft the BEFORE/AFTER (`my_cycle_state`: six → **nine** result columns; nothing else changes).
- *Could reasonably have been anticipated:* yes, at the design review. Daisy's ARC-KATA §3 sentence was already written with {m} and {n}. I approved two columns without matching them against her words, and will read the words with the shape next time.

## Row 2 contract question 2, Daisy §4 (L-43, L-55), the teacher's learner page: ruled (b), narrowed (2026-12-01 ~01:15Z)
- **What I checked:** `learner.result` is a **catalogue metric**, `metric_definitions` keyed by `catalogue_version`, read through the metric engine with its boundary settings. Its rows also feed reports and the other metric consumers.
- **(a) is refused.** Changing a catalogue metric's shape for one screen alters a versioned, shared contract, and every consumer of `learner.result` inherits fields it doesn't need.
- **(c) is refused,** as the builder says: it's a second rule.
- **(b), a new read, is ACCEPTED, narrowed as follows:**
  - **The name and shape:** for example `berlaku_murid_kelas(p_class uuid, p_learner uuid)`, returning per assessment assignment and mode:
    - the **in-force sitting id** (from `sesi_berlaku`);
    - and for each FINALIZED sitting, its **id and `percobaan_ke`**.
    - **No scores, answers, timings, reasons or override details.** The page joins these ids to the `learner.result` rows it already reads, by `session_id`.
  - **Authorisation, exactly as the existing teacher learner read does it** (the `20270123130000` wrapper):
    - the reader holds a catalogue audience role for `learner.result`, other than STUDENT, over this class (`v_jalur @> scope_node_id`);
    - **and** the learner is in this class now.
    - Otherwise it returns nothing. Same audience, same refusal, no new door.
  - **L-134:** a sitting set aside for this reader still appears by id and ordinal, because the L-134 reads already tell the teacher it can't be counted. **But this read must never carry a reason, reviewer or override flag.** A test with an overridden in-force sitting shows the page reads it as «Tidak dapat dihitung», consistent with L-134, **and doesn't promote an earlier attempt to «Hasil yang berlaku».** «In force» means which sitting, not whether it counts.
  - **The grants:** SECURITY DEFINER with a pinned search_path; `revoke … public, anon`; `grant … authenticated`; a `client_rpc_registry` row (STAFF / CAPABILITY, naming the audience); asserted in the terminal block.
  - **The pinned callers of `sesi_berlaku` grow to exactly three:** `hasil_belajar_sesi_orang`, `my_cycle_state` and this read. The pin test is updated with its third-caller plant moved to a fourth.
  - **Where:** in 319, amended in place, since it is still undeployed and the pin assertion lives there. The new sha comes to me the hour it exists.
- **Red first:** the pinned case (attempt 1 FINALIZED, then the retake open), the overridden-in-force case, and a reader with no role over the class (nothing returned).
- **For staging,** the BEFORE/AFTER gain this read's grants (absent → auth t / anon f) and its registry row. I'll redraft with the new sha.

## 319 amended (sha256 `292bad4a7acbe2598a763ab0b93f0fab9a9f1581e0fd7f48725f4790f36fd645`, local commit 958a559e): the design is met; the staging step redrafted again (2026-12-01 ~01:35Z)
- **(a) is MET as ruled:** `post_percobaan_ke smallint` is the ninth column, asserted, and named in the registry note.
- **(b) is MET as ruled:**
  - `berlaku_murid_kelas(p_class, p_learner)` returns `(assessment_assignment_id, mode, session_id, percobaan_ke, berlaku)`, one row per FINALIZED sitting. **No scores, reasons or flags.**
  - Its authorisation is copied from `tujuan_belum_tercapai` (20270123130000).
  - SECURITY DEFINER with a pinned path, revoke public and anon, grant authenticated, registry STAFF / CAPABILITY / CAN_VIEW_LEARNER_RESULT, and the exact shape is asserted.
  - **The callers are exactly three, asserted, with a planted fourth found.**
- **The red and green cases, from the builder's runs:**
  - **The pinned case:** the open retake is not listed, and attempt 1 stays `berlaku`.
  - **The overridden in-force case:** attempt 2 is `berlaku`, and **attempt 1 is never promoted.**
  - **The learner, with no role:** nothing returned.
  - Red at 63f29709 against the old 319; green on 958a559e.
- **The builder's question, ARC-C102's «no caller restates the rule»: widen it, precisely.**
  - The rule being protected is **the choice** of the in-force sitting, not the filter `status = 'FINALIZED'`.
  - So for all three callers, assert that **none chooses a sitting of its own:** no `order by … finalized_at … limit 1`, and no `distinct on` over sittings with a finalized ordering. The in-force choice must come from `sesi_berlaku` alone.
  - `berlaku_murid_kelas`'s `status = 'FINALIZED'` listing filter is **allowed**.
  - A plant (a `limit 1` choice added to `berlaku_murid_kelas`) must be caught.
- **The step 0 / BEFORE / AFTER is redrafted for 292bad4a.** It is still DDL plus registry metadata: an updated note on `my_cycle_state`, and a new row for `berlaku_murid_kelas`. No learner data.

```sql
-- 319 (292bad4a), BEFORE and AFTER (read-only)
select p.proname,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('service_role', p.oid, 'execute') as service_exec,
       pg_get_function_result(p.oid) as result_cols,
       p.prosrc like '%my_learning_history%' as reads_history,
       p.prosrc like '%sesi_berlaku%' as calls_helper,
       p.prosecdef as definer
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.proname in ('my_cycle_state','hasil_belajar_sesi_orang','sesi_berlaku','berlaku_murid_kelas')
 order by 1;
select function_name, exposure, authorization_kind, authorization_requirement, length(note) as note_len
  from public.client_rpc_registry where function_name in ('my_cycle_state','berlaku_murid_kelas') order by 1;
```

- **Expected BEFORE:**
  - **`my_cycle_state`:** t / f, **six** columns, `reads_history` t;
  - **`hasil_belajar_sesi_orang`:** f / f / f;
  - **`sesi_berlaku` and `berlaku_murid_kelas`:** absent;
  - the registry has the `my_cycle_state` row only.
- **Expected AFTER:**
  - **`my_cycle_state`:** t / f, **nine** columns ending `pre_in_force`, `post_in_force`, `post_percobaan_ke`; `reads_history` t; `calls_helper` t;
  - **`hasil_belajar_sesi_orang`:** f / f / f, `calls_helper` t;
  - **`sesi_berlaku`:** present, f / f / f, definer f;
  - **`berlaku_murid_kelas`:** present, auth t / anon f, definer t, `calls_helper` t, result `(assessment_assignment_id uuid, mode assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean)`;
  - **the registry:** both rows, with `berlaku_murid_kelas` as STAFF / CAPABILITY / CAN_VIEW_LEARNER_RESULT, and `my_cycle_state`'s exposure and authorisation unchanged.
- **The sha is verified against the pushed file** when 958a559e lands.

## Row 2 progress at 234e5c3c (pushed): 319's sha verified; C102 widened; §4 page side MET on code; five pins restated, accepted (2026-12-01 ~02:15Z)
- **I recomputed 319's sha256 at 234e5c3c: `292bad4a…`.** It matches the redraft of 01:35Z, which stands.
- **ARC-C102, widened (aca6cae3, test-only):** none of the three callers picks a sitting itself. The listing filter is allowed, and a planted `limit 1` choice in `berlaku_murid_kelas` is caught. **MET.**
- **§4's page side (red bd791f89, fix 63e5993c), MET on code,** from the builder's description and test ARC-C204:
  - the in-force sitting comes first;
  - earlier attempts are folded and numbered;
  - an overridden in-force sitting stays in force, «Tidak dapat dihitung», and attempt 1 is never promoted;
  - a failed read claims nothing;
  - «Minta membaca lagi» appears on the in-force row only.
  - The words are Daisy's.
- **The five restated pins (2d45ee35): I read all five diffs. They are restatements, not regressions.**
  - Each moves a **result read** (`noteResultSeen`, `sesiDihitungUlang`, `readingMap`, ~~the certificate detail's `sessionId`~~) from `post_session` or `pre_session` to `post_in_force` or `pre_in_force`. That is exactly C-1's condition: results come from the sitting in force, never the latest begun one. *(Struck at ~02:20Z: the certificate page is not a result read. See the L-66 ruling below. DAISY-40-SERTIFIKAT-01's restatement is withdrawn.)*
  - What each test proves is unchanged.
  - **That they went red is the evidence that row 2 moved every result read,** and the static plant (ARC-C201) keeps it that way.
- **Evidence (the builder's):**
  - 12 of 12 targeted tests pass on aca6cae3 after a reset;
  - lint 0 errors, tsc ok;
  - on 958a559e, the static and sweep failures were exactly the five pins, now restated;
  - app 234/1 (F22-K06).
  - **The full run on 234e5c3c is pending, on the builder's side.**
- **Still open in row 2:** L-66's overridden-sitting tests on the learner's certificate list, and the captures.

## L-66, the chapter's certificate page: ruled. It shows **the certificate held**, never «the result in force» (2026-12-01 ~02:20Z)
- **The builder's case:**
  - attempt 1 passed, and its certificate was issued;
  - attempt 2 is finalised, and is either (i) overridden or (ii) not passed.
  - `sesi_berlaku` makes attempt 2 the sitting in force in both cases. The page at `belajar/[tugas]/sertifikat/page.tsx:112` (`state?.post_in_force ?? lama()`) then finds no certificate, while the list still shows attempt 1's as valid.
  - **The builder's recommendation is right.**
- **The ruling:** a certificate is an issued credential with its own lifecycle (CI-1: passed, disputed, replaced, revoked; ruling 96: «three facts»).
  - A later attempt, finalised, not passed or overridden, **neither revokes nor replaces it.**
  - «Which sitting is in force» (C-1) decides which **result** is shown. It never decides which **certificate** the learner holds.
  - ~~So the chapter's certificate page finds the certificate **through the learner's own certificate rows for this chapter, by the same lookup the list uses** (`tugasSertifikatSaya`: one rule, ideally the same function). It shows that certificate's own state.~~ *(Superseded at ~02:45Z by ruling (i) below: «held first» would change issuance.)*
- **My correction:** I accepted DAISY-40-SERTIFIKAT-01's restatement to `post_in_force` at 02:15Z as «a result read». **It isn't one, and that acceptance is struck above.** The pin is restated again: the page reads the certificate held through the list's lookup.
  - *Could reasonably have been anticipated:* yes, by me. My own C-1 clarification said «in force» means which sitting, not whether it is countable, and that certificate eligibility stays with its own reads. I didn't apply it to this page's pin.
- **The cases, red first, through the running app, each fixture cleaned up:**
  - **(a) Retake open:** the list row is unchanged, and the chapter page opens attempt 1's certificate.
  - **(b) Attempt 2 finalised and overridden:** the list row is unchanged, and the chapter page shows attempt 1's certificate, valid, with no mention of the override.
  - **(c) Attempt 2 finalised and not passed:** the same as (b).
  - **(d) Attempt 1's own sitting overridden** (CI-1's dispute path): the page shows that certificate's own state (`sertifikat_dipersoalkan`) exactly as the list does. One state, one source.
- **Not changed:** the certificate's issuance, its validity rules and the public check (F15).

## L-66, revised: ruled (i). Keep the code: in force first, then the certificate held (2026-12-01 ~02:45Z)
- **What the builder found, which I checked in `belajar/[tugas]/sertifikat/page.tsx` at 797ddab2:**
  - line 112 takes `state?.post_in_force ?? lama()`;
  - lines 120–125 (V-6a) issue a certificate for that sitting if it **passed** and has none;
  - **lines 126–139 (AR-A, L-66):** when that sitting still has no certificate, the page opens **the learner's own certificate for this chapter, by `lama()`**, which is the list's own lookup (`myCertificates` + `tugasSertifikatSaya`).
  - So **cases (a)–(d) already hold.** ARC-C206 passes all four on the current code, and its one first-run failure was in the test, not the page.
- **Why my «held first» was wrong:** it would stop the page from issuing a later **passing** attempt's certificate (V-6a), because the page is the only on-load issuer. That changes issuance, which I had said must not change.
- **Ruling (i):**
  - **The sitting in force decides only whether a certificate is ISSUED, and for which sitting.** That is the existing V-6a path, and the database still refuses non-official evidence (INV-20), so an overridden attempt 2 issues nothing.
  - **The certificate HELD opens whenever the sitting in force has none,** through the list's own lookup, with the certificate's own state shown (passed, disputed, replaced). One state, one source.
  - (ii) and (iii) are refused: (ii) needs a two-certificates rule that is out of scope, and (iii) needs a new issuance path that is out of scope.
- **Restate ARC-C205 and DAISY-40-SERTIFIKAT-01 to rule (i):**
  - the page reads `post_in_force` **for issuance**, and falls back to `lama()` for display;
  - the source pin asserts both halves;
  - **a plant that removes the fallback must go red.**
  - Red, as at 49dd261d, then green.
- **ARC-C206 (a)–(d) is the behavioural proof.** Add **(e):** attempt 1 certified, then attempt 2 finalised **and passed on official evidence** → attempt 2's certificate is issued on load and shown. This pins issuance as unchanged.
- **b5fc3cc3** (the fold as a chevron Disclosure, declared under E-P17): UI only, and accepted. UX2-PRIMITIF-01 and R-PROSES-01 are green again on the builder's run.
- *Could reasonably have been anticipated:* yes, by me. I ruled the page's rule without reading the page's issuance path. The builder read it, and built red first before fixing.

## L-66 (i): MET (b2076dea) (2026-12-01 ~02:55Z)
- **The push:** one commit since 797ddab2, 5 files, all tests and docs. **No page or product change**, and no change under `supabase/`, `src/app/api`, `src/proxy.ts` or the gated paths. 319's sha256 is still `292bad4a…`.
- **ARC-C205 and DAISY-40** are restated to (i): `post_in_force` for issuance (V-6a), and the `lama()` fallback for display. A plant that removes the fallback is caught.
- **ARC-C206, 5 of 5:** (a)–(d) show attempt 1's certificate, with (d) agreeing with the list's state. **(e) attempt 2, passed on official evidence → its certificate issued on load and shown**, which pins issuance as unchanged.
- **The captures and the layout fix** (`.pin-facts-satu`, one fact per line): UI only. Daisy has the captures.
- **Row 2 is MET on my side.** It closes on Daisy's PASS on the captures, and on the builder's full run on this head.

## Row 2, Daisy's fix 2 (the teacher's rows: verdict word first): ruled (a) (2026-12-01 ~03:00Z)
- **Ruled (a):** `berlaku_murid_kelas` gains `bersertifikasi boolean`, the listed sitting's captured purpose. 319 is amended in place.
  - **It is safe to disclose:** it is a property of the sitting the teacher's own class sat, whether it counts towards a certificate. It is not a score, answer, timing, reason or override detail.
  - The teacher already knows it from the assignment, so it comes through the same audience check as the rest of the read.
- **(b) is refused:** a column grant on `assessment_sessions` to every authenticated user is wider than one screen needs.
- **(c) is refused:** it contradicts Daisy's §1 for staff, and the column is cheap and safe.
- **Required:**
  - **ARC-C103 restated red first** with the new column: a certifying in-force sitting → `true`, a non-certifying one → `false`.
  - **The L-134 case stays:** an overridden in-force sitting reads «Tidak dapat dihitung» and shows **no verdict word** (neither «Lulus» nor «Belum lulus»). The page test asserts it.
  - The terminal verification's exact result shape gains the column.
  - **The new sha comes to me in the hour.** I'll redraft the AFTER (`berlaku_murid_kelas`'s result gains `bersertifikasi boolean`).
- **Daisy's gate question** (the format of the gate case) is hers to answer. It's words only, and doesn't affect this contract.

## Fix 2 built (319 sha256 `ebdc2adccba6acb8def82088fd86d77eabd8528b3f51443aa645da4d792ee528`, ar79/ar-c 9c28b0d6): the contract MET; one new condition, C-RW1 (2026-12-01 ~03:25Z)
- **I recomputed 319's sha256 at 9c28b0d6:** `ebdc2adc…`. It matches.
  - **AFTER redraft:** `berlaku_murid_kelas`'s result is now `TABLE(assessment_assignment_id uuid, mode assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean, bersertifikasi boolean)`.
  - Everything else in the 01:35Z redraft is unchanged.
- **ARC-C103 (red first, 95149f3b):** certifying and non-certifying cases are both covered, the exact shape is asserted, and the overridden case reads attempt 1 as `false`. **MET.**
  - **ARC-C102's plant restated (653e340f):** the plant now carries the new shape. **Accepted, and well caught:** with the old shape the plant silently planted nothing.
- **The two pins restated (Z-K01-02, M3-K01): accepted as restatements.** They follow Daisy's new words: the verdict word comes from the family, and the gate is a reason line.
- **C-RW1 (required): «Tidak dapat dihitung» must come from L-134's signal, not from a missing row.**
  - **The problem:** `pengajar.ts:1008` marks an in-force sitting `tidakDihitung` whenever it **has no `learner.result` row**. The 9c28b0d6 page fix then draws «Tidak dapat dihitung» whenever every in-force sitting lacks a row.
  - **But a missing row has more than one cause.** `learner.result` reads **official** results. A FINALIZED sitting whose evidence isn't official (PREVIEW, PUBLIC_DEMO or SYNTHETIC channels; INV-20) also has no row, **with no integrity review at all.**
  - Labelling it «Tidak dapat dihitung» would state L-134's outcome where none happened. That's a false statement to the teacher, and the inference L-134 was written to avoid.
  - **Required:**
    - the label comes from **the database's own L-134 signal** for that sitting: `dihitung = false` from the L-134-aware reads (`daftar_pengerjaan`, `pengerjaan_saya`), which the learner record already reads (AR-B L-134 T3);
    - an in-force sitting with no row **and** no L-134 signal is drawn as what it is (the existing no-official-evidence wording, Daisy's), never as «Tidak dapat dihitung»;
    - the no-evidence card's exception (`hanyaTakTerhitung`) keys on the same L-134 signal;
    - **red first:** an in-force sitting on a non-official channel with no override must **not** read «Tidak dapat dihitung», and the overridden case still must.
  - **No migration is needed:** the signal is already readable to the teacher.
  - *Could reasonably have been anticipated:* yes. AR-B's L-134 work deliberately made «not countable» come only from the database (`tidakDapatDihitung`), and this read re-derived it from absence.

## Daisy's question: «Tujuan yang belum tercapai» from an overridden sitting. Ruled: the latest COUNTED sitting, which is already true by construction (2026-12-01 ~03:40Z)
- **What I checked:**
  - `tujuan_belum_tercapai` (20270123130000) reads only `scoped_official_results` and `scoped_official_sessions`;
  - `scoped_official_sessions` is built on `official_sessions`;
  - `official_sessions` is `where effective_evidence_class(s.id) = 'OFFICIAL'` (20260912194513:111–118).
  - **An overridden sitting has a reduced effective class,** because overrides only reduce (the trigger). So it **never feeds this list.**
  - The list already comes from the most recent **counted** sitting, per objective.
  - **Daisy's premise doesn't hold at the database level, and her recommendation is what the code already does.**
- **Ruled: Daisy's option.** An excluded sitting feeds no derived view. The alternative (show nothing) is refused: it would hide a valid, counted result for no reason.
- **The L-134 constraints:**
  - **Naming «the latest counted sitting» is permitted.** It reveals only that a later sitting isn't counted, and the same page already says «Tidak dapat dihitung» for it. No reason, reviewer or review is named.
  - **A caution on naming it:** the list is built **per objective** (each objective's most recent attempt that recorded it), so one list can draw on more than one sitting.
    - If Daisy's words name a single «Kesempatan ke-{n}», they need the source sitting for each row.
    - That would mean `tujuan_belum_tercapai` returns each row's source `session_id`: ids only, same authorisation, a shape change with its grants restated, red first.
    - **Otherwise, use a phrase with no ordinal** (e.g. «dari hasil yang dapat dihitung terakhir»).
    - Daisy chooses; I accept either.
- **Required, red first, whichever wording:** a test pinning that an overridden latest sitting contributes no objective to the list, while an earlier counted sitting's objectives still appear. It pins the property, not the wording.

## C-RW1 MET (red 2c2a9f00, fix ebb42649; ar79/ar-c at 86e1aa8d, now dae070be); R2-B pinned; the restatements accepted (2026-12-01 ~04:00Z)
- **The scope:** no change under `supabase/`, `src/app/api`, `src/proxy.ts` or `.github`. **319 is still `ebdc2adc…`**, recomputed at dae070be.
- **C-RW1, MET:**
  - «Tidak dapat dihitung» now comes **only** from the database's L-134 signal. `catatanMurid` collects `daftar_pengerjaan`'s `sesi_id` where `tidakDapatDihitung(row)` holds, and `kelompokHasil` uses that set (`pengajar.ts`).
  - No row and no signal reads Daisy's «Tidak ada hasil resmi untuk kesempatan ini.», with no cause, figure or verdict word.
  - `hanyaTakTerhitung` keys on the same signal.
  - **Red first, through the running app:** a PREVIEW in-force sitting with no override failed on 9ec74b7c with exactly the defect («… · Tidak dapat dihitung») and passes on 86e1aa8d. The overridden case still reads «Tidak dapat dihitung».
  - ~~**A noted limit, accepted:** `daftar_pengerjaan` gives each learner's latest sitting per assignment, so the signal set names only that sitting. An **earlier** overridden attempt reads «Tidak ada hasil resmi», which under-claims but is still true. Never the reverse.~~ *(Withdrawn at ~09:55Z: the independent review found the same limit hits the **in-force** sitting when a retake is open. See C-B2.)*
- **R2-B (ARC-C211):** an overridden attempt 2 contributes no objective (2 → 2), and the planted «counted» attempt 2 changes the result (→ 0), so the test can see the difference. The test's seeding correction (attempt 1 below the mark) is accepted. **MET.**
- **Daisy's answers:**
  - the unknown kind shows the figure only;
  - the «Minta membaca lagi» list reads `bersertifikasi` through `berlaku_murid_kelas`, with **no new grant**.
  - Accepted.
- **The restatements are accepted** (D2R-H08, C06, C08, LAPORAN-MURID-01, M3-K01, D78-E01, UX1-S3-KATA-01). I spot-checked the D2R and LAPORAN diffs:
  - **the amber below-target is still asserted** (`li[data-bawah] .pin-lk-nilai`, colour `--status-attention`);
  - the word comes first at the count's weight, per Daisy.
  - **I did not read the other restatements line by line.** I accept them on the builder's statement that the checks are the same, with Daisy's words.
- **Evidence (the builder's):** on 9ec74b7c, static 1051/3 and sweep 1414/3, with the three fixed in this push; app 236/1 (F22-K06, now a T-row per Bob). A full run on 86e1aa8d follows the recapture.

## T-F22-K06 MET; B5C-MURID-K01 accepted; row 4 pre-build Q1 and Q2 ruled (2026-12-01 ~04:40Z)
- **T-F22-K06 (b1ecfe60 red, 764e9ef9 fix): MET.**
  - The cause: a targeted run picked `fable22` without `fable05t1`.
  - The fix: `selftest/suite-db.ts` `pilihSuiteDb` runs a suite's declared `needs` first, in file order, and **a full run is unchanged.**
  - No test was skipped or narrowed, and `selftest/run.ts` is not a guarded path. F22-K06 passes targeted (21/0).
  - The builder's full run on 36b1935d: static 1057/0, sweep 1420/0, app 236/1 (F22-K06, now fixed).
- **B5C-MURID-K01 accepts either lead** (`tujuan_arti` or `tujuan_arti_dihitung`, ARC-C212): **accepted as a restatement.** It follows Daisy's choice from my R2-B ruling.
- **Row 4, Q1 (L-63, «diakhiri oleh guru Anda pada {waktu}»): ruled (a), with a named column and a hard limit.**
  - **The column is `assessment_sessions.closure_at`.** It is written with `closure_kind = 'TEACHER_SCORED'` (20270114100000:619), and its shape constraint (:136–140) requires it for every closure.
    - `finalized_at` is the scoring time, so (b) is refused: «diakhiri pada» must state the end time, not an approximation.
  - **`pengerjaan_saya`'s jsonb gains `berakhir_pada` = `closure_at`,** for the learner's **own** sitting under its existing authorisation.
  - **Never `closure_by_person_id` and never `closure_reason`.** The 20270114100000 comment (:118–119) says a learner is told *how* a sitting ended, never *why*, and no client role holds any closure column. A static check asserts the function's body selects neither, with a plant.
  - **Where:** a new migration (320). 319 is done.
    - **`pengerjaan_saya` was last restated in 317,** where it asks `sesi_disisihkan_bagi_saya` (L-134 F2).
    - **Its body comes from `pg_get_functiondef` at the base head** (the standing rule from 319's F38-W07).
    - 320's terminal block re-asserts that it **still asks `sesi_disisihkan_bagi_saya`**, keeps its authenticated grant, and keeps the ADR-0021 revoke.
  - **Red first:** a teacher-scored sitting shows its `closure_at`, and the jsonb carries no closer and no reason.
  - The new sha comes to me the hour it exists, for step 0 and BEFORE.
- **Row 4, Q2 (the schedule's close and «untimed», for §6 and §9): walk the readers and propose, with evidence.** I won't guess a source either.
  - **Prefer an existing read** that the learner (start page) or the teacher (sitting row) is already authorised for: the assignment's window and `pengerjaan_tenggat_efektif`.
  - Name the function and line for each value. A new field or read comes to me before it's built.
- **The page-only parts:** accepted as listed.
  - The `sisa_lima` warning is pinned against the C9 skip on a held sitting.
  - The «WIB» sweep uses `tanggal.ts`'s zone map.

## Migration 320 (first sha `8dc5b022…`, local) and Q2: ruled (2026-12-01 ~04:55Z)
- **320 as described meets Q1:**
  - `pengerjaan_saya`'s body comes from `pg_get_functiondef` at the base head, still asking `sesi_disisihkan_bagi_saya`, with one added line, `'berakhir_pada', s.closure_at`;
  - revoke public, anon and authenticated, then grant authenticated;
  - the terminal block asserts (i) the helper, (ii) the new key, **(iii) neither `closure_by_person_id` nor `closure_reason` named (word-bounded)**, and (iv) the grants.
  - **On `select * into s`:** it loads every column, as before. That's acceptable, because only named keys leave the function and (iii) forbids naming the two.
  - The red-then-green proof on the database is still pending (after 04:52Z).
- **Q2.1, the schedule's close: ACCEPTED, `closes_at`. But the source must be stated correctly.**
  - **A learner cannot read `assessment_assignments` directly.** Its RLS SELECT policy admits only CAN_DRAFT or CAN_ASSIGN_LEARNING holders (20260920090000, header). A column grant without a matching row policy returns nothing.
  - The learner's start page already receives `closes_at` **through an authorised definer read** (`engine.openAssessments` and the learner's assignment reads, e.g. the 20270124100000 read returning `opens_at, closes_at`).
  - **Use that existing read. Don't add a direct table select.** «Still open» = `now() < closes_at`, evaluated on the server.
  - The sitting's effective deadline (`pengerjaan_tenggat_efektif`) stays the source for «Sisa waktu», as the builder says. The two are not interchangeable.
- **Q2.2, «untimed»: the new field is ACCEPTED.** `daftar_pengerjaan` gains `berbatas_waktu boolean = (s.authoritative_deadline is not null)`.
  - **It is safe:** a fact about the teacher's own class's sitting, with no value or reason, under the same authorisation.
  - **It fixes a real defect:** today `tenggat` falls back to the assignment's `closes_at`, so an untimed sitting looks timed and gets «Tambah waktu» (L-119).
  - **The page-side alternative is refused:** inferring the fact from two values happening to match is a second rule.
  - **Where:** amend 320 in place, since it's unpushed.
    - **`daftar_pengerjaan` was last restated in 317 and asks `sesi_disisihkan_bagi_saya` (L-134 F1).**
    - Its body comes from `pg_get_functiondef` at the base head. Drop and create for the shape change, with the grants restated.
    - The terminal block re-asserts the helper, the grant and the ADR-0021 revoke.
  - **Red first:** an untimed sitting (no `authoritative_deadline`) offers no «Tambah waktu» and shows «Tanpa batas waktu · jadwal ditutup …»; a timed one still offers it.
- **The new 320 sha comes to me the hour it exists.** I'll draft the step 0 and BEFORE/AFTER then: `pengerjaan_saya`'s grants and helper check (no shape change), and `daftar_pengerjaan`'s shape change, grants and helper check. It writes no data.

## 320 amended (sha256 `3451e12cc937d6045b9a7d8c3c0723325fbdde40c5f901dee4bd0399ae3caa14`, local cffcb960, not yet run on a database): rulings and the staging draft (2026-12-01 ~05:05Z)
- **Q2.2 is built as ruled:**
  - `daftar_pengerjaan` ends in `berbatas_waktu boolean` (null when there is no sitting);
  - the body is the 317 restatement, still asking the helper;
  - drop and create, with the DO block asserting the helper, the shape and the grants.
- **One condition on the grants:** the restated grants must **equal the grants on main before 320.** The builder writes «authenticated and service_role». If `service_role` was **not** granted on main, it must not be added here. The AFTER below compares them.
  - Also check dependants before the drop, as the builder plans, and diff the `pg_get_functiondef` body against the 317 text.
- **A1-K02's restatement: accepted.** The timed fixture now states `berbatas_waktu: true`, and an untimed case expecting `["akhiri"]` is added. It's the same check, plus one case.
- **NEW, `zona` on `pengerjaan_saya`: ACCEPTED.**
  - It is the **learner's own sitting's school's** time zone (`institutions.zona_waktu`), through the read that already checks ownership.
  - It's a display setting, not a person, reason or other learner's data. It's needed for L-121 («{waktu}» on the school's clock), with no other authorised route to the school on the result page.
  - Red first with WITA → `Asia/Makassar` (ARC-C403).
- **A2B-K18 (sweep 1420/1 on 74cf1858):** the builder attributes it to an overlap with their own A2B run (a maintenance window already open). **Re-run it alone and report the result.** It is not accepted until it's re-run.
- **The step 0 / BEFORE / AFTER for 320, at 3451e12c.** It writes no data: DDL and grants only.

```sql
-- 320, BEFORE and AFTER (read-only catalogue)
select p.proname,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('service_role', p.oid, 'execute') as service_exec,
       pg_get_function_result(p.oid) as result_cols,
       p.prosrc like '%sesi_disisihkan_bagi_saya%' as asks_l134,
       p.prosrc like '%closure_at%' as reads_closure_at,
       p.prosrc ~ '\mclosure_(by_person_id|reason)\M' as names_closer_or_reason
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace and p.proname in ('pengerjaan_saya','daftar_pengerjaan')
 order by 1;
```

- **Expected BEFORE:**
  - both functions: auth `t`, anon `f`, `asks_l134` **t**, `names_closer_or_reason` **f**;
  - `pengerjaan_saya`: `reads_closure_at` f;
  - `daftar_pengerjaan`: its result does not end in `berbatas_waktu`;
  - record `service_exec` for both.
- **Expected AFTER:**
  - both: auth `t`, anon `f`, `asks_l134` **t**, `names_closer_or_reason` **f**;
  - **`service_exec` equal to the BEFORE value for each;**
  - `pengerjaan_saya`: `reads_closure_at` **t**, with the result unchanged (jsonb);
  - `daftar_pengerjaan`: the result **ends in `berbatas_waktu boolean`**.
- **The sha is verified against the pushed file.** The DB red/green proof is still to come from the builder.

## 320 MET (pushed at 5859c2aa; sha256 `3451e12c…`, recomputed); Q2.1 MET; PENUGASAN-A01 and A2B-K18 accepted (2026-12-01 ~05:20Z)
- **I recomputed 320's sha at 5859c2aa: `3451e12c…`.** It matches. The staging draft of ~05:05Z stands.
- **The database proof (the builder's):**
  - red on the old schema (05:04:26Z): C401 has no `berakhir_pada`, C403 zona is NULL, C405 `berbatas_waktu` is NULL;
  - **no dependants of `daftar_pengerjaan`** in `pg_depend` or `pg_rewrite`, and **the base `pg_get_functiondef` is identical to the 317 body amended**;
  - green after a reset (05:05:34Z), 9 of 0, with the DO block's assertions passing.
- **The grants, against main:**
  - main's last explicit grant on `daftar_pengerjaan` is `revoke all … from public, anon, authenticated; grant … to authenticated` (20270124100000:850–851), plus 317's PUBLIC revoke;
  - 320 grants `authenticated, service_role`.
  - **`service_role` usually holds EXECUTE on public functions already, through the project's default privileges,** so the explicit grant should change nothing. **The staging AFTER settles it:** `service_exec` must equal the BEFORE value. If BEFORE is `f`, that is a widening, and it needs my review before the merge.
- **Q2.1 (ARC-C407, red b86dda94, fix ad260442): MET.**
  - `closes_at` comes from `assessment_orientation`, the definer read gated by `may_start_assessment`, with **no direct select**, pinned by the test.
  - It is shown only while `now < closes_at`, with the instant read once on the server.
  - The not-counted line comes first.
- **PENUGASAN-A01's fixture restatement: accepted.**
  - **The root cause is traced to data:** `qac_reset()` withdraws every active canonical grant, and T-F22-K06's `needs` now loads fable05t1 in targeted runs, so a shared lesson is no longer offered.
  - The fixture now creates the ACTIVE grant it assumes (setup only, written as its other setup rows are), and every check is unchanged.
  - Not scoping `qac_reset` is right, because QAC tests need the withdrawn state.
  - **It's an honest consequence of the builder's own T-F22-K06, found and stated.**
- **A2B-K18:** PASS alone on a fresh database (04:53:56Z). **Accepted:** the overlap explanation is now shown by the re-run.
- **`zona` on `pengerjaan_saya`** was answered at ~05:05Z: accepted.
- **Evidence:** r7 on 74cf1858 had static 1058/0, sweep 1420/1 (A2B-K18, re-run green) and app 248/1 (PENUGASAN-A01, fixed). The builder's full run r8 on 5859c2aa is pending.

## Q2.2 finding (the start copies `closes_at` into `authoritative_deadline`): ruled (a), keep «timed» = has its own deadline (2026-12-01 ~05:35Z)
- **The builder's trace:**
  - `start_learning_session` sets `authoritative_deadline` from the assignment's `closes_at` (20270121220000:260);
  - PINTAR has no per-assessment duration (D4), and an Uji Cepat's minutes **are** its `closes_at`.
  - So `berbatas_waktu` is true whenever the assignment has a close, and «untimed with a schedule close» exists only on legacy or window-timed (A2A-C708) sittings.
  - The server's `tenggat` already is the earlier of the two; only a teacher's extension moves it later; and the player draws the server's value (ARC-C408).
- **Ruled (a): `berbatas_waktu = authoritative_deadline is not null`, unchanged. 320 stays at `3451e12c…`.**
  - **Why:** «Tambah waktu» is an audited, per-learner accommodation that moves **that learner's deadline**. A sitting with a deadline, including one equal to the window's close, can meaningfully receive it. A sitting with no deadline can't. **That's the L-119 defect, and (a) fixes exactly that.**
  - **(b) is refused, as mine to grant.** Redefining «timed» as «differs from the schedule's close» would **remove the extra-time accommodation from every plain windowed Uji Penguasaan.** That is a product and policy change about who may be given more time, not a fix of L-119.
    - If Daisy or the owner wants it, it goes to them, and to me as a rule change in its own row.
  - **Daisy's «show the earlier of a timer and a schedule close»** is already met on the server: `tenggat` is the earlier one, pinned by ARC-C408.
- **The interim guard (ARC-C406):** `atur.tanpa_batas` is never drawn without a close to name. **Accepted.**
- **The staging grants are settled locally:** `service_role=X` comes from postgres's default privileges at create (the ACL shows it on `pengerjaan_saya` too). So the explicit grant is a no-op. The staging AFTER still compares against the BEFORE, as the authority.
- **UX1-TUR-ORANG-01** (a migration-count baseline from 319 to 320, «not a tour RPC»): accepted as a restatement, the same kind as UX1-BRAND-02.
- **Daisy's row 4 word fixes** (red, then green): hers to judge. On the code side, a held sitting's clock showing the held state is consistent with the C9 hold rule.

## r8 on 5859c2aa (the builder's full local run, read 05:34:20Z): noted
- lint 0 errors (19 warnings, none new); tsc OK.
- static 1061/1 and sweep 1427/1. **The one failure in both is UX1-TUR-ORANG-01,** whose baseline restatement (7c55133b) I accepted. It is on the later head.
- **app 249/0:** PENUGASAN-A01 and F22-K06 both pass in the full app phase. C1W-J02 alone: PASS.
- **r9 on aeba1e2a** (ARC-C401..C409 in its lists) is pending. Daisy's captures follow it.

## Row 4: MET on the contract (r9 green on aeba1e2a; head 9d66d3e3, docs only on top) (2026-12-01 ~06:10Z)
- **The shas at 9d66d3e3, recomputed:** 319 is `ebdc2adc…` and 320 is `3451e12c…`, both unchanged. The top commit touches `ARC-BUILD.md` only.
- **The builder's r9 (read 06:02:27Z):** lint 0 errors (19 warnings, none new), tsc OK, **static 1064/0, sweep 1430/0** (ARC-C401..C409), **app 249/0**, C1W-J02 PASS.
- **What I reviewed and hold MET:**
  - **320:** `closure_at` only, never the closer or the reason; `zona` from the learner's own school; `berbatas_waktu`; L-134 kept; grants asserted.
  - **Q2.1:** `closes_at` through `assessment_orientation`, never a direct select.
  - **Q2.2:** ruled (a).
- **What I did not read line by line,** and accept on the builder's account and ARC-C40x:
  - `format.durasi`;
  - the school-zone sweep;
  - `sisa_jadwal`;
  - `sisa_lima` (pinned against the C9 hold skip);
  - the button style.
  - The words and captures are Daisy's.
- **Row 4 closes on Daisy's PASS on the captures.** required at the freeze: ci and the journeys green from the API.

## 320 amended for L-163 (sha256 `501dce5a829751fc91451e46fa713c789f84b5cf4f192d3eee1e708880dda6ff` at 6059a20c, recomputed); the held-sitting fact confirmed (2026-12-01 ~07:25Z)
- **The one change in 320,** in `daftar_pengerjaan`'s `izin_belum_dipakai`: `coalesce(s.status not in ('CREATED','IN_PROGRESS','PAUSED'), true) and exists (…approved and unused…)`.
  - **An open sitting (held included) now reads its own state,** not «Belum mengerjakan».
  - With no sitting (`s` null), `coalesce` gives true, so the A1 «belum» rule is unchanged.
  - The DO block asserts the precedence. The grants, the L-134 helper assertion and `pengerjaan_saya` are unchanged.
- **Red first:** ARC-C411 was `OPEN:true` at 72e9dcf2 and is `OPEN:false` after the fix. The control gives `ENDED_NOT_COUNTED:true`. C401, C403 and C405 are still green. **MET.**
- **The other readers of the same rule** (`percobaan_saya`, `percobaan_tandai`): **I accept the builder's trace** without re-reading each caller.
  - `percobaan_saya`'s five callers ask it only once the latest sitting has ended, so an open sitting already wins.
  - `percobaan_tandai` is the writer, not a display.
- **Staging:** the 320 BEFORE/AFTER of ~05:05Z still applies, because there is no new shape or grant. Only the sha changes, to `501dce5a…`.
- **Bob's question, confirmed against the LATEST definition of `pengerjaan_gerbang`** (20270121220000:114–149, not the first one in 20270114100000):
  - `if p_untuk <> 'VIEW' and public.pengerjaan_ditahan(s) then perform public.pengerjaan_tolak('SITTING_FROZEN')` at **:139**.
  - So **a held sitting refuses an answer, a hand-in and the learner's own pause or resume (PR170 SITTING_FROZEN), and only an item view is allowed.**
  - **The player locking every control on a held sitting, Simpan & Jeda included, matches the server.** The item may still be shown read-only.
- **Row 4's page changes (R4-A..D: `ditutup_sisa` replaces `ditutup_pukul`, and the held-state lock)** are page only. They're consistent with the above, and the words are Daisy's.

## r12 green at 76ddcb50; PEMAIN-K01 regression and the L-163 page half accepted (2026-12-01 ~08:35Z)
- **Checked at 76ddcb50:** 319 `ebdc2adc…` and 320 `501dce5a…`, both unchanged. **No change under `supabase/`, `src/app/api`, `src/proxy.ts` or the gated paths since 6059a20c.** Head 72402feb is docs only.
- **The builder's r12 (read 08:19:03Z):** lint 0 errors, tsc, **static 1066/0, sweep 1433/0** (ARC-C401..C412), **app 249/0**, C1W-J02 PASS.
- **PEMAIN-K01, the builder's own regression from 0ced9add, found by r11 and fixed in 96259b80:**
  - PEMAIN-K01's form is kept, with the held lock added beside it;
  - ARC-C410 is re-expressed at the same strength, and a plant is caught.
  - **Accepted.** The pin was not weakened to make the change fit, which is the right way round.
- **The L-163 page half (red ARC-C412 ba0fcfb8, fix 76ddcb50):**
  - the corrected flag exposed a **pre-existing** grouping fault on main: `pisahSiapa` put an open granted retake under «Sudah mengumpulkan»;
  - `kelompokA1` now lets the latest sitting decide (open or held → «sedang» / «Ditahan»; granted and unused → «belum»; otherwise the lists' state);
  - it reads only `daftar_pengerjaan`'s `keadaan`, `status` and `izin_belum_dipakai`, with no new read.
  - **MET on code.** The word is Daisy's.

## Row 3 (C-2), `posisi()`: design ruled (2026-12-01 ~08:55Z)
- **The builder's three defects are real:**
  - (a) an ended sitting shows «Lanjutkan»;
  - (b) a waiting approved retake sits beside «Tidak ada lagi yang menunggu»;
  - (c) an open retake reads as a first attempt.
  - The proposed first-match order is approved, **with the two answers and one addition below.**
- **Q1: yes. The open set `status in ('CREATED','IN_PROGRESS','PAUSED')` is the single rule for «berjalan».**
  - It is the database's own definition of open: it's used ~100 times across the migrations, including `pengerjaan_gerbang`'s claim («only to an open sitting»), `daftar_pengerjaan`'s L-163 precedence, `ulang_berjalan` and `pengajar.ts:1156`.
  - `≠ FINALIZED` is wrong because it counts TERMINATED and EXPIRED as running. That is defect (a).
  - **The result page's `post_session ≠ post_in_force && post_status ≠ FINALIZED` should be restated to the same open set,** so that one rule serves every page. Red first if it changes any case.
  - **A held sitting is still open** (its status is unchanged by the hold), so it reads «berjalan», and the player shows the held state, consistent with SITTING_FROZEN.
- **The addition, SUBMITTED, must be handled. It is neither open nor in force.**
  - A sitting handed in but not yet FINALIZED (`'SUBMITTED'`, which the database itself reads as HANDED_IN, e.g. 20270121250000:50) has no `post_in_force` yet.
  - As proposed, it would fall to rule 4 and read as ready to start again. That's untrue, and the start would refuse it.
  - **Add before rule 4:** latest POST `SUBMITTED` → «sudah dikumpulkan, hasil sedang disiapkan» (Daisy's words). Not berjalan, and no start offered.
  - Red first.
- **Q2: rule 4 (a first attempt ended not counted or expired, nothing in force) reads «ready» only if the learner may actually start.**
  - Whether a learner may start again is the database's decision, not the app's: `may_start_assessment`, through attempt counts, the window and approvals. The app must not guess it.
  - **Use the existing authorised read that already asks that predicate:** ~~the assignment's presence in `engine.openAssessments` /~~ `assessment_orientation` (gated by `may_start_assessment`). If it is offered, then «ready»; otherwise the ended state, in Daisy's words, with no «Mulai». *(Struck at ~09:15Z: `my_open_assessments` returns only `learning_assignment_id is null` (20260920090000:15), so a chapter's Uji Penguasaan is never in it. The source is `assessment_orientation` alone, as accepted at ~09:10Z.)*
  - So rule 4 makes no new rule. ~~and no new read beyond the one the home already has~~ It makes one existing read, `assessment_orientation`, only in that state.
- **`percobaan_saya` asked only after the latest POST sitting has ended:** accepted. It's the learner's own read, one per chapter, as its five callers do.
- **Red first for each:** (a), (b), (c), SUBMITTED, and rule 4 both ways (offered and not offered).

## Row 3: which EXPIRED sittings produce no result? (Daisy via the builder): answered (2026-12-01 ~09:10Z)
- **What I read** (the latest definitions):
  - `EXPIRED` is set in **one place only**, `pengerjaan_putus_tenggat` (20270114100000:343), always with `closure_kind` **DEADLINE or WINDOW_CLOSED**;
  - a held sitting is never expired while held (:332);
  - with `p_nilai = true`, the same function scores an EXPIRED-by-deadline sitting **once the late-sync grace has passed**, by calling `finalize_session` (:353–368).
  - **The scheduled closer runs every 5 minutes** (`pintar-pengerjaan-tutup-terjadwal`, 20270114110000:90) and calls it with `true` (20270114110000:63, 20270119150000:59). So do the learner's own entry paths (`…:87`, `…:114`).
  - If scoring raises, it **warns and stays EXPIRED, and the next run retries**, because the condition is re-checked (`not exists` a result).
- **Q1: yes. Every EXPIRED sitting of the current design is scored eventually.** «Waiting to be scored» is true, and Daisy's rule stands:
  - SUBMITTED and EXPIRED → «result being prepared», with no button;
  - EXPIRED takes its own heading.
  - **Rule 5's «ended» is only for TERMINATED or ended not counted or administratively, and only when not on offer.**
  - **Two edge cases, neither a design path:**
    - (i) **a scoring fault that keeps failing.** That's an operational defect the closer's warning surfaces, not a «no result» outcome, so the screen stays «being prepared». That's still the truth: a result is owed.
    - (ii) **a legacy EXPIRED row from before 20270114100000, with a null `closure_kind`.** The closer's condition skips it.
    - **The staging step 0 for AR-C gains one read-only count:** `select count(*) from assessment_sessions s where s.status = 'EXPIRED' and s.closure_kind is null and not exists (select 1 from assessment_results r where r.session_id = s.id)`.
    - **If it is 0,** the case doesn't exist and nothing more is needed. **If it isn't 0,** it comes to me before the merge.
- **Q2: agreed. A sitting past its deadline but not yet closed stays «berjalan» (Lanjutkan).**
  - The window is at most the closer's 5 minutes.
  - Opening the sitting runs the learner's entry path, which calls `pengerjaan_putus_tenggat(…, true)` and closes it on the spot. So «Lanjutkan» leads to the player's true «time is up», never to answering past the deadline.
  - `posisi` has no deadline to read, and doesn't need one.
- **Rule 5's source:** reading `assessment_orientation` (gated by `may_start_assessment`) **only for that state** is accepted. It's the learner's own read, the same predicate as the start, and no new rule.

## Row 4 closed (my MET plus Daisy's PASS, 021eaad0); row 3 built to the rulings, MET on code (ar79/ar-c 539791f2) (2026-12-01 ~09:35Z)
- **Checked at 539791f2:** 319 `ebdc2adc…` and 320 `501dce5a…`, both unchanged. **No change under `supabase/`, `src/app/api`, `src/proxy.ts` or the gated paths since 76ddcb50.** Row 3 is page only.
- **Row 4: CLOSED.**
  - The builder's r14 on 4ccffe51: static 1064/0, sweep 1431/0, app 230/0, C1W-J02 PASS.
  - **22 mail-sink tests were skipped in r14,** because the sink was down after a container recycle. **They re-ran 22/0 with the stack as ci starts it** (Mailpit, SMTP 54325). That's recorded, not waived. r13 is void.
  - required at the freeze: the full app suite **with the mail sink up** in ci, so that no skip is counted as a pass.
- **Row 3 (red first in four pairs: fb36fb90→7e7e0496, 486b4df0→cd417312, eec8efca→55c26aa0, 508bc3ac→4737f225): MET on code,** per the builder's description against my rulings:
  - `posisi` runs in the ruled order;
  - SUBMITTED and EXPIRED read as «being prepared» (EXPIRED with its own heading), with no start;
  - «ended» appears only when the sitting has no result and isn't on offer, read from `assessment_orientation` in that state only (`perluCekTawaran`);
  - **one running rule, `sesiTerbuka`,** used on the home, the chapter panel, «Apa berikutnya» and the result page.
  - **A maintenance refusal counts as on offer:** accepted. It's true (the assessment exists for the learner), and the start page explains the refusal. The home never says «ended» about something that will open again.
  - **ARC-C201's `ulangBerjalan` pin is restated to `sesiTerbuka`,** at the same strength, per my ruling. Accepted.
- **Still to come:** the full run on 539791f2, the captures (Daisy), and the builder's row 3 contract read.

## The independent review of AR-C (a sub-agent, read-only, under the owner's 4dc55930 permission): two conditions after my verification (2026-12-01 ~09:55Z)
- **Method:** a fresh agent, not given my reasoning, reviewed `origin/main...origin/ar79/ar-c`. It compared each restated function with its **latest** prior definition.
  - **Every finding below I verified in the code myself.** Nothing is recorded on the agent's word.
  - Its clean areas are noted as its result, not my re-verification:
    - no authorisation holes in the grants;
    - no closer or reason disclosed;
    - no regression in the restated bodies;
    - no open sitting's id passed into a result read.
- **C-B1 (required): `berlaku_murid_kelas` lacks the exclusions every other teacher read applies.**
  - **What I verified:** its `return query` (319, 160000:197–208) reads **raw `assessment_sessions`**, filtered only by learner, school, class and FINALIZED.
  - **What the others do:**
    - `daftar_pengerjaan` refuses a professional-learning release (`release_is_professional`, 170000:80);
    - `tujuan_belum_tercapai` reads `scoped_official_sessions` (metric boundary, `row_in_learning_context`, withdrawn assignments excluded; 20270113150000:121–135).
  - **The effect:** a holder of a role over the class can learn the sitting ids, ordinals, in-force mark and `bersertifikasi` of an educator's professional-learning sittings, which the other reads deliberately hide. No scores leak.
  - **It's Medium:** a boundary the rest of the system keeps, broken by one read.
  - **Required:**
    - apply the same professional-release exclusion as `daftar_pengerjaan` (and `row_in_learning_context`) in the `where`;
    - red first, with an educator's professional-learning sitting in the class → not listed;
    - amend 319 in place (unmerged), and send the new sha.
  - *Could reasonably have been anticipated:* yes, by me. I ruled the gate «copied from `tujuan_belum_tercapai`», and didn't check that the **source rows** matched as well.
- **C-B2 (required): «Tidak dapat dihitung» must come from each sitting's own L-134 signal.**
  - **What I verified:** `pengajar.ts:1093–1096` fills `takTerhitung` only from `daftar_pengerjaan`'s one row per assignment, which is the **latest begun** sitting.
  - **The scenario:** attempt 1 is finalised, then overridden, so it is still the sitting in force. Then a retake opens. `daftar_pengerjaan` names the retake, so attempt 1 isn't in the set, and the in-force row reads «Tanpa hasil resmi». `hanyaTakTerhitung` is false, so the missing-evidence card shows as well.
  - **That's an under-claim, but a misleading one:** «no evidence yet» about a sitting that was set aside.
  - **Required:**
    - `berlaku_murid_kelas` returns **`dapat_dihitung boolean` per listed sitting = `not sesi_disisihkan_bagi_saya(s.id)`**: the L-134 helper, asked per sitting, under the same gate. That makes it the sixth L-134-aware teacher read, which meets L-134's bar (not countable, no reason).
    - `kelompokHasil` takes «Tidak dapat dihitung» from that field, for the in-force row and earlier attempts alike. `daftar_pengerjaan`'s set is no longer needed for the label.
    - The terminal verification adds `berlaku_murid_kelas` to the functions that must ask `sesi_disisihkan_bagi_saya`.
    - **Red first:** the scenario above (in force overridden, retake open) reads «Tidak dapat dihitung» with no missing-evidence card; an earlier overridden attempt does too; a non-official sitting still reads «Tanpa hasil resmi».
    - Amend 319 in the same edit as C-B1.
- **Not conditions:**
  - **The pre-commit hook linting the on-disk copy:** already accepted at row 0 as a stated limit (ci decides), and it stays accepted.
  - **`--diff-filter=ACMR` → `ACMRT`:** a type change (a symlink replaced by a `.ts` file) skips eslint. Optional and cheap; the builder's call.
  - **320's header** says «the one column added» but also carries L-163. A comment fix only.
- **Staging:** 319's AFTER gains `berlaku_murid_kelas`'s new column and its L-134 call once the new sha arrives.

## C-B1 and C-B2: MET (ar79/ar-c 0bbf936a; red 058a9e93 and a28e72b9); ARC-C102's plant restatement accepted (2026-12-01 ~10:20Z)
- **The shas, recomputed at 0bbf936a:**
  - 319: `e4543431c00e436d29d1529a7f8cfb490b227ff6e810ccc559927c3906b7fc4b`. It matches the builder's report.
  - 320: `a72b4c3de19de2eefa6bee3f84af12239960db40d6d9cc693814d750abafd956`. It matches. **The diff from `501dce5a…` (539791f2) is two comment lines in the header**, naming L-163. The body is unchanged, so my 320 MET stands. The header nit is closed.
- **The scope since 539791f2:** six files: 319, 320's header, `src/lib/pengajar.ts`, `selftest/arc-c1.test.ts`, `selftest/arc-c2.test.ts` and `selftest/manifest.json`. **No change under `src/app/api`, `src/proxy.ts`, `.github` or the gated paths.**
- **C-B1, MET.** `berlaku_murid_kelas`'s `where` (319) now adds:
  - `not exists (… learning_assignments la … release_is_professional(la.plp_release_id))`. That is the same test `daftar_pengerjaan` applies (170000:82), on the same column;
  - `row_in_learning_context(s.plp_release_id)`. I read its latest definition (20261118100000:949). Academic is true. Professional development is admitted only under a person binding or a ruled audience's node binding, and neither is set in this read, so it **fails closed**. A missing release or course is false too.
  - Both helpers are SECDEF with search_path pinned, called from the owner's context, so there is no grant change.
  - **The DO** asserts both calls in `prosrc`. **ARC-C104** executes the read as the class's teacher with the sitting's course set to `PROFESSIONAL_DEVELOPMENT`, and gets no row. It was red against the old 319.
- **C-B2, MET.**
  - **319:** `dapat_dihitung = not sesi_disisihkan_bagi_saya(s.id)`, per listed sitting, under the same gate. The registry note says «whether it can be counted, never why». The DO asserts the call and the **exact seven-column shape**.
  - **`pengajar.ts`:** `kelompokHasil` labels each sitting `b.dapat_dihitung === false` → «Tidak dapat dihitung», for the sitting in force and earlier attempts alike. `takTerhitung` is gone (C105 asserts its absence). `daftar_pengerjaan` keeps only the per-assignment line, which is its own read.
  - **The tests:**
    - ARC-C104 (db) covers the in-force sitting overridden with a retake open (`asli:true:false`) and an earlier overridden attempt (`baru:true:true,asli:false:false`);
    - ARC-C105 covers both labels plus a countable sitting with no official result reading «Tanpa hasil resmi»;
    - ARC-C204's cases are restated onto the field with the same expectations, so nothing is loosened.
  - **The missing-evidence card:** with the in-force row now `tidakDihitung`, `hanyaTakTerhitung` holds for the scenario. That is in C204's L-134 case. I read the code path. I haven't seen it rendered.
- **A note, not a condition:** `sesi_disisihkan_bagi_saya` is «set aside **and the caller may not review it**». For a reader who may review the sitting, an overridden sitting reads `dapat_dihitung` t. It has no official row, so it shows «Tanpa hasil resmi», which is true and discloses nothing. This is the same per-reader meaning `daftar_pengerjaan` has had since AR-B L-134 F2 (accepted), so the two reads agree.
- **ARC-C102's plant restatement, accepted.** The plant declares the seven-column return type, so `create or replace` is accepted, and it returns a constant `true` for the new column. The planted choice is unchanged (`order by s.finalized_at desc nulls last limit 1`), and so is the detector. **The same strength.**
- **My local evidence at 0bbf936a** (a scratch worktree, removed):
  - `eslint src/lib/pengajar.ts selftest/arc-c1.test.ts selftest/arc-c2.test.ts`: exit 0;
  - `tsc --noEmit`: exit 0.
  - **I didn't run the db tests.** C101–C105 green is the builder's local run. ~~Required: the next full run, green, as read from the API.~~ *(Corrected ~11:20Z: AR-C has no ci run on its branch, and the builder's full runs are local. The local full run is r16, below. The API reading is required at the freeze, as everywhere else in this record.)*
- *Could reasonably have been anticipated:* not applicable to the fix. The conditions' own notes stand above.

## Row 3 captures, world 3: a live answer 30 s past the deadline is saved and scored. Ruled: the database's grace stands; the player must stop at the deadline (2026-12-01 ~10:55Z)
- **The question (the builder, 10:44Z, from Daisy's captures 499d1ce1):** within `late_sync_grace_seconds` after `authoritative_deadline`, the player still offers the item. `record_answer` takes the answer as LATE_SYNC, scorable. Is a live answer after the deadline meant to count?
- **What I read:**
  - `record_answer`'s timing clause, latest file definition at 20261005100000:136–145. Grace is measured as `now()` against `deadline + grace`, on the **server's clock at arrival**.
  - 20270114100000:461–464 restates the function by inserting `pengerjaan_gerbang` after the sitting is resolved. The timing clause is untouched.
  - `p_client_asserted_at` is the client's own value (default `now()`). It is stored and decides nothing.
  - I read these from the files, not from `pg_get_functiondef` on a database. That is disclosed.
- **The contract** is the specification's (PINTAR-4.0-CORE-DB-BACKEND-SPEC:5287–5288): within the grace, LATE_SYNC and scored; beyond it, retained unscored. F04-T05, A2A-C712 and A2A-C717 hold it.
- **Ruled, on the database: no change in AR-C.**
  - The server cannot know when an answer was *made*. Only the client says so, and a learner controls the client's clock. «Count only an answer whose own time is before the deadline» would make scoring depend on a value the learner can set, which is weaker, not stronger.
  - Changing what the grace scores is a material integrity change, so it is the owner's (Ruling 117), and it is outside AR-C.
  - **The residual, stated:** a client that bypasses the player can still post within the grace and be scored. It is bounded by the grace, a definition field held by INV-29 once the assessment is sat. It is the designed trade-off for offline learners. Information for the owner, not a condition.
- **What the captures show** (`r3-pemain-lewat-tenggat-simpan-390.png`, read by me), 30 s past the deadline:
  - the player reads **«Sisa waktu kurang dari 1 menit»**, the item is answerable, and «Tersimpan» shows;
  - LOG.txt puts the 390 sitting at **EXPIRED|DEADLINE** with «Sudah dijawab: 1 dari 5», while the 320 one is IN_PROGRESS with 2 of 5.
  - **Telling a learner time remains when it does not is a false statement on the learner's screen.**
- **C-R3-G1 (required, row 3 / row 4's lock): at `authoritative_deadline` the player stops taking new answers.**
  - Past the deadline, no item is answerable, and no line claims time remains. Daisy owns the words: the ended state, or a «waktu habis, jawaban sedang dikirim» state.
  - Answers made before the deadline and still queued (offline, unsynced) **still send**. The grace exists for exactly those.
  - The deadline is the sitting's `authoritative_deadline` as the server gives it, including any restored stop time (A2A-C712/C717). It is never a client-computed one.
  - **Red first:** world 3 at +30 s shows no answerable item and no remaining-time claim. A queued answer made before the deadline is still saved LATE_SYNC and scored after it.
  - Required: that test green in the next full run (API).
- **C-R3-G2 (required, a fact before I rule further): what the 390 save actually was.**
  - From the database, for that save: does a `responses` row exist, with what `receipt_mode`, and was it scored or `+retained_unscored`?
  - The sitting's `authoritative_deadline`, the grace, the time it became EXPIRED and its `closure_at`.
  - Why the 390 counter stayed at 1 while the 320 went to 2.
  - **«Tersimpan» must be true when shown.** If that save was refused or kept unscored, the screen claimed something false, and that becomes part of C-R3-G1.
- *Could reasonably have been anticipated:* yes, by me. At row 4 I ruled «one lock for an ended or held sitting» and didn't ask about the stretch between the deadline and the closer's end, when the sitting isn't yet ended but no time remains.

## Daisy's display rule for the deadline → closer window (ARC-KATA 02dfed5f, via Bob 10:56Z): confirmed within C-R3-G1 (2026-12-01 ~11:00Z)
- **The proposal.** Between `authoritative_deadline` and the closer's end (up to about 5 min), the state stays *berjalan*.
  - The player locks and says «Waktu sudah habis. Jawaban yang sudah tersimpan akan dinilai.»
  - The home says «Waktu Uji Penguasaan sudah habis», with no «Lanjutkan».
- **Confirmed. It fits C-R3-G1, and the home half is part of it:** the home must not invite the learner to answer when no time remains.
- **The words are true, as I read the contract:**
  - an answer the server stored before the deadline is LIVE and scored;
  - one stored within the grace is LATE_SYNC and scored.
  - «Jawaban yang sudah tersimpan akan dinilai» claims nothing about answers not yet stored. Wording is Daisy's.
- **What comes with it** (part of C-R3-G1, not new conditions):
  - **The deadline is the server's `authoritative_deadline`**, including any restored stop time. A sitting with no deadline is untouched.
    - A **held** sitting keeps its own state and words (SITTING_FROZEN; row 4's lock). The window rule does not override a hold.
  - **The lock is on the player route itself, not only the hidden link.** Opening `/penguasaan` directly in the window shows the locked state with no answerable item.
  - **Answers still queued:** while the player's own unsent queue holds answers made before the deadline, it keeps sending them.
    - It must not show «Tersimpan» for an answer until the server has acknowledged it.
    - A «sedang dikirim» line while the queue drains is Daisy's to word.
  - **Red first:** world 3 at +30 s:
    - the home shows «Waktu Uji Penguasaan sudah habis» and no «Lanjutkan»;
    - the player route, opened directly, is locked with Daisy's line;
    - a queued pre-deadline answer is still saved LATE_SYNC and scored.
  - Green in the next full run (API).
- **C-R3-G2 (the facts of the 390 save) stays open.**

## r16 green at 4f7fd946 (the code is 0bbf936a), the builder's local full run; C-R3-G1 built locally, not pushed (2026-12-01 ~11:20Z)
- **The builder's r16 (read from its own log 11:09:41Z; the run ended 11:09:36Z):**
  - lint 0 errors (19 warnings, the same as main); tsc clean;
  - **static 1071/0, sweep 1439/0** (ARC-C104 included);
  - **app 249/0**, 1 justified skip, with the mail sink up as ci starts it (ARC-C206 included);
  - C1W-J02 PASS.
- **I checked the API (`actions/runs?head_sha=4f7fd946…`): there is no run.** r16 is local, on the builder's word. That is enough for C-B1/C-B2's test evidence at this stage.
  - **Required at the freeze: ci and the journeys green from the API**, unchanged.
- **C-R3-G1 and the 10:57Z points: built locally, red first each time, nothing pushed.** I review on the push. Expected:
  - the player lock, red 1b71402b, fix 46e63a04;
  - Daisy's R3-D words, red 25d1c1ed, fix 6c5037e2;
  - the window, red ac8e1e8f, fix 9440a78a;
  - «Tersimpan» set only on the server's ok.
- **320 to be amended in place for my point (1):** `pengerjaan_saya` gains `berbatas_waktu` = `s.authoritative_deadline is not null`, the same test `daftar_pengerjaan` already makes.
  - Red: ARC-C111 (db, as the learner, rolled back).
  - **On the push, the same checks as before:** the new sha recomputed; the column only; the `pg_get_function_result` and DO asserts; grants restored; `names_closer_or_reason` still f. The staging set's 320 sha and `pengerjaan_saya` shape will then change. **Until then the 320 entry in the current set is pending.**
- **Two restatements to read on the push:**
  - ARC-C302's posisi pin: only `lewatTenggat` is added, and `sekaliLagi` and `ditawarkan` are still required;
  - ARC-C410 R4-F: adds «no hint past the deadline», with ended and held still required.
  - Each is accepted only if nothing it required before is dropped.
- **C-R3-G2:** the builder's account of the counters is that the same sitting was reused across the 390 and 320 widths, so 320 started at 1. It is plausible, and it **stays open** until the reproduction's rows arrive: each `responses` row, the sitting's times, and `now()`.

## Push 23868e95: 320 MET (79c03aed); C-R3-G2 closed; C-R3-G1 built, with one new condition, C-R3-G3 (the lock's clock) (2026-12-01 ~11:40Z)
- **The shas at 23868e95, recomputed:**
  - 319 is `e4543431…`, unchanged.
  - 320 is **`79c03aed841f62659fe75994f7172569bb64b2a1cbb1f83b458ce1a6f6f2908b`**, matching the builder's report.
- **320, MET.** The diff from 0bbf936a is:
  - one key in `pengerjaan_saya`: `'berbatas_waktu', s.authoritative_deadline is not null` (the same test as `daftar_pengerjaan`'s column);
  - one DO assert;
  - one header bullet.
  - No signature, return-type or grant line changed, and the closer and reason asserts are untouched. Red ARC-C111 (2e6e5bf0) is on the builder's run.
- **C-R3-G2, CLOSED on the builder's database reproduction** (old build 4f7fd946, 11:12–11:14Z; I didn't run it):
  - 390: one row, LATE_SYNC, `is_final` t, 41 s past the deadline, inside the 120 s grace, sitting IN_PROGRESS.
  - 320: the same sitting reopened, its own row, LATE_SYNC, scored. **That is the 1 → 2 counter.**
  - Offline-queued before the deadline and sent after: LATE_SYNC, scored.
  - **«Tersimpan» was true each time.** The contract behaved as specified; only the screen was wrong, and G1 covers that.
  - The earlier capture's EXPIRED-around-the-save timing couldn't be reproduced. The rows show a save inside the grace is recorded before any close. Accepted.
- **C-R3-G1, built** (page code read at 23868e95):
  - `lewatTenggat` applies to a **timed** sitting only (`berbatas_waktu`), never a held one, from the server's `tenggat` (effective deadline). That meets my points (1) and the server's deadline.
  - Every player control and the keyboard handler is disabled while `lewat`.
  - The outbox is not gated: «…sedang dikirim» shows while `pending > 0`, then `pengerjaan.waktu_habis` with «Kembali ke Belajar» (point 3).
  - `kalimatSisaJadwal` returns null at or after the deadline, so there is no «kurang dari 1 menit» after zero.
  - The home and panel `posisi` take `lewatTenggat` (no «Lanjutkan»). The route passes its own request-time `pengerjaan_saya` read as `lewatAwal` (point 2).
- **C-R3-G3 (required): the lock must be judged on the server's clock, not the device's.**
  - The first paint uses the request's time (`kiniPermintaan`). But the client tick then re-evaluates `lewatTenggat(jamSesi, Date.now())` every second, and **overwrites** the lock with the device clock's answer:
    - **a device clock running slow unlocks the player after first paint.** The route-level lock (point 2) is undone, and the screen is answerable in the window again: the defect G1 fixes;
    - **a device clock running fast locks the learner out before the real deadline.** It takes time from a timed assessment. That is new harm: before G1, a fast clock only mis-stated the countdown.
  - **Required:** the client judges «past the deadline» on server time, `Date.now() + offset`. The offset comes from a server-supplied «now» (for example the request time already read for `lewatAwal`, or each `keadaanSesi` read), and the countdown uses the same offset.
    - Once the server's time says past, nothing unlocks it except a later server read that moves the deadline (an extension, or a restored stop).
  - **Red first:**
    - a device clock 3 min fast is not locked before the server's deadline;
    - a device clock 3 min slow, with the route opened at +30 s, stays locked after first paint.
  - Green in the next full run.
  - *Could reasonably have been anticipated:* yes, by me. At 10:46Z I ruled «never a client-computed deadline» and didn't say the same of the «now» it is compared with.
- **Restatements, both accepted:**
  - **ARC-C302**'s `posisi` pin now allows only the optional `lewatTenggat` argument; `sekaliLagi` and `ditawarkan` are still required. Its L-46 check now *executes* `barisLangkah`, which is stronger.
  - **ARC-C410** R4-F adds `!lewat`, with `!diakhiri` and `!ditahan` still required.
- **Daisy's words** (`pengerjaan.waktu_habis`, `…_kirim`) are hers, and true under the contract, as ruled at 11:00Z. «Biarkan halaman ini terbuka» is a fair instruction while the queue drains.

## C-R3-G3: MET on code (red 293673a1, fix 45aaa17e; ar79/ar-c 5d6639aa) (2026-12-01 ~12:05Z)
- **The scope from 23868e95 to 45aaa17e:**
  - `pengerjaan-kontrak.ts`, `ItemPlayer.tsx`, `PermukaanAsesmen.tsx` and `actions.ts`;
  - `arc-c3.test.ts` and `manifest.json`.
  - **No change under `supabase/`, so 319 `e4543431…` and 320 `79c03aed…` stand.**
- **What I read:**
  - **`selisihJam`** is the server's now minus the midpoint of device time read before and after the call. In `periksaKeadaan`, `t0` and `t1` bracket the awaited `keadaanSesi`, which now returns the server's `Date.now()`.
  - **The first offset** comes from the route's request time, in a mount effect declared before the tick effect.
  - **`kunciLewat`** returns the deadline the sitting is locked at. A lock holds while `tenggat` is unchanged, and only a server read with a different `tenggat` lifts it. A held or untimed sitting gives null.
  - The tick, the countdown and the five-minute notice all use device time plus the offset.
  - **That meets G3 in both directions.**
- **Notes, not conditions:**
  - **Latency:** the first offset treats the request time as «now» at mount, so the latency between the two makes the lock fall a few seconds **late**, never early. That is the safe side, and the server's grace covers it. Each later read corrects it.
  - **Two clocks:** the server now is the app server's clock, while `tenggat` is the database's. Both are platform-synchronised. Acceptable.
- **Restatements:**
  - **ARC-C305** now asks for `kunciLewat` (lewatTenggat judged on the server's time);
  - **ARC-C310**'s first-paint lock is now «the deadline the route found past».
  - Both are the same strength or stronger, so **accepted**.
- **Evidence (the builder's browser runs, `layar-row3-g/`):**
  - red on 23868e95: +3 min locked 60 s early; −3 min unlocked, with 8 controls and a time-left line;
  - green on 45aaa17e: all six pass, and the slow-clock case stays locked with 0 controls.
- **My local evidence at 5d6639aa** (a scratch worktree, removed): `eslint` on the five touched files exits 0, and `tsc --noEmit` exits 0.
- **The harness note:** a sitting can go EXPIRED/DEADLINE at the closer's next minute tick (+31 s seen), while LATE_SYNC still scores within the grace. That is consistent with the contract I read at 10:55Z. «The window» is up to a minute on screen, not five. No condition.
- **Row 3: open only for r17** (local, on 5d6639aa, ARC-C111 and C304–C311 listed), plus Daisy's PASS on the recaptures. The API reading stays required at the freeze.

## Row 5 (C-5 + L-59): design pre-review at ar79/ar-c 2764702c: APPROVED with one condition, D5-1; both questions answered (2026-12-01 ~12:35Z)
- **The read, checked against its latest definition.** `reading_map(p_session)` is last defined in 20270124100000; no later migration restates it.
  - It refuses a sitting that is not the caller's (`session_is_mine`).
  - When the sitting's own captured `bersertifikasi` is true, it returns only BACA_LAGI rows for `tujuan_ulang_sesi`, with no reason and no strength.
  - **No migration is needed, as the design says.**
- **C-5 conditions 1 to 5: the design meets each.**
  - Each block reads its own id, and the gate is the database's.
  - Daisy's §8 eyebrows, with `{n}` from the shown sitting's `outcome.percobaan_ke`.
  - KUAT is dropped only in a view that also shows a certifying post block (a pure function).
  - Two reads and two components, nothing merged.
  - A static plant guard (ARC-C201 widened to pin `pre_in_force` exactly), plus a runtime refusal of BACA_LAGI rows in the pre block.
    - **A note, not a condition:** the runtime guard catches a *certifying* id only; a non-certifying post id carries KUAT rows. The static guard is the primary, and it is enough.
- **D5-1 (required): the post block follows the result page exactly for the same sitting in force.**
  - When `post_in_force` cannot be counted (L-134 set-aside) or has no official result, the post block shows what the result page shows for it.
  - **Never a «Baca lagi» list drawn from a sitting the record does not count**, and never a different state from the result page.
  - **Red first:**
    - an in-force post sitting set aside: no «Baca lagi» rows that the result page does not show;
    - a non-official channel: the same.
  - *Could reasonably have been anticipated:* yes. C-5's text predates L-134's per-sitting signal (C-B2 today).
- **Question 1 (a NON-certifying Uji Penguasaan result): the proposal is accepted.**
  - The post block draws «Baca lagi» through `bagianUlang` as the result page does.
  - The pre block keeps KUAT, since C-5's drop concerns a mastery verdict beside a *certifying* result, and none sits beside it.
  - L-59's two lines about one section («Sudah kuat» from the Pemetaan Awal, «Baca lagi» from the Uji Penguasaan) are explained by the two provenance eyebrows. Whether that still reads as a contradiction is **Daisy's** judgement on the captures.
- **Question 2 (an open retake): integrity is met by «Kesempatan ke-{n}»,** provided `{n}` is the **shown** sitting's `percobaan_ke` (the one in force, by C-1), never the open attempt's.
  - Pinned in ARC-C502: the shown block's `{n}` differs from the open attempt's ordinal in the retake case.
  - Whether to also say «Hasil percobaan sebelumnya» is Daisy's words.
- **L-165** (the «Pilih semua» hint, copy only, a key per item type, MCQ_SINGLE unchanged): no objection. **Tonight only inside a green full run before 16:00Z, as Bob set.**

## Row 3 CLOSED; L-165 accepted; AR-C stopped for the day at 8f063ff9 (2026-12-01 ~13:40Z)
- **Since 5d6639aa:** `src` and `selftest` only. **No change under `supabase/`, so 319 `e4543431…` and 320 `79c03aed…` stand.**
  - **R3-E** (Daisy c1d2907e): the offline note moves to its own full-width row. Page only.
  - **L-165** (red dfd6ccb1 ARC-C313, fix 5debb2d3): an MCQ_MULTI question's disabled hint uses `pengerjaan.pilih_dulu_banyak`, and MCQ_SINGLE keeps `alasan.nonaktif.jawab`.
  - **ARC-C410 R4-F restated:** it allows only the item-type choice, and every lock condition (`!diakhiri && !ditahan && !lewat`) is still required. **Accepted.**
- **The full runs, all the builder's local runs (none on the API):**
  - **r17 on 5d6639aa: VOID.** Its static stage read 1078/1, because three manifest entries did not name their artefact (F06-S04). It was fixed by wording only in 060d2bba. My earlier «waiting for r17» is overtaken.
  - **r18 on 060d2bba (read 12:30:50Z): green.** Static 1080/0, sweep 1449/0, app 249/0 with 1 justified skip (the mail sink up). Lint 0 errors, tsc clean.
  - **r19 on 17a8cb97 (read 13:00:34Z): green**, with L-165 in. Static 1081/0, sweep 1450/0, app 249/0.
- **Row 3: CLOSED.** My MET stands on every condition: the code, C-B1 and C-B2, 320, G1, G2 and G3. Daisy gave her PASS at 12:23Z (2764702c, code 060d2bba), and r18 was green on the builder's word.
- **Required at the freeze, unchanged:** ci and the journeys green, read from the API.
- **AR-C stopped for the day.** Row 5 is agreed by Daisy and me (D5-1 plus Daisy's KUAT-card correction) and starts red-first tomorrow (ARC-C501–C506). **No open verdict of mine is outstanding on pushed AR-C rows.**

## Row 5 (C-5 + L-59): MET on code at 79eaad1e (ar79/ar-c 6dc6e8f2). D5-1 met as equality; its second clause becomes a finding, C-R5-1 (2026-12-01 ~20:30Z)
- **Scope since 8f063ff9:** page and library code plus tests. **No change under `supabase/`.** 319 `e4543431…` and 320 `79c03aed…`, recomputed at 6dc6e8f2, are unchanged, so the staging set stands.
- **What I read:** `src/lib/saran-bab.ts`, which is pure.
  - `kartuPemetaan` drops every BACA_LAGI row, and drops KUAT only beside a certifying result.
  - `bacaLagiHasil` reads only the shown sitting's outcome and map. A certifying result gives the server's codes; otherwise it is `bagianUlang` below the mark, the same call the non-certifying result page keeps.
  - `judulSaranPenguasaan` takes `{n}` from the **shown** sitting's `percobaan_ke`, and says nothing if it has none.
  - **C-5 conditions 1–5: met.** ARC-C501–C505 static pins, with the `post_in_force` plant caught.
- **D5-1, first clause («the post block shows exactly what the result page shows»): MET.** There is one function for both, and ARC-C506 (app) shows equality on the bootstrap learner for (a) official, (b) set aside, and (c) non-official.
- **/peta:** no runtime case is required. The bootstrap chapter has no Pemetaan Awal, so /peta rightly answers «tidak ada». Its equality is proven by C501 and C504 (the same components, the same reads) and by the chapter page at runtime. **Accepted.** Daisy's /peta captures need a world with a Pemetaan Awal; that's for her and the builder, with no seed on ar79/ar-c.
- **D78-B01 restated** (the «map.kunci_terkini» note now sits before the Pemetaan Awal block, while it draws): same claim. **Accepted.**
- **My local evidence at 6dc6e8f2** (scratch worktree, removed): eslint on the 8 touched files exits 0, and `tsc --noEmit` exits 0.
- **The builder's r21 on 79eaad1e (read 20:08:08Z), a local run:** static 1086/0, sweep 1455/0, app 250/0 with 1 justified skip, C1W-J02 PASS. **The API reading is still required at the freeze.**
- ~~**D5-1, second clause: «never a «Baca lagi» list drawn from a sitting the record does not count».**~~ *(Struck ~20:30Z. It cannot be met inside row 5: the builder found the **result page itself** lists «Baca lagi» for an in-force sitting that is set aside or non-official, because the learner's outcome and map reads carry no set-aside signal. Equality is the right build for row 5.)*
- **C-R5-1 (a finding, for Bob to place; I recommend AR-C): the learner's own result reads are not L-134-aware.**
  - **What I verified:** AR-B's L-134 ruling (20270128140000:1–4) binds «every teacher read, **and the learner's own**» to read «not countable». F2 made `pengerjaan_saya` agree.
    - But `session_outcome` and `reading_map` (20270124100000) do not ask `sesi_disisihkan_bagi_saya`. So the learner's result page, and now the chapter page by equality, give «Baca lagi» advice drawn from a set-aside sitting.
    - Meanwhile the learner's own list says it cannot be counted. **Two learner-facing reads disagree about one sitting.**
  - **To establish first (the builder, from ARC-C506's case (b)):** does the learner's result page also show a **verdict word** («Belum lulus»/«Lulus») for the set-aside sitting? If it does, the severity rises.
  - **Severity: Medium-low.** Nothing is disclosed to anyone else; it is a learner-facing inconsistency against a binding ruling. **The non-official channel (c) is different:** a sitting with no official result is «Tidak ada hasil resmi». Whether advice may be shown there is Daisy's call, not an L-134 matter.
  - **Required fix, wherever it is placed:**
    - the learner's outcome read for an in-force set-aside sitting returns the «Tidak dapat dihitung» state, with no verdict, no score and no «Baca lagi»;
    - one helper decides, `sesi_disisihkan_bagi_saya`, as everywhere else;
    - a migration, red first; Daisy's words.
    - The chapter block then follows by D5-1's equality, so it needs no extra code.
  - *Could reasonably have been anticipated:* yes, by me. In AR-B I listed F2 (`pengerjaan_saya`) as the learner's read and didn't sweep the learner's result page reads (`session_outcome`, `reading_map`) for the same predicate.
- **Row 5: MET on code**, pending Daisy's PASS on the captures. C-R5-1 is open, with placement Bob's.

## C-R5-1 re-rated: the verdict word shows. **Medium**, and case (c) is added (2026-12-01 ~20:50Z)
- **The builder's fact (20:38Z; the running app at 79eaad1e, read through a local probe that was not committed):** in ARC-C506 case (b), the in-force sitting set aside, the learner's result page shows **«Belum lulus.»** (`data-keputusan="belum-lulus"`) and lists «Baca lagi». **«Tidak dapat dihitung» appears nowhere.** Case (c), the non-official channel, reads the same.
- **Source, as reported** (I have not yet read 20261102100000 myself): HasilBersertifikasi draws the verdict from `session_outcome.lulus`, and `session_outcome` reads `assessment_results` with no set-aside check.
- **Re-rated: Medium.** The learner is shown a verdict word, not only advice, for a sitting the record does not count. Their own list (`pengerjaan_saya`) says «tidak dapat dihitung», so one child gets two contradictory statements about one sitting, against a binding ruling (L-134, «the learner's own»).
  - **Not affected:** certificates. Issuance reads official sittings only (V-6a). Nothing is disclosed to anyone else.
- **The scope widens to include (c).** A sitting with no official result is «Tidak ada hasil resmi untuk kesempatan ini» in Daisy's three-outcomes table (EDUCATIONAL-EVIDENCE-POLICY §2, on main), **never a verdict.** Today it shows «Belum lulus».
- **Required for row 5b** (placed in AR-C by Bob, 20:16Z). **Required before AR-C's freeze:**
  1. The learner's own outcome read for the sitting in force returns:
     - for an **L-134 set-aside**: «Tidak dapat dihitung», with no verdict, score lines or «Baca lagi»;
     - for a **non-official** sitting: «Tidak ada hasil resmi…», with no verdict;
     - for an official one: unchanged.
  2. **One helper decides the set-aside** (`sesi_disisihkan_bagi_saya`, as everywhere else). The official test is the existing official-evidence predicate, never a page-side flag.
  3. **A migration** restating `session_outcome` from its latest definition (pg_get_functiondef at the base head), with terminal DO asserts, red first.
     - ARC-C506 (b) and (c) are restated to expect the new states.
     - (a) stays «Belum lulus».
     - The chapter block follows by D5-1's equality.
  4. Daisy's words. Every caller of `session_outcome` is swept first (`src`, `scripts`, `audit`, `.github`): the teacher and admin readers must not change behaviour unless intended.
- *Could reasonably have been anticipated:* yes, by me (recorded at 20:30Z: my AR-B sweep of «the learner's own» reads stopped at F2).

## Row 5b (C-R5-1) design: APPROVED with two conditions, D5B-1 and D5B-2; Q1, Q2 and Daisy's point answered (2026-12-01 ~21:10Z)
- **What I verified:**
  - `session_outcome`'s latest definition is 20270124100000:618: SECURITY DEFINER, refusing a non-owner (`session_is_mine`), reading `assessment_results` through `hasil_murid_id`.
  - `official_sessions` (20260912194513:111) is `effective_evidence_class(s.id) = 'OFFICIAL'`, a security-invoker view with no context or boundary filter. **Inside the definer function it reads every sitting**, so an educator's professional sitting won't falsely read as non-official. That is the INV-20 predicate certificate eligibility uses.
  - The builder's caller sweep: only `engine.outcome`, all learner pages, the l1 perf timing, and ci.yml's plant. No staff reader.
- **The design meets requirements 1–4:**
  - set-aside first, then non-official, then unchanged plus `keadaan: 'RESMI'`;
  - one helper;
  - the official predicate, never a page flag;
  - the earlier DO source pins re-asserted.
  - PRE_TEST is excluded, because it carries no verdict.
- **D5B-1 (required): every app consumer of an outcome treats a non-RESMI state explicitly.**
  - **Today 31 places in `src` read outcome fields** (`lulus`, `ketuntasan()`, `putusan()`, `per_domain`, `bersertifikasi`): the retake offer, `posisi`, the home's word, Hasil Belajar, «Apa berikutnya», the certificate page and the result page.
  - **None may read a missing `lulus` as «not passed».** For example, a retake or «sekali lagi» offer, a «Belum lulus» word, or a next step keyed on failure. **An integrity set-aside is the teacher's to resolve; the screen offers nothing on its own.**
  - **Pinned:** `ketuntasan()` returns null for TIDAK_DIHITUNG and TANPA_HASIL_RESMI (executed). A static sweep finds no consumer branching on `lulus === false` / `!lulus` without the state check. The home, «Apa berikutnya» and Hasil Belajar are captured in ARC-C506 (b) and (c).
- **D5B-2 (required): the new states disclose nothing beyond the state.**
  - Only `diagnostik`, `keadaan` and `percobaan_ke`, as designed: no reviewer, reason, override row, evidence class name or score.
  - **ARC-C5B1 asserts the exact key set** for both states.
- **Daisy's point: YES.** `disampingSertifikasi` = `bersertifikasi === true && keadaan === 'RESMI'`, made explicit. An excluded or non-official result is not a certifying result in force, so the Pemetaan Awal keeps its KUAT cards beside it.
- **Q1 (a set-aside or non-official Pemetaan Awal): agreed, not in 5b.** PRE_TEST returns a diagnostic with no verdict, and C-R5-1 is about the result in force.
  - **For the ledger, low:** a set-aside Pemetaan Awal's map still advises from its answers. It is advice, not a count. Daisy and Bob may consider it in AR-H.
- **Q2 (the certificate page): OK.** Issuance stays with `certificate_eligibility` (official only). For these states the display falls to the existing «no certificate» path, **shown in the app test.**
- **Red first as planned:**
  - ARC-C5B1 (db): three states, the key sets, a non-owner refused, and two plants (the set-aside branch removed; the official check replaced by a flag);
  - the static pins;
  - ARC-C506 (b) and (c) restated.
  - **Then the migration's sha comes to me, and the staging set gains it.**

## Row 5b scope question (non-official inside a synthetic tenant): ruled (a), with conditions (2026-12-01 ~21:20Z)
- **The finding (the builder, 21:09Z), verified in source:** `derive_evidence_class` (20260912133821) returns SYNTHETIC for **every** sitting in an `is_synthetic` institution, unconditionally and first. Read literally, my «not in `official_sessions` → TANPA_HASIL_RESMI» would blank every verdict in every synthetic test, rehearsal or demo school.
- **`is_synthetic` cannot be flipped by a school.** 20261110100000 (S16) closed the institution admin's write. Founding goes through `operator_found_school` (SECURITY DEFINER). So the flag is an operator declaration, not a school's lever.
- **Ruled (a):** TANPA_HASIL_RESMI applies only when the sitting's effective class is not OFFICIAL **and** its institution is **not** `is_synthetic`. That covers PUBLIC_DEMO, PREVIEW, and a SYNTHETIC-class sitting inside a real school.
  - A wholly synthetic school keeps its verdicts: it is non-official by declaration, it never issues, and certificates read official sittings only.
  - **TIDAK_DIHITUNG (L-134) applies everywhere and is checked first.**
- **Conditions:**
  1. **`is_synthetic` is read in the function from `institutions` for the sitting's own `institution_id`,** the same source `derive_evidence_class` reads. Never a page or client value, never a session column.
  2. **ARC-C5B1 adds both sides:**
     - a SYNTHETIC-class sitting in a real school gives TANPA_HASIL_RESMI;
     - a sitting in an `is_synthetic` school gives RESMI with its verdict;
     - a plant that drops the `is_synthetic` clause is caught, as the literal reading would be.
  3. **ARC-C506 (c) stays** a SYNTHETIC-class sitting in the OFFICIAL bootstrap school.
  4. The terminal DO asserts that the new branch reads `is_synthetic` from `institutions`.
- *Could reasonably have been anticipated:* yes, by me. I wrote «not official» without checking how the class is derived for synthetic tenants.

## R5-C (Daisy's row 5 captures): ruled (a). Beside a certifying «Lulus» in force, the Pemetaan Awal block is not drawn (2026-12-01 ~22:00Z)
- **The case** (dimas-campur at ee6c07b4): a certifying «Lulus.» in force sits beside the Pemetaan Awal's two «Perlu dibaca» cards. That is the mirror of the KUAT contradiction that C-5 condition 3 removed.
- **Ruled (a), Daisy's rule.** The reason C-5 condition 3 drops KUAT also applies here: beside a **certifying** result, a strength line from the earlier diagnostic reads as a competing verdict.
  - «Perlu dibaca» beside «Lulus» suggests the certified pass is doubtful.
  - A certified pass supersedes the diagnostic advice, and hiding it withholds nothing the learner needs to act on.
  - Beside «Belum lulus», the non-KUAT cards stay, as built.
- **Conditions:**
  1. **The only new fact the Pemetaan Awal block learns is that the certifying result beside it passed.** It is taken from the **same** in-force sitting's outcome as the existing flag: `keadaan === 'RESMI' && bersertifikasi === true && lulus === true`. **Never computed from the Uji Penguasaan block's cards.** C-5 condition 4 holds.
  2. **A non-RESMI state** (TIDAK_DIHITUNG or TANPA_HASIL_RESMI) is not «beside a certifying result», so the Pemetaan Awal draws as without one. That is consistent with Daisy's point at 21:10Z.
  3. **Red first:**
     - ARC-C503 restated, executing three cases: a pass gives no cards; a not-passed result keeps the non-KUAT cards; no certifying result keeps everything;
     - ARC-C504's pin restated for the input;
     - Dimas recaptured for Daisy.
- **R5-A and R5-B** are Daisy's wording and layout. No security point.

## Row 5b (C-R5-1) and R5-C: MET on code at 4fd511c4 (ar79/ar-c fc737b76). Migration 321 joins the staging set (2026-12-01 ~23:20Z)
- **My five checks:**
  1. **The sha:** `20270128180000_a_sitting_not_counted_says_so.sql` recomputes to **`c800f2106c129abb0a9034212c47b1004483c9a28a5089ee8f6a228b9563e301`**. 319 `e4543431…` and 320 `79c03aed…` are unchanged. It is the only change under `supabase/` since ee6c07b4.
  2. **The body:** I diffed the restated `session_outcome` against 20270124100000:618. The **only** changes are the two added branches, placed after the Pemetaan Awal's return, and the `'keadaan', 'RESMI'` key. Everything else is identical.
     - **Set-aside first** (`sesi_disisihkan_bagi_saya`), returning exactly `{diagnostik:false, keadaan:'TIDAK_DIHITUNG', percobaan_ke}`.
     - **Then** `not exists (official_sessions)` **and** `not institutions.is_synthetic` for `v_s.institution_id`, returning exactly the TANPA_HASIL_RESMI keys.
     - Grants restated: authenticated and service_role, revoked from public and anon. DDL only.
  3. **The DO asserts:** the order (PRE_TEST before set-aside before official), the exact key sets (D5B-2), the `is_synthetic` read (ruling (a) condition 4), `keadaan RESMI`, `hasil_murid_id` and `tujuan_gerbang_terlewat` kept, and the grants. **Ruling (a) conditions 1–4 are met.**
  4. **D5B-1:** `hasilTanpaPutusan` gates `ketuntasan` (null), `putusan` (returns the state) and `bacaLagiHasil`. The one unguarded `lulus === false` read in `putusan` is now behind the state check. «Apa berikutnya», Hasil Belajar and the result page answer the state before any review read.
  5. **Lint and tsc** in a scratch worktree at fc737b76 (removed): eslint on the touched src and selftest files gives 0 errors (2 warnings), and `tsc --noEmit` exits 0.
- **R5-C, to ruling (a)** (red 5fd07fcd, fix 322de439): «passed» is `bersertifikasi === true && keadaan === 'RESMI' && lulus === true`, on both pages, from the same in-force outcome. **C503, C504 and C507 restated: accepted.**
- **The builder's r27 on 4fd511c4 (read 23:02:11Z), a local run:** static 1093/0, sweep 1456/0, app 250/0 with 1 justified skip, C1W-J02 PASS. It includes ARC-C5B1 with its three plants and C506 (b) and (c).
- **Row 5b: MET on code, and C-R5-1 is closed on code.** The words are Daisy's. **Required at the freeze:** ci and the journeys from the API.
- **Note:** the builder's 23:04Z message lists my «/peta D5-1 ruling» as still open. **It was ruled at 20:30Z** (the row 5 MET section): source pins plus the chapter page at runtime, with no runtime /peta case.

## Rows 5c and 7, reviewed together (Bob 01:53Z): MET on code; row 7's runs are still to come (2026-12-02 ~02:10Z)
- **Row 5c** (code b9591ce4; diff from 1d8978db: 6 files, +76, no deletions, **no migration**):
  - `AturPengerjaan.tsx` gains one conditional line: an OPEN, untimed sitting with no close reads `atur.tanpa_batas_polos`. It uses only fields the panel already holds;
  - `hle.ts` gains the key;
  - ARC-C5C1 is static, with a plant (red on bf278ec2, green on 31ab2c0d).
  - **Display only. No RPC, grant, RLS or data path is touched. MET.** The words are Daisy's.
- **Row 7** (journey 0be7d015; b9591ce4 is its ancestor; `audit/journey.mjs` +169 plus the record):
  - **Every act is a click as the real role:** magic-link teacher and school admin, card student. Each `sql(...)` call in the diff is a `select`: the person, sitting and assignment ids, `attempt_requests.status`, and the sitting's `status|closure_kind`. **No writes, and no service-role act on the product's behalf.**
  - The interpolated values in those reads come from the journey's own fixture ids on the local stack. Acceptable for a read-only test harness.
  - **The independence rule is exercised** (approver ≠ requester ≠ learner): the teacher requests and the school admin approves.
  - **MET on code.** **Required:** the red on main 5cbf08cf, then green on 0be7d015, both on the audit builder's stack, with their outputs to me. Then CI and the journeys from the API at the freeze.
- No change under `supabase/`. 319, 320 and 321 still match ARC-STAGING-CHECKLIST.md.

## Daisy's R5-D and R5-E (ar79/ar-c 7fc63af7; red 8445d468, fix ecd603b8): row 5b's MET carries (2026-12-02 ~04:10Z)
- **`git diff 0be7d015 7fc63af7 -- src`:** display only. **No change under `supabase/`**, and 319, 320 and 321 recompute unchanged (`e4543431…`, `79c03aed…`, `c800f210…`). No RPC, grant or data path changes.
- **What it does:**
  - **R5-D:** a finished chapter in a 5b state leads the home when nothing else does. «Tidak ada lagi yang menunggu» is never said beside it. Its panel shows the state's heading and line with **«Lihat semua langkah» alone. It offers no step of its own** (`aksi` is null).
  - **R5-E:** Hasil Belajar says `hasilbelajar.belum_berlaku` rather than «belum ada».
- **Consistent with D5B-1:** for a sitting the record does not count, nothing offers a retake or a next step keyed on failure. That remains the teacher's to resolve.
- **Row 5b: MET carries.**

## Row 7 runs, interim (the audit builder, 05:14Z): no counted run yet. Both stops are harness faults (2026-12-02 ~05:20Z)
- **The runs:** local job B replays on main 5cbf08cf with the row 7 steps.
  - **Run 1:** BLOCKED. `tugasBab()` picked a newer assignment made by S26. It was fixed in 3bd09b29 by pinning her own sitting.
  - **Run 2:** void (the pause).
  - **Run 3:** «S21k FAIL», because the journey had already replaced Kelas 1A's teacher (Budi's EDUCATOR role revoked, 05:01:19), and S21k still signs in as Budi.
- **Run 3's refusal is correct product behaviour, and it is worth keeping.** A teacher whose role was revoked gets «Halaman ini belum tersedia untuk akun Anda» on «Atur» for a learner who is no longer theirs. That is the authority-at-effect rule holding (V6).
  - The harness fix must change who acts in S21k (the class's current teacher). **It must not weaken or skip that refusal.**
- **Still required:** a counted red (main) and green (7fc63af7 or later), with step outputs. I'll judge them when they arrive.

## Row 7's journey fix at 4e92139e (code 383cd813): accepted; the counted runs are still awaited (2026-12-02 ~05:30Z)
- **`git diff 7fc63af7 4e92139e`:** only `audit/journey.mjs` and the record. **No product code and no `supabase/` change.** 319, 320 and 321 recompute unchanged.
- **The changes:**
  - the steps now run after S23q, before the teacher replacement;
  - the actors are read as the class's **current** EDUCATOR and the school's current INSTITUTION_ADMIN from `role_assignments`;
  - **every added `sql()` is a SELECT.** The independence rule still holds: the teacher requests and the admin approves.
- **The revoked-teacher refusal path is untouched**, as required. **Accepted.**
- **Still required:** the audit builder's counted red (main 5cbf08cf plus the journey diff) and green (4e92139e), with their step outputs.

## Row 7 runs, second interim (the audit builder, 06:41Z): neither counts; two harness faults, with conditions on their fixes (2026-12-02 ~07:05Z)
- **The runs:**
  - red (main 5cbf08cf + the 4e92139e steps): PASS 82, FAIL 1, BLOCKED 3;
  - green (4e92139e): PASS 81, FAIL 2, BLOCKED 3.
  - **Neither counts.** BD11 is blocked locally for want of Firefox and WebKit.
- **S21k (both runs):** «Minta satu kesempatan lagi» is offered only once the learner's attempts are used up. Eka has 1 of 2. That rule is the same on main and AR-C, so **the refusal is correct product behaviour, and the precondition is the harness's.**
  - **Condition:** the fix brings Eka to the state where a retake request is legitimate **through the product, as the real roles** (a second sitting taken and handed in by clicks, or an assessment with `attempt_limit` = 1 chosen by its existing fixture).
  - **Never by an SQL write to her sittings or to `attempt_limit`.** It must not loosen the «attempts used up» rule.
- **S22b (green only):** AR-C rightly reworded Eka's line, from «di bawah target · 50%» to «Belum lulus · 50% (target 60%)».
  - **Condition:** the restated check asserts the new verdict word, the 50% figure and the 60% target **exactly**, not a looser pattern.
- **Still required:** the counted red and green on the fix sha, with step outputs.

## Row 7 round 4 (journey 3be9744b, head ffe87609) and Daisy's EN fix (8c97c458): both accepted; the counted runs are still awaited (2026-12-02 ~07:15Z)
- **Row 7, to my 07:05Z conditions:**
  - **S21k:** Eka uses up her attempts **by her own sittings, through clicks**, until `percobaan_terpakai` = `attempt_limit`. The three new `sql()` calls are all SELECTs. Nothing writes to her sittings or the limit, and the «minta» rule is untouched.
  - **S22b** asserts exactly «Eka Murid Belum lulus · 50% (target 60%)».
  - **Conditions met in code. Accepted.**
- **Daisy's EN fix** (red 19848d9a ARC-C212, fix 8c97c458): one copy string in `hle.ts`, «student» for «learner» in EN only. No security surface.
- **The branch now carries main** (the KB PRs, #48, #50). Against main, `supabase/` differs only in 319, 320 and 321, and all three recompute unchanged at ffe87609. **The staging checklist stands.**
- **Still required:** the audit builder's counted red and green on 330bdda2 (or later), with step outputs.

## Row 7 green on ffe87609 (the audit builder, 07:33Z): not counted. S21k's prelude has hit a possible PRODUCT gap; ruled two ways (2026-12-02 ~07:45Z)
- **The run:** PASS 82, FAIL 1, BLOCKED 3. **S22b passes on the exact line.**
- **S21k's prelude:** Eka, with 1 of 2 attempts used, is sent to /penguasaan to sit her second attempt, and **no «Mulai» is offered.**
  - **What I verified in code at ffe87609:** `penguasaan/page.tsx` redirects a FINALIZED Uji Penguasaan to /hasil unless `kesempatanSaya` (an approved extra attempt) is true.
  - **And** `tindakanUntuk` (`pengerjaan-kontrak.ts:145`) offers the teacher «minta» only when `percobaan_terpakai >= batas_percobaan`.
  - **If no other surface offers a within-limit attempt,** a learner with attempts left can neither start one nor be granted one. That is a deadlock.
  - **Not yet established:** whether another surface offers it (the home, «Apa berikutnya», the result page), and whether the database's start (`may_start`) would accept it.
- **Ruling 1, to unblock row 7 now:** S21k uses the other route my 07:05Z condition already allowed. **An existing fixture Uji Penguasaan with `attempt_limit` = 1,** sat and handed in by Eka through clicks, so «minta» is legitimate. No SQL write and no loosening, as before. **Row 7's purpose (the retake flow) doesn't depend on the gap.**
- **Ruling 2, the gap is a separate finding, PROPOSED L-166, for Bob to place:**
  - «A within-limit Uji Penguasaan attempt may have no way in».
  - **First, the facts (Second Eye, by reading the code only):** every surface that could offer the second attempt, and `may_start`'s answer for a learner at 1 of 2.
  - **Then the owner of the rule decides:** is a further attempt within the limit meant to be learner-started, or always teacher-requested? If the latter, `tindakanUntuk` must offer «minta» below the limit too.
  - It is functional and integrity-adjacent: **learners may be blocked from attempts they are entitled to.** Not a disclosure. **My severity, if confirmed: Medium.**
  - *Could reasonably have been anticipated:* yes, by the team. C-7 («actions offered only when their prerequisites hold», AR-E) is exactly this class, so AR-E may be its natural home.

## L-166 (a within-limit attempt has no way in): authority confirmed. Option (A) ruled, with conditions L166-1 to L166-5 (2026-12-02 ~07:55Z)
- **What I verified in the database at ffe87609:** `may_start_assessment` is latest at 20270121210000:449.
  - It refuses only when `attempts >= attempt_limit + percobaan_izin_jumlah(...)` (`ATTEMPT_LIMIT_REACHED`), counted across versions (ruling 46). A school's own ending doesn't count as an attempt.
  - **With no approval, it allows a learner below the limit to start.** `start_assessment` asks it (INV-27).
  - **So a learner-initiated attempt within `attempt_limit` is the intended rule.** The limit is the assessment's published, frozen rule (INV-29). Only the surfaces are missing it.
  - Second Eye's reading is confirmed. **Pre-existing on main.**
- **Ruled (A), in AR-C under C-2.** While the database would allow a start, the learner is offered «Mulai Uji Penguasaan», and /penguasaan doesn't redirect. **Conditions:**
  - **L166-1 (one authority):** the offer is gated on the database's own answer, `may_start_assessment(...).ok` (or the existing start-check read). **Never** on a count recomputed in the page. The database still decides at the moment of start (INV-27).
  - **L166-2 (no offer after a pass):** offer it only when the result in force is RESMI and **not passed**, or when there is no result yet.
    - After a certifying pass, a further attempt could replace the result in force. Whether that is ever wanted is the owner's (rulings 46 and 74), not AR-C's. **So the screen offers nothing after a pass,** even though the database would allow it.
    - That is **for the owner as a question; no change to the database.**
  - **L166-3 (not for an excluded sitting):** TIDAK_DIHITUNG gives no offer, because it is the teacher's to resolve (D5B-1). TANPA_HASIL_RESMI follows the same rule as RESMI not-passed only if the database allows; **Daisy words it.**
  - **L166-4 (the teacher side):** `tindakanUntuk`'s «minta» stays **only when the attempts are used up**. A request below the limit isn't needed and isn't added. That is a choice, not a gap.
  - **L166-5 (red first):**
    - learner at 1 of 2, not passed: offered, and starts through the product;
    - at 2 of 2: not offered, and the database still refuses;
    - after a pass: not offered;
    - with an excluded sitting in force: not offered;
    - **a plant** that recomputes the limit in the page instead of asking the database is caught.
  - Then row 7's S21k can use the original route (her own second sitting, by clicks).
- **Severity: Medium** (entitled attempts blocked). It is functional, not a disclosure.
- **Addendum (~08:00Z):**
  - Bob's **C-R7-1** is this finding; one ID, his.
  - **The suspended account:** `may_start_assessment` doesn't check suspension, but a suspended learner can't sign in (Auth ban). **Add a red-first case anyway:** a suspended learner gets no offer and the start refuses.
  - **Closed assignment, outside the window, withdrawn release:** already refused by `may_start_assessment` (ASSIGNMENT_*, OUTSIDE_WINDOW, RELEASE_WITHDRAWN), so gating on `.ok` covers them.

## L-166 / C-R7-1, the owner's answer (07:43Z via Bob): no voluntary retake after a pass, enforced in the database. Migration 322: my conditions (2026-12-02 ~08:15Z)
**The owner's rule:**
- retakes within the limit without approval **until passing**;
- **no voluntary retake after a pass**;
- materials and practice stay available;
- governed procedures (invalidated results, reassessment, legitimate exceptions) are unaffected;
- enforced at the database **and** the application, never by hiding a button.

**This supersedes L166-2's screen-only form:** the database now refuses, and the screens follow `may_start().ok`.

**1 · What counts as «passed» (one helper, named, reader-independent)**
- **New internal helper** `lulus_berlaku(p_person, p_learning_assignment)`: SECURITY DEFINER, `search_path` pinned, revoked from every client role and pinned in `exec_release`. It is true **only** when the Uji Penguasaan sitting in force (`sesi_berlaku(p_person, la, 'POST_TEST')`):
  - is **certifying** (`bersertifikasi`);
  - is **counted**, meaning the same rule as 321's RESMI branch read **independently of the reader**: no row in `evidence_class_overrides`, **and** (in `official_sessions` **or** its institution `is_synthetic`). **Never** `sesi_disisihkan_bagi_saya`, whose answer depends on who calls;
  - **passed by its result in force:** the row `hasil_murid_id(session)` points to, which is the governed key-correction result, never the sealed original, with the same pass rule `session_outcome` uses for `lulus` (the safety gate and the mark against the sitting's `pass_mark`, including `tujuan_gerbang_terlewat`).
- **Equality pinned:** for every RESMI certifying sitting in the db test, `lulus_berlaku` equals `(session_outcome(s) ->> 'lulus')::boolean`, read as the learner. **A divergence fails.**

**2 · The refusal**
- In `may_start_assessment`, for a POST_TEST of a learning assignment: `if lulus_berlaku(v_person, v_aa.learning_assignment_id) and not <an approved, UNUSED grant exists> then ok := false; reason := 'PASSED_IN_FORCE'`.
- **Placed before** the `ATTEMPT_LIMIT_REACHED` check, so the true cause is named (C-12).
- `start_assessment` raises with it, as it does for every reason (INV-27).
- **The code: `PASSED_IN_FORCE`.**

**3 · Exceptions the refusal must NOT catch (Bob's list, answered)**
- **(a) An approved, unused retake grant:** a governed exception. Unused means the same predicate as `percobaan_saya` and `daftar_pengerjaan.izin_belum_dipakai`: APPROVED and no sitting carries its `attempt_request_id`. **One helper, not a third copy.** Note that `percobaan_izin_jumlah` counts used grants too, so it is **not** the right test here.
- **(b) A set-aside or invalidated pass:** not counted, so `lulus_berlaku` is false, and the learner may sit within the limit. Resolving it is the teacher's or the school's (D5B-1).
- **(c) A non-official sitting in a real school** (TANPA_HASIL_RESMI): not counted, so no block.
- **(d) A key correction (recalculation):**
  - pass → fail unblocks, because it reads `hasil_murid_id`;
  - fail → pass blocks thereafter.
- **(e) The governed reset or reassessment route:** if one exists or is added, it must create its sitting through a grant (a) or through its own authorised path. **No such route is created in 322, and none is invented here.** Anything else is the owner's.
- **Not caught by design:**
  - **PRE_TEST:** no verdict, unchanged;
  - **non-certifying Uji Penguasaan:** unchanged in 322. The owner's rule names passing a certifying assessment. ~~Whether a non-certifying «target met» also blocks is **a question for Bob to put to the owner**, and is not built.~~ *(Answered by the owner at 07:42Z, ACTIVE-GOVERNANCE §5: non-certifying practice stays available, so it does **not** block. Pinned by case 7a.)*

**4 · Red first (db, rolled back, as the learner) and plants**
- **Cases:**
  1. 1 of 2, not passed → ok;
  2. 1 of 2, a certifying counted pass → `PASSED_IN_FORCE`, and `start_assessment` refuses;
  3. case 2 plus an approved unused grant → ok; after that grant is used → refused again;
  4. case 2 with the pass set aside (an override row) → ok within the limit;
  5. a key correction flipping pass → fail → ok; fail → pass → refused;
  6. a passed sitting in an `is_synthetic` school → refused; a non-official passed sitting in a real school → ok;
  7. ~~non-certifying passed → unchanged; PRE_TEST → unchanged;~~ *(Restated ~08:20Z, after the owner's decision of 07:42Z, ACTIVE-GOVERNANCE §5: «non-certifying practice remain[s] available». The question is answered.)* **7a.** A **non-certifying Uji Penguasaan with target met still starts** (`ok`; no PASSED_IN_FORCE): this pins the certifying-only boundary. **7b.** PRE_TEST is unchanged.
  8. a pass at 2 of 2 → the reason is `PASSED_IN_FORCE`, not `ATTEMPT_LIMIT_REACHED`;
  9. the `lulus_berlaku` ≡ `session_outcome.lulus` equality.
- **Plants**, each caught:
  - the pass check removed (2 → ok);
  - the original result read instead of `hasil_murid_id` (5 fails);
  - `sesi_disisihkan_bagi_saya` or a raw read used instead of the override row (4 fails);
  - `percobaan_izin_jumlah` used instead of «unused» (3's second half fails);
  - the check placed after the limit (8 fails).
- **App:** the screens follow `.ok`. ARC-C506-style app cases cover a pass with no offer, and the result page's line (Daisy's words) never promises a voluntary retake after a pass.
- **The terminal DO asserts:**
  - `may_start_assessment`'s source calls `lulus_berlaku` before the limit check;
  - `lulus_berlaku` reads `sesi_berlaku`, `hasil_murid_id`, `evidence_class_overrides` and `official_sessions`;
  - `lulus_berlaku` is revoked from clients;
  - `may_start_assessment`'s grants are unchanged (authenticated and service_role).

**5 · Staging:** 322 is added to ARC-STAGING-CHECKLIST.md as PENDING its sha.

## 322 exception (a) reconciled with Daisy (Bob 07:59Z): ruled. Pre-pass grants lapse; minta refuses after a pass at the RPC (2026-12-02 ~08:15Z)
- **What I verified:** `minta_percobaan` (20270121210000:835) does **not** require the attempts to be used up. Only the screen's `tindakanUntuk` does, and only below the limit. **At 2 of 2 a passed learner is offered «minta» today,** and the RPC would accept it. That is the gap Bob's point closes.
- **Ruled, Bob's reconciliation, with exact terms:**
  1. **A grant approved BEFORE the pass in force lapses.** «Before» means the grant's decision time is not after the **in-force result's** `computed_at`, the row `hasil_murid_id` points to. So a key correction that flips fail → pass also lapses an earlier grant.
     - **Plant:** a pre-pass, approved, unused grant must **not** unblock PASSED_IN_FORCE.
  2. **`minta_percobaan` refuses `PASSED_IN_FORCE`** when `lulus_berlaku` is true. That uses the same helper, at the RPC, not only the screen.
     - **`daftar_pengerjaan` exposes it,** either the refusal reason or a flag, so `tindakanUntuk` offers no «minta» for a passed learner **from the database's own word**, never a page-side pass test.
     - **`izin_belum_dipakai` reads false for a lapsed grant,** so the teacher never sees an unusable grant as pending.
  3. **A grant decided AFTER the pass in force still unblocks** in `may_start`. With (2), **no route creates one today**, so the clause is **dormant by design**: a future governed reassessment or exception route the owner creates needs no change to `may_start`. **That route is the owner's,** and 322 creates none.
- **What this means:** after a certifying pass, nothing in the product today can start another attempt. That matches «no voluntary retake after a pass». Invalidation (a set-aside or a correction to a fail) unblocks, as before.
- **Added red-first cases:**
  - **10.** A pre-pass approved unused grant, then a pass, gives PASSED_IN_FORCE (the plant above).
  - **11.** `minta_percobaan` on a passed learner gives PASSED_IN_FORCE at the RPC, at both 1 of 2 and 2 of 2.
  - **12.** For a passed learner, `daftar_pengerjaan` shows no «minta» offer and `izin_belum_dipakai` false.
  - **13.** A correction fail → pass lapses an earlier grant.
- **Staging:** 322 now also restates `minta_percobaan` and `daftar_pengerjaan`. The checklist gains both in its catalogue (`prosrc` contains `lulus_berlaku`), with `service_exec` unchanged.

## 322 first build (local; sha 187742f6…, red 0a582156, green 463eeb24, not pushed): two rulings, and it must take my 08:15Z terms (2026-12-02 ~08:25Z)
- **Crossed messages:** the build (08:08Z) predates my reconciliation ruling (08:15Z). **322 must also carry those terms before it is pushed:**
  1. **`izin_belum_dipakai` counts a grant only if it was decided after the in-force result's `computed_at`** (the `hasil_murid_id` row). So a pre-pass grant lapses (cases 10 and 13).
  2. **`minta_percobaan` refuses PASSED_IN_FORCE** via `lulus_berlaku` (case 11).
  3. **`daftar_pengerjaan` is restated onto the one `izin_belum_dipakai` helper,** so a lapsed grant reads false and «minta» is not offered for a passed learner (case 12).
     - **This answers Second Eye's question: in 322, not later.** Leaving the inline copy would be a second rule for the same fact, and it would disagree after a pass.
- **The suspended learner: CONFIRMED, and a real finding.** The database allowed `may_start` and `start_learning_session` for a learner with an open `person_suspensions` row.
  - The Auth ban stops sign-in, so it was not reachable from the product. **But the rule belongs in the database (defence in depth).**
  - **`PERSON_SUSPENDED` is accepted** as the code: checked right after NO_PERSON, using the existing `orang_ditangguhkan`, and DO-asserted. **Keep it in 322.**
  - *Could reasonably have been anticipated:* yes, by me. My AR-B suspension sweep covered sign-in and the screens, not the start predicate.
- **Case 4s** (a pass set aside in a synthetic school, pinning the override-row read): **accepted.** It is the right way to make the plant catchable.
- **The app side:** `ulangDalamBatas` reads `may_start_assessment(post).ok` directly, not `assessment_orientation`. **Accepted.** /penguasaan names the refusal in Daisy's words rather than a silent redirect, which is also accepted and better.
- **On push:**
  - the final sha;
  - the body checked against `pg_get_functiondef` of each restated function (`may_start_assessment` 20270121210000; `minta_percobaan` 20270121210000:835; `daftar_pengerjaan` latest at 320; `percobaan_saya`);
  - the DO asserts;
  - cases 1–13 plus 4s and the plants;
  - lint and tsc.
  - Then 322 is completed in the checklist.

## PERSON_SUSPENDED and live sessions (Daisy a91a3c57 via Bob 08:11Z): answered from the record. The app maps it to the generic sign-out, never named (2026-12-02 ~08:35Z)
- **1. Does a suspension end live sessions? YES.** The path:
  - `tangguhkan_akun` (20270114100000:692; also 20270113130000:133) calls `akun_kunci(p_person, true)`;
  - that calls `akun_rotasi` (20270126100000), which:
    - rotates the Auth password to a random secret;
    - clears every one-time and flow token;
    - **ends every session** (`sesi_akhiri_orang`, PINTAR's own `device_sessions` record);
    - **deletes every refresh token**.
  - **The effect:** the proxy's session and device guard refuses the next request, and the learner is sent to sign-in. An already-issued access token is still checked against the ended session row by the proxy, so the learner cannot continue mid-flow.
- **2. So PERSON_SUSPENDED is defence in depth.** It is reachable only in a narrow race (a request already past the proxy when the suspension commits). **Not a separate finding.**
- **Ruling, for the app:**
  - **PERSON_SUSPENDED is never named to the learner.** The app maps it, wherever `may_start` or `start_assessment` returns or raises it, **to the generic sign-out → sign-in path, exactly as an ended session is handled.** No mid-assessment notice and no distinct wording.
  - That is consistent with rulings 17, 96 and 98, and with L-78 / CI-2: a suspended state is never disclosed from outside.
  - **Daisy: no learner words.** Agreed.
  - **Pinned in 322's app half:** a static or app case shows PERSON_SUSPENDED takes the sign-out path, and that no `hle` key names a suspension on any learner surface.
- **The staff side is unchanged:** teachers already see `murid_aktif` and the held state. The code is for the database and logs only.

## 322 round 2 (local: red 4a00bdab, green 31709243; app 63a74b30/e6c381f0): Second Eye's putuskan finding ACCEPTED; the daftar_pengerjaan column ACCEPTED with a disclosure gate, D322-1 (2026-12-02 ~08:45Z)
- **The finding: `putuskan_percobaan` creates a post-pass grant.** A request still PENDING when the learner passes, approved afterwards, has `decided_at` after the pass, so it unblocks.
  - That breaks my «no route creates one» (08:15Z), which I strike in substance here. **Correct, and it is Daisy's realistic path.**
  - **Ruled: `putuskan_percobaan` refuses APPROVE** when `lulus_berlaku` holds for the request's learner and line. **DECLINE stays allowed.**
  - A restated body, a DO assert, and a red case: a pending request, then a pass, then approve is refused and decline is ok. **13b then stays truly dormant.**
  - *Could reasonably have been anticipated:* yes, by me. I looked at `minta` and not at the decide step.
- **`daftar_pengerjaan` gains a trailing column for the pass: ACCEPTED, but its name and its value are gated (D322-1).**
  - **What I verified:** `CAN_MANAGE_SITTINGS` is held by EDUCATOR, HEAD_OF_DEPARTMENT **and INSTITUTION_ADMIN** (20270114100000:1140–1145).
  - **But INSTITUTION_ADMIN does not hold `CAN_VIEW_LEARNER_RESULT`** («an administrator is not an examiner», 20260924100000 R6). So «a teacher who can manage sittings already sees the result» **is not true for every reader of this list.**
  - **D322-1:** the column carries the pass **only for a reader who may view the learner's result:** `case when can_on_node('CAN_VIEW_LEARNER_RESULT', p_kelas) then lulus_berlaku(...) end`, and **null** otherwise. Name it accordingly, e.g. `lulus_berlaku` with that gate stated in the registry note.
  - **For a reader without the capability:**
    - `tindakanUntuk` must **not** offer «minta» when the column is null and the row otherwise qualifies. The simplest form is to offer «minta» only when the column is **false**, never on null. A reader who can't see results can't judge a retake on merit in any case.
    - `kesempatan.gugur_lulus` is never shown on null.
  - **The refusal codes follow the same gate.** `minta_percobaan` and `putuskan_percobaan` raise `PASSED_IN_FORCE` **only to a reader who may view the result.** Any other actor gets the existing generic refusal (`SITTING_NOT_ALLOWED`), so a refusal never discloses a verdict.
    - In practice the screen no longer offers it to them, so this is defence in depth.
  - **Red cases:** as an institution admin in the class, the passed learner's column is null and gives no «minta»; `minta` refuses generically, not with PASSED_IN_FORCE. As the teacher, the column is true and the refusal is PASSED_IN_FORCE.
- **Case reconciliation:**
  - **10, the setup grant decided 1h before the in-force computed_at:** accepted. It is the same predicate. I don't need the full product path for 10, because 13 now covers the product path.
  - **11:** 1 of 2 and 2 of 2, accepted.
  - **12:** every row, plus the executed `tindakanUntuk` half, accepted.
  - **13:** accepted as rewritten.
  - **13b:** accepted.
- **F03-T08 restated** (the first sitting non-certifying, INV-11 still proven): **accepted.** It relied on a retake after a pass, which the owner has now ruled out. Restating it is correct, not a weakening.
- **PERSON_SUSPENDED:** confirmed at 08:35Z. Suspension ends live sessions (`akun_rotasi`), and the app maps the code to the generic sign-out.
- **Then the final sha,** and I review the whole of 322.

## A request PENDING when the learner passes (Daisy c80373fd via Bob 08:31Z): the DERIVED lapse is ruled sufficient, with D322-1 applied to its words (2026-12-02 ~08:55Z)
- **Derived, not a stored LAPSED state.** Approving is refused (PASSED_IN_FORCE) while `lulus_berlaku` holds, and declining stays allowed. **This is better than a stored state:**
  - if the pass is later invalidated (a set-aside, or a correction to a fail), `lulus_berlaku` turns false and the still-PENDING request becomes decidable again, **as it should**;
  - a stored LAPSED would have to be undone by hand.
- **The audit trail stays whole:** the request row is unchanged (who asked, when, why), and an eventual decision is recorded as now. Nothing is rewritten.
- **D322-1 applies to the words.** «…murid sudah lulus…» discloses a verdict.
  - It is shown **only to a reader who may view the learner's result** (`CAN_VIEW_LEARNER_RESULT` over the class; `percobaan_antrean` already gates its result figure the same way).
  - Anyone else reads a neutral «Permintaan ini tidak lagi menunggu keputusan.», with no reason.
  - The refusal code follows the same gate: PASSED_IN_FORCE to an authorised reader, SITTING_NOT_ALLOWED otherwise.
  - Daisy words the neutral form.
- **Inherited by AR-D (recorded here and in ARD-PREREVIEW-CONDITIONS.md):** kind C (extra-attempt requests) in `menunggu_saya` excludes a request whose learner has a pass in force (`lulus_berlaku`). That is D-3 (actionable only): approving is refused, so it isn't «waiting for you».
- **Red cases (in 322):**
  - pending → pass → approve as the approver is refused (PASSED_IN_FORCE if they may view the result, generic otherwise);
  - decline is ok;
  - after a set-aside of the pass, approve is ok again.

## 322 round 3 (local: red 0831e966, green 8cafdd1e): 10f accepted; the pengerjaan_tolak restatement accepted; the PENDING-at-pass request ruled (b), a derived lapse (2026-12-02 ~09:05Z)
- **10f, the correction to term 1: ACCEPTED, and it is the intended reading.**
  - The time bound applies **only while `lulus_berlaku` holds**. A grant decided before a FAIL in force (a recomputation landing later) stays live.
  - My 08:15Z wording («decided after the in-force result's `computed_at`») was the rule *for a pass*. **I didn't make that explicit, and A1-S05 rightly caught the over-broad build.**
  - The plant (the bound without the pass) being caught is required.
- **`pengerjaan_tolak` restated** (from 20270121220000) with PASSED_IN_FORCE's message, service_role only and DO-asserted, and the code added to `KODE_PENGERJAAN_DB`, so the A1-K01 contract holds: **accepted.**
  - **The D322-1 branches stay explicit if/else**, so each raised code is visible to the contract.
  - **On push I check** that its body is otherwise identical to the 20270121220000 base and that its grants are unchanged.
- **A request PENDING when the learner passes: ruled (b), Daisy's lapse. This supersedes my 08:55Z (a).**
  - **The reason:** it is the same rule as the lapsed grant, and no approver is asked to «decline» what nobody judged.
  - **Still derived. No write, no new status:**
    - `percobaan_antrean` leaves out a request whose learner has `lulus_berlaku`;
    - `putuskan_percobaan` refuses **both** decisions after a pass (PASSED_IN_FORCE to a reader who may view the result, SITTING_NOT_ALLOWED otherwise; D322-1);
    - the row stays PENDING in the table, and the pass's result row is the record.
  - **Reversible by itself:** if the pass is invalidated (a set-aside, or a correction to a fail), the request reappears in the queue and becomes decidable. **A red case is required for that.**
  - **The teacher's row** (PENDING with a pass in force) reads `kesempatan.gugur_lulus_diminta` **only for a reader who may view the result** (D322-1), and the neutral form otherwise.
  - **AR-D kind C** drops it with the queue, as inherited.
  - **Red cases:** approve and decline both refused after a pass; the queue leaves it out; after a set-aside it is back and decidable; the D322-1 split by reader; **a plant** (decline left allowed) is caught.
- **Then:** Daisy's words, a fresh full run, and the final sha.

## 322 final, announced (~09:10Z): sha 761693da… declared; review waits for the push; Z-K01-01 ruled (2026-12-02 ~09:20Z)
- **Declared:** `supabase/migrations/20270128190000_no_voluntary_retake_after_a_pass.sql`, sha256 `761693dac7438376c3c34caad7d307aad23dea5b7c589957680123cbad3ca41b`. The head is 519801e2 (local).
  - **At 09:20Z the remote ar79/ar-c is still at 6ff7a507,** with no 322 file, so nothing is verified yet. Bob's «built and green (618489b1)» and the 1464/4 runs are the builder's word.
  - **Required, once pushed:**
    - the sha recomputed;
    - each restated body diffed against the base Second Eye named (may_start and minta @20270121210000; putuskan @20270114100000; antrean @20270123130000; daftar @320; tolak @20270121220000);
    - grants and registry unchanged except as stated;
    - `lulus_berlaku` and `izin_belum_dipakai` revoked from every client role and DO-asserted;
    - ci green from the API on the pushed head.
  - The four local failures: DR-S14 and DR-D02 are named as CI-only. **They count only if CI shows them green.**
- **Z-K01-01, a fixture restated** (a sealed PASS original, then a later ordinary recalculation to 0.1):
  - **What the code says** (20270115110000:493–502, O41-21 with D14): `hasil_murid_id` is the latest *governed* correction, else the sealed original. An ordinary recalculation keeps the learner's original (D14). The certificate decision reads the same pointer (:1119–1122). The teacher's queue reads the chain end (`hasil_terkini_id`).
  - **So the disagreement is designed (D14), not a defect, and 322 follows the learner's result and the certificate:** one rule for «passed». I keep my condition. **No new finding.**
  - **Recorded as an observation, O-322-1 (Low).** Where an ordinary recalculation lowers a sealed pass, the learner is passed (and certifiable) while staff reports read the lower figure.
    - The request leaves the queue, so no approver meets a «fail» figure with a «passed» refusal **on the queue**.
    - **Whether D14 should still govern the retake rule** is the owner's. It goes to them through Bob, and nothing blocks.
    - *Could reasonably have been anticipated:* yes. D14's split was known when I set the condition at 08:15Z, and I didn't name its effect on the queue.
  - **Restating the fixture is accepted only if:**
    - (i) D11's own assertion (the queue's figure is the chain end) is unchanged;
    - (ii) the original world is **kept as a new case**, «a sealed pass, then a lower ordinary recalculation → `lulus_berlaku` true, the request lapsed, `may_start` refuses», so D14 under 322 is pinned rather than written out of the suite;
    - (iii) the audit builder, who owns Z-K01, acknowledges both restatements (-01 and -03) in writing.

## 322 at d458de39: VERIFIED except one grant widening. NOT MET until it is fixed (2026-12-02 ~09:55Z)
**How it was read:** the pushed head d458de39 was checked out, and migrations 1–321 were applied from empty to a local Postgres 16 (with the shape file and pg_cron). I took `pg_get_functiondef`, the privileges and the registry for the nine functions, applied 322, and read them again. The diffs below are BEFORE (the 321 head, the latest restatement) against AFTER.
- **The sha: MET.** Recomputed from the pushed file: `761693dac7438376c3c34caad7d307aad23dea5b7c589957680123cbad3ca41b`. It equals the declared one.
- **The bodies: MET.** Each restated body equals its 321-head definition **plus only the stated block**; no later restatement was lost.
  - `may_start_assessment`: PERSON_SUSPENDED first; PASSED_IN_FORCE before the limit, unless `izin_belum_dipakai`.
  - `percobaan_saya` and `daftar_pengerjaan`: the copied grant test is replaced by the one helper. `daftar_pengerjaan` gains a trailing `lulus_berlaku`, null unless the reader holds CAN_VIEW_LEARNER_RESULT on `p_kelas` (D322-1).
  - `minta_percobaan`: the pass check, with the D322-1 if/else.
  - `putuskan_percobaan`: both decisions are refused after a pass, (b). The check comes after the authorisation, the already-decided check and the reason checks, so nothing is disclosed before `boleh_putuskan_percobaan`.
  - `percobaan_antrean`: the one filter.
  - `pengerjaan_tolak`: one message line added.
- **The new helpers: MET.**
  - `lulus_berlaku` reads `sesi_berlaku`, `hasil_murid_id`, the override row and `official_sessions`, with `is_synthetic` per scope ruling (a). It never reads the reader-relative set-aside.
  - `izin_belum_dipakai` applies the time bound only under `lulus_berlaku` (10f).
  - Both are definer, and revoked from PUBLIC, anon, authenticated **and service_role**.
- **The registry: MET.** Only `daftar_pengerjaan`'s note changes; its exposure and authorisation are unchanged.
- **FINDING 322-G1 (Low): an undeclared grant widening. Not met.**
  - `service_role` EXECUTE goes **f → t** on `minta_percobaan(uuid,text)` (322:494) and `putuskan_percobaan(uuid,boolean,text)` (322:354). It was `authenticated` only since 20270114100000:827/871 and 20270121210000:891.
  - **No reason is given in the migration, and no caller needs it.** The callers are `src/app/mengajar/pengerjaan-aksi.ts:70` and `src/app/konfigurasi/kesempatan/actions.ts:29`, both through the user's session; nothing in `scripts/`, `audit/`, `.github/` or `src/proxy.ts`.
  - **Impact:** small today, because both refuse with no `current_person_id()`. But it is the exact f → t that the staging checklist (§4) stops on, and ADR-0021 closes by construction.
  - The DO asserts don't pin `service_role` for these two, which is why the tests didn't see it.
  - **Required:** grant both to `authenticated` only, as at their bases (or a written reason in the migration, for my ruling). Add a DO assert that `service_role` lacks them, and a plant. Then a new sha.
  - *Could reasonably have been anticipated:* yes. The grant line was rewritten beside `may_start_assessment`'s, which does carry `service_role`, and the asserts check only authenticated and anon.
- **A question, not a finding (Q-322-1):** `izin_belum_dipakai` takes the bound's `computed_at` from the result in force for **the assignment's own mode** (`d.mode`), while `lulus_berlaku` is the POST_TEST pass.
  - For a POST_TEST assignment (the only case `may_start` asks), these are the same sitting.
  - For another mode's assignment, read through `percobaan_saya` or `daftar_pengerjaan`, the bound compares against that mode's result time.
  - Please confirm this is intended, or restrict the bound to `d.mode = 'POST_TEST'`. A case either way.
- **Lint and tsc:** not run by me (no dependencies installed here). **Required: ci green, from the API, on the final head.**
- ~~**Still open:** the Z-K01 acknowledgement by the audit builder (iii); CI from the API on the final head.~~
- *(~10:05Z)* **Z-K01 conditions (i)–(iii): MET.**
  - (iii) Z-UX acknowledged in writing (09:14Z to Second Eye, 09:42Z to me).
  - I read the d458de39 diff myself:
    - (a) Z-K01-03 asserts `antrean === "none"` explicitly for both learner (ii→right) and the untouched sitting. Nothing is skipped or removed.
    - (b) Z-K01-01 changes only the fixture (the original's mastery set to 0.3); D11's assertion is untouched.
    - (c) `selftest/arc-l166-izin.test.ts:226–228`: 14d asserts queue 0, approve and decline refused PASSED_IN_FORCE, and may_start refused PASSED_IN_FORCE. It runs in the suite (:250).
- **Still open:** 322-G1 (a new sha); Q-322-1; ci green from the API on the final head.

## 322 at a143b3ec, sha 086604ac…: MET in code. Required: ci green from the API (2026-12-02 ~10:30Z)
- **Read the same way as before:** from empty to 321 on a local Postgres 16, the catalogue, 322 applied, the catalogue again. Only 322 changed between d458de39 and a143b3ec under `supabase/` (+16/−4).
- **The sha: MET.** Recomputed `086604ace5a10736ba4b210fcf984ce70851cefeb5baa46f067c25e398b8fe95`, equal to the declared one. It supersedes 761693da….
- **322-G1: MET.**
  - `minta_percobaan` and `putuskan_percobaan` have exactly their base privileges: authenticated t, anon f, service_role f. **The grant diff from 321 to 322 is now only the two new helpers** (f/f/f, definer).
  - The DO assert and plant were reported by Second Eye: red 29a7a5a1, green 44d8e1f2.
  - **The cause, accepted:** under Supabase's default privileges service_role already held both, so the explicit grant looked like no change.
  - **For staging:** if §3's BEFORE shows `service_exec` **t** for these two (the platform default), the AFTER **f** is this fix, a narrowing, and expected. Any other change still comes to me.
- **Q-322-1: answered, MET.** It was not intended. The only body change from the previous 322 is `and d.mode = 'POST_TEST'` in `izin_belum_dipakai`'s bound, so a Pemetaan Awal grant no longer lapses at a pass.
  - Case 10p and its plant were reported red then green.
  - *Could reasonably have been anticipated:* yes. My 08:15Z term (1) said «the result in force» without naming the mode.
- **Every other body is identical to the d458de39 build I verified at ~09:55Z.**
- **The Z-K01 conditions stay MET.** The tests are unchanged under `supabase/`, and Z-UX re-reads them on a143b3ec.
- **Verdict on 322's code: MET.** **Required: ci green from the API on the final frozen head** (lint and tsc included, and DR-S14 and DR-D02, which run in CI only). The 1466/2 run is the builder's word.

## Row 7 world, W18 restated for 322 (audit-79-world 52de2f41): ACCEPTED (2026-12-02 ~10:35Z)
- **What changed:** `audit/dunia/12-w18.sql`. Lukman's first R2 sitting in 8R is now below the target (both answers wrong), so his 8Q sitting is a retake within the limit and not after a pass. Before, the world failed to load on PASSED_IN_FORCE. **This is 322 working,** not a defect in it.
- **W18's point is unchanged.** The cases it carries are R2 withheld as «moved» (a cell of 1 in 8R) and 8R under the minimum sample (1 of 5). They count learners and sittings by class, not scores, and the current sittings stay 5 in 8P and 5 in 8Q. The old sitting's score doesn't enter a withheld mean.
- **No guard is bypassed:** the sitting goes through `dunia.duduk` with chosen answers.
- **The Z-K01 tests on a143b3ec:** Z-UX reports them byte-identical to d458de39, and 14d untouched. That matches my own read.
- **Required, as before:** row 7's counted runs, preflight then journeys, as API conclusions.

## Row 7: the audit builder's journey B evidence (audit-79-world 743cd536) read; the code verdict, with what still has to be counted (2026-12-06 ~22:30Z)
**What I read:** `audit/79/tangkapan/01709119/row7-journey-b/` (BACA.txt, both logs, both journey.json, the red patch), and `git diff a143b3ec 01709119`.
- **The product is unchanged since the 322 head I verified.** a143b3ec to 01709119 (and to 404d176f) touches only `audit/journey.mjs` and the ARC-BUILD record. So 322 MET at 086604ac stands for the frozen code.
- **GREEN, 85 pass, 0 fail, 1 blocked (BD11, environment).** S21k, S21l, S21m, S21d, S22b and S26b all PASS. BD11 is blocked for want of Firefox and WebKit (Chromium's two halves pass). **A blocked step is not a pass.**
- **RED on main 5cbf08cf plus the same journey diff: 80 / 3 / 3.** Each FAIL is main lacking the change, for the product reason the log names:
  - S21d: the home card reads «Selesai · belum mencapai target» and no second attempt is offered;
  - S22b: main says «di bawah target · 50%», AR-C says «Belum lulus · 50% (target 60%)»;
  - S21k: «Mulai Uji Penguasaan» is not offered on main.
  S21l and S21m are BLOCKED from S21k, so they are not red on their own. **The red is valid for S21d, S22b and S21k.**
- **The journey.mjs changes since a143b3ec (read line by line):**
  - **S21d is stronger:** it asserts the exact sentence «Kesempatan ke-2 dari 2 dapat dikerjakan.» and a home that is not «Selesai · Belum lulus».
  - **S21k:** it waits for the record (PENDING, then APPROVED). Waits only.
  - **S21l:** it confirms its answer with «Simpan jawaban ini» and waits for IN_PROGRESS, as S21 does. The step's assertions are unchanged.
  - **S26b is restated:** it was «the class figure equals the plan's comprehension (HARAP.paham)» and is now «Sari reads exactly the percentages Budi read before the change» (non-empty). It tests the same inheritance. **It no longer asserts an absolute figure,** but S22 still asserts the plan's figures independently, so nothing is left unguarded. **Accepted.**
- **Not counted, by my rule:** this is a local run, so it is the builder's word. The seven earlier runs they list as not counted (two precondition runs, 06:56Z, 09:38Z VOID, 09:41Z, 10:29Z) stay out.
- **Verdict:** **row 7's code and its steps: ACCEPTED.** The counts become row 7's counted green only when the journeys workflow shows them **from the API on the frozen head**. BD11 must be green there too (Firefox and WebKit run in CI). **I don't count a BLOCKED BD11.**
- **Open for row 7:** the L-166 walk (the audit builder, running); the API journeys on the frozen head; CI green on the same head.
- *Could reasonably have been anticipated:* the S21d and S22b expectations were restated for L-166, which I should have asked for in my 08:15Z terms. The old steps could only pass on a world 322 now refuses.

## Row 7: the L-166 walk (audit-79-world 8832b7dd) read (2026-12-06 ~22:40Z)
- **What it shows:** GREEN locally on 404d176f (product a143b3ec), Chromium, ID, at 1280, 390 and 320. 24 steps reached, 11 assertions per width, all green, exit 0.
  - L1: within the limit, the offer is on the home, result, chapter and /lanjut with «Kesempatan ke-2 dari 2 dapat dikerjakan.», and «Mulai» opens a new sitting.
  - L2: after a pass, nothing is offered, and /penguasaan shows «Anda sudah lulus…» with no form.
  - L3: «minta» only at used-up, never for the school admin (D322-1).
  - L4: the lapsed grant. Her teacher reads «Tidak lagi diperlukan…»; the admin sees neither that line nor «minta»; she gets the passed page.
- **It exercises my 322 conditions through the screens:** the pass refuses a start, the lapse, and D322-1 (no verdict to a reader without CAN_VIEW_LEARNER_RESULT). L3-admin and L4-admin are the two I most wanted.
- **Red first:** recorded on ffe87609 (eec5fdc1): 6 of 11 red by themselves, 5 by plant. **One note:** L1-kesempatan's read was changed after that red (e49a8c3f), so its red was by the earlier, stricter read. The same sentence is asserted by S21d, which is red on main, so nothing is unguarded. **Accepted.**
- **Not counted (a local run).** Same requirement as above: the API journeys on the frozen head, BD11 included, plus ci green. **Row 7's counted verdict is still pending those.**

## Product change after my reading: ar79/ar-c 1cc17a7a (Daisy F1; ARC-L1669): presentation only, CONFIRMED (2026-12-06 ~23:45Z)
- **`git diff 404d176f 1cc17a7a -- src supabase scripts .github src/proxy.ts package.json` is one hunk:** `src/app/belajar/[tugas]/lanjut/page.tsx`, the guard `!disetujui && (target …)` becomes `!disetujui && !ulangBatas && (target …)`. **Nothing under supabase, scripts, .github or src/proxy.ts, and no dependency change.**
- **Presentation only:** `ulangBatas` is the value the page already computes from `ulangDalamBatas` (the database's own `may_start_assessment` answer) at line 59. Nothing is read, granted or refused differently.
- **It fails safe:** `ulangBatas` is null when the retake is approved, or when the call errors (`.catch(() => null)`). The verdict card then shows as before, so an error shows more and never less.
- **The tests restated** (arc-c3 ARC-C307; journey S21d's `belumTarget`) pin the new behaviour, and S21d is stronger: the offer present, no `[data-target="belum"]`, no «Belum lulus», one review link inside the offer block.
- **Consequence for evidence:** S21d changed, so **the frozen head moves to 1cc17a7a, and S21d's green on 01709119 no longer covers it.** The counted journeys and ci must be from the API on 1cc17a7a. The earlier local evidence stays the builder's word.
- **322 MET at 086604ac is unaffected** (no supabase change).

## Row 7: Daisy's stale-page cases L5 and L6 (audit-79-world b12f4bb6) read (2026-12-06 ~00:05Z)
- **What it shows:** green locally on 089831a8, 9/9 at 1280, 390 and 320; red on ffe87609, 9/9.
  - **L5:** a stale «Atur»: «minta» after the pass shows the passed-in-force sentence, and **no request is recorded**.
  - **L6:** a stale queue on /pimpinan: «Setujui» and «Tolak» after the pass both show the sentence, and **the request stays PENDING** (neither APPROVED nor DECLINED). This is my round-3 (b), seen through the screen.
- **Product relation:** 089831a8 is an ancestor of ar-c, and the product diff from it to the current head 1cc17a7a is the one `lanjut/page.tsx` guard I confirmed earlier. So the evidence applies to L5 and L6 unchanged.
- **D322-1 on this screen:** the approver in the capture is the head of school (DEAN), who holds CAN_VIEW_LEARNER_RESULT (20260924100000:153), so the pass sentence is correct for them. **These cases don't show the generic refusal for a reader without that capability.** That case is covered by ARC-L1664 (D322-1) and the walk's L3-admin and L4-admin, so there's no gap.
- **Status:** accepted as evidence, **local, not counted.** Row 7's counted verdict still needs the API journeys on 1cc17a7a (BD11 included) and ci green.

## Row 7: L1 on the current head (audit-79-world bae47513) read (2026-12-07 ~00:10Z)
- **GREEN locally on 1cc17a7a, 15/15 at 1280, 390 and 320.** The app was stamped 1cc17a7a inside the run's own gate. **F1 is fixed on screen:** no amber verdict card under the in-limit offer on /lanjut, and its plant still turns the check red.
- **L5 and L6 were not re-run on 1cc17a7a.** That's accepted: the product diff from 089831a8 to 1cc17a7a is the one `lanjut` guard, which doesn't touch the «Atur» or queue paths.
- **Local, not counted.** Row 7's counted verdict still needs the API journeys (BD11 included) and ci green on 1cc17a7a.

## AR-C FREEZE VERIFIED, and ROW 7 COUNTED: MET, on PR #51 head 1cc17a7a (2026-12-07 ~01:20Z)
**Every figure below is read by me from the API (`gh api` REST), not from a report.**
- **The head:** PR #51 is open, base main, **head `1cc17a7a1add5cbd2f7adece930242f0f5e36ca8`**, mergeable_state **clean**, 219 ahead of main and 0 behind (main 9927cfbf). It is the head the evidence was taken on, with no later push.
- **ci (pull_request), run 47721509674: completed / success,** 00:18:25Z to 00:58:07Z, on that sha. **All 21 check runs on the commit are success** (`check-runs`: total 21, 0 not success).
  - `install · lint · typecheck · build` (146310523325): success, completed 00:22:41Z. **Lint and tsc are green.**
  - `selftest contract (strict, local stack)` (146316072103): success, 00:57:59Z. **The log reads «1610 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN».** DR-S14 and DR-D02 both PASS in it.
  - Both migration jobs (the upgrade path and the clean database plus seed), the guard, the baseline and the red-case jobs: success.
- **Journeys, run 47721527993 (workflow_dispatch, «audit · end-to-end journeys (local stack)»): completed / success,** 00:18:35Z to 00:54:23Z, on that sha.
  - **Job A** (146310049601), «every role's screens in the seeded world»: 90 steps PASS in its log, with no FAIL or BLOCKED.
  - **Job B** (146310049205), «Gladys's path from an empty production-like database»: **`TALLY {"PASS":86}`**, no FAIL or BLOCKED.
  - **BD11 PASS** in Chromium, Firefox and WebKit (job B installs all three).
  - **Row 7's steps S21d, S21k, S21l, S21m and S26b: PASS** in the log.
- **ROW 7: MET.** The red was recorded on main (80 / 3 / 3: S21d, S22b and S21k fail for the product reason, S21l and S21m blocked from S21k), and the green is now counted from the API with BD11 green. The L-166 walk, L1, L5 and L6 stay the builder's local evidence, which I accepted but do not count. Their steps run in the journeys above.
- **Freeze verification, MET:**
  - the head is the frozen head;
  - **322 is unchanged at sha `086604ace5a10736ba4b210fcf984ce70851cefeb5baa46f067c25e398b8fe95`** (no supabase change since a143b3ec, checked on the 1cc17a7a diff);
  - ci and the journeys are green on that sha, from the API.
- **Remaining before staging:** (1) **my promotion verdict needs one more API reading on the merge commit:** ci green on it, and `staging · database and sign-in` green on the merge. (2) **At the frozen head, I recompute the shas of 319, 320, 321 and 322.** (3) Bob runs the checklist's step 0 and the BEFORE reads. (4) The merge is the owner's.
- *Could reasonably have been anticipated:* nothing new in this section.

## Freeze walk on 1cc17a7a (audit-79-world 689f70bc) read (2026-12-07 ~01:40Z)
- **Z-UX's report:** J3 with AR-C, 24 assertions green; J4 with AR-C, 18 green; L-166 L1 to L6, 45 green, **now including L5 and L6 on 1cc17a7a** (stale «Atur»; stale queue, setuju and tolak: the exact passed-in-force sentence, no request added, no decision recorded). Each part's gate read READY on the stamped 1cc17a7a build with migration 20270128190000. A first attempt at 00:31:43Z is VOID (Docker down before any step), and is not counted.
- **Status:** a local run, so the builder's word. I accept it as **supplementary evidence only.** It closes my earlier gap that L5 and L6 ran on 089831a8: they are now also seen on the frozen head.
- **My counted freeze verification stands on the API runs (ci 47721509674, journeys 47721527993),** unchanged. No product red.

## AR-C staging step 0 and BEFORE/AFTER: ONE CURRENT SET (kept current; supersedes the scattered drafts above) (2026-12-01 ~10:00Z; shas and shape updated ~10:20Z)
**Read-only, counts and catalogue only, no names. Run by Bob in the morning batch. I don't query staging.**
- ~~**319** `20270128160000_one_rule_for_the_result_in_force.sql`: the sha **will change** (C-B1 and C-B2 pending). Last verified `ebdc2adc…`.~~ *(Superseded ~10:20Z.)*
- **319** `20270128160000_one_rule_for_the_result_in_force.sql`: **`e4543431c00e436d29d1529a7f8cfb490b227ff6e810ccc559927c3906b7fc4b`**, verified at 0bbf936a (C-B1 and C-B2 MET).
- ~~**320** `20270128170000_the_learner_is_told_when_it_ended.sql`: `501dce5a…`, verified at 6059a20c and 76ddcb50.~~ *(Superseded ~10:20Z.)*
- **320** `20270128170000_the_learner_is_told_when_it_ended.sql`: **`a72b4c3de19de2eefa6bee3f84af12239960db40d6d9cc693814d750abafd956`**, verified at 0bbf936a. It differs from `501dce5a…` in two header comment lines only.
  - ~~**PENDING (~11:20Z):** 320 is to be amended in place again, adding `pengerjaan_saya.berbatas_waktu`. Not for staging until the new sha is verified here.~~ *(Resolved ~11:40Z.)*
- **320, CURRENT (~11:40Z):** **`79c03aed841f62659fe75994f7172569bb64b2a1cbb1f83b458ce1a6f6f2908b`**, verified at 23868e95. It supersedes `a72b4c3d…` above.
- **321, ADDED (~23:20Z):** `20270128180000_a_sitting_not_counted_says_so.sql`: **`c800f2106c129abb0a9034212c47b1004483c9a28a5089ee8f6a228b9563e301`**, verified at fc737b76. DDL only (restates `session_outcome`); it writes no data. **Add `'session_outcome'` to the catalogue query's `proname in (…)` list.**
  - **Expected BEFORE:** auth t, anon f, definer t; `asks_l134` f; `prosrc` contains no `official_sessions` and no `is_synthetic`.
  - **Expected AFTER:** auth t, anon f, definer t; `asks_l134` **t**; `prosrc` contains `official_sessions`, `is_synthetic` and `'keadaan', 'RESMI'`; `service_exec` equals BEFORE; the result type is unchanged (`jsonb`).
- **Neither writes learner or school data.** 319 updates the registry note for `my_cycle_state` and inserts the `berlaku_murid_kelas` registry row.

```sql
-- step 0 (must be 0, else stop and bring to Sharon): legacy EXPIRED sittings the closer will never score
select count(*) as legacy_expired_unscored
  from public.assessment_sessions s
 where s.status = 'EXPIRED' and s.closure_kind is null
   and not exists (select 1 from public.assessment_results r where r.session_id = s.id);

-- BEFORE and AFTER (catalogue)
select p.proname,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('service_role', p.oid, 'execute') as service_exec,
       pg_get_function_result(p.oid) as result_cols,
       p.prosecdef as definer,
       p.prosrc like '%sesi_berlaku%' as calls_in_force_helper,
       p.prosrc like '%sesi_disisihkan_bagi_saya%' as asks_l134,
       p.prosrc like '%my_learning_history%' as reads_history,
       p.prosrc ~ '\mclosure_(by_person_id|reason)\M' as names_closer_or_reason
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.proname in ('my_cycle_state','hasil_belajar_sesi_orang','sesi_berlaku','berlaku_murid_kelas',
                     'pengerjaan_saya','daftar_pengerjaan')
 order by 1;
select function_name, exposure, authorization_kind, authorization_requirement, length(note) as note_len
  from public.client_rpc_registry
 where function_name in ('my_cycle_state','berlaku_murid_kelas') order by 1;
```

**Expected BEFORE:**
- `legacy_expired_unscored` is **0**.
- **`my_cycle_state`:** t/f, six columns, `reads_history` t.
- **`hasil_belajar_sesi_orang`:** f/f/f.
- **`pengerjaan_saya` and `daftar_pengerjaan`:** t/f, `asks_l134` t, `names_closer_or_reason` f. Record `service_exec` for each.
- `sesi_berlaku` and `berlaku_murid_kelas` are absent.
- The registry has the `my_cycle_state` row only.

**Expected AFTER:**
- **`my_cycle_state`:** t/f, **nine** columns ending `pre_in_force`, `post_in_force`, `post_percobaan_ke`; `reads_history` t; `calls_in_force_helper` t.
- **`hasil_belajar_sesi_orang`:** f/f/f, `calls_in_force_helper` t.
- **`sesi_berlaku`:** present, f/f/f, definer **f**.
- **`berlaku_murid_kelas`:** present, t/f, definer t, `calls_in_force_helper` t, **`asks_l134` t (C-B2)**. ~~Its result is `(assessment_assignment_id, mode, session_id, percobaan_ke, berlaku, bersertifikasi, dapat_dihitung)`, **to be confirmed against the new 319**.~~ *(Confirmed ~10:20Z.)* Its `result_cols` is exactly `TABLE(assessment_assignment_id uuid, mode assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean, bersertifikasi boolean, dapat_dihitung boolean)`, the string 319's DO asserts. `prosrc` also contains `release_is_professional` and `row_in_learning_context` (C-B1).
- **`pengerjaan_saya`:** t/f, `asks_l134` t, `names_closer_or_reason` **f**, `prosrc` contains `closure_at` **and `'berbatas_waktu', s.authoritative_deadline is not null`** (~11:40Z).
- **`daftar_pengerjaan`:** t/f, `asks_l134` t, its result ends in `berbatas_waktu boolean`.
- **`service_exec` equals the BEFORE value for every function.** If BEFORE is f and AFTER is t, it comes to me before closing.
- **The registry:** both rows. `berlaku_murid_kelas` is STAFF / CAPABILITY / CAN_VIEW_LEARNER_RESULT, and `my_cycle_state`'s exposure and authorisation are unchanged.
