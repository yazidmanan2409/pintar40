# AR-D2: words for the /pimpinan class × topic grid, option A (Daisy, 7 Dec 2026; revised after Sharon's review)

> **Historical (written 7 Dec 2026); later rulings govern where they differ.**

**Status:** v2, ACCEPTED by Sharon (04:18Z), for the builder and Bob. v1 (3aa750d9) was reviewed by Sharon (`docs/coordination/reviews/sharon/CLASS-GRID-VERSION-RESPONSE.md`, 6a0f985a): accepted with five changes, all taken below. AR-D acceptance stays first.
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
- **A dash cell contributes nothing** to the row: no letter, no version, no date, and it is **not counted** when deciding whether the row has «more than one test or version». Otherwise line 4 would appear because of a cell the reader may not see into. **A withheld «Lebih dari satu tes» cell does not count either (Sharon, 04:18Z):** line 4 and the letters speak only of the row's figured cells (those that carry a test key). Three classes, two figured on one test and one withheld: no row line, no letters.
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

## Decision and proposed keys (Daisy, answering the builder's 04:15Z question, after reading ARD2-DESIGN e238922b)

**Word: «selesai», source `finalized_at` (option a).** One date, the day the figure was earned; no second column. The build's test pins the source and the school's local day (Asia/Jakarta). If the source ever changes to `submitted_at`, the word changes to «dikerjakan» in the same commit.
**Mixed cell, other readers (design §2, §2a).** A mixed cell must not read as a small one. In every reader that draws a row or a cell, the reason is the word, never «{n} dari {m} yang diperlukan» and never the dash.

