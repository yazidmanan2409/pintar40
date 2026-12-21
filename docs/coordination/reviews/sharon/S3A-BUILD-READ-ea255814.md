# S3a build (PR #140) · read at the frozen head ea255814 · NOT FINAL

Unit @ sha: **ea255814c0511879407fab41a297b4fabb4357ef** (main 0f70da9d2, 0 behind; no guarded path). Read 2026-12-21.

## Evidence (API conclusions, one attempt)
- `ci` pull_request run 50712414918: **success**, 02:57:23Z, attempt 1, 19 of 19 jobs.
- Journeys run 50717260144 (workflow_dispatch, this sha): **failure**, 03:26:06Z. Job «A · every role's screens in the seeded world»: step U10 FAIL, then U11, U13, U14, U15 BLOCKED (the chain is cut); and RB1-C2 FAIL (5 of 6).
- Plant table for the 12 restated tests: in the PR, one mutation and one red line each; read and accepted.

## Findings
- **S3A-J1 · BLOCKER (journeys red).** `audit/studio-ujung.mjs:470` (step U10) and `audit/staging/golden-school-studio.mjs:372` find the Siapkan page's row as `a.pin-row`; S3a converted that row to the row-link (`a.pin-baris-tautan`), so «Siapkan offers the chapter» fails. The journey sweep missed these two lines (it changed the `.pin-sec` lines nearby). Fix: both selectors; sweep every `audit/**` selector for classes S3a removed (`pin-row`, `pin-sec`, `pin-btn`, `pin-facts`, `pin-actions`) on the 12 pages, listed in the PR.
- **S3A-J2 · BLOCKER (words).** Journey RB1-C2: «the PD «Lihat bukti» says «peserta», never «murid»» fails. The new `mengajar.bukti.intro` («…berapa murid yang sudah ada dan berapa yang diperlukan») is drawn on a professional-learning class's bukti page too, where the word is «peserta» (the member-kind rule). Fix: Daisy gives the intro its PD form (or the kind word), and the test S3A-U09 holds both forms; check `tur.pg.6.isi` the same way.

## Verdict
Content **NOT FINAL** at ea255814: ci 19/19 success, journeys failure. A fix means a new head: fresh ci and journeys on that exact sha.
