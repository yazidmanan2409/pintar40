# AR-D2: words for the /pimpinan class × topic grid, option A (Daisy, 7 Dec 2026)

**Status:** draft for the builder and Bob. Written after the owner chose option A (Bob, 04:00Z). AR-D acceptance stays first. Sharon's rule wins where a line touches evidence or privacy; the lines marked «Sharon» go to her via Bob before they ship.
**Source of the facts:** the AR-D builder's read-only finding (03:57Z). Nothing here asks for behaviour beyond option A.
**Rule for every line:** one fact, one phrase; the grid already says what a cell is («Setiap sel adalah angka «Penguasaan per topik» kelas itu sendiri…», `laporan.kisi.arti`). These lines add only what option A makes true. Every line is **new (AR-D2)**: no existing key says it. Each needs an ID and an EN string before it ships.

## What a leader must be able to read, in order

1. A cell with a figure is that class's own figure on **one** test. Nothing on the cell changes in the ordinary case.
2. A cell that is **withheld** says why in two words and shows no figure, no percent, no dash.
3. A row whose cells come from **different versions, or from sittings more than a term apart**, labels each cell and says once, under the row, that the cells are not compared.
4. A row whose topic cannot be named is its own row and says so.

## The four lines

| # | Where | ID | EN | Notes |
|---|---|---|---|---|
| 1 | **Cell, withheld** (more than one test behind the cell) | «Lebih dari satu tes» | «More than one test» | Not «beragam tes» (reads like a rating). Plain, in the cell, in place of the figure. No number, no estimate, no «—» (a dash already means «not enough data»; this is a different reason). |
| 1b | Reason, once under the grid, only when at least one cell is withheld | «Sel «Lebih dari satu tes» tidak menampilkan angka: kelas itu mengerjakan lebih dari satu tes pada topik ini, dan angkanya tidak digabung.» | «A cell marked «More than one test» shows no figure: that class sat more than one test on this topic, and the figures are not combined.» | One sentence, beside the grid's existing key. Never names a learner or a sitting. |
| 2 | **Cell label**, on every cell of a row marked not comparable | «Versi {n} · dikerjakan {dari} – {sampai}» | «Version {n} · sat {from} – {to}» | `{n}` is the **real integer** of the test version (Sharon, fa4afb11), never «1.0.0». Dates carry the word «dikerjakan», never bare (grammar §5). Same date format as the product. If both dates are the same day: «dikerjakan {tanggal}». Small text under the figure; the figure itself is unchanged. |
| 3 | **One line under a row whose cells are not comparable** | «Kelas di baris ini mengerjakan tes yang berbeda atau pada waktu yang berjauhan, jadi angkanya tidak dibandingkan.» | «The classes in this row sat different tests or at times far apart, so their figures are not compared.» | Echoes Sharon's candidate «diuji dengan versi lain: tidak dibandingkan». «tidak dibandingkan», never «tidak sebanding» (that reads as «worse»). Drawn once per row, only for such rows. |
| 4 | **Row label, unidentified topic** | «Topik belum dapat ditentukan» | «Topic cannot be determined yet» | «Belum dapat ditentukan» is the product's binding word for «undecided» (D2R). Not «tidak dikenal» (blames the data), not «Lainnya» (hides it). |
| 4b | One-line basis under that row | «Hasil ini tidak digabung dengan topik lain.» | «These results are not combined with any other topic.» | Only under such a row. |

## Reads aloud as

- A withheld cell's accessible name is its row, its class, then «Lebih dari satu tes. Tidak ada angka.» (EN «More than one test. No figure.»).
- A labelled cell reads its figure first, then the label: «73 persen. Versi 2, dikerjakan 3 Agu – 12 Nov 2026.» The label is text, never colour.
- The not-compared line is plain text directly after its row in reading order (and at 320 under the stacked row), not a tooltip.
- Nothing is announced as an alert.

## What the grid must not do (for Sharon to confirm)

- **No ordering or ranking across differently labelled cells:** no arrows, no «naik/turun», no best/worst, no sorting by figure inside such a row. The amber «di bawah target» stays, because it compares a class to **its own** target, never to another class.
- **Only a version number and two dates are added.** No learner, no sitting, no count of sittings, no name of a test.
- The «tidak dibandingkan» line is **static for the row's kind**, never tied to which class or which figure.
- A withheld cell never shows a partial figure, a percent or a range.

## Carried for AR-G with these lines

- The grid key's «Tanda — berarti data belum cukup.» and the new withheld cell must not be confused: the dash (not enough data) and «Lebih dari satu tes» (enough, but not one test) are two different words on purpose. If the owner prefers one state, say so.
- A date span for a cell with sittings in two school years should show the year on both ends («Agu 2025 – Nov 2026»); the formatter decides, I don't invent it.

## Word check

When the builder has the strings in `hle.ts`, run `alat/periksa-kata.py` against a new `ard2-harapan.json` (the lines above, both languages). I will write the JSON once Bob confirms the lines are accepted by Sharon.
