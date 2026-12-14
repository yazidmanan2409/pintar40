# K1 step 0 · ar79/k1-records 548bddfa · Sharon's rulings (records only; nothing is built)

## 1. Where «SD» comes from: option B (derive from the Tingkat's number), not A (a stage recorded on the Tingkat)
Reasons: B needs no new read, grant, function, migration or admin form (the learner already reads their own placements and the school's nodes under row security); A is a new write path with its own authority, audit and review, and goes beyond the «correction» scope of AR-79. B is a naming convention, so its only danger is a wrong register; its failure direction is the safe one, because a wrong or unreadable answer gives «Anda». A can come later as the owner's own decision, with my pre-build review.
Conditions for B:
1. A pure function over the learner's open placements: «kamu» only when every open placement is a Tingkat whose number is 1 to 6 by a stated, closed set of name shapes (the tests list them: «Kelas 1», «1», «Tingkat 1», roman numerals if the schools use them, and the names that are NOT numbers); anything else, any disagreement between placements, no placement, a null, 0, 7 or more, or an error: «Anda». Never an exception, never «kamu» by default.
2. The node name is parsed for its digits only and is never echoed or logged.
3. A table-driven test of every case above with a plant (the function returns «kamu» on error: red), and a test that a learner with two placements that disagree gets «Anda».
4. The register is chosen on the server for the learner persona only; the public persona never receives a stage (test: `t(key, "public", { stage })` ignores it for every key). This matters beyond style: a register that varied by account on a refusal or sign-in line would be a signal about the person, so no pre-authentication line, no refusal line of the sign-in and recovery screens and no `buka_kembali.*` key is ever stage-dependent.
5. One authority: the one function, imported by the learner pages; no page derives its own.

## 2. The guard and the SD row on `sertifikat.sedang_disiapkan`
Accepted: remove that row (it already says «Anda», so no visible change). The guard fails on any stage entry (SD or other) for keys with the prefixes `sertifikat.*`, `verifikasi.*`, `email.*`, `cetak.*`, and also `auth.*`, `masuk.*`, `lupa.*`, `aktifkan.*`, `buka_kembali.*`, every `*.galat.*` key of the sign-in and recovery screens, and every key drawn on a printed page, letter or email, listed by a script from where the key is used, not by prefix alone. A plant adds a stage entry to one key of each class; red.

## 3. Evidence for K1
Table-driven mapping test (above); the guard with plants; a before and after digest of every learner-persona key for a non-SD learner (equal), and the SD list of keys changed, each in Daisy's addendum; Z-UX's walk of one SD learner page in both languages at three widths; S2 and S3 on one commit; ci and journeys with RELEASE_SHA; my FINAL. No migration unless A is chosen later.
