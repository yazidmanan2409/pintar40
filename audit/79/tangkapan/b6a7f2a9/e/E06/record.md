# E06: a workbook becomes a published chapter, approved and published by separate people

- Start: the seeded «PINTAR Bootstrap» school (development and CI only) with the audit world (fixture); the chapter is new
- Roles: author (Guru), reviewer (head of department), publisher (school admin), learner
- Expected end: «Terbit», and a teacher can provide it
- Script: `audit/studio-ujung.mjs` of the product at the SHA, unchanged; at 390 px a temporary copy with only the viewport changed
- SHA: b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11
- Verdict: none. Preparation run; the SHA is not the final candidate.
- Signs in by a session cookie, not by the sign-in form; the sign-in itself is E02 and E03.
- U9, «the button answered «✓ Diterbitkan»»: the script matches any «Diterbitkan» text on the page, so this check does not count. What counts for U9 is the database check beside it (the package reads PUBLISHED).

| Step | What | 1280 | 390 |
|---|---|---|---|
| U0 | the Guru opens Studio → Unggah and downloads «Unduh contoh isian» | PASS | PASS |
| U1 | the Guru's first upload fails at the check, row by row, and nothing is saved | PASS | PASS |
| U2 | the Guru fixes the row; the check passes and the chapter is saved to Studio as a draft | PASS | PASS |
| U3 | the Guru takes her draft to review: «Tandai sudah tersusun», «Tandai lolos pemeriksaan», «Ajukan untuk ditinjau» | PASS | PASS |
| U4 | the head of department sends it back once, with a reason («Kembalikan ke penyusun») | PASS | PASS |
| U5 | the Guru reads the reason on her package page, with who and when, and the way to upload the correction | PASS | PASS |
| U6 | the Guru uploads the corrected workbook as the next version of the same package, with what changed | PASS | PASS |
| U7 | the Guru submits the correction again | PASS | PASS |
| U7a | Studio's home lists the package once, at its newest version; the version the correction replaced is not a package of its own | PASS | PASS |
| U7b | A1: the head of department reads the questions one whole lesson at a time: package-wide numbering, every key marked in words, every option's reason, the jump and the pager put focus on the lesson, and no sideways scroll at 320 px | PASS | PASS |
| U8 | the head of department approves the content, reviews its findings, and creates and locks the release in one press; the author is offered none of it and the head of department is refused «Terbitkan» | PASS | PASS |
| U9 | the school admin publishes the chapter («Terbitkan» → «✓ Diterbitkan») and sets its pass mark | PASS | PASS |
| U10 | the Guru gives the chapter to her class on Siapkan («✓ Disediakan») | PASS | PASS |
| U10b | the Guru opens Studio → «Bank Soal» by clicking: her school's questions with their keys and reasons, and no Question Health | PASS | PASS |
| U11 | the learner finds the chapter on Belajar and opens it | PASS | PASS |
| U12 | «Riwayat perbaikan» names the send-back with its reason and the approval, with who and when | PASS | PASS |
| U13 | W6.7: the Guru launches an Uji Cepat of three of the chapter's questions for 5B | PASS | PASS |
| U14 | W6.7: the learner finds the Uji Cepat on Belajar and hands it in; no certificate comes of it (J5.7) | PASS | PASS |
| U15 | W6.7: the Guru opens «Lihat hasil»: the class figure on its base first (below five scores, the not-yet state, D-176), each learner one step below | PASS | PASS |