| Proposed key (builder may rename) | ID | EN |
|---|---|---|
| `kisi.tes.banyak` | Lebih dari satu tes | More than one test |
| `kisi.tes.banyak_alasan` | Sel «Lebih dari satu tes» tidak menampilkan angka: kelas itu mengerjakan lebih dari satu tes pada topik ini, dan angkanya tidak digabung. | A cell marked «More than one test» shows no figure: that class sat more than one test on this topic, and the figures are not combined. |
| `kisi.tanggal.selesai` | selesai {tanggal} | finished {date} |
| `kisi.tanggal.selesai_rentang` | selesai {dari} – {sampai} | finished {from} – {to} |
| `kisi.tes.label` | Tes {huruf} · versi {n} | Test {letter} · version {n} |
| `kisi.tes.catatan` | Kelas di baris ini mengerjakan tes yang berbeda, jadi angkanya tidak dibandingkan. Huruf tes hanya berlaku di baris ini. | The classes in this row sat different tests, so their figures are not compared. A test letter applies only in this row. |
| `kisi.topik.belum_ditentukan` | Topik belum dapat ditentukan | Topic cannot be determined yet |
| `kisi.topik.belum_ditentukan_dasar` | Hasil ini tidak digabung dengan topik lain. | These results are not combined with any other topic. |
| `laporan.bab.beberapa_tes` (teacher's class report, in place of `laporan.bab.belum` for a mixed row) | Lebih dari satu tes. Topik ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung. | More than one test. This topic was tested with more than one test, so the figures are not combined. |

- **The class report's tail and lead stay as they are.** «{k} topik lainnya belum dapat ditampilkan, jadi belum diketahui apakah sudah mencapai target.» (`laporan.komposisi.topik_tertahan.*`) is true for a mixed topic too: it cannot be shown and the target is not known. No new tail word. The builder re-reads the denominators (`berangka`, `topikTertahan`) as the design says; a mixed topic is withheld, never a zero.
- **Date format:** the product's own formatter, never a hand-written month. Same-day cell: `kisi.tanggal.selesai`; span: `…_rentang`; year on both ends only across a school-year boundary (the formatter decides).
- **School figure (`KomposisiSekolah`): INCLUDED by the owner (Bob, 04:19Z), same rule as the class grid.** Same pattern as `laporan.sekolah.ranah_tertahan.*` (the school page names a withheld objective only by count, in the tail, never as a row with a figure). A school objective withheld for more than one test draws **no figure and no row**; it is counted in the tail under its own reason:
  - `…ranah_tertahan.uji.satu`: «1 tujuan pembelajaran lain belum ditampilkan karena diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.» / «1 more learning objective is not shown because it was tested with more than one test, so the figures are not combined.»
  - `…ranah_tertahan.uji.banyak`: «{n} tujuan pembelajaran lain belum ditampilkan karena masing-masing diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.» / «{n} more learning objectives are not shown because each was tested with more than one test, so the figures are not combined.»
  - `…ranah_tertahan_semua.uji.satu` / `.banyak`: «1 di antaranya diuji dengan lebih dari satu tes.» / «{n} di antaranya masing-masing diuji dengan lebih dari satu tes.» (EN «1 of them was tested with more than one test.» / «{n} of them were each tested with more than one test.»)
  - Precedence as the design has it: «learners» first, then class/moved, then this reason; a small cell never discloses «more than one».
- **Column-header target line:** not needed. The design says it is met vacuously where the page holds no per-class target; I write no line.
- **`metrik.topik.arti` stays as is** (design §1.4): «Rata-rata penguasaan kelas pada tiap topik.» promises nothing about all tests. I agree with no change.
  - **Precedence and counting (Bob, 04:23Z; design §2a):** each withheld objective is counted under **one** reason only, in this order: fewer than the minimum («learners»), then a class too small («class»), then moved («moved»), then this one. An objective that is both below the minimum and on more than one test is counted under the existing «kurang dari {m} murid» line and never under this one, so a small group never discloses that more than one test stands behind it. The «semua» (none can be shown) lines use the same order.
  - A school objective withheld for this reason has **no date, no version and no letter** anywhere on the school page (no class column to carry them); the school page adds only the two count lines above.

## Word check and answers to Second Eye (Daisy, 7 Dec 09:50Z, on ar79/ar-d2 b666f199)

**Word check:** `alat/ard2-harapan.json` was written from this file, not from the code. Against `hle.ts` at `b666f199` it reads **SAMA 14, BEDA 0, BELUM 0**, ID and EN. `kata-terlarang` v3.3 has 0 hits.
- The placeholders keep the code's names in both languages (`{tanggal}`, `{dari}`, `{sampai}`, `{huruf}`, `{n}`). They are never shown, so EN using the ID names is accepted.
- `kisi.tes.banyak_sr` is this file's «Reads aloud as» line.

**Answers to Second Eye:**
1. **`/mengajar/[kelas]/bukti`: REWORD.** That page's parts are learning objectives: its heading is «Penguasaan per bagian», and `mengajar.bukti.bagian_tertahan` says «tujuan pembelajaran lain». «Topik ini diuji …» would call a part a topic.
   - Use a new key, `mengajar.bukti.bagian_banyak_tes`:
     - ID «{nama}: Lebih dari satu tes. Bagian ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.»
     - EN «{nama}: More than one test. This part was tested with more than one test, so the figures are not combined.»
   - The class report keeps `laporan.bab.beberapa_tes`, because its rows are topics.
   - Then `ard2-harapan.json` gains this key.
2. **An unknown `withheld` word: no new word in 4.1, on one condition.** A test must pin that the server's `withheld` set is closed (`null | 'definitions'`), so the «—» branch is an unreachable guard.
   - If the set can grow, «—» would say «data belum cukup» about something else, and that would be untrue.
   - In that case, carry it to AR-G with the dash-versus-withheld question.
3. **Acknowledged.** The dash and «Lebih dari satu tes» stay two words; carried for AR-G as written above.

**Settled (Second Eye, 09:57Z):**
- **Q1:** the new key `mengajar.bukti.bagian_banyak_tes` is built as worded, in local commit 68ed3453, which is not yet on the remote. A test pins that `/bukti` uses it and not the topic sentence. When the head lands, I add the key to `ard2-harapan.json` and re-run the word check on that head.
- **Q2:** the server's `withheld` set is closed: the migration (20270130110000) computes it in one place as `null | 'definitions'`, and ARD2-D09 pins this. So «—» is an unreachable guard, and no word is needed in 4.1. The condition above is met.

**Word check on `68ed3453` (Daisy, 7 Dec 10:06Z):** `ard2-harapan.json` now holds 15 keys, adding `mengajar.bukti.bagian_banyak_tes`.
- `periksa-kata.py` against `hle.ts` at `68ed3453` reads **SAMA 15, BEDA 0, BELUM 0**, ID and EN. `kata-terlarang` v3.3 has 0 hits.
- One more head is announced, with main merged in and a migration-count line, and no word change. I re-run the check on the frozen head.

**Word check on the head after #55: `63b91e6b` (Daisy, 7 Dec 12:37Z).**
- `periksa-kata.py` with `ard2-harapan.json` (15 keys) against `hle.ts` at `63b91e6b6924dd00f66ad1031b4669325d5681b4` reads **SAMA 15, BEDA 0, BELUM 0**, ID and EN. `kata-terlarang` v3.3 (from that head) has 0 hits.
- **What changed since `68ed3453`:** `hle.ts` is unchanged, and nothing under `src/` changed. The delta is main `735eb057` merged in (#54 and #55: `scripts/dev`, `package.json`, the grants migration and its tests), the migration count, and the build note.
- **Still open:** my §2 presentation PASS is given only on Z-UX's walk of the frozen sha.

## §2 presentation verdict on `63b91e6b` (Daisy, 7 Dec 2026, about 14:20Z)

**ACCEPTED, presentation (words and screens), on `ar79/ar-d2` `63b91e6b6924dd00f66ad1031b4669325d5681b4` only.**

**What I judged:** Z-UX's walk `45e084dd`, under `audit/79/tangkapan/63b91e6b/`.
- **Validity:** the remote head was the same at the start and end of both runs. ID: 123 green, 0 red. EN: 120 green, 0 red.
- **Evidence:**
  - the `words_*` records in both languages;
  - the PNGs of the grid at 1280, 390 and 320, and the red-first grid on main for comparison;
  - the other pages from their `words_*` records, not their PNGs.
- **Words:** `ard2-harapan.json` against `hle.ts` at this head, SAMA 15 of 15 in ID and EN.
- **Banned words:**
  - the EN run has 0 hits on every rendered page;
  - the ID run has 18 hits, none on text this batch added;
  - 12 are «target tercapai» in `metrik.kenaikan.arti`, outside that rule's key scope;
  - 6 are the label «Peserta», which that rule retires in AR-G.
- **Tokens:** none new. The batch's src delta touches no CSS file.

**Against my list (all met):**
1. A mixed cell says «Lebih dari satu tes», with no figure, no dash, no letter and no date. Its reading-aloud text «Lebih dari satu tes. Tidak ada angka.» is present.
2. Below-minimum cells stay «—», and 8W reveals nothing. A dash adds no letter or date.
3. A day sits under every figure: «selesai 7 Des 2026» / «finished 7 Dec 2026».
4. «Tes A · versi 1», «Tes B · versi 2» and «Tes C · versi 1» follow the column order, so the two «versi 1» are told apart. The not-compared note is drawn once, after the row, and only in a row with different tests. Single-test rows get a date only.
5. The unidentified topic is «Topik belum dapat ditentukan» with its basis line, one row per class in that class's column only, and no code in the grid.
6. The school tail reads «3 tujuan pembelajaran lain belum ditampilkan karena masing-masing diuji dengan lebih dari satu tes …»; the precedence holds, with 7 below the minimum counted first.
7. `/bukti` says «Bagian ini diuji …» and the class report «Topik ini diuji …», each for its own kind of row.
8. At 390 and 320 the grid stacks per topic and reads cleanly, and no page scrolls sideways. Amber is not used.

**Carried, none blocking AR-D2:**
- **AR-H, named (OBSERVATION; layout, Pete's):** at 1280 a department with eight classes scrolls inside its card.
  - On main's red-first capture the same columns are out of view, so this is not new.
  - But in the new capture 8U, 8V and 8W are out of the default view, and the not-compared note is cut at the card edge in its second sentence, «Huruf tes hany…».
  - I judged the mixed cell from the 390 and 320 captures and the words record, **not from a 1280 capture**.
  - **Proposal:** the note wraps to the visible width, and the scrolling region shows it scrolls.
- **O2 (the dean's `/pimpinan` list shows eight rows and no count):** this predates AR-D2. It reads true on its own, and `/dekan/ringkasan` counts the rest. Carried to AR-H, for Bob to place.
- **O3 (the teacher's pages name the unidentified topic by its own name, «KL-3»):** accepted. On one class page, nothing is aligned across classes, and the teacher knows the objective by that name. The grid is where a code would mislead, and it hides it. **Naming is open for AR-G** (one fact, one name).
- **O4 (no date or letter on `/bukti` figures in a single-test class):** no change. My kata puts dates and letters on the grid's figures only.

**Not mine to rule; escalated to Bob and Sharon (O1):**
- Class 8V's `/bukti` and class report draw «Pemahaman 83%» and «Kenaikan -17 poin», a mean over latest Mastery Checks on **two tests**, on the same page that says «jadi angkanya tidak digabung».
- The screen contradicts itself (H-PRINSIP §4), and a words fix cannot make a combined figure uncombined.
- Whether the owner's «pooling different tests into one percentage is prohibited» reaches this chapter-level figure is the owner's, through Bob and Sharon.
- **PROPOSAL, only if they withhold it:** «Lebih dari satu tes. Bab ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.»
- This acceptance does **not** cover O1.
