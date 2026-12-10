# AR-C staging promotion: the read checklist (Sharon, 2026-12-02 ~01:00Z)

**For Bob, run once AR-C merges.** Everything here is read-only: counts and catalogue only, no names, no learner rows. I don't query staging; Bob runs it and reports the outputs verbatim, and I give the promotion verdict.
- **This supersedes** ARC-BUILD.md's «ONE CURRENT SET» section, which stays there as the history.
- **Verified at** ar79/ar-c 1d8978db, where all three shas below were recomputed.

## 0 · The set, and the order it applies in
Staging is at **318** (`20270128150000`, main's last migration). `staging.yml` applies pending migrations in filename order:

| # | File | sha256 (exact) | What it does |
|---|---|---|---|
| 319 | `supabase/migrations/20270128160000_one_rule_for_the_result_in_force.sql` | `e4543431c00e436d29d1529a7f8cfb490b227ff6e810ccc559927c3906b7fc4b` | `sesi_berlaku` (the result in force); `my_cycle_state` gains 3 columns; `hasil_belajar_sesi_orang`; new `berlaku_murid_kelas` + its registry row; `my_cycle_state` registry note |
| 320 | `supabase/migrations/20270128170000_the_learner_is_told_when_it_ended.sql` | `79c03aed841f62659fe75994f7172569bb64b2a1cbb1f83b458ce1a6f6f2908b` | `pengerjaan_saya` gains `closure_at`, `zona`, `berbatas_waktu`; `daftar_pengerjaan` gains `berbatas_waktu` |
| 321 | `supabase/migrations/20270128180000_a_sitting_not_counted_says_so.sql` | `c800f2106c129abb0a9034212c47b1004483c9a28a5089ee8f6a228b9563e301` | `session_outcome` returns TIDAK_DIHITUNG / TANPA_HASIL_RESMI / RESMI |
| 322 | *(PENDING, added ~08:15Z)* `supabase/migrations/20270128190000_no_voluntary_retake_after_a_pass.sql` | ~~*(declared ~09:10Z, NOT yet verified)* `761693dac7438376c3c34caad7d307aad23dea5b7c589957680123cbad3ca41b`~~ ~~*(~09:55Z: verified at d458de39, but NOT accepted: finding 322-G1, a service_role widening; a new sha follows)*~~ *(~10:30Z, verified at a143b3ec:)* **`086604ace5a10736ba4b210fcf984ce70851cefeb5baa46f067c25e398b8fe95`**. Recompute at the frozen head | `may_start_assessment` and `minta_percobaan` refuse `PASSED_IN_FORCE`; `daftar_pengerjaan` reflects it; new internal helper `lulus_berlaku` |

- **All three are DDL and registry metadata only. None writes learner or school data.**
- **Recomputed at the frozen head 1cc17a7a (PR #51), 2026-12-07 ~01:25Z: all four match the table above** (319 e4543431…, 320 79c03aed…, 321 c800f210…, 322 086604ac…). Main's last migration is 318 (20270128150000), so the order is exactly 319 → 320 → 321 → 322. **The ci and journeys runs on the frozen head are green** (ARC-BUILD.md, «AR-C freeze verified»). Still required after the owner's merge: ci green on the merge commit and `staging · database and sign-in` green, from the API.
- **Before the merge:** recompute each sha at the frozen head (`git show <sha>:<file> | sha256sum`). **Any mismatch: stop, and bring it to me.**

## 1 · Step 0 (BEFORE the merge; it must be 0)
```sql
select count(*) as legacy_expired_unscored
  from public.assessment_sessions s
 where s.status = 'EXPIRED' and s.closure_kind is null
   and not exists (select 1 from public.assessment_results r where r.session_id = s.id);
```
**If it is not 0, stop and bring it to me** (320's closer reading, row 4).

## 2 · The catalogue read (run BEFORE the merge, and again AFTER the promotion)
```sql
select max(version) as last_migration from supabase_migrations.schema_migrations;

select p.proname,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute')          as anon_exec,
       has_function_privilege('service_role', p.oid, 'execute')  as service_exec,
       pg_get_function_result(p.oid)                              as result_cols,
       p.prosecdef                                                as definer,
       p.prosrc like '%sesi_berlaku%'                             as calls_in_force_helper,
       p.prosrc like '%sesi_disisihkan_bagi_saya%'                as asks_l134,
       p.prosrc like '%my_learning_history%'                      as reads_history,
       p.prosrc ~ '\mclosure_(by_person_id|reason)\M'             as names_closer_or_reason,
       p.prosrc like '%closure_at%'                               as has_closure_at,
       p.prosrc like '%berbatas_waktu%'                           as has_berbatas_waktu,
       p.prosrc like '%release_is_professional%'                  as excl_professional,
       p.prosrc like '%row_in_learning_context%'                  as in_learning_context,
       p.prosrc like '%official_sessions%'                        as reads_official,
       p.prosrc like '%is_synthetic%'                             as reads_is_synthetic,
       p.prosrc like '%''keadaan'', ''RESMI''%'                   as says_resmi
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.proname in ('my_cycle_state','hasil_belajar_sesi_orang','sesi_berlaku','berlaku_murid_kelas',
                     'pengerjaan_saya','daftar_pengerjaan','session_outcome',
                     'may_start_assessment','lulus_berlaku','minta_percobaan',
                     'putuskan_percobaan','percobaan_antrean','izin_belum_dipakai')
 order by 1;

select function_name, exposure, authorization_kind, authorization_requirement, length(note) as note_len
  from public.client_rpc_registry
 where function_name in ('my_cycle_state','berlaku_murid_kelas','session_outcome') order by 1;
```

## 3 · Expected BEFORE (staging at 318)
- *(322, added ~08:15Z)* **`may_start_assessment`:** auth t, anon f; `prosrc` has no `PASSED_IN_FORCE`. **`lulus_berlaku`:** absent.
- `last_migration` = `20270128150000`; `legacy_expired_unscored` = 0.
- **`my_cycle_state`:** auth t, anon f; six result columns; `reads_history` t.
- **`hasil_belajar_sesi_orang`:** f/f/f (revoked from every client role).
- **`pengerjaan_saya`:** t/f, `asks_l134` t, `names_closer_or_reason` f, `has_berbatas_waktu` f.
- **`daftar_pengerjaan`:** t/f, `asks_l134` t, `names_closer_or_reason` f.
- **`session_outcome`:** t/f, definer t, result `jsonb`; `asks_l134` f, `reads_official` f, `reads_is_synthetic` f, `says_resmi` f.
- **`sesi_berlaku` and `berlaku_murid_kelas`:** absent.
- **Registry:** the `my_cycle_state` and `session_outcome` rows only.
- **Write down `service_exec` for every function present.**

## 4 · Expected AFTER (staging at 321; at 322 once it is added)
- *(322)* `last_migration` = 322's version. **`may_start_assessment`:** auth t, anon f, `service_exec` unchanged; `prosrc` contains `PASSED_IN_FORCE` and `lulus_berlaku`. **`lulus_berlaku`:** present; f/f/f (no client role); definer t. **`minta_percobaan`** and **`daftar_pengerjaan`:** `prosrc` contains `lulus_berlaku`; `service_exec` unchanged. *(~09:55Z)* **`putuskan_percobaan`** and **`percobaan_antrean`:** `prosrc` contains `lulus_berlaku`; **`minta_percobaan` and `putuskan_percobaan` `service_exec` f** (322-G1). *(~10:30Z)* If BEFORE shows them **t** (Supabase's default privileges), **t → f is expected**: the 322-G1 narrowing. Every other `service_exec` is unchanged. **`izin_belum_dipakai`:** present; f/f/f; definer t.
- `last_migration` = **`20270128180000`**.
- **`my_cycle_state`:** t/f; **nine** columns, ending `pre_in_force`, `post_in_force`, `post_percobaan_ke`; `reads_history` t; `calls_in_force_helper` t.
- **`hasil_belajar_sesi_orang`:** f/f/f; `calls_in_force_helper` t.
- **`sesi_berlaku`:** present; f/f/f; definer **f** (INVOKER).
- **`berlaku_murid_kelas`:**
  - present; t/f; definer t; `calls_in_force_helper` t; **`asks_l134` t** (C-B2); `excl_professional` t and `in_learning_context` t (C-B1);
  - `result_cols` **exactly** `TABLE(assessment_assignment_id uuid, mode assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean, bersertifikasi boolean, dapat_dihitung boolean)`.
- **`pengerjaan_saya`:** t/f; `asks_l134` t; **`names_closer_or_reason` f**; `has_closure_at` t; `has_berbatas_waktu` t.
- **`daftar_pengerjaan`:** t/f; `asks_l134` t; `result_cols` ends in `berbatas_waktu boolean`.
- **`session_outcome`:** t/f; definer t; result `jsonb` (unchanged); **`asks_l134` t; `reads_official` t; `reads_is_synthetic` t; `says_resmi` t.**
- **`service_exec` equals its BEFORE value for every function present in both.**
  - If any goes f → t, or a new function shows `service_exec` t without a reason in its migration, it comes to me before closing.
- **Registry:** `berlaku_murid_kelas` is STAFF / CAPABILITY / CAN_VIEW_LEARNER_RESULT. `my_cycle_state` and `session_outcome` have their exposure and authorisation unchanged (only `my_cycle_state`'s note length changes).

## 5 · Also required, from the API, for the promotion verdict
- AR-C's merge commit; **ci green on it, and on the frozen head before it**;
- the journeys green on the frozen head;
- `staging · database and sign-in` green on the merge.

All read with `gh api` REST, with run ids and times.

## 6 · Anything unexpected
Stop. Change nothing. Send me the exact output. **No fix is applied to staging by hand.**

## 7 · BEFORE read by Bob, 2026-12-07 ~01:15Z: ACCEPTED (Sharon ~01:30Z)
Bob read staging (keijhmdtsgrfvnvocfvk), read-only, and recorded it verbatim in the plan of record (8ad464a1 on claude/bob-41-master-plan). **Every value matches §3 and the 322 additions:**
- `legacy_expired_unscored` = 0; `last_migration` = 20270128150000.
- The three helpers of 319–322 are absent (sesi_berlaku, berlaku_murid_kelas, lulus_berlaku), and so is izin_belum_dipakai. `hasil_belajar_sesi_orang` is f/f/f.
- `may_start_assessment` has no PASSED_IN_FORCE; `session_outcome` says none of asks_l134, reads_official, reads_is_synthetic, says_resmi; `my_cycle_state` has six columns; the registry has my_cycle_state and session_outcome only.
- **`service_exec` t on `minta_percobaan` and `putuskan_percobaan`, f on `percobaan_antrean`.** So after 322 the expected change is **t → f on those two only** (322-G1), and `percobaan_antrean` stays f.
- **AFTER, to read once staging promotes:** use §2's query (it now lists putuskan_percobaan, percobaan_antrean and izin_belum_dipakai) and compare with §4. **Stop on anything else, and apply no fix by hand.**
- **My staging verdict needs, from the API:** the merge commit sha; ci green on it; `staging · database and sign-in` green on the merge.

## 8 · The merge, from the API (Sharon, 2026-12-07 ~01:50Z)
- **PR #51 merged** at 01:35:59Z by the owner's account, **merge commit `2fb7a3779d1ea5545d39da21045b816a969d8240`** on main (Bob reports it was merged under the delegated trial, ruling 117). The PR changed 368 files and **none under `.github/`, `CLAUDE.md` or `.claude/`** (all four pages of the file list read), so the owner-only merge rule doesn't apply.
- **`staging · database and sign-in` run 47730090780 on that sha: completed / success** (01:36:11Z to 01:37:14Z). Its log shows **319, 320, 321 and 322 applied in that order,** then «applied on staging: 322 (last 20270128190000); in the repository: 322».
- **ci run 47730090777 on the merge commit: in progress at 01:50Z.** My staging verdict still needs it green, and Bob's AFTER read.

## 9 · Staging AFTER (Bob, 2026-12-07 ~01:43Z) read against §4 (Sharon ~01:50Z)
**Every §4 expectation holds,** from Bob's verbatim output (plan of record 72e8284e): `last_migration` 20270128190000 (322); `my_cycle_state` nine columns ending `pre_in_force, post_in_force, post_percobaan_ke`; `hasil_belajar_sesi_orang` f/f/f; `sesi_berlaku` f/f/f, definer **f**; `berlaku_murid_kelas` t/f, definer t, with `asks_l134`, `excl_professional` and `in_learning_context` t and `result_cols` **exactly** as specified; `pengerjaan_saya` and `daftar_pengerjaan` as specified (the latter ends `…, berbatas_waktu boolean, lulus_berlaku boolean`); `session_outcome` t/f, jsonb, all four flags t; and the 322 additions: `may_start_assessment`, `minta_percobaan` and `putuskan_percobaan` carry PASSED_IN_FORCE and `lulus_berlaku`; `percobaan_antrean` and `daftar_pengerjaan` carry `lulus_berlaku`; `lulus_berlaku` and `izin_belum_dipakai` are f/f/f, definer t. The registry matches (berlaku_murid_kelas STAFF / CAPABILITY / CAN_VIEW_LEARNER_RESULT).
- **`service_exec` against BEFORE: unchanged for every function present in both, except `minta_percobaan` and `putuskan_percobaan` t → f, the expected 322-G1 narrowing.** Nothing went f → t on an existing function.
- **Ruling (1): `berlaku_murid_kelas` is new with service_exec t, and migration 319 gives no reason (finding 319-S1, Low).**
  - Cause: 319 revokes from public and anon only (lines 218–219), so service_role keeps Supabase's default.
  - **It fails closed:** the body's first act is `current_person_id()`, and a null person returns no rows (319 body, first lines). service_role carries no person and no role assignment, so it reads nothing, and the registry's own authorisation (CAN_VIEW_LEARNER_RESULT, a non-STUDENT audience over the class) can't be met by it.
  - **It is the same default that `daftar_pengerjaan`, `my_cycle_state` and `session_outcome` already carry on staging,** so it's no new exposure.
  - **Not a blocker for this promotion.** **Required follow-up:** the next migration that touches these functions (AR-D) revokes service_role on `berlaku_murid_kelas` and DO-asserts it, and ADR-0021's check should say «a new client-callable function names its service_role grant». **No hand fix on staging.**
  - *Could reasonably have been anticipated:* yes. I anticipated it in §4 and in 322-G1, and I did not ask for it in my 319 review, where the expected value I wrote was «t/f» for authenticated and anon only.
- **Ruling (2): accepted as a note.** `daftar_pengerjaan`'s `berbatas_waktu` column comes from `s.authoritative_deadline is not null`, which doesn't name the column in the body. The §3 flag measured 320's own earlier text, and the column is present in `result_cols`.
- **STAGING VERDICT: the state is as promised (MET)**, **with one condition still open: ci green on the merge commit 2fb7a377 (run 47730090777: 12 jobs success, 5 in progress at 01:44Z).** I give the final line when it completes.

## 10 · FINAL: AR-C staging promotion verdict, MET (Sharon, 2026-12-07 ~02:25Z)
- **ci (push) run 47730090777 on merge commit `2fb7a3779d1ea5545d39da21045b816a969d8240`: completed / success,** 01:36:11Z to 02:09:40Z, **19 of 19 jobs success** (read from the API).
- On that commit, 22 check runs: 20 success and **2 skipped, both backup jobs** («production, encrypted to R1 and R2», «staging, encrypted to R1, R2 and the drill key R3»), which the push doesn't trigger. They are not a failure, and no check run has any other conclusion.
- **`staging · database and sign-in` run 47730090780: success;** 319, 320, 321 and 322 applied in order (§8).
- **The AFTER read matches §4,** with the 322-G1 narrowing as the one expected service_exec change (§9). **319-S1 (Low) is open as a follow-up in AR-D**, not a blocker.
- **Verdict: AR-C is promoted to staging as promised. MET.** Production promotion is the owner's decision and is not given here.

