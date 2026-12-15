# Amendment to KEPUTUSAN-KAMU-SD: how «SD» is decided today (Daisy, 15 Dec 2026; ruling 117, option B with two safeguards)

**Replaces one sentence of `KEPUTUSAN-KAMU-SD.md`.** That page says SD is decided «by the learner's Tingkat at the school (the school's own level, recorded in the structure)». K1 step 0 (`ar79/k1-records` `548bddfa`) found that no stage is recorded on an institution or a Tingkat; a Tingkat is a free-text name. **Until the school's level is recorded (option A, a migration and an admin form, the owner's call and a unit of its own), SD is derived from the Tingkat's name by the rule below.** Everything else in the decision stands: the same facts, the verdict words, «Anda» on records, emails, staff pages and shared pages; EN unchanged.

**Ruling: B, with two safeguards that Bob's description does not yet have.** The rule fails safe only if every doubt falls to «Anda». A number alone is not safe: before the 2013 curriculum many SMP and SMA schools numbered their grades «Kelas 1, 2, 3», and a 13-year-old in «Kelas 2» must never be spoken to as an SD child. So B needs the school's own structure to agree, not one name.

## The rule (a learner is SD only if ALL of these hold; any doubt, any missing read, any error gives «Anda»)

1. **Every current placement** of the learner is in a Tingkat whose name parses (below) to a number from **1 to 6**, and all of them give an SD reading (no placement says otherwise).
2. **No stage word** that is not SD appears in the Tingkat name: `SMP`, `MTs`, `SMA`, `SMK`, `MA`, `SLTP`, `SLTA`, `Menengah`, `Universitas`, `Semester`.
3. **The school's own structure agrees (safeguard 1, revised 15 Dec after the staging measurement):** among the institution's Tingkat names (stored kind `COHORT`), **those that parse to a grade** are read; the highest of them is **4, 5 or 6**, and **none parses above 6**. Names that do not parse («Angkatan Guru 2026», «Tingkat Beban B8») are ignored for this rule (they never decide it either way); the learner's *own* placement must still parse (rule 1). A school that numbers only 1 to 3 is not SD, which is what this rule is for: before 2013 many SMP and SMA schools wrote «Kelas 1, 2, 3», and none of them had a 4. A school that has set up only the grades that use PINTAR («Kelas 5» alone, as every staging school does) **is** SD, unless rules 2 or 4 say otherwise. (The first wording required a Tingkat 6; the staging data showed that no school has one, so K1 would never have been seen in a pilot.)
4. **The institution's name does not carry a non-SD stage word** from rule 2 (safeguard 2): «SMP Sintetis Rajawali» is never SD, whatever its classes are called.
5. A learner with **no placement**, an unreadable Tingkat, or a read the screen cannot make is **not SD**. A failed read is never guessed.

The effect when a school is SD but records its structure oddly (a Tingkat with no number, only grades 1 to 3 entered, a name like «Kelas Ceria»): the learner sees «Anda», which is what every learner sees today. The cost of a wrong «Anda» is a formal sentence to a child; the cost of a wrong «kamu» is a familiar one to a teenager or an adult. The rule is built so only the first can happen.

## The Tingkat names the parser must handle

The number is the **first** numeral in the name, read after stripping the words «Kelas», «Tingkat», «Grade», «Kls», «Tk» and punctuation. **First strip a trailing school-year suffix** of the shape `— TA 2026/2027`, `TA 2026/2027` or `2026/2027` (the structure writes a Tingkat as «Kelas 8 — TA 2026/2027»; those year numerals are not the grade). Then a name with two different numerals (e.g. «Kelas 1 SMP») is not read.

| Name as typed | Reads as | SD? |
|---|---|---|
| `1`, `6` | 1, 6 | yes (if rules 2 to 5 hold) |
| `Kelas 1`, `Kelas 6`, `kelas 3` | 1, 6, 3 | yes |
| `Kls 4`, `Tingkat 5`, `Grade 2` | 4, 5, 2 | yes |
| `Kelas I`, `Kelas IV`, `Kelas VI` | 1, 4, 6 | yes |
| `I`, `III`, `VI` | 1, 3, 6 | yes |
| `Kelas 1 SD`, `1 SD`, `SD Kelas 4` | 1, 1, 4 | yes (the word SD is allowed, not required) |
| `Kelas 4 — TA 2026/2027`, `Kelas 4 - TA 2026/2027`, `4 2026/2027` | 4 | yes (the year suffix is stripped first) |
| `Kelas 4 — TA 2026` (a year that is not a range) | not a known suffix: two numerals | **no** |
| `Kelas 1A`, `Kelas 4-B` (a class letter) | 1, 4 | yes: the letter is dropped; the Tingkat is the number |
| `Kelas VII`, `VIII`, `IX`, `7`, `9` | 7, 8, 9 | **no** (SMP) |
| `Kelas X`, `XI`, `XII`, `10`, `12` | 10, 11, 12 | **no** (SMA) |
| `Kelas 1 SMP`, `1 SMP`, `Kelas 2 MTs` | stage word | **no** |
| `Kelas 1 SMA`, `Kelas 3 SMK` | stage word | **no** |
| `Kelas Ceria`, `Tingkat Dasar`, `Kelompok A`, `TK B` | no number | **no** |
| `Kelas 1 dan 2`, `1-3` | more than one numeral | **no** |
| `Kelas 0`, `Kelas 13`, `Kelas 7A` | out of 1 to 6 or 7+ | **no** |

**Roman numerals:** `I V X` only, uppercase, up to `VI`; `IV` = 4, `VI` = 6; `VII` and above are not SD.

## Reading the Tingkat name (Sharon's check)

The learner already reads their own placements and the Tingkat name through row security (`ar79/k1-records` §4); the institution's other Tingkat names (rule 3) and the institution's name (rule 4) are in the same institution and read by the same select. If Sharon finds that the learner may not read the sibling Tingkat names, rule 3 cannot be applied from the learner's own read; in that case the K1 builder must tell me, and I narrow the rule to rules 1, 2, 4 and 5, which have no such need, and rule 3 moves to a server-side flag when option A is taken.

## Tests the build must include (names, not a mechanism)

A table test over exactly the rows above, each with its expected answer; a plant per safeguard (an SMP institution with a «Kelas 2» → «Anda»; a school with Tingkat 1 to 3 only → «Anda»; a school with «Kelas 5» only → SD; a school with «Kelas 5» and an unparseable cohort («Angkatan Guru 2026») → SD; a school with «Kelas 5» and «Kelas 7» → «Anda»; a learner with one SD and one non-SD placement → «Anda»); an unreadable Tingkat → «Anda». The result is never cached across schools or across a change of placement.

## Option A stays open

When the school's level is recorded, K1's derivation is deleted in favour of the record, and the rule above stays as the fallback only where the record is empty. Option C (ship the «gurumu» part alone) is not needed: nothing in this amendment holds back the word list, and the «kamu» text is words only until the stage is read.
