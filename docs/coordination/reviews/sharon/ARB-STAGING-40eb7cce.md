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
