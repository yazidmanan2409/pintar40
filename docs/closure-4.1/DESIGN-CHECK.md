# Design Rules Version 1: judgement of the 74-page check

**Judged:** 22 Dec, by the owner of the design rules. **Findings:** the walk of `b6a7f2a90` (same source as main `35fac7b16`), `audit/79/tangkapan/b6a7f2a9/sapu/` and `dua-puluh/` on `claude/audit-79-world` at `c24d293ed`; DC-26 from `celah-murid-sd/` at `49a407045`; DC-27 from the walker’s later report; DC-28 to DC-43 from `celah-garis/` at `eb1e3a280`; DC-44 from `celah-tip/` at `2523dff0e`. **Rules:** Version 1 (`docs/design/ux-elevate/`, owner, 17 Dec) and its checklist (`docs/post-4.1/DESIGN-V1-CHECKLIST-DRAFT.md` at `755b91210`).

**The measure** (the owner’s): only a genuine breach of Version 1 as approved is corrected in 4.1. No new rule, no preference of the judge, nothing of 4.5. **This table is final for the unit that corrects it.**

**How sure:** the sightings are the walker’s; ~~I read the captures~~ I read most of the captures, not all (MATRIX PT-02 to PT-05). Every «shared place» is a reading of the code, not yet tried. **Size:** S is one rule or one component and its callers looked at. Nothing here is VERIFIED PASS.

## The table

