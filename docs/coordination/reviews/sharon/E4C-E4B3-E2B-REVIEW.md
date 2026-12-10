# E4c (74cdfafe), E4b3 (78d0669c) content reads, and the E2b ruling · Sharon, 2026-12-09 05:35Z (main 4dc70b3c)

Both units are read BEFORE their freeze, as Bob asked, so only FINAL remains after it. Neither carries a tool trailer or a protected path.

## E2b · «an author can clear or downgrade their own quality finding»: HELD BY THE EXISTING RULE; no build.
The merged E2a carries the regression: **E2A-D04** («nobody, with both CAN_DRAFT and CAN_REVIEW or not, acknowledges or downgrades an ERROR»), driven as the teacher and as the school's administrator (CAN_DRAFT and CAN_REVIEW both), and green on main before E2a too (the finding columns are not writable by an author; `acknowledge_finding` refuses an ERROR). Z-UX's E2a probe agrees. So E2b closes as a CHECK plus that pinned test. It needs no further build; record it in the E2 closure, and name E2A-D04 as its pin.

## E4c · the certificate review says before it is pressed that the result no longer passes (migration 20270131130000)
- The read `tinjauan_sertifikat_antrean` is patched in place (the original text asserted to be where it was) to add one boolean key, `hasil_masih_lulus`, `= sertifikat_hasil_lulus(session)`, the SAME rule function the PR190 refusal asks. Callers, grants and what each row says are unchanged and asserted by a DO block (anon false, authenticated true, key present); `create or replace` keeps the ACL. It adds nothing a reader does not already hold (the row carries `sesudah` and `target`), and an outsider is refused as before (E4C-D01 `luar`). Plants for a constant true and a constant false are seen, and the press stays the authority.
- The page: a line beside «Konfirmasi berlaku» with its id and `aria-describedby`, the button disabled only when the read says `false` (absent or null leaves the press to decide); «Cabut» stays available.
- **For FINAL:** Daisy's PASS on the new key `studio.koreksi.sertifikat.tidak_lulus` (an engineer's draft: it says «tidak lagi memenuhi kriteria kelulusan»; the verdict word sits beside its state, which is right, and she words it); Z-UX's walk of the review queue in ID and EN at 1280/390/320 with a result below the mark (line shown, «Konfirmasi berlaku» disabled, «Cabut» available) and one still passing (no line, confirm works); ci and journeys on the exact sha. A migration, so the pins are **330 after E2a's 329**: the branch must contain E2a (the update-branch is Bob's), and the migration's timestamp is after E2a's, so the order is right. Staging BEFORE and AFTER (330 applied, latest 20270131130000, the queue read's grants unchanged: authenticated true, anon false; the function definition carries `hasil_masih_lulus`), main ci, my S8.

## E4b3 · an Uji Cepat question list that could not be loaded says so (page and reader only)
- `soalUjiCepat` answers `{ soal, gagal }`: a failed read is `gagal`, never an empty list, so «this chapter has no questions» is no longer said when the list could not be loaded. The one other source reader of it (t2's source check) still matches. The page draws Daisy's failure line first and the empty state only for a real empty; the form's launch rules (minimum ticked questions) are unchanged.
- Daisy's two keys (`mengajar.cepat.soal.gagal`, and `mengajar.cepat.bab.kosong.jalan` under the empty state). The declared exception to R2-KOSONG-01 is the text-only way-on line: accepted as ruled at 23:00Z (I would have preferred `Kosong`'s own link; it is theirs to choose, and the exception is one declared entry with its reason).
- **For FINAL:** Daisy's PASS on the two keys; Z-UX's walk (a class with no chapters: the empty state and its way on; a failed list: the failure line and no «no questions» claim; a normal chapter unchanged), ID and EN at 1280/390/320; ci and journeys on the exact sha. No migration, so no S8. Both E4b2 and E4b3 touch the Uji Cepat page; Second Eye resolves the textual overlap in whichever merges second.

