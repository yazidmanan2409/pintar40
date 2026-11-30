# AR-B staging promotion: merge 40eb7cce (2026-11-30, from 22:13Z)
**Status: waiting for the AFTER.** I don't query staging. This verdict rests on Bob's read-only reads, and I say so.

## The merge, read from the API at 22:13:01Z
- PR 40 merged at 22:02:25Z as **40eb7cced3a1e1f1ecd643ac0edb2e446cbf9400**.
- Its parents are c9a7203b (main) and **24242f6b** (the FINAL head).
- **The merge's tree is `649d9996…`, identical to 24242f6b's tree.** Main was already included, so main now holds exactly what I passed.
- The owner authorised it at about 22:00Z: «AR-B, merge as planned».

## Step 0 and BEFORE (Bob, read-only, recorded at c652df43; I did not query staging)
- **313's must-be-0 counts:** `refused_entitlement`, `hasil_di_luar_daftar`, `terbuka_tanpa_tujuan` and `drafted_tanpa_tujuan` are **all 0**, with `ai_permintaan` total 0.
  - **Noted:** `terminal_tanpa_selesai` can't be read before 313, because 313 adds `selesai_at`. With 0 terminal rows (0 rows at all), it is 0 by construction. My query had that flaw; the BEFORE stands.
- 314: `role_assignments` 99, STUDENT 0.
- 315/316: `persons` 1,580. 316's step 0 was already read as 0 of 1,580.
- `evidence_class_overrides` 0. The three new tables are absent.
- **317:** the five reads are auth `t` / anon `f`, and `sesi_disisihkan_bagi_saya` is absent.
- **318:** `sesi_buka` is `f/f/t`.

## The promotion
- **«staging · database and sign-in» 46522992625 on 40eb7cce: `success`** at 22:03:32Z (read 22:13:01Z).
- **main ci 46522992060 on 40eb7cce:** in progress. Bob is reading it.

## The AFTER (Bob's read, against the expected values in ARB-PREBUILD)
To be completed:
- `ai_permintaan`: total 0, terminal 0, `terminal_tanpa_selesai` 0, `tolak_dengan_tujuan` 0;
- `person_nis`, `import_pasangan` and `import_nama_benar` exist, each with 0 rows;
- `persons` 1,580, `role_assignments` 99, overrides 0, all unchanged;
- 317: the five still `t/f`, and `sesi_disisihkan_bagi_saya` present with `f/f`;
- 318: `sesi_buka` `f/f/t`.

## The AFTER (Bob's read-only read of staging, after promotion 46522992625; I did not query staging)
| Check | Expected | AFTER |
|---|---|---|
| Latest migration | 20270128150000 (318) | **20270128150000** ✓ |
| `ai_permintaan` total, terminal | 0, 0 | **0, 0** ✓ |
| `terminal_tanpa_selesai`, `tolak_dengan_tujuan` | 0, 0 | **0, 0** ✓ |
| `persons`, `role_assignments`, overrides | 1,580, 99, 0 (unchanged) | **1,580, 99, 0** ✓ |
| `person_nis`, `import_pasangan`, `import_nama_benar` | exist, 0 rows each | **exist, 0 each** ✓ |
| 317: the five reads | auth t / anon f | **t / f** ✓ |
| 317: `sesi_disisihkan_bagi_saya` | present, auth f / anon f | **present, f / f** (service t) ✓ |
| 318: `sesi_buka` | f / f / t | **f / f / t** ✓ |

## Promotion verdict: **PASS** (2026-11-30 ~22:20Z)
- The merge holds exactly the content I passed (tree = 24242f6b).
- The BEFORE was clean, including 313's must-be-0 counts.
- The staging run concluded `success`.
- **Every AFTER value equals the expected value.** No data was changed, beyond the new empty tables and 313's no-op updates on 0 rows.
- **This verdict rests on Bob's read-only staging reads,** as disclosed.
- **AR-B is «closed on staging» when main ci 46522992060 on 40eb7cce reads `success` from the API.** It was in progress at 22:15:14Z, and Bob is reading it.

## PR 38 and PR 39 after update-branch (checked at 22:15Z)
- **PR 38 → c407d159** (a merge of 64a7eb17 and 40eb7cce). Its diff against main is 2 files, and **its +/− lines are identical to the reviewed 64a7eb17 diff.**
- **PR 39 → 0e5605ea** (a merge of 3774b581 and 40eb7cce). Its diff against main is 6 files, and **its +/− lines are identical to the reviewed 3774b581 diff.**
- **Each merge needs:** ci green on its exact head, read from the API.
  - When #39 is updated again after #38 merges, its diff must still equal the reviewed lines (the files don't overlap), with ci green on that new head.
  - Nothing more is needed from me. The owner authorised both merges.

## CLOSED ON STAGING (read from the API at 22:51:12Z)
- **main ci 46522992060 on 40eb7cce: `success`** at 22:41:04Z.
- With the promotion PASS above, **AR-B is closed on staging.**

## PR 38 and PR 39
- **PR 38** merged at 22:45:50Z as **b283c9f5** (from c407d159). The `kunci-anthropic` rule is now on main.
- **PR 39** was updated again, to **0a31bd97** (a merge with b283c9f5). **Its +/− lines against main are still identical to the reviewed 3774b581.**
  - required: ci green on 0a31bd97, then the merge.
  - The runner stays inactive under option D.
