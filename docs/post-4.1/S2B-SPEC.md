# S2b: Pendataan, Pimpinan, Dekan on the design blocks (specification)

Status: DRAFT for the builder's read and amendment, 18 Dec 2026, against main `298e23c0`. Author: Pete. It states what S2b builds, what it does not, the tests (red first), what Z-UX walks and what Daisy checks. Where the code was not read to the line, the row says «TO VERIFY (builder)». The design record that governs: `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md` (S2b row, R2, R4, R5, R6, R8), `blok/README.md` (build notes), `blok/03`, `blok/TIGA-KASUS.md`, `blok/ADOPTION-PLAN.md` (the five conditions), and the plan-of-record entries of 17 Dec 07:38Z to 07:59Z.

## 1. Scope (in)

| # | Change | Where (main 298e23c0) |
|---|---|---|
| 1 | **The leader's objectives and competency list shows every row.** No cut at eight. If a cap is kept, it is a closed line «dan N tujuan lain» counting objectives, never learners, and N is never 1 (at nine rows with a cap of eight the line is NOT allowed: nine rows are drawn). Preferred: no cut at all. | `src/components/bukti/NilaiLaporan.tsx` (`.slice(0, 8)`, array branch) |
| 2 | **A withheld row prints no learner count.** The row reads «{tujuan}. Belum dapat disimpulkan.» alone; no «— · N murid», no participants figure, no bar. Applies to every screen that draws `NilaiLaporan` (sweep: Pimpinan, Dekan's summary, the class and school report pages, the educator's bukti page where the same component is used; the educator's own class report keeps its progress line where the design draws it). The participants figure is also absent from the sorting, bars and exports of the same list. | `NilaiLaporan.tsx` (the `competency` row and `jumlah(row.learners)`); sweep every caller |
| 3 | **«Belum dapat disimpulkan» said once per withheld block.** One neutral block sentence directly after the block's heading, then the rows (phrase alone). The sentence is Daisy's `laporan.belum_dapat_disimpulkan.blok`: ID «Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» EN «Figures are not shown here so that the result of a smaller part cannot be worked out from them.» It names no class, learner, objective, number or event (no «pindah»). R2: the four identical paragraphs on /pimpinan become one block. The sentence is drawn only when at least one row is withheld; none withheld, none drawn. **School summary (`KomposisiSekolah`)** (Sharon): the keys `laporan.sekolah.ranah_tertahan.pindah.*` and `.kelas.*` are REPLACED by the block sentence; `.murid.*` (`.satu`, `.banyak`) are RETIRED with no replacement (the block sentence already covers «too few»); the «semua» variants (every objective withheld) carry `{n}` objectives, which singles one out at 1, so they take a count-free form or are retired; `.uji.*` stay. One fix in the shared component, swept over every screen that draws it, red first. | `src/app/pimpinan/page.tsx`, `src/components/pimpinan/*`, Dekan summary: TO VERIFY (builder) which components draw the repeated paragraphs |
| 4 | **No class count on a leader's class view** (Dekan included): the phrase alone, identical for «nobody has sat» and «too few». The «nobody vs too few» distinction appears only at whole-school level and in the educator's own class report. Subgroup figures (Kenaikan, Soal wajib, Capaian) are the phrase alone; the school's own Murid total keeps «Sekarang N murid; perlu M.». | Pimpinan, Dekan, class views: TO VERIFY (builder) |
| 5 | **One section primitive (R4):** the sections of Pendataan, Pimpinan and Dekan's summary use D1's section («Bagian») primitive; section C stops being the exception; heading level fixed by position. The lettered badges stay or go as Daisy decided (builder: read her record). | `src/app/pendataan/page.tsx` (`h2` sections), `pimpinan/page.tsx` (`judulBagian`), `dekan/ringkasan/page.tsx` |
| 6 | **Row-link (R5)** on the lists of these pages that are lists of destinations: whole row one link, at least 44 px, chevron at the row's right edge, plain text where there is no route. | Pendataan's link lists (the `pin-list` rows and the riwayat list), Pimpinan's «Lanjut» section |
| 7 | **«Kesiapan bukti» loses the blue (R6):** neutral surface, the figure and its sentence larger; blue stays a reviewer's note. The sentence `pimpinan.kesiapan.catatan` (Daisy: key placed in S2b) is drawn once, not in both `RingkasKesiapan` and `KesiapanMapel`. | `src/components/pimpinan/RingkasKesiapan.tsx`, `KesiapanMapel.tsx`, `experience.css` (`.pin-kesiapan` uses `--status-info-soft`) |
| 8 | **Learner result: MOVED TO S3b** (learner and certificate pages, Bob's order; Sharon NOTE). If a builder keeps any of it in S2b it carries the certifying-result rule: counts only, no per-question or per-objective verdict on a certifying sitting (ruling 74, O-7); the pass-condition lines name the gate only, never which question or objective. | S3b |
| 9 | **A wrong id gives one response:** another school's class, an out-of-scope class and a nonexistent class id return one identical page and line. | class report route: TO VERIFY (builder) |

## 2. Out of S2b (post-4.1, named so nobody builds them)

The working-dot chevron shift; the three review-marker keys in the annotation scan («Dijawab …» notes, mock names, reader-pair labels); «Perpindahan»; reconciling the permission catalogue's class audience for leaders; any calculation date on the leader page (no data source). Nothing here changes the calculator, a migration, a grant or a word that is not named above.

## 3. Tests (red first)

| ID | Level | Asserts | Plant (turns it red) |
|---|---|---|---|
| S2B-U01 | unit | A list of nine objectives draws nine rows; with a cap, one closed line counting objectives and N ≠ 1; ten rows with a cap of eight draws eight plus «dan 2 tujuan lain» | the old `slice(0, 8)` at nine rows |
| S2B-U02 | component | A withheld row's text is exactly the phrase with the objective's name; no digit appears in it | a row printing «— · 1 murid» |
| S2B-U03 | static sweep | Every file that renders `NilaiLaporan` (or the readiness block) has no learner count beside a withheld figure (one scan over the callers) | a caller that prints `learners` for a withheld row |
| S2B-U04 | component | The block sentence appears once per withheld block, directly after its heading, with the exact ID and EN text; drawn only when at least one row is withheld (none withheld, none drawn); no «pindah», class, learner or number | the sentence repeated per row; a sentence with «pindah» |
| S2B-U05 | component | **Byte identity (R-priv-1).** (a) A leader reader's render for a group with no evidence and the same group with ONE learner's evidence is byte-identical: the withheld row, the block and every attribute (aria-label, title, data-*, print output). (b) The render for the moved-learner cause and for the small-class cause is byte-identical. | (a) a class view or row that prints a participants count; (b) a row that prints a count or a different word for one cause |
| S2B-U06 | static | Pendataan, Pimpinan and Dekan's summary draw every section through D1's primitive (no hand-built `h2` section) | one section hand-built |
| S2B-U07 | component | «Kesiapan bukti» uses the neutral surface (no `--status-info-soft`), and its sentence appears once on the page | the blue class; the sentence in both components |
| S2B-U08 | unit (keys) | Daisy's keys exist in ID and EN; counts read correctly at 1, 5 and 25 where a count key exists; the retired school-summary keys (row 3) are gone from the dictionary and from the source; the string set a leader surface can draw holds neither «pindah» nor «kelas» in a reason | a missing EN key |
| S2B-J01 | route | Another school's class, an out-of-scope class, a nonexistent class id and a malformed (non-UUID) id return the same status code, the same page and line, never a server error; nothing in the page or headers tells them apart | a route that tells them apart |
| S2B-K01 | scan | The review-annotation scan (D1) stays green over the changed pages in source and built output | a «CATATAN» string on a page |

Journeys (one fix at the one authority, swept over every caller): every journey that reads these pages by their old words or structure is swept in the same change (D2's lesson, finding D2-J1): the builder lists them in the PR text and the walk reads them.

## 4. What Z-UX walks

Pimpinan, Dekan's summary, a class view and Pendataan at 1280, 390 and 320 in ID and EN, with a school that has nine objectives (three shown, five withheld for too few, one withheld for «moved»): nine rows; no digit beside a withheld row; the block sentence once; the class views identical for the nobody and one-learner classes; chevrons on one line on every row; the readiness block neutral; focus rings whole; no horizontal overflow; reduced motion; print per page (visible or not).

## 5. What Daisy checks

The exact words of the block sentence in both languages; `pimpinan.kesiapan.catatan`; the closed line (if a cap is kept); the plural forms at 1, 5 and 25.

## 6. Sharon's conditions carried

Never lines of block 03 and the rulings of 17 Dec: no learner, class or objective pointed to by a reason; counts only where the reader is already authorised for the same group and period; nothing here adds a figure. The sentence is checked in its exact words before it ships.

## 7. Open points for the builder's read

(a) Which components draw the four repeated paragraphs on /pimpinan (R2)? (b) Row 8 is moved to S3b; confirm. (c) Is the route in row 9 reachable by an id from the page set? (d) Cap or no cap in row 1: this spec prefers no cap.
