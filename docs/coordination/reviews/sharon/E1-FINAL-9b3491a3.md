# E1 · the used-up, not-passed end says what is true (words only): FINAL on 9b3491a37ca9cc5e38fa332ab5a855cc42331267 (PR #65, ar79/e1-b) · Sharon, 2026-12-08 10:51Z

**FINAL GIVEN.** Words only; no migration, no protected path, so no staging step and no S8.

## Content (read 10:10Z)
- Two commits plus a merge of main 6671ab42; no tool trailer or session identifier in the commit messages; 12 files: `src/lib/hle.ts`, `src/lib/siklus.ts`, `/belajar/[tugas]/lanjut`, `/belajar`, `PanelLanjut`, and tests.
- `belumLulus`, `kataHabis` and `barisHabisBeranda` are pure. They choose words only from the learner's OWN verdicts (`BELUM`, `BELUM_CAPAI`); every other verdict keeps the old words. The panel's added verdict beside «Selesai» is guarded by `!tanpaPutusan`, so a result not counted shows none.
- The wording keeps my map condition: «belum dapat dikerjakan lagi» / «can't be taken again yet» and «ask whether an extra attempt can be requested»; never «no more».
- The four restated tests (arc-c2, arc-c5b-r5de, d2r, j613) restate the words and keep their conditions (hasil.ulang_boleh still drawn only with nothing on offer and no approval; the honest end still only under habisBoleh). Not weakened. New: are1-app.

## Evidence
- ci 48035675210 (pull_request, head 9b3491a3): `completed / success`, 19/19 jobs, read 10:50Z.
- Journeys 48036170876: both jobs `success`; job logs show `RELEASE_SHA: 9b3491a3…` and the detach checkout (API head_sha 6671ab42 is the dispatching branch).
- Z-UX walk (audit-79-world 9cf1f883), ID and EN at 1280/390/320: 27/27 per language; the not-passed learner sees the new words; the passed and within-limit learners do not; plants red; red-first on ec4b494a. Observations: E1-kartu has no plant of its own (the card is the existing verdict display); BELUM_CAPAI cannot be produced by product calls and is covered by the pure function.
- Head 9b3491a3 unmoved; base 6671ab42 = main at 10:50Z.

**FINAL on 9b3491a3**, merged together with Daisy's words PASS and Bob's changed-files record; a head or base move lapses it.
