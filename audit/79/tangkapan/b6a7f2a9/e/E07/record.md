# E07: rules made on screen, then used

- Start: the seeded «PINTAR Bootstrap» school with the audit world (fixture); the chapter is Studio's own example workbook
- Roles: author (Guru), school admin (rules, publication), head of department (approval), teacher, pupil
- Expected end: the right pupils can start under the rules made on screen, others cannot
- Script: `audit/perjalanan/e07-sisip.mjs`, which adds the E07 steps to the product's `audit/studio-ujung.mjs`
- SHA: b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11 · Indonesian · 1280 and 390
- Verdict: none. Preparation run; the SHA is not the final candidate. Signs in by cookie.

## What happens

1. The example workbook gives Pemetaan Awal 1 question and Uji Penguasaan 2. «Aturan Asesmen» states 3 to 60 for each.
2. The school admin sets Uji Penguasaan to 1: «Belum tersimpan». To 3: «tersimpan sebagai aturan baru». Nothing says the chapter has only 2 such questions.
3. Submitted, approved, locked and published: no finding, no warning at any step.
4. «Siapkan» lists **two** Uji Penguasaan (2 soal and 3 soal) and counts 6 questions in a chapter of 5. It says «Soal Cek penguasaan di materi ini kurang dari yang diminta» and «Sediakan» is off. **The published chapter can be given to no class.**
5. A screen change made before the author uploads a corrected workbook is gone from the corrected version, and nothing says so.
6. A teacher is sent away from «Aturan Asesmen»; the author asking the database to approve is refused.

**Judgement: blocks this journey.** A change the screen accepts leaves a published, locked chapter that cannot be given; the way on would be a further version (not walked). The double listing is wrong for any school chapter whose rule was changed, whether or not it can be given.

**Code readings.** `src/lib/pengajar.ts` `instrumen()` lists every rule row of the course for a school chapter, where the pupil gets `release_cycle_definition` (the newest approved one); a PINTAR chapter is read through the release and is not affected. `save_assessment_definition` checks the stated limits, not the number of questions the chapter has.

## Steps

| Step | What | 1280 | 390 |
|---|---|---|---|
| U0 | the Guru opens Studio → Unggah and downloads «Unduh contoh isian» | PASS | PASS |
| U1 | the Guru's first upload fails at the check, row by row, and nothing is saved | PASS | PASS |
| U2 | the Guru fixes the row; the check passes and the chapter is saved to Studio as a draft | PASS | PASS |
| E07a | the school admin changes a rule on «Aturan Asesmen» while the chapter is a draft: Uji Penguasaan from 2 questions to 1 (refused) and to 3; the teacher is not let into that screen | PASS | PASS |
| U3 | the Guru takes her draft to review: «Tandai sudah tersusun», «Tandai lolos pemeriksaan», «Ajukan untuk ditinjau» | PASS | PASS |
| U4 | the head of department sends it back once, with a reason («Kembalikan ke penyusun») | PASS | PASS |
| U5 | the Guru reads the reason on her package page, with who and when, and the way to upload the correction | PASS | PASS |
| U6 | the Guru uploads the corrected workbook as the next version of the same package, with what changed | PASS | PASS |
| E07a2 | after the author's corrected workbook: is the admin's rule change still there? | FAIL | FAIL |
| E07a3 | the school admin makes the same change again, on the corrected version | PASS | PASS |
| U7 | the Guru submits the correction again | PASS | PASS |
| U7a | Studio's home lists the package once, at its newest version; the version the correction replaced is not a package of its own | PASS | PASS |
| U7b | A1: the head of department reads the questions one whole lesson at a time: package-wide numbering, every key marked in words, every option's reason, the jump and the pager put focus on the lesson, and no sideways scroll at 320 px | PASS | PASS |
| E07b | the author, who may not approve, asks the database directly: refused, nothing moves | PASS | PASS |
| U8 | the head of department approves the content, reviews its findings, and creates and locks the release in one press; the author is offered none of it and the head of department is refused «Terbitkan» | PASS | PASS |
| U9 | the school admin publishes the chapter («Terbitkan» → «✓ Diterbitkan») and sets its pass mark | PASS | PASS |
| E07c | who approved the rules; the teacher reads the changed rule on «Siapkan» before giving the chapter | FAIL | FAIL |
| U10 | the Guru gives the chapter to her class on Siapkan («✓ Disediakan») | FAIL | FAIL |
| U10b | the Guru opens Studio → «Bank Soal» by clicking: her school's questions with their keys and reasons, and no Question Health | PASS | PASS |
| U11 | the learner finds the chapter on Belajar and opens it | BLOCKED | BLOCKED |
| E07d | a pupil of 5B can start; a pupil of the same school in another class sees nothing and cannot open it | FAIL | FAIL |
| U12 | «Riwayat perbaikan» names the send-back with its reason and the approval, with who and when | PASS | PASS |
| U13 | W6.7: the Guru launches an Uji Cepat of three of the chapter's questions for 5B | BLOCKED | BLOCKED |
| U14 | W6.7: the learner finds the Uji Cepat on Belajar and hands it in; no certificate comes of it (J5.7) | BLOCKED | BLOCKED |
| U15 | W6.7: the Guru opens «Lihat hasil»: the class figure on its base first (below five scores, the not-yet state, D-176), each learner one step below | BLOCKED | BLOCKED |

