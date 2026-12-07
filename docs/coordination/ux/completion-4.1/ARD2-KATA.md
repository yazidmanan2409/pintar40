# AR-D2: words for the /pimpinan class × topic grid, option A (Daisy, 7 Dec 2026; revised after Sharon's review)

**Status:** v2, for the builder and Bob. v1 (3aa750d9) was reviewed by Sharon (`docs/coordination/reviews/sharon/CLASS-GRID-VERSION-RESPONSE.md`, 6a0f985a): accepted with five changes, all taken below. AR-D acceptance stays first.
**Source of the facts:** the AR-D builder's read-only finding (03:57Z) and Sharon's response. Nothing here asks for behaviour beyond option A and her five changes.
**Rule for every line:** one fact, one phrase; the grid already says what a cell is (`laporan.kisi.arti`). Every line below is **new (AR-D2)**: no existing key says it; each needs an ID and an EN string, and `alat/periksa-kata.py` runs on the final strings in both languages before they ship (I write `ard2-harapan.json` once the builder names the keys).

## What a leader must be able to read, in order

1. A cell with a figure shows its figure and, small under it, **when it was sat** (on every figure, so no date never reads as «same window»).
2. A cell below the class minimum is the existing dash, whatever stands behind it.
3. A cell at or above the minimum whose figure would mix tests is withheld, with a reason.
4. In a row where more than one test or version stands behind the figures, **each figure also carries its test letter and version**, and one line says the figures are not compared.
5. A row whose topic cannot be named is its own row and says so.

## The lines

| # | Where | ID | EN | Notes |
|---|---|---|---|---|
| 1 | **Cell, withheld** (more than one test behind the cell; at or above the minimum only) | «Lebih dari satu tes» | «More than one test» | Not «beragam tes». In place of the figure: no number, no estimate, no «—» (a dash already means «not enough data»). **No union label** on this cell in 4.1 (Sharon): the cell and the reason say enough. |
| 1b | Reason, once under the grid, only when at least one such cell is drawn | «Sel «Lebih dari satu tes» tidak menampilkan angka: kelas itu mengerjakan lebih dari satu tes pada topik ini, dan angkanya tidak digabung.» | «A cell marked «More than one test» shows no figure: that class sat more than one test on this topic, and the figures are not combined.» | One sentence. Never names a learner or a sitting. |
| 2 | **Date, on every figure** (small, under the figure) | «selesai {tanggal}» · across days «selesai {dari} – {sampai}» | «finished {date}» · «finished {from} – {to}» | **Word and source agree (Sharon 4):** the date the calculator carries is when the result became final (`finalized_at`), which for a held, resumed or closer-ended sitting is not the day the learner sat. «Dikerjakan» would be untrue there; **«selesai» is true of that date** and already the product's word for a finished sitting. The day is the **school's local day, not UTC**; same date format as the product; year on both ends across school years. If Second Eye carries the sitting's own day instead, the word becomes «dikerjakan» and a test pins which: word and source never differ. Never a bare date. |
| 3 | **Test letter and version, on every figure of a row with more than one test or version** | «Tes {huruf} · versi {n}» | «Test {letter} · version {n}» | `{n}` is the **real integer** version (never «1.0.0»). The letter is **per row, from the page** («Tes A», «Tes B»), opaque, **never a test name**; a version number alone does not identify a test, since two tests can both be version 1. The same test gets the same letter across the row. **Letters follow the order the grid already lists the classes, never figure order, never date order**: so the letter implies no ranking. Combined with line 2 the cell reads «Tes A · versi 2 · selesai 3 Agu – 12 Nov 2026» (EN «Test A · version 2 · finished 3 Aug – 12 Nov 2026»). In a row with one test and one version none of this is drawn; only the date. |
| 4 | **One line under such a row** (fires only on a difference of test or version, **no time threshold in 4.1**) | «Kelas di baris ini mengerjakan tes yang berbeda, jadi angkanya tidak dibandingkan. Huruf tes hanya berlaku di baris ini.» | «The classes in this row sat different tests, so their figures are not compared. A test letter applies only in this row.» | Sharon's sentence, with «atau pada waktu yang berjauhan» removed. «tidak dibandingkan», never «tidak sebanding». The second sentence is mine: it stops «Tes A» in one row being read as «Tes A» in another. Drawn once per row, static for the row's kind. |
| 5 | **Row label, unidentified topic** | «Topik belum dapat ditentukan» | «Topic cannot be determined yet» | «Belum dapat ditentukan» is the product's binding word for «undecided» (D2R). Not «tidak dikenal» (blames the data), not «Lainnya» (hides it). |
| 5b | One-line basis under that row | «Hasil ini tidak digabung dengan topik lain.» | «These results are not combined with any other topic.» | Only under such a row. |

## Precedence (Sharon 5): what may and may not show

- A cell **below the minimum is the existing dash**, whether or not more than one test stands behind it. «Lebih dari satu tes» is drawn **only at or above the minimum**: otherwise a cell of one to four learners would reveal that they sat different tests.
- **A dash cell contributes nothing** to the row: no letter, no version, no date, and it is **not counted** when deciding whether the row has «more than one test or version». Otherwise line 4 would appear because of a cell the reader may not see into. (Whether a withheld «Lebih dari satu tes» cell counts toward line 4 is Sharon's and Second Eye's call; the words work either way.)
- No class-wide date, version or test total anywhere.

## Reads aloud as

- A withheld cell's accessible name is its row, its class, then «Lebih dari satu tes. Tidak ada angka.» (EN «More than one test. No figure.»).
- A labelled cell reads its figure first, then the label: «73 persen. Tes A, versi 2, selesai 3 Agu – 12 Nov 2026.» The label is text, never colour. A cell in a single-test row reads «73 persen. Selesai 3 Agu – 12 Nov 2026.»
- Line 4 is plain text directly after its row in reading order (and at 320 under the stacked row), not a tooltip; nothing is announced as an alert.
- The test letter is read as the word «Tes» then the letter, never as an initial alone.

## What the grid must not do (Sharon accepted as written)

- **No ordering or ranking across differently labelled cells:** no arrows, no «naik/turun», no best/worst, no sorting by figure inside such a row. The amber «di bawah target» stays: it compares a class to **its own** target, never to another class.
- **Only version, test letter and dates are added.** No learner, no sitting, no count of sittings, no test name.
- Line 4 is **static for the row's kind**, never tied to which class or which figure.
- A withheld cell never shows a partial figure, a percent or a range.

## Carried for AR-G

- The grid key's «Tanda — berarti data belum cukup.» and the new withheld cell are two different words on purpose (not enough data / enough, but not one test). If the owner prefers one state, say so.
- If a time threshold for «sat far apart» is later wanted, it is the owner's choice and a new line; not in 4.1.
