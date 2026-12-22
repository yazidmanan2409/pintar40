# Z-UX: the gaps in the 74-page check, one row per finding

Commit b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11. Local synthetic world, Chromium 158. Checklist at 755b91210.
This adds to `../sapu/README.md`. Scripts: `audit/perjalanan/sapu.mjs` (AUDIT_SAPU_CEK, AUDIT_AWAL), `celah-*.mjs`.
«Announced» means present in the accessibility tree; no screen reader was run.

| Line | Rows | What is seen | Capture |
|---|---|---|---|
| A4 | 45, 46 | A row reached by keyboard in the list shows only part of its ring; the list cuts the rest | A4-45-46-52-cincin.png |
| A4 | 52, 53, 55, 57, 59 to 62 at 390 | A Studio tab reached by keyboard stays partly outside the strip: its text and ring are cut and faded | A4-45-46-52-cincin.png |
| A7 | 16, 17 at phone width | Which steps are done is told by the dots alone | ../dua-puluh/l03-l52-ponsel.png |
| A7 | 19 | In the Pemetaan Awal, which question of how many you are on is drawn by dots alone; the words are for a screen reader only | ../celah-murid-sd/sd-10-selesai-tanpa-jawaban.png |
| A11 | back links on most pages; 23, 36; 31, 32, 52, 64, 74 | The arrow of «← …», the arrow of «Buka →» and «Apa berikutnya →», and the «✓» of status marks are part of what is announced | none (accessibility tree) |
| C10 | 16, 17 | A step not yet reached is a ring of about 1.6:1 against its card | C10-16-titik-belum.png |
| B3 | 17 | The card is called «Langkah Anda sekarang», a name outside the three | B3-17-langkah-sekarang.png |
| B7 | 34; 42 as the teacher reads it | The «Pemahaman» and «Kenaikan» cards give the reason sentence without «Belum dapat disimpulkan.» | B7-B13-34-bukti.png |
| B9 | 42 as a head of department reads it | The class headcount stands: «5 murid di kelas ini · 5 sudah mengerjakan Uji Penguasaan · 0 belum mengerjakan» | B9-42-jumlah-murid.png |
| B10 | 42 | The withheld phrase is repeated under heading after heading (4 to 5 times) | B9-42-jumlah-murid.png |
| B13 | 34 | Figures with no date or time of counting anywhere on the page | B7-B13-34-bukti.png |
| B14 | 46 | The leader's list of learner names does not say «bukan peringkat» | B14-46-daftar.png |
| B16 | 23, a result not passed | The count sentence comes after the reading suggestion and the retake line, not straight after the conditions (a secondary and a primary pupil) | B16-23-urutan-hasil.png |
| B17 | 56 | The table's column «Target» reads «tercapai» and «tercapai → belum tercapai», the retired wording | lima-halaman-13-40-56-58.jpg |
| A3 | 13, 40, 70 | The same small links as elsewhere (back link 21 px on 13, footer links 22 px) | lima-halaman-13-40-56-58.jpg |

## Judged, nothing found

- A9: the block components make no request, store nothing and run nothing in the browser (read from code, once).
- C1: «bukan peringkat», «di bawah target», «selesai», «Saran dari Uji Penguasaan» used as the register says, on the pages read.
- C3: no link in running text told by colour alone was found by the check.
- B1, B5, B8, B15 (a primary pupil reads «Sudah terpenuhi.»): as the line asks, where seen.
- A8 forced colours in English: the same faults as in Indonesian, nothing new.
- A8 print: 24 (certificate), the class-card sheet, 26 and 42 print whole. 43 loses its track and band lines (in `../sapu/README.md`).

## The automated scan on the five pages

`sapu-celah-id.jsonl` and `sapu-celah-en.jsonl`: axe (WCAG A and AA tags) on rows 13, 40, 56, 58 and 70 in Indonesian and
in English, no violations. With `../sapu/sapu-{id,en}.jsonl` (56 rows, none) that is 61 of the 74 rows in both languages.
Never scanned in either: 9, 10, 20, 24, 25, 29, 67, 72. Dark by D-6: 28, 41, 49 to 51. Chromium; a preparation build.

## Correction to the sweep table

34 has no «Cetak» button. Its bars disappear only when a person uses the browser's own print (A8-24-sertifikat-tercetak.png shows the certificate, which prints whole).

## Still not judged

- B2: needs a read that fails.
- B6: no numbered square of the Studio kind was seen.
- B11: no mixed-test cell exists in this world.
- 13: only the refused state; the filled one needs the evaluation data an operator loads.
- 28, 41, 49 to 51: dark by ruling D-6.
