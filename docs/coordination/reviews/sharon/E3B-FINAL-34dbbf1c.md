# E3b · PIN recovery never opens a suspended or closed account (check only): FINAL on 34dbbf1cd5cbc90f8ccadf5b7bed7b3d072a9bc2 (PR #68, ar79/e3b) · Sharon, 2026-12-09 23:48Z

**FINAL GIVEN.** Test-only: no product change, no migration, no protected path; so no Daisy review, no staging step and no S8.

## Content (read 22:47Z; full test in E3B-E4A-REVIEW-34dbbf1c-f08ab50a.md)
- E3B-D01 pins my 09:14Z ruling through the route's own function `recovery_by_pin`, rolled back: a suspended person (open ADMINISTRATIVE row, Auth locked by `akun_kunci`) and a closed person (open CLOSED_AT_REQUEST row), each given their RIGHT PIN, answer exactly `WRONG/-/-/false` (no notice, no owner, no recovery grant), the same as a wrong PIN and an unknown well-formed ID; each ladder counts one failure alike (`0/1`); the live person's right PIN is the control (`OK`, one grant). Plant: the «and not orang_ditangguhkan» condition dropped; seen.
- Provenance: one commit on main d6bd0f8b, no tool trailer or session identifier; 3 files (the test, manifest, static registration).

## Evidence
- ci 48098984853 (pull_request, head 34dbbf1c): `completed / success`, 19/19 jobs, read 22:47Z.
- Journeys 48183473739: `completed / success`, both jobs; the job logs show `RELEASE_SHA: 34dbbf1c…` and the detach checkout; read 23:46Z.
- Z-UX's walk (audit-79-world eae6bab5), ID and EN at 1280/390/320: 24/24 green in each language; the 8 PIN-recovery refusals each carry the school-reset line with its exact words; the line-emptied plant turned all 8 red on main. LAYANAN_TIDAK_TERSEDIA and PERMINTAAN_DITOLAK are not producible by walking and are covered by L76-S01 (every code, both locales).
- Head 34dbbf1c unmoved; base d6bd0f8b = main at 23:46Z.

**FINAL on 34dbbf1c**, merged with Bob's changed-files record; a head or base move lapses it. If E4a merges first and the batch is updated, the merge-only delta is a re-confirmation of mine.
