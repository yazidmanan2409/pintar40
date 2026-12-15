# K1 rule 3 (Daisy 8249b99d) and the hybrid, ar79/k1-stage 372d08ee

Run on synthetic names, school list Kelas 1 to 6 plus the name shown, learner in Kelas 5.

**Hybrid accepted in principle.** Null (school unreadable): «Kelas 7 Pagi», «Grade 7 Honors», «7 Pagi», «Kelas VII Pagi», «Kelas 10 IPA», «Kelas 9», «Kelas 7A Pagi», «Kls 8B», «Kelas 07», «Kelas VIII», «Kelas 7/8». Ignored (SD stays): «Pra-Kelas» (I accept it ignored: no grade-like token), «Angkatan Guru 2026», «Tingkat Beban B8», «Tingkat Uji Kinerja», «Kelompok Bermain», «constructor», «__proto__», «toString». Rule 3 floor: only Kelas 5 SD; 1 to 3 only null; 3 and 4 SD; 5 plus 7 null; an SMP institution null.

**C3 (reproduced). Two names that claim a grade are still ignored.** «Kelas ７» (full-width seven) and the lower-case «viii» leave the school at SD. A name is ignored only on the evidence that it claims no grade, so a name with any non-ASCII character, or over 40 characters, must make the school null (it cannot be read, and the ASCII-only rule is the one that guards against look-alikes), and the roman check for the ignore test must not depend on case. Plants: «Kelas ７», «Kelas Ⅶ», «viii», a 41-character name each give null; the ignored list above stays SD.

Verdict: module content MET once C3 is fixed with its plants; a new sha comes to me (test and module only; the stage table and hle.ts need no re-read if the diff shows them untouched). The full static gate on the new sha is quoted from its last line.
