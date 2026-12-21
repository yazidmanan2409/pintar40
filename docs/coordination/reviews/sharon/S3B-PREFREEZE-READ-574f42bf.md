# S3b build (draft PR #148) · pre-freeze diff read at 574f42bf · no blocker; one one-line condition

Branch ar79/s3b-belajar @ 574f42bfc38c20782a7c3fa8641e3d8ae8366905 (base main a10b84ae9, 0 behind; no guarded path in the diff). Git only; no CI, no journeys, no freeze: nothing here is a FINAL. I read the areas that carry a rule (block 05 and the gate, the participant words and forms, the restated tests flagged to me, the filled 0a); the page conversions rest on U05, U10, U12 and the PR's verified list.

- Block 05: `SyaratLulus` receives only two booleans and has nowhere to receive a count or a question; `syaratLulus()` reads the sealed result (the gate is a boolean, never a count); on the certifying result the order is result word and reason, then the two conditions, then the count (`TallyTepat`, secondary: ruling 74a/74b). Meets S3B-U01 to U03.
- Participant words: the new `_peserta` keys say «fasilitator»/"facilitator" and promise no extra attempt, which matches the product (the extra-attempt paths are refused for a facilitator, PR170, per the PR's own run); `kataAnggota` keys chosen at one place for the home and the next-step page.
- Filled 0a: guard column measured; participant cells measured on the legitimate fixture (enrol_for_professional_learning, no bypass); pages not reachable are said so.
- Condition (one line, before the freeze): the restated BOB43-K01 lets a «guru» line's participant form pass if it holds no learner or teacher word, so an EMPTY participant form passes. Require it to be non-empty (and different from the learner form).
- NOTE: `KATA_PESERTA` now holds entries that are not murid→peserta; keep the comment true (a participant form of a line that names a person), rename later.
- Open for the FINAL: the full database-up suite once on the final head, the complete `ci` run and the journeys run on that exact sha; main merged in, 0 behind.

## Delta read at 381459fb (2026-12-21, git only): the tally fix
`TallyTepat` now draws the bar's span with two style custom properties (`--benar`, `--total`) and no percent string; `.pin-tally-batang > span` takes its width by calc from them (clamped, total 0 safe); the bar stays `aria-hidden`, no role; the component still receives two numbers and an ordinal. S3B-U04 refuses a percent in the tally markup, with a plant red on the old markup. Counts only holds (ruling 74). No blocker.

## «Mulai» 500 (see START-REFUSAL-500-RULING.md)
The diagnostic run on 381459fb6 logged every start refusal: only A2B-SP2's own designed PR040 and PR110 occurred, no P0001, and A2B-SP2 passed; earlier the same sha gave a 500 with P0001 (text not captured). Undecidable from evidence: agreed LATER as test isolation, recorded on the closure sweep list, the next failure to capture code, message and detail; not S3b's.
