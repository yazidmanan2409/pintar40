# E6b (test-only: the guard's locks proved for «Akhiri tugas», «Ubah peran» and minta_akun) FINAL on c0ff85c4d83eecf72a187a963c2f1b887139e876 (PR #78) · Sharon, 12 Dec 2026 06:04Z

Build-time rulings: E6B-BUILD-TIME-NOTES.md (replacement F-1 shape accepted; the four-administrator correction asked for).

## Read from the API and git at 06:04Z
- PR #78 head c0ff85c4 (draft, not merged); base and main 42468712 (the E7 merge); ahead 3, behind 0.
- **Changed files vs main** (compare API): selftest/e6b-db.test.ts, selftest/manifest.json, selftest/static.test.ts. Nothing else: no src, no supabase, no workflow, no protected path.
- **ci** run 48935521340 (pull_request, head c0ff85c4): completed, **success**, 19/19 jobs, attempt 1, updated 06:01:08Z; selftest «1768 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN»; E6B-C01, C02, C03, C04, C05 and E6-C01 PASS in CI's own log.
- **Journeys** run 48936108798 (dispatched from main): completed, **success**, 2/2 jobs, updated 06:00:00Z; both job logs read RELEASE_SHA c0ff85c4d83eecf72a187a963c2f1b887139e876.
- **Manifest proves** (read from the compare patch): E6B-C01 (F-2: minta_akun's kunci_admin_sekolah call taken out, the second connection no longer waits and is accepted while the first is uncommitted, five of five; restored exactly; local-only); E6B-C02 and C03 (F-1, «Akhiri tugas» and «Ubah peran»: unplanted the loser waits and is refused; with only the path's own person lock out it still waits on the school's advisory lock and is refused, and the text says this state going red on a later cleanup of the school locks is by design; with that lock and both school locks out the loser is accepted); E6B-C04 and C05 (four administrators, two disjoint acts by different actors on different targets, which neither the person-row lock nor the revoked_by key-share can serialise: the second act waits on the school's advisory lock unplanted and does not wait with both school locks out). Each five runs per state, definitions compared at the start and the end, local stack only.
- **Corrected paths record** (ar79/maps-e4d-e5-e7 42b9d046, §6): the four-administrator schedule that reaches zero is stated, and that an administrator cannot end their own assignment (STAFF_SELF in both functions).
- **Preflight** (Second Eye): PASS on the same tree, suite 1767/0 then 1768 on CI.
## FINAL: MET on c0ff85c4d83eecf72a187a963c2f1b887139e876
Test-only: no walk, no Daisy, no migration, no S8. A head or base move lapses it: main must stay 42468712 until Bob merges sha-pinned on c0ff85c4 (draft made ready first), verifying merged=true and the parents; main ci on the merge commit is Bob's to read.
This closes the F-2 and F-1 carry-forwards from E6. Remaining carry-forwards: F-3 (tangguhkan_akun: I reassess at the 4.1 close, the owner decides); E7b (HoD form).
