# Amendment to KEPUTUSAN-KAMU-SD: how «SD» is decided today (Daisy, 15 Dec 2026; ruling 117, option B with two safeguards)

**Replaces one sentence of `KEPUTUSAN-KAMU-SD.md`.** That page says SD is decided «by the learner's Tingkat at the school (the school's own level, recorded in the structure)». K1 step 0 (`ar79/k1-records` `548bddfa`) found that no stage is recorded on an institution or a Tingkat; a Tingkat is a free-text name. **Until the school's level is recorded (option A, a migration and an admin form, the owner's call and a unit of its own), SD is derived from the Tingkat's name by the rule below.** Everything else in the decision stands: the same facts, the verdict words, «Anda» on records, emails, staff pages and shared pages; EN unchanged.

**Ruling: B, with two safeguards that Bob's description does not yet have.** The rule fails safe only if every doubt falls to «Anda». A number alone is not safe: before the 2013 curriculum many SMP and SMA schools numbered their grades «Kelas 1, 2, 3», and a 13-year-old in «Kelas 2» must never be spoken to as an SD child. So B needs the school's own structure to agree, not one name.

## The rule (final, 15 Dec: the owner's affirmative-evidence form; it replaces the earlier five-part rule and drops the school-structure test)

A learner is SD only when there is **affirmative evidence** that the school or the class is primary level, **and no contrary evidence**, **and** the learner's own placement reads as a grade 1 to 6. Any doubt, any missing read, any error gives «Anda». No school has to create year levels it does not use.

1. **Affirmative evidence (at least one):**
   - the **institution's name** holds a primary-level word as a whole word (**abbreviations in capitals only, long forms in any case**, see below): `SD`, `SDN`, `SDS`, `SDIT`, `SDI`, `MI`, `MIN`, `MIS`, `MIT`, `Sekolah Dasar`, `Madrasah Ibtidaiyah`, `Ibtidaiyah`; or
   - the **learner's own Tingkat name** holds the word `SD`, `Sekolah Dasar` or `Ibtidaiyah` («Kelas 4 SD»).
**How the words are matched (Bob's precision and Second Eye's build, 15 Dec):** the **primary-level abbreviations** (`SD`, `SDN`, `SDS`, `SDIT`, `SDI`, `MI`, `MIN`, `MIS`, `MIT`) match only as **uppercase whole words**: «SD Negeri» yes, «sd negeri» and «Sd Negeri» no («mi sedap» is a noodle). This can only turn «kamu» into «Anda», the safe direction. The **contrary abbreviations** are matched the other way round, **in any case**, because a lower-case «smp negeri» slipping through would put «kamu» on a teenager's screen: `SMP`, `SMPN`, `SLTP`, `MTs`, `MTsN`, `SMA`, `SMAN`, `SLTA`, `SMK`, `SMKN`. The three that are also ordinary words, **`MA`, `MAN`, `MAS`** («ma», «man», «mas» are Indonesian or English words and «Mas» is a common name element), match as **uppercase whole words only**. The long forms (`Sekolah Dasar`, `Madrasah Ibtidaiyah`, `Ibtidaiyah`, `Tsanawiyah`, `Aliyah`, `Menengah`, `Universitas`, `Semester`) match in any case. The parser accepts `Sekolah`, `Dasar` and `Ibtidaiyah` beside the number, so evidence in a Tingkat name never makes it unreadable («Kelas 4 Sekolah Dasar» reads 4). A name typed wholly in lower case («sd negeri 1») gives no affirmative evidence and reads «Anda». Table-test rows: `Pagi Mi Kasih` and `Ma Kelas 5` carry no stage word; `MI Nurul Huda` is primary; `smp negeri 2` is contrary; `SD Mas Agung` is primary (the contrary `MAS` is capitals-only and «Mas» is not it).

