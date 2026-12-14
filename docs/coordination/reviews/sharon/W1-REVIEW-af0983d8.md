# W1 · PR #82 · head af0983d83377be38ef89f07d3aba2026564456af (base main 8598a1e5) · Sharon's review (content; FINAL not yet)

Read 14 Dec 16:30–17:00Z from the tree at the sha and the records branch. 113 files, `src/` and `selftest/` only; no migration, workflow, guidance path or request file. ci run 49340790678 was in progress at 16:58Z; journeys not yet dispatched; Z-UX's walks and Daisy's screens line not yet in.

## Content reviewed
- **The helper (`src/lib/isi.ts`):** one pass, function replacer, own keys only (`hasOwnProperty`), repeated gap filled each time, missing key stays, null and undefined fill as empty, `isiSambung` builds Fragments of nodes and never markup from a string; no `dangerouslySetInnerHTML` in code (one comment names it). As designed.
- **The HAND entries and the files I named** (AkunPlatform, CetakKeadaan, PengingatPemeliharaan, `mengajar/[kelas]` page, konfigurasi correction notice and `{jam_zona}`, putusan rows): each read as a diff against the old chain. Same keys, same values, same gaps. Points checked: the certificate-state sentence holds exactly one of `{tanggal_cabut}` / `{tanggal_ganti}` (read in the table), so filling both keys changes nothing; `tanpaCelah(…, " sejak ")` equals the old `.replace(" sejak {tanggal}", "")` and the two sentences that do hold `{tanggal}` go through the first branch; the union fill in the last-check sentence passes `kelas: undefined` only to sentences that hold no `{kelas}`. A typed class name, school name or number can no longer be expanded by `$`.
- **The 25 restated pins** (W1-CONVERSION-RECORD §2): each keeps its sentence key and its fills in the new form; none skipped, disabled or loosened. L151-S06 executes the helper with the same six cases. B5A-PIMPINAN-K01 «Peserta» → «Murid»: mechanically sound; confirmed on the condition I gave (L-23 recorded as superseding ruling 8 for the leaders' pages, struck through, not deleted), which is Bob's and Daisy's to record.
- **Not exercised by a render** (FormAktivasi, FormCabut, FormTerbitUlang, the pure functions of `pengerjaan-kontrak` and `siklus`): accepted. The helper takes the whole `$` family (W1-I01), L1 shows the same values enter the same gaps, and R1–R6 leave no other way to fill; a render would test React plumbing only. FormAktivasi carries class names typed by an administrator: covered by the same chain.
- **R1–R6** (1129 findings in 81 files on main, 0 on the branch; the allowed files are exactly `hle.ts` and `isi.ts`), the 29 words (ARC-K01 on, one plant per AR-G rule), the render tests W1-X01..X03 with a caught plant, the galat-kontrak golden (198 codes): as reviewed at step 0.

## One finding in scope: G2a's tightening is not in this sha
My ruling of 15:32Z (W1-RULINGS-074d2eb0.md) accepted the exemption of five files as a ratchet on two conditions: the finding COUNT recorded per file with equality required (today studio/_lib.ts 1, layout.tsx 2, Halaman.tsx 1, evaluasi/page.tsx 1, konfigurasi/page.tsx 2 = 7), and a plant for each of a sixth file added to the list and an extra finding inside an exempt file. `selftest/arc-lokal.test.ts` at this sha still has `MASIH_ADA` as a file-to-owner map, tested at file level, with no such plants. Within an exempt file a new locale-less `t()` would pass unseen (konfigurasi alone draws 182 words through a reader with no locale). It is test-only and in W1's own scope, so by the owner's triage it is fixed inside W1.

## What FINAL on W1 needs
1. The tightening, as one test-only commit: a NEW frozen sha. ci, journeys and S2 and S3 are then read on that sha. Z-UX's walks and Daisy's lines carry over if the diff since the walked sha is test-only and the file list is attached (my requirement 6).
2. ci and journeys conclusions with RELEASE_SHA; S2 and S3 on the same commit.
3. Z-UX's family walks and Daisy's screens PASS on the sha walked; the three `{jam_zona}` keys accepted by Daisy (the PR says so).
4. The L-23 / ruling 8 record by Bob and Daisy.

## FINAL on 50db507441c8e17a2542851dc372ae8b21e1efa9 (PR #82, base main 8598a1e5, unmoved), read 14 Dec ~18:30Z
- Net diff since af0983d8 (the sha I reviewed): `selftest/arc-lokal.test.ts` and `selftest/manifest.json` only (read from the file list; the render tests for FormAktivasi/FormCabut/FormTerbitUlang that Second Eye had added were removed by a plain revert). `src/` identical to af0983d8. Whole PR: 113 files under `src/` and `selftest/` only.
- My G2a tightening is in: per-file counts (1, 2, 1, 1, 2 = 7) with equality, and W1-L02's plants (a sixth file on the list, a sixth file with a finding, an extra finding in an exempt file, a repair).
- ci run 49344044600 on 50db5074: success (17:46:20Z), 19 of 19 jobs; selftest log: W1-I01..I03, W1-G01/G02, W1-R01/R02, W1-L01/L02, W1-X01..X03, ARC-K01, B5A-PIMPINAN-K01, L151-S06, D2R-H18 PASS; 1794 passed, 0 failed, 0 skipped.
- journeys run 49351947217: success (18:20:20Z), jobs A and B success, RELEASE_SHA 50db5074 in both job logs.
- S2 local: `preflight: PASS` on the exact tree, read by Second Eye at 18:20Z (suite 1793 passed + 1 justified local skip = the 1794 of CI); S3 is the ci run above; same commit.
- Z-UX: 19 pages, ID+EN, 1280/390/320, no findings, plant red, on 52dfd3e3 (src identical to this head). Daisy: words and screens PASS on 52dfd3e3, carried (src unchanged; two selftest files differ), 32 keys.
- L-23 supersedes Terminology v1 ruling 8 on the leaders' pages: recorded in the plan of record, ruling 8 struck through. B5A-PIMPINAN-K01 confirmed.
- HAND sites and restated pins reviewed individually above. **FINAL.** No migration, so no S8. Merge sha-pinned is Bob's.

## W1 CLOSED (14 Dec, read from the API ~19:40Z)
PR #82 merged sha-pinned: merge commit 1c3d6829b2b54764e8029da5486c123c5142e07a (head 50db5074). Main ci run 49363149330 on that commit: success, 19 of 19 jobs. No migration: no staging step, no S8. Carry-forwards as listed in the FINAL (MASIH_ADA entries removed by their owning units; no render test for FormAktivasi, FormCabut, FormTerbitUlang by decision).
