# K1 module review, second pass (ar79/k1-stage head 18c4735a; supersedes the conditions of K1-MODULE-REVIEW-db109a39.md)

Read: tahap-belajar.ts, the hle.ts stage table and lookup, k1-kata and the restated test; ran the module on synthetic names.

**C1 and C2: MET.** Run on 18c4735a: Kelas 1 to 6 reads SD; adding «Kelas 9» with «constructor», «__proto__» or «toString», or «Kelas 7 Pagi», «Grade 7 Honors» or «Pra-Kelas», reads null.

**School-year suffix: MET.** «Kelas 5 — 2026/27» reads 5 and its school reads SD; a non-consecutive range (2026/28) and «TA 2026» alone read null; «Kelas 7 — 2026/27» reads 7.

**Lookup:** `t()` consults the stage table only for the learner persona with a stage; any other stage, none, public, educator and staff return the base text (K1-G02 asserts it for every persona and language). The stage table sits after the copy table; no other test changed.

**Governed test restated (UX1-S0-SAPAAN-01): accepted.** The change skips only telling entries whose stage is SD; every other telling and stage stays under «Anda». The skipped class is held by K1-G01 (no stage row on a certificate, verification, e-mail, print, sign-in, recovery, activation or card key, by prefix and by where the key is written, 15 plants) and K1-G02. The restatement carries Daisy's ruling reference.

**Open for the K1 PR, not for this module:** (1) the clean static gate on 18c4735a, quoted from its last line; (2) the wiring: where a stage is passed to `t()`, no sign-in, recovery, certificate, printed or mailed surface may receive it, and the PR's file list is read for that; (3) the learner-JWT run on the local stack with a two-period school; (4) K1 opens its PR only after H1 merges; the before-and-after digest of learner keys is taken on main after H1.

Verdict: module and words **content MET on 18c4735a**; FINAL waits for ci, journeys, Daisy and Z-UX on the PR's frozen sha.
