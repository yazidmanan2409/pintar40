# K1-r5 @ 82d1fca5 (ar79/k1-stage; the normalisation step only, on 36ee87be)

Freshness: plan of record read at ad8df5b0 (block of 01:51Z, K1-r5 current) before the review and again before sending. Second Eye's message labels the sha «K1-r4»; the content is the K1-r5 step.

Diff 36ee87be..82d1fca5: only `normal()` (U+2014 and U+2013 to «-», U+00A0 to a space) and its use before the ASCII check on both names, plus tests and manifest lines. Nothing else in src changed. **MET.**

Ran as code points: «Kelas 5 U+2014 2026/27» and with U+2013 read 5; «Kelas U+00A0 5» reads 5; null for U+2011, U+200B, U+2212, U+3000 in a Tingkat and in the institution's name; «SD-U+0405MP Satu Atap» null; «SD U+2014 Negeri» SD; «SD U+2013 SMP Satu Atap» and «SD U+00A0 SMP» null (the contrary word still found); the seed placement «Kelas 5 — 2026/27» with «SD Sintetis» SD.

**Note, no condition (fail-safe):** the placement's SD evidence (`adaKataSD(n, KATA_SD_TINGKAT)`) reads the raw name, so «Kelas 4 SD» written with no-break spaces reads null (no evidence) although its grade reads 4. Normalising that call too would make the step uniform; leaving it only costs «Anda».

Everything else of K1-r4/r5 carries as in K1-r4-VERDICT-e1ebc8a8.md. FINAL gates are unchanged: the PR on a frozen sha after H1, ci and journeys with RELEASE_SHA, Daisy and Z-UX, the learner-JWT two-period run, the file-list check, the digest after H1.

## Carried to e1a93ed8 (K1-r5, 15 Dec 02:1xZ)
Diff 82d1fca5..e1a93ed8: `selftest/k1-tahap.test.ts` only (git diff --name-only; no change under src). The additions are rows: U+2212 and U+2011 in an institution's name and U+2011, U+200B, U+2212 in Tingkat names, each giving Anda. They are the closed-list rows of Daisy's f329a6ac; the module I ran is unchanged, so the verdict **K1-r5 @ e1a93ed8: normalisation step MET** is the same as at 82d1fca5. Gate last line is Second Eye's (718 passed, 8 failed, usual 8), not re-read by me.
