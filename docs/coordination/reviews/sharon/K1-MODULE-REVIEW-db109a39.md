# K1 module review (ar79/k1-stage, head db109a39; b89f7d31 named in the message is two commits back)

Read: src/lib/tahap-belajar.ts, run against synthetic names locally. Verdict: **not yet MET; two conditions, both red-first.**

**C1 (confirmed by run). Inherited property names pass as a numeral.** `k in ROMAWI` is true for «constructor», «toString», «valueOf» and the like, so `bacaNomor` returns a function. In the school's list, `Math.max` then gives NaN and `NaN > 6` is false, so rule 3's «none above 6» is bypassed: a school list of Kelas 1 to 6, «Kelas 9» and «constructor» reads «SD». Use an own-key check (`Object.hasOwn`, or a `Map`). Plant: the list above reads null; add «toString», «__proto__», «hasOwnProperty» as names.

**C2 (confirmed by run). An unreadable school Tingkat name is ignored.** Kelas 1 to 6 plus «Kelas 7 Pagi» reads «SD», because the unreadable name is filtered out before the max. A school that names a level above 6 in a way the parser cannot read is the case rule 3 exists for. Rule: any school Tingkat name that does not read as a number returns null. Plant: «Kelas 7 Pagi», «Grade 7 Honors», «Pra-Kelas» each give null.

**Points checked, no change needed:** the four reads and nothing more; current period only; cap 60 gives null; institution id comes from the learner's own nodes; names never returned or logged; ASCII-only tokens (a non-breaking space stays in a token); linear split; stricter-than-Daisy choices (non-level word makes a name unreadable, extended stage words) only move toward «Anda», accepted.

**Notes (no condition):** the comment above `bacaNomor` says «over 60 characters» but the check is 40. The own-membership read has no person filter: it relies on the learner's row policy returning only their own rows; a row of someone else would only change the count and give null (safe). Role-by-object proof (requirement 4): K1's wiring PR must show the module run against the local stack with a learner JWT, reading real policies, including one learner in a school with two periods.

Next: Second Eye fixes C1 and C2 with plants, new sha to me; the PR waits for H1's merge as ruled.
