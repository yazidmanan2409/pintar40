# S3a build (PR #140) · pre-freeze diff read at d1da250a · no blocker; one condition

Read 2026-12-21, git only, branch ar79/s3a-mengajar @ d1da250a719116eaff126afae49afd2cbd2fdca1 (base main abd2a5bf5, 0 behind; supabase, .github, src/lib/supabase, package and preflight diffs empty). No CI, journeys or freeze: nothing here is a FINAL.

- Source: guard `ajar.kelas` first on the class page; `kepala-kelas.ts` is pure over existing readings (headline, primary rule, bar); `keadaanTersimpan` gives existing callers what they got. Words: W214 exception gone (new key reads «Belum ada asesmen di kelas ini.»), no `PENUGASAN_ASESMEN` left. The soal page is unchanged (LATER, owner informed).
- Restated tests (12): assertions read as the same destination, condition and words in every one (row-links now encode paths: equal or stricter; Bagian id and `data-tur` anchors found as before; ARD-A16 still fails if an anchor is missing; BOB42-S01 now also executes `keadaanTersimpan` for OPEN, CLOSED and SCHEDULED; R3-A2-01 asserts the primitive's own rule (`.pin-bagian-judul`, section size, ink-1, no uppercase) and that the page draws the section through `Bagian` at level 2, so the rule is the one in force). Z-D6-01 is flag-gated, same destination.
- **Condition before the freeze:** the PR text does not yet show a red plant for each restated test (it shows plants for the new tests only). Add, per restated test, one mutation of the page source and the test's red line (or a plant in the test), in the PR.
- NOTEs: PR body still describes the removed W214 exception and has an empty evidence section; `.pin-sec > h2.pin-cepat-rincian-judul` in experience.css is now dead; R3-A2-01 checks «no uppercase» where the old rule said «none».

Verdict: pre-freeze read done; no BLOCKER found; freeze after the plant table.