## Notes of the E07 steps (1280)

**E07a**
- ok the rule asks 2 questions before
- ok the teacher asking for the screen is taken to /studio
- the rule is on page 1 of «Aturan Asesmen»
- ok the chapter's Uji Penguasaan rule is listed
- the row says: Cek penguasaan — Matematika Kelas 4 · Kelipatan Bilangan (disusun guru 202612221821) Uji Penguasaan · 2 soal Belum · Matematika Kelas 4 · Kelipatan Bilangan (disusun guru 202612221821) Ubah
- rows with this name on that page: 1
- rules as the product's example workbook made them: PRE_TEST asks 1, POST_TEST asks 2; the screen states at least 3 for each
- set to 1: the page says «| | Belum tersimpan. Ada isian yang kosong atau belum sesuai. Periksa, lalu coba lagi. | Studio»; database: 1 asks 2 (INGESTED)
- ok 1 question is refused, and said
- set to 3: the page says «| ✓Perubahan ini mengubah cara hasil dibaca, jadi tersimpan sebagai aturan baru. Hasil lama tetap dibaca dengan aturan lamanya. |»; database: 1 asks 2 (INGESTED), 2 asks 3 (INGESTED)
- ok 3 questions is saved as the rule

**E07a2**
- !! the corrected version's rules: PRE_TEST asks 1, POST_TEST asks 2

**E07a3**
- ok the rule asks 2 questions before
- ok the teacher asking for the screen is taken to /studio
- the rule is on page 1 of «Aturan Asesmen»
- ok the chapter's Uji Penguasaan rule is listed
- the row says: Cek penguasaan — Matematika Kelas 4 · Kelipatan Bilangan (disusun guru 202612221821) Uji Penguasaan · 2 soal Belum · Matematika Kelas 4 · Kelipatan Bilangan (disusun guru 202612221821) Ubah
- rows with this name on that page: 3
- rules as the product's example workbook made them: PRE_TEST asks 1, POST_TEST asks 2; the screen states at least 3 for each
- set to 1: the page says «| | Belum tersimpan. Ada isian yang kosong atau belum sesuai. Periksa, lalu coba lagi. | Studio»; database: 3 asks 2 (INGESTED)
- ok 1 question is refused, and said
- set to 3: the page says «| ✓Perubahan ini mengubah cara hasil dibaca, jadi tersimpan sebagai aturan baru. Hasil lama tetap dibaca dengan aturan lamanya. |»; database: 3 asks 2 (INGESTED), 4 asks 3 (INGESTED)
- ok 3 questions is saved as the rule

**E07b**
- ok refused « approving content requires CAN_REVIEW in the owning institution (public.items)»; state IN_REVIEW|- → IN_REVIEW|-

**E07c**
- ok rules: PRE_TEST v2 1 question(s) APPROVED by Kaprodi Bootstrap; POST_TEST v3 2 question(s) APPROVED by Kaprodi Bootstrap; POST_TEST v4 3 question(s) APPROVED by Kaprodi Bootstrap
- !! «Siapkan» lists 2 Uji Penguasaan (Uji Penguasaan 2 soal, Uji Penguasaan 3 soal); Uji Penguasaan 2 soal · 2 kesempatan Cek penguasaan — Matematika Kelas 4 · Kelipatan Bilangan (disusun guru 202612221821) 3 Uji Penguasaan 3
- !! the chapter can be given: «Sediakan» enabled. The rule used asks 3 asked, 2 questions qualify; the page says: Soal Cek penguasaan di materi ini kurang dari yang diminta.

**U10**
- !! Siapkan offers the chapter

**E07d**
- !! the pupil of 5B sees the chapter on Belajar
- !! and has a way to start
- ok the pupil of 8J does not see it on Belajar
- ok the chapter's address gives them: 200 /belajar/pemetaan «PINTAR Halaman ini tidak ada Alamatnya mungkin keliru, atau halaman ini sudah dipindahkan. Ke halaman awal»

