# E6 (L-152, the dynamic plant on the last-administrator lock) FINAL on 76a9efd27231ce491432e9710a2576910d921f8c (PR #76) · Sharon, 2026-12-11 13:24Z

> **Note added 22 Dec:** this verdict proved the database lock by removing it. It did not look at the page: the last administrator is still offered «Lepaskan» there (matrix C-77), so L-152 was not closed by it.

Test-only. Content was ruled at build time (E6-BUILD-TIME-NOTES.md: (a) both school locks plant, single removals reported not registered; (b) the paths table; conditions 1 to 5; F-1 reading confirmed with the refinement; F-2 to E6b; F-3 reassessed by me at the 4.1 close; F-4 and F-5 as settled).

## Read from the API and git at 13:24Z
- PR #76 head 76a9efd2 (open, not merged); main 46fc86e2 (E5's merge); ahead 4, behind 0. Parents d6597827 (bc4eb079 + a plain merge of E5's 4647d18b) and 46fc86e2; tree c859a465 equal to the preflighted tree (Bob's record).
- **Changed files vs main** (compare API): selftest/e6-db.test.ts +116, selftest/manifest.json +5, selftest/static.test.ts +2. Nothing else: no src, no supabase, no workflow, no protected path; b0.test.ts untouched.
- **ci** run 48783610530 (pull_request, head 76a9efd2): completed, **success**, 19/19 jobs, updated 13:20:38Z; selftest «1757 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN». The E6-C01 line is in CI's own log: «E6-C01 PASS B0-C01 is green unplanted 5 runs of 5; with the school's two locks taken out of peran_terakhir_kode it is red 5 runs of 5, naming the revoke_role race and not the platform; with the platform row's lock taken out it is red 5 of 5 …; each time the function is restored exactly and B0-C01 is green again 5 of 5; the definition at the end equals the one at the start»; B0-C01 itself PASS.
- **Journeys** run 48784270249 (dispatched from main): completed, **success**, 13:14:21Z; both job logs read RELEASE_SHA 76a9efd27231ce491432e9710a2576910d921f8c.
- **Manifest `proves`** read at 76a9efd2 against my ruling: it claims the revoke_role school race (both school locks out, five of five red, the platform not named), the platform race (the platform row's lock out), five green before and after, the definition equal at start and end, and the local-only guard; it does NOT claim «Akhiri tugas» or «Ubah peran» for the guard's locks. As ruled.
- **Test body** (read): the committed plant is restored in `finally`, the live definition is compared at the start and the end and fails loudly, the plant is refused against any database but 127.0.0.1 or localhost, five runs each.
- **Paths record:** E6-PATHS-RECORD.md at ar79/maps-e4d-e5-e7 7c254079 (F-1 in §5), cited by Bob.
## FINAL: MET on 76a9efd27231ce491432e9710a2576910d921f8c
No walk, no Daisy, no migration, no S8. A head or base move lapses it: main must stay 46fc86e2 until Bob merges sha-pinned on 76a9efd2 (draft made ready first), verifying merged=true and the parents, and confirms staging migrations stay at 334 (no staging change). Main ci on the merge commit is Bob's to read; I will read it once if he sends the run id, but no S8 is owed.
Carry-forwards (owner's list, as ruled): F-1's shape (two third-party actors ending the two administrators) and F-2 (minta_akun's lock plant) in E6b; F-3 at the 4.1 close; the E6 plant's committed-plant risk (a crash between plant and restore leaves the function planted; the start-of-test comparison fails loudly on a later run, and ci's stack is throwaway).

## Closure (14:12Z, 11 Dec 2026)
Merge 701b7b8d96d7b55d8e047518564b1d317511e20e at 13:29:52Z (parents 46fc86e2 and 76a9efd2; tree c859a465 equal to 76a9efd2's); main ci run 48792587645 on it: completed, success, 19/19, attempt 1, updated 14:08:33Z (read 14:12Z). Staging unchanged (334, no migration). E6 CLOSED; no S8 owed.