2. **No contrary evidence:** neither the institution's name nor the learner's own Tingkat name holds a non-primary stage word as a whole word: `SMP`, `SMPN`, `SLTP`, `MTs`, `MTsN`, `Tsanawiyah`, `SMA`, `SMAN`, `SLTA`, `SMK`, `SMKN`, `MA`, `MAN`, `MAS`, `Aliyah`, `Menengah`, `Universitas`, `Semester`. A school named «SD-SMP Satu Atap» has both and is not SD.
3. **The learner's own placement reads as a grade 1 to 6**, and **every** current placement of the learner does (the parser below). A learner with no placement, an unreadable name, or two placements that disagree is not SD.
4. **A failed or empty read of the institution's name or the learner's own Tingkat names is «Anda».**
5. **Both names must be ASCII only (Sharon, 15 Dec):** a non-ASCII character in the institution's name or in a placement's Tingkat name gives «Anda», so a look-alike (a Cyrillic «S» in «SD-SMP») cannot hide a contrary word. **One narrow normalisation first, because the stored names use it:** the em dash and en dash (U+2014, U+2013) are read as «-», and the non-breaking space (U+00A0) as a space, **before** the check (the seed stores «Kelas 5 — 2026/27», and without this every such Tingkat would read «Anda» and K1 would never fire). **The list is closed (Sharon, K1-r4): exactly these three, nothing else is normalised, no «and similar».** Any other non-ASCII character, accents included, gives «Anda»: a school with an accented name stays «Anda» until its level is recorded, the safe direction. **Rows that must give «Anda»:** U+2011 (non-breaking hyphen), U+200B (zero-width space), U+2212 (minus sign), each placed where a dash or space would be. Table-test rows: «Kelas 5 — 2026/27» is readable; «SD-SMP» with a Cyrillic «S» is «Anda»; «SD Sintetis» with an accented letter is «Anda»; a no-break space between «Kelas» and «5» is read as a space.

**What is no longer needed:** the test that the school's *other* Tingkat include a 6 or have a highest grade of 4 to 6. The evidence is now in the names the learner is already allowed to read, so **no read of the school's other Tingkat is needed at all** (Sharon's allowed read narrows to: the institution's name, and the learner's own placements and their Tingkat names). The old-style SMP or SMA numbered «Kelas 1, 2, 3» is excluded by *absence of affirmative evidence* (its name carries no SD word), not by a structure test; and an SMP with a stage word in its name is excluded twice.

**Cost of this form, said once:** a real primary school whose name carries none of the words above (for example «Sekolah Cendekia») stays «Anda» until its level is recorded (option A). That is the safe direction, and it is the owner's stated trade. Every staging school has «Kelas 5» only and, so far as I know from the names I have seen, no SD word in its name, so **K1 will not be visible there until a seed school is named with one** (e.g. «SD Sintetis …»): that is a seed row for Z-UX's world, not a rule to loosen.

## The Tingkat names the parser must handle

The number is the **first** numeral in the name, read after stripping the words «Kelas», «Tingkat», «Grade», «Kls», «Tk» and punctuation. **First strip a trailing school-year suffix** of the shape `— TA 2026/2027`, `TA 2026/2027`, `2026/2027` or the short `— 2026/27` (the seeds store a Tingkat as «Kelas 5 — 2026/27», and `kenaikan.ts` already strips it; the second year must follow the first) (the structure writes a Tingkat as «Kelas 8 — TA 2026/2027»; those year numerals are not the grade). Then a name with two different numerals (e.g. «Kelas 1 SMP») is not read.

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

## What is read (Sharon's check, narrowed)

Only what the learner already reads: **the institution's name** and **the learner's own placements with their Tingkat names** (`ar79/k1-records` §4). **No other Tingkat of the school is read.** One boolean comes out; the names are never rendered, echoed or logged; a failed or empty read gives «Anda»; cached per request.

## Tests the build must include (names, not a mechanism)

A table test over exactly the Tingkat rows above, and over these institution cases, each with its expected answer: «SD Sintetis» + «Kelas 5» → SD; «SDN 1 Merdeka» + «Kelas 3» → SD; «MI Nurul Huda» + «Kelas 2» → SD; «Sekolah Cendekia» + «Kelas 5» → «Anda» (no affirmative evidence); «SMP Sintetis Rajawali» + «Kelas 2» → «Anda»; «SD-SMP Satu Atap» + «Kelas 5» → «Anda»; «SD Sintetis» + «Kelas 7» → «Anda»; «Sekolah Cendekia» + «Kelas 4 SD» → SD (the Tingkat name carries the evidence); a learner with one SD and one non-SD placement → «Anda»; no placement, an unreadable Tingkat, a failed read → «Anda». A plant per rule: put the retired condition back and the table goes red. The result is never cached across schools or across a change of placement.

## Option A stays open

When the school's level is recorded, K1's derivation is deleted in favour of the record, and the rule above stays as the fallback only where the record is empty. Option C (ship the «gurumu» part alone) is not needed: nothing in this amendment holds back the word list, and the «kamu» text is words only until the stage is read.
