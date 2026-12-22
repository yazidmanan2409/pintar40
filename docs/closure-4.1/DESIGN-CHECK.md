# Design Rules Version 1: judgement of the 74-page check

**Judged:** 22 Dec, by the owner of the design rules. **Findings:** the walk of `b6a7f2a90` (same source as main `35fac7b16`), `audit/79/tangkapan/b6a7f2a9/sapu/` and `dua-puluh/` on `claude/audit-79-world` at `c24d293ed`. **Rules:** Version 1 (`docs/design/ux-elevate/`, owner, 17 Dec) and its checklist (`docs/post-4.1/DESIGN-V1-CHECKLIST-DRAFT.md` at `755b91210`).

**How sure:** the sightings are the walker's; I read the captures. Every «shared place» is a reading of the code, not yet tried. **Size:** S is one rule or one component and its callers looked at. Nothing here is VERIFIED PASS.

## The table

| Id | Line · page | Finding | Class | Ground | Shared place (code read) | Size |
|---|---|---|---|---|---|---|
| DC-01 | A2 · 65 | The role card's text lies over itself at 1280 and 768 | GENUINE BREACH | A2 «overlaps sideways». Not from S3a: the card's rules are of 9 Nov and assume a flex row; the row is a two-column grid | `.pin-row` in `src/app/experience.css`: a row's text children stay in column 1 (callers with a control in column 2 looked at) | S |
| DC-02 | A2 · 37 | The held «Pengukuran» row's text lies over itself | GENUINE BREACH | The same cause as DC-01. Not from S3a, which did not touch the held row | the same rule as DC-01 | S (one fix with DC-01) |
| DC-03 | A10 · 30, 31, 37 | Row parts run together, on screen and read aloud | ALREADY COVERED: C-72 | C-72 is judged a breach of shared guarantee 10; it goes with these | `BarisTautan`: the stacked layout it already has behind `data-baris-susun` becomes its default, the source line included | S |
| DC-04 | A1 · 34 (EN) | The footer names «Lihat per soal»; the link reads «See question by question» | GENUINE BREACH | A1 «one meaning has two wordings» | `mengajar.bukti.kaki` (English) in `src/lib/hle.ts` | S (words) |
| DC-05 | A3 · most pages | Footer links are 22 px high | GENUINE BREACH | A3; shared guarantee 3 | `.pin-kaki a` | S |
| DC-06 | A3 · 31, 32, 45 | Names in tables and unit links are 21 px high | GENUINE BREACH | A3 | the name cell of `Koleksi` and the unit links on `/pimpinan` (two places) | S |
| DC-07 | A3 · many pages | Small component controls: the back link (35 to 37 wide), the context chooser (36), Studio text links (24), the «Riwayat» disclosures (20 to 24), «Kirim ke Admin sekolah» (21), «Atur» (32 wide) | GENUINE BREACH | A3 | one rule each: `.pin-back`, `.pin-konteks-pilih`, `.pin-studio-tautan`, `summary`, the send button, `.pin-tautan` | S |
| DC-08 | A3 · 26, 34, 42, 64 | Text links on their own line are 18 to 24 px high («Hasil lengkap …», «Lihat nama murid», «Di PINTAR: … › «Lihat bukti» …», «Ringkasan sekolah · …», «Batal») | GENUINE BREACH | A3 | no single place today: one class for a link that stands alone, added at each caller (reports, evidence, Konfigurasi) | larger than S |
| DC-09 | A5 · 7, 63 at 390 | «Langsung ke isi» leaves the heading under the header | GENUINE BREACH | A5; shared guarantee 5 | a `scroll-margin-top` on `#isi`, once, in the shared styles | S |
| DC-10 | A6 · 7 | The card on Akun saya has text of 6.9 to 11.9 px. It is **live text**, sized as a share of the card's width, not a picture | GENUINE BREACH | A6 as written. The card's design is frozen and cannot reach 12 px at phone width | `IdentitasSaya`: the card's facts as ordinary text beneath it; the card stays as drawn. **Choice for the owner if that is not wanted:** accept the card as a picture of the printed card | S |
| DC-11 | A6 · 43, 44 | Lines of 11.2 px (the readiness lines; the grid's column notes) | GENUINE BREACH | A6 | the size of `small` in the report blocks: one base rule | S |
| DC-12 | A12 · 26, 54, 60 (EN) | «1 chapters», «1 lessons», «1 minutes», «1 questions» | GENUINE BREACH | A12; shared guarantee 12 | `hasilbelajar.selesai`, `studio.soal.ringkas` and the units composed in `src/lib/aturan-asesmen.ts` | S (words) |
| DC-13 | A8 forced colours · every page with ID/EN; 16, 17, 32, 39 | The chosen language, tab, filter or duration cannot be told; finished steps look unfinished | GENUINE BREACH | A8; shared guarantee 8 | one `forced-colors` block in `experience.css` for `.pin-lang`, `.pin-seg`, `.pin-jstep` | S |
| DC-14 | A8 print · 34 | Every bar disappears | GENUINE BREACH | A8 | `print-color-adjust` on `.pin-rbar` | S |
| DC-15 | A8 print · 43 | The dots' track and band lines disappear | GENUINE BREACH | A8 | `print-color-adjust` on `.pin-lk-jalur::before` and `.pin-lk-zona` | S |
| DC-16 | C2 · 43 | The warm colour marks the «Perlu penguatan» band | GENUINE BREACH | C2 and recommendations §1.2 (17 Dec): the warm colour is «di bawah target» **only**. The page's own sentence explains the colour but does not change its one meaning. Block 02's other colour is for the class distribution's band marks, not this score dot. No later ruling found (the 8 Nov «explain once» change is earlier than Version 1). **Also in code, not seen:** the learner's report colours «pelajari lagi» and «baca lagi», and the class report «soal wajib belum tepat», the same warm | `KomposisiSekolah` `titik()` and its `.pin-lk` rule: the dot and figure stay ink; the legend sentence goes | S (words) |
| DC-17 | C4 · 31 | The class facts stand above the primary button and quiet links | GENUINE BREACH | C4; recommendation R1 | `src/app/mengajar/[kelas]/page.tsx` | S |
| DC-18 | C6 · 44 (and L-111's heading) | Section C's letter is a filled square beside its heading; the others are a ring above | GENUINE BREACH | C6; R4. The same two styles also differ between the report pages | two heading parts exist (`Bagian` and `laporan/tata.tsx` `JudulBagian`): the grid and reports draw through `Bagian` | S |
| DC-19 | C7 · 52 | Studio package rows lead somewhere and have no chevron | GENUINE BREACH | C7; R5 | `src/app/studio/page.tsx` rows through `BarisTautan` (after DC-03). The review queue's rows are built the same way (code, not seen) | S |
| DC-20 | B4 · 31 | A bar, not one dot per learner, at 1280 | ALREADY COVERED: C-09 | exception accepted by the owner | — | — |
| DC-21 | L-52 · phone | Five step dots with no names | NOT A BREACH | A7 is met: the step names are hidden from the eye only, by design (the trail's note in `experience.css`), still read aloud, and the current step is said in words below. The forced-colours fault of the dots is DC-13 | — | — |
| DC-22 | A2 · 44 | The class grid is cut at the right at 1280 | NOT A BREACH | a named, focusable region that scrolls sideways by design, printed landscape (readiness changes of 8 Nov); the page itself does not overflow | — | — |
| DC-23 | L-111 · 44 | Section C's heading sits flush against the box above; the footer was said to be out of line | ALREADY COVERED: DC-18 | the heading goes with DC-18; the footer is **not** out of line in this walk | — | — |
| DC-24 | L-159 · tour, 320 | The tour card scrolls and cuts a line above the checkbox | NEW, for the owner | no line of Version 1 speaks of it: nothing overflows sideways and the text is reachable by scrolling | the tour card's scroll area | S |
| DC-25 | note · 42 | A doubled full stop in the headline («… lambung.. 1 topik …») | NEW, for the owner | punctuation, outside the rules | where the class headline sentence is composed | S |

**Links inside running text (A3):** none of the links measured sits inside a paragraph. Each is on its own line, in its own cell or a control, so no inline exemption is relied on.

## Counts

| Class | Rows | Which |
|---|---:|---|
| GENUINE BREACH | 18 | DC-01, 02, 04 to 19 |
| ALREADY COVERED | 3 | DC-03 (C-72), DC-20 (C-09), DC-23 (DC-18) |
| NOT A BREACH | 2 | DC-21, DC-22 |
| NEW, for the owner | 2 | DC-24, DC-25 |
| **Total** | **25** | |

17 of the 18 breaches are S; DC-08 is larger.

## Words needed

| For | Where | What is needed |
|---|---|---|
| DC-04 | evidence page footer, English | name the link as it reads: «See question by question» |
| DC-12 | English counts: finished chapters; questions in lessons; minutes and questions in the assessment rules | a form that reads right at 0, 1 and many (guarantee 12: the number after its label) |
| DC-16 | school summary legend `laporan.sekolah.bawah_ket` | the sentence about the orange dot is withdrawn; say whether anything replaces it |

DC-10 needs no new words if the facts beneath the card are the card's own data.

## Not judged here

The walk did not look at pages 13, 40, 56, 58 and 70, and did not judge lines A4, A7, A9, A11, B other than B4, C1, C3, C5 (no primary-school pupil among its accounts) and C10, or judged them only in part. Those are still UNVERIFIED.