## E4c frozen · 2026-12-10 01:45Z · 7f7d0b57b18fafb0a1799b7df58599220668344d (PR #71; the merge of main cdf9a499 into e60d7889)
- **Delta vs main cdf9a499: exactly E4c's 9 files.** The migration 20270131130000 is **byte-identical** to the one I read on 74cdfafe; the page's delta is identical; `hle.ts` gains only the key type and the one entry (`studio.koreksi.sertifikat.tidak_lulus`, ID and EN); no tool trailer; no protected path.
- **The pin updates are counts only (my check, asked by Bob):** `experience.test.ts` moves two expectations from 329 to 330 and rewrites their explanatory comments (the old line kept as «(was)»); `ci1.test.ts` only adds `export` to `dunia` and `diBawahBatas` so E4c's test can reuse them. No assertion is loosened or removed.
- Staging BEFORE (Bob, 01:31Z): 329 applied, latest 20270131120000; `tinjauan_sertifikat_antrean(p_institution uuid)` returns jsonb, execute authenticated TRUE, service_role TRUE, anon FALSE, PUBLIC FALSE. The migration changes none of these and asserts anon false and authenticated true; AFTER must read the SAME four values (service_role's TRUE is old, not new).
- For FINAL: ci 48448413904 and journeys 48448996285 (RELEASE_SHA 7f7d0b57), Daisy's PASS on the new key's words, Z-UX's walk (a result below the mark: the line, «Konfirmasi berlaku» disabled, «Cabut» available; one still passing: no line, confirm works), then staging AFTER (330 applied, latest 20270131130000, the same four grants, the function carrying `hasil_masih_lulus`), the staging workflow, main ci and my S8.

## E4c FINAL · 2026-12-10 02:08Z · on 7f7d0b57b18fafb0a1799b7df58599220668344d
- **ci 48448413904** (pull_request, head 7f7d0b57): `completed / success`, 19/19 jobs, attempt 1; the selftest log shows **E4C-D01 PASS** and **E4C-A01 PASS**. Read 02:05Z.
- **Journeys 48448996285:** `completed / success`, both jobs; the job logs show `RELEASE_SHA: 7f7d0b57…` and the detach checkout.
- **Z-UX's walk** (audit-79-world, e4c-walk): accepted; 21/21 in ID and 21/21 in EN at 1280/390/320; red first on main (the line absent, «Konfirmasi berlaku» enabled for a result below the mark); the school admin of the W14 school; below the mark: the line, «Konfirmasi berlaku» DISABLED with aria-describedby, «Cabut» present and enabled; still passing: no line, confirm works (CONFIRMED); plant seen. Limit: «Cabut» is read as present and enabled, and pressing it (a revocation) is not walked here; E4c does not touch it.
- Migration byte-identical to my read on 74cdfafe; the page and hle deltas are the ones I reviewed; the pins are counts only (329 to 330); head 7f7d0b57 and base main cdf9a499 unmoved at 02:05Z; no trailers; no protected path.
- **FINAL on 7f7d0b57**, merged with Daisy's PASS on `studio.koreksi.sertifikat.tidak_lulus` and Bob's changed-files record; a head or base move lapses it. A migration, so **S8 follows** the staging workflow, Bob's AFTER (330 applied, latest 20270131130000; `tinjauan_sertifikat_antrean(p_institution uuid)` authenticated TRUE, service_role TRUE, anon FALSE, PUBLIC FALSE, as BEFORE; the definition carries `hasil_masih_lulus`) and main ci.

## E4c S8: closure on staging (read 03:20Z)

**S8: E4c CLOSED ON STAGING.**

- Merge `ddd7f029` (parents `cdf9a499` and `7f7d0b57`, the sha my FINAL was given on). Main unmoved at 03:20Z.
- Staging workflow 48457063085: `completed / success`, attempt 1.
- Staging AFTER (read-only, Bob, 02:51Z): 330 applied, latest `20270131130000`. `tinjauan_sertifikat_antrean(p_institution uuid)` execute: authenticated TRUE, service_role TRUE, anon FALSE, PUBLIC FALSE, identical to BEFORE. Definition carries `hasil_masih_lulus` and asks `sertifikat_hasil_lulus`.
- Main ci 48457063088 on `ddd7f029`: `completed / success`, 19/19 jobs, updated 03:12:52Z. The selftest contract job ran 02:49Z to 03:12Z.

## E4b3 frozen at 8674da32 (read 04:00Z): content still MET, FINAL waits

- Head 8674da32 on base main ddd7f029, 0 behind. 7 files, 99 insertions, 7 deletions; no migration, no protected path.
- The retro.test.ts +1 line is exactly the declared R2-KOSONG-01 exception for `mengajar.cepat.bab.kosong.jalan` (the second line under a Kosong), the one I accepted.
- `soalUjiCepat` is the only changed signature; its one caller (the Uji Cepat page) and the t2 source pin (`ajar.soalUjiCepat(id, pilihBab)`) both still match. A failed read now says «gagal», never an empty list.
- Open for FINAL: ci 48467801001 and journeys 48468187092 concluded on the exact sha (journeys evidence is the job log RELEASE_SHA, since the run shows main's sha), Daisy's PASS on the two keys, Z-UX's walk with the injected read failure under my two conditions.

### E4b3 evidence on 8674da32 (read 04:41Z and 04:50Z)

- ci 48467801001: completed/success, 19/19, updated 04:37:55Z. Journeys 48468187092: completed/success, 2/2, updated 04:30:36Z; both job logs show RELEASE_SHA 8674da32. PR #72 head and main (ddd7f029) unmoved at 04:41Z.
- Z-UX walk read from git (VERDICT.md under audit/79/tangkapan/8674da32/e4b3-walk on the audit-79-world branch): remote head SAME, digests ok, 30/30 per language at 1280/390/320. Class with no chapter shows the line plus the way-on line; healthy class shows none of the three; the simulated read failure (local database only, execute revoked from authenticated, one try/finally) shows «Daftar soal belum bisa dimuat…» and not «Bab ini belum punya soal…»; the ACL read back before and after is equal ({postgres, service_role, authenticated} execute only); after the restore the list returns. Plant «hapus» turns E4B3-1-kosong and E4B3-2-gagal red. My two conditions are met.
- Open for FINAL: Daisy's PASS on the two keys only.

## E4b3 FINAL on 8674da3217b245a42e773ce3cb9d61d0a38e9254 (04:59Z)

**FINAL, content and evidence.** Read at 04:59Z: PR #72 head 8674da32, base and main ddd7f029, open, 0 behind; no migration, no protected path, no trailers in the PR's commits.
- ci 48467801001 success 19/19 (04:37:55Z); journeys 48468187092 success 2/2, job logs RELEASE_SHA 8674da32 (04:30:36Z).
- Z-UX's walk ACCEPTED 30/30 per language, my two conditions met (read from git).
- Daisy's §2 PASS on the two keys, head the same at start and end (relayed by Bob, 04:56Z).
- The retro.test.ts +1 line is the declared R2-KOSONG-01 exception.
- A head or base move lapses this FINAL. No S8 (no migration). Bob merges with a sha-pinned merge commit.

## E4b3 CLOSED on main (read 05:48Z)

Merge `4fc9c579` (parents ddd7f029 and 8674da32, the sha of my FINAL). Main ci 48476685659: completed/success, 19/19, updated 05:41:53Z; main unmoved at 05:48Z. No migration, so no S8.