| Id | Line · page | Finding | Class | Ground | Shared place (code read) | Size |
|---|---|---|---|---|---|---|
| DC-01 | A2 · 65 | The role card's text lies over itself at 1280 and 768 | ALREADY COVERED: S4 I1 (L-153) | A2 «overlaps sideways». Not from S3a: the card's rules are of 9 Nov and assume a flex row; the row is a two-column grid. In the closed S4 scope as a style-only fix: not built twice. Look again once S4 lands | S4 I1 (`.pin-staf-peran`) | — |
| DC-02 | A2 · 37 | The held «Pengukuran» row's text lies over itself | ALREADY COVERED: S4 F | The same cause as DC-01. Not from S3a, which did not touch the held row. In the closed S4 scope as a style rule on that row: not built twice. Look again once S4 lands | S4 F | — |
| DC-03 | A10 · 30, 31, 37 | Row parts run together, on screen and ~~read aloud~~ in the accessibility tree (ZU-05) | ALREADY COVERED: C-72 | C-72 is judged a breach of shared guarantee 10; it goes with these | `BarisTautan`: the stacked layout it already has behind `data-baris-susun` becomes its default, the source line included | S |
| DC-04 | A1 · 34 (EN) | The footer names «Lihat per soal»; the link reads «See question by question» | GENUINE BREACH | A1 «one meaning has two wordings» | `mengajar.bukti.kaki` (English) in `src/lib/hle.ts` | S (words) |
| DC-05 | A3 · most pages | Footer links are 22 px high | GENUINE BREACH | A3; shared guarantee 3 | `.pin-kaki a` | S |
| DC-06 | A3 · 31, 32, 45 | Names in tables and unit links are 21 px high | GENUINE BREACH | A3 | the name cell of `Koleksi` and the unit links on `/pimpinan` (two places) | S |
| DC-07 | A3 · many pages | Small component controls: the back link (35 to 37 wide), the context chooser (36), Studio text links (24), the «Riwayat» disclosures (20 to 24), «Kirim ke Admin sekolah» (21), «Atur» (32 wide) | GENUINE BREACH | A3 | one rule each: `.pin-back`, `.pin-konteks-pilih`, `.pin-studio-tautan`, `summary`, the send button, `.pin-tautan` | S |
| DC-08 | A3 · 26, 34, 42, 64 | Text links on their own line are 18 to 24 px high («Hasil lengkap …», «Lihat nama murid», «Di PINTAR: … › «Lihat bukti» …», «Ringkasan sekolah · …», «Batal») | GENUINE BREACH | A3 | no single place today: one class for a link that stands alone, added at each caller (reports, evidence, Konfigurasi) | larger than S |
| DC-09 | A5 · 7, 63 at 390 | «Langsung ke isi» leaves the heading under the header | GENUINE BREACH | A5; shared guarantee 5 | a `scroll-margin-top` on `#isi`, once, in the shared styles | S |
| DC-10 | A6 · 7 | The card on Akun saya has text of 6.9 to 11.9 px. It is **live text**, sized as a share of the card's width, not a picture | GENUINE BREACH | A6 as written. ~~The card’s design is frozen and cannot reach 12 px at phone width~~ Tried 22 Dec (the card’s own component, styles and fonts in the account page’s column, outside the running app; two synthetic holders): with every line at 12 px or more the card holds at 390; at 375 the instruction on the back starts to overprint the address, by 11 px at 320; at 330 and 320 the ID under the QR code is cut; at 320 a long name with two schools runs off the front | `IdentitasSaya`: the card’s facts as ordinary text beneath it, **built now** (the coordinator’s decision; no design change). The card stays as drawn. **Exception accepted** (owner, 22 Dec) for the card’s own letters, on condition DC10-1 | S |
| DC-11 | A6 · 43, 44 | Lines of 11.2 px (the readiness lines; the grid's column notes) | GENUINE BREACH | A6 | the size of `small` in the report blocks: one base rule | S |
| DC-12 | A12 · 26, 54, 60 (EN) | «1 chapters», «1 lessons», «1 minutes», «1 questions» | GENUINE BREACH | A12; shared guarantee 12 | `hasilbelajar.selesai`, `studio.soal.ringkas` and the units composed in `src/lib/aturan-asesmen.ts` | S (words) |
| DC-13 | A8 forced colours · every page with ID/EN; 16, 17, 32, 39 | The chosen language, tab, filter or duration cannot be told; finished steps look unfinished | GENUINE BREACH | A8; shared guarantee 8 | one `forced-colors` block in `experience.css` for `.pin-lang`, `.pin-seg`, `.pin-jstep` | S |
| DC-14 | A8 print · 34 | Every bar disappears | GENUINE BREACH | A8. The page has no «Cetak» button: the bars go only with the browser’s own print | `print-color-adjust` on `.pin-rbar` | S |
| DC-15 | A8 print · 43 | The dots' track and band lines disappear | GENUINE BREACH | A8 | `print-color-adjust` on `.pin-lk-jalur::before` and `.pin-lk-zona` | S |
| DC-16 | C2 · 43 | The warm colour marks the «Perlu penguatan» band | GENUINE BREACH | C2 and recommendations §1.2 (17 Dec): the warm colour is «di bawah target» **only**. The page's own sentence explains the colour but does not change its one meaning. Block 02's other colour is for the class distribution's band marks, not this score dot. No later ruling found (the 8 Nov «explain once» change is earlier than Version 1). **The same line takes every other warm use in the reports** (code, not seen): the learner’s report «pelajari lagi», «baca lagi» and a certificate row’s «Belum lulus», and the class report «soal wajib belum tepat». None says «di bawah target», so none stays. The result page’s own box is already C-01 (S3b-01, FAIL) and goes in the same change. What stays warm marks a figure below a target: class topics and chapters, grid cells, a learner’s «Belum mencapai target» row | `KomposisiSekolah` `titik()`: the dot and figure stay ink, the legend sentence goes. `.pin-lk-bawah` turns neutral (its only users are those phrases); in `KomposisiMurid` a row is marked below only where it is below a target | S (words) |
| DC-17 | C4 · 31 | The class facts stand above the primary button and quiet links | GENUINE BREACH | C4; recommendation R1 | `src/app/mengajar/[kelas]/page.tsx` | S |
| DC-18 | C6 · 44 (and L-111's heading) | Section C's letter is a filled square beside its heading; the others are a ring above | GENUINE BREACH | C6; R4. The same two styles also differ between the report pages | two heading parts exist (`Bagian` and `laporan/tata.tsx` `JudulBagian`): the grid and reports draw through `Bagian` | S |
| DC-19 | C7 · 52 | Studio package rows lead somewhere and have no chevron | GENUINE BREACH | C7; R5 | `src/app/studio/page.tsx` rows through `BarisTautan` (after DC-03). The review queue's rows are built the same way (code, not seen). Likely one of the Studio lists of C-14 (S4-01): built once | S |
| DC-20 | B4 · 31 | A bar, not one dot per learner, at 1280 | ALREADY COVERED: C-09 | exception accepted by the owner | — | — |
| DC-21 | L-52 · phone | Five step dots with no names | NOT A BREACH | A7 is met: the step names are hidden from the eye only, by design (the trail's note in `experience.css`), ~~still read aloud~~ still in the accessibility tree (ZU-05), and the current step is said in words below. The forced-colours fault of the dots is DC-13 | — | — |
| DC-22 | A2 · 44 | The class grid is cut at the right at 1280 | NOT A BREACH | a named, focusable region that scrolls sideways by design, printed landscape (readiness changes of 8 Nov); the page itself does not overflow | — | — |
| DC-23 | L-111 · 44 | Section C's heading sits flush against the box above; the footer was said to be out of line | ALREADY COVERED: DC-18 | the heading goes with DC-18; the footer is **not** out of line in this walk | — | — |
| DC-24 | L-159 · tour, 320 | The tour card scrolls and cuts a line above the checkbox | NEW, for the owner; **after 4.1** (owner, 22 Dec) | no line of Version 1 speaks of it: nothing overflows sideways and the text is reachable by scrolling | the tour card's scroll area | S |
| DC-25 | note · 42 | A doubled full stop in the headline («… lambung.. 1 topik …») | NEW, for the owner; **correct in 4.1** (owner, 22 Dec) | punctuation, outside the rules | where the class headline sentence is composed | S |
| DC-26 | C5 · 7, 12 | «Akun saya» and «Laporan saya» say «Anda» to a primary-school pupil | NOT A BREACH | the key table that carries the 30 Nov decision out (`ARK1-KATA.md` §2.3, 15 Dec, on `lane-daisy-k1-prep` at `a625bcd9b`, not on `main`) keeps both families «Anda»: `akun.*` as a page shared with an adult, `lapor.*` («Laporkan masalah», which line C5 already names) as written for the school’s admin and the PINTAR team. «Laporan saya» is the list of a person’s own problem reports. It has no print action (code read), so the exception for printed documents is not what keeps it | — | — |
| DC-27 | A2 · «Koreksi data orang» at 1280 | The status and «Koreksi» columns lie beyond the table’s edge, reached only by scrolling inside it (walker’s sighting as relayed; no capture read) | NOT A BREACH; **correct in 4.1** (owner, 22 Dec) | **Changed from a breach on a second reading.** The shared table is built to scroll sideways inside its own focusable region, with the name column held still (its style sheet says so), so the premise that nothing designed the scroll was wrong. The page itself fits. No line of Version 1 puts an action inside the visible width | let the address wrap so that the column fits | S |
| DC-28 | A4 · 45, 46 | A row reached by keyboard shows only part of its ring; the list cuts the rest | GENUINE BREACH | Guarantee 4: the ring is «never clipped by a card, list or scroll container: the ring is inset, or the container does not clip» | one rule: an inset ring for a link inside `.pin-list`, `experience.css`. C-14’s change of these sub-pages to the shared row link may carry it: built once | S |
| DC-29 | A4 · 52, 53, 55, 57, 59 to 62 at 390 | A Studio tab reached by keyboard stays partly outside the strip, cut and faded | GENUINE BREACH | Guarantee 4, as DC-28 | the Studio tab strip, one component: the focused tab is brought wholly into view | S |
| DC-30 | A7 · 16, 17 (phone) | Which steps are done is told by the dots alone | NOT A BREACH | Guarantee 7: «There is always a sentence». The current step is named in words beside the dots, and the steps before it, in a fixed order, are the done ones (as DC-21). The colour faults of these dots are DC-13 and DC-34 | — | — |
| DC-31 | A7 · 19 | In the Pemetaan Awal, which question of how many is drawn by dots; the words are for a screen reader only | GENUINE BREACH | Checklist B4: «A count of questions or learners drawn as marks always has its sentence»; guarantee 7: «Meaning is never colour, shape or outline alone» | `ItemPlayer.tsx`: show the sentence that is already there (`pretest.posisi`); the dots stay | S |
| DC-32 | A11 · 31, 32, 52, 64, 74 | The «✓» of a status mark ~~is announced~~ is in the accessibility tree (ZU-05) | GENUINE BREACH | Guarantee 11: «Decorative marks are hidden from assistive technology and never repeat the sentence: the chevron, dots, bars and threshold marks». The «✓» stands where the other states have the dot | `.pin-pill.pin-ok::before`: the mark with empty alternative text, once | S |
| DC-33 | A11 · back links on most pages; 23, 36 | The arrows of «← …», «Buka →» and «Apa berikutnya →» ~~are announced~~ are in the accessibility tree (ZU-05) | GENUINE BREACH | Guarantee 11, as DC-32. The arrow does the chevron’s work, which the guarantee names | **no one place**: the arrows are typed into the pages and words (~~about 44 files~~ 52 link places in 42 files). All 57 lines read 22 Dec: 5 are a value «→» a value, not links; **52 link places in 42 files**: 48 «← …» back links and 4 forward («Apa berikutnya →» twice on the result page, «Buka →» on each row of Langkah berikutnya, the newer-revision link in Studio). A page shows one back link. Outside the 57: the sign-in screens’ two arrows are already hidden from screen readers; 11 word strings carry «→» in running text, not as links. **Accepted for 4.1 only** (owner, 22 Dec) on condition DC33-1; the correction is on the post-4.1 list | larger than S |
| DC-34 | C10 · 16, 17 | A step not yet reached is a ring of about 1.6 : 1 on its card | GENUINE BREACH | Checklist C10: «Marks reach 3 : 1 against their ground». The words name the current step only; «not yet» is nowhere written | `.pin-jstep .pin-dot` and its connector, one rule: `--ink-3` (4.7 : 1 on the card). `--line-control` is 2.99 there, just short | S |
| DC-35 | B3 · 17 | The card is called «Langkah Anda sekarang» | GENUINE BREACH | B3: «Each card carries its meaning’s name»: «Menunggu Anda», «Layak dikerjakan lebih dulu», «Langkah berikutnya»; block 01: «A page cannot pass in its own label». The home page already calls this card «Langkah berikutnya» | `src/app/belajar/[tugas]/page.tsx` (`siklus.sekarang`) | S (words) |
| DC-36 | B7 · 34; 42 as the teacher reads it | The «Pemahaman» and «Kenaikan» cards give the reason without «Belum dapat disimpulkan.» | ALREADY COVERED: C-04 | C-04 is that the teacher’s cards use other sentences (S3a-05). Its correction must reach this combined-figure card: the phrase, then its sentence | with C-04 | — |
| DC-37 | B9 · 42 as a head of department reads it | The class headcount stands: «5 murid di kelas ini · 5 sudah mengerjakan … · 0 belum mengerjakan» | GENUINE BREACH | Owner’s privacy ruling of 17 Dec, in Version 1: on a leader’s class view «no class count is shown»; checklist B9: «no class headcount anywhere on a leader’s class view (the sample size of a shown result stays)». **It touches who sees what: to the reviewer first** | `KomposisiKelas.tsx`: the population line only for the class’s educator (two calls, one component) | S |
| DC-38 | B10 · 42 | «Belum dapat disimpulkan.» is repeated under heading after heading | NOT A BREACH | The 17 Dec ruling and checklist B9: a leader’s withheld row is «the phrase alone, with one neutral sentence for the whole block», which stands once at the top. Each of the four is another section’s own figure, not one box repeated | — | — |
| DC-39 | B13 · 34 | Figures carry no date or time of counting | ALREADY COVERED: C-03 | C-03 is exactly this (S2b-03, S3a-04) | with C-03 | — |
| DC-40 | B14 · 46 | The leader’s list of learner names does not say «bukan peringkat» | GENUINE BREACH | B14: «a list of names says «bukan peringkat»» | `src/app/pimpinan/[simpul]/murid/page.tsx`, its introduction | S (words) |
| DC-41 | B16 · 23 | The count sentence comes after the reading suggestion and the retake line | ALREADY COVERED: C-12 | The owner did not accept it as an exception (22 Dec): corrected in 4.1 (S3b-04). The checklist’s note that this difference goes to the owner is answered by that ruling | with C-12 | — |
| DC-42 | B17 · 56 | The column «Target» reads «tercapai», «tercapai → belum tercapai» | ALREADY COVERED: C-56; S4 C2 | The correction preview is the second place C-56 names (L-74), and S4 C2 carries the words. It is not a new place. C-63 is a different item (a rounded percentage beside a target verdict); this page shows «67% → 50%» in the same row, so look at it when C-63 is walked | S4 C2 | — |
| DC-43 | A3 · 13, 40, 70 | The same small links (back link 21 px on 13; footer 22 px) | ALREADY COVERED: DC-05, DC-07 | the same two rules | — | — |
| DC-44 | A2 · tip after the tour, 1024 to 1440 (staff) | The sentence saying where the tour went is mostly off the left edge | ALREADY COVERED: C-51 (L-110) | **A genuine breach**: A2 «overflows … sideways». C-51 is to be corrected in 4.1 where the screen confirms it, and this walk confirms it. §G-6a «anchored to the Bantuan control» is cited in the code; its own text is not in the repository, so no verdict on it | `TipSetelahTutup.tsx`: place the box from the side «Bantuan» is on | S |

**Links inside running text (A3):** ~~none of the links measured sits inside a paragraph~~ none of the links measured sits among the words of a sentence (some are in a paragraph element that holds only links; MATRIX PT-05). Each is on its own line, in its own cell or a control, so no inline exemption is relied on.

## Counts

| Class | Rows | Which (DC-) |
|---|---:|---|
| GENUINE BREACH | 25 | 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 28, 29, 31, 32, 33, 34, 35, 37, 40 |
| ALREADY COVERED | 11 | 01, 02, 03, 20, 23, 36, 39, 41, 42, 43, 44 |
| NOT A BREACH | 6 | 21, 22, 26, 27, 30, 38 |
| NEW, for the owner | 2 | 24, 25 |
| **Total** | **44** | |

Of the 25 breaches, 23 are S and 2 are larger (DC-08, DC-33). DC-33 is excepted for 4.1 and DC-37 goes to the reviewer first, so 23 breaches are to be built, DC-10’s text beneath the card among them; with them, by the owner’s decision, DC-25 and DC-27.

## For the owner, apart

**Answered, 22 Dec:** «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.» DC-25 and DC-27 are corrected in 4.1; DC-10 and DC-33 are accepted as exceptions on conditions DC10-1 and DC33-1; DC-24 comes after 4.1. What was asked, and recommended:

| Id | Question | Recommendation |
|---|---|---|
| DC-10 | ~~The frozen card cannot reach 12 px on a phone.~~ (Tried after the answer: it can at 390, not at 375 and below; see DC-10.) Accept the card’s own small letters as an exception? (The same facts are built as ordinary text beneath it now.) | Accept: ~~it is a picture of the printed card~~ it is live text drawn as the printed card (MATRIX PT-03) |
| DC-33 | ~~Arrows typed into about 44 files are read aloud.~~ (52 link places in 42 files; see DC-33.) An exception for 4.1? | The coordinator brings it as a proposed exception; it stays an open breach until answered |
| DC-25 | The doubled full stop, on a report a teacher prints | Correct in 4.1: one join, no design change |
| DC-27 | «Koreksi» is off the edge of the table at 1280: outside Version 1, but it is the page’s one act | Correct in 4.1: let the address wrap so the column fits. Size S |
| DC-24 | The tour card at 320 cuts a line; the rest is reached by scrolling | Leave for after 4.1 |

## For the reviewer of who sees what

1. **DC-37:** the class headcount on a head of department’s view of a class report.
2. **Not in the walker’s rows, seen while judging 44:** the column notes of the `/pimpinan` grid read «5 dari 5 murid», whose second number is the class’s headcount (`KisiTopik.tsx`, drawn for a class that has a figure). Whether that is a shown result’s basis, which may stay, or a class headcount, which may not, is for the reviewer. Not classed here.

## Words needed

| For | Where | What is needed |
|---|---|---|
| DC-04 | evidence page footer, English | name the link as it reads: «See question by question» |
| DC-12 | English counts: finished chapters; questions in lessons; minutes and questions in the assessment rules | a form that reads right at 0, 1 and many (guarantee 12: the number after its label) |
| DC-16 | school summary legend `laporan.sekolah.bawah_ket` | the sentence about the orange dot is withdrawn; say whether anything replaces it |
| DC-33 | where an arrow is part of a word key | the words without the arrow |
| DC-35 | learner’s chapter page | «Langkah berikutnya», with its English and primary-school forms |
| DC-40 | list of learner names | «Bukan peringkat.» (the words exist on other lists) |

DC-10 needs no new words where the facts beneath the card are the card’s own data. DC-31 uses a sentence that exists.

## Not judged

Still UNVERIFIED, because the walk could not reach them: B2 (needs a read that fails), B6 (no numbered square of the Studio kind seen), B11 (no mixed-test cell in this world), page 13 beyond its refused state. Pages 28, 41 and 49 to 51 are dark by ruling D-6. Read aloud means present in the accessibility tree: no screen reader was run. Judged by the walker with nothing found: A9, C1, C3, B1, B5, B8, B15.
