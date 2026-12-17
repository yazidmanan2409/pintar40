# PINTAR design language: final recommendations (17 Dec 2026)

> **Standing:** PROPOSAL for the owner and Bob to decide. The owner has decided (17 Dec) that the new design is applied and is part of 4.1, with the timing for Bob to set. **This document changes no product, no migration, no test.** It is the second and last of my reviews of the grammar (the first was 7 Dec). Written by Pete.
>
> **What I read:** the product as it runs on main `f66752ac` (S1's Studio and its shared form wrapper included), on a local stack with the synthetic audit world only (never the bootstrap school, never real people); the S2a branch `ar79/s2a-konfigurasi` by diff only (it moves forms and words, no layout); my own `ux-elevate` (assessment, direction, grammar draft, `blok/`, `konsep/`); Daisy's `BLOK-DAISY.md` v1 (`f749cd31`) and its keys; Sharon's three UX-ELEVATE records (names on print and the dot strip; Daisy's D2 and D3 items); and the owner's 7 Dec settlements. The captures in `final/` are of that stack at 1280 and 390 px, the footer hidden. **The captures are not on main** (14 images, 1.2 MB, no product use): they are in folder `docs/design/ux-elevate/final/` on branch `claude/design-final` at commit `c9c2fcc2`, named by screen and width; the table in §2 names each.
>
> **What I could not see, said plainly.** The seeded world holds almost no evidence: the leader and dean pages draw only their empty states, and there is no result page with a figure. So blocks 02 to 05 I judged from the code, the boards and the rulings, not from a live screen with data. Everything below marked «seen» was seen on the running product; everything else is said to be read.

## 1 · The design language, final

### 1.1 Principles, in priority order

When two collide, the higher wins.

1. **Say no more than the evidence supports, and say what it rests on.** A figure carries its basis and its limit; an unreadable figure says so in words and is never a zero or a dash. (Educational integrity: Sharon's rules stand over every layout.)
2. **People decide, PINTAR shows.** A page offers a decision or a suggestion, never a verdict about a person. «PINTAR mengusulkan, manusia memutuskan.»
3. **Disclose no more than the reader may see.** A name, a count or a dot appears only where the reader's own rule allows it; print is the same page, recorded. Sharon's «Never» lines are part of the design, not a footnote.
4. **One screen, one thing.** The page opens with what the person came for, set largest; the rest is smaller or one tap away.
5. **One word per meaning, from a key.** Daisy's register; the same words on every surface; the voice follows the reader (staff «Anda», an SD learner «kamu»).
6. **Meaning is never colour, shape or outline alone.** Every mark has a sentence, and the sentence is what is read aloud.
7. **Same thing, same shape.** A block looks and behaves the same wherever it appears; it is built once and verified once.
8. **Calm.** Few kinds of thing on a page; the one warm colour is rare and always has its words.
9. **Works for everyone, everywhere:** 320 px, keyboard, screen reader, forced colours, print.

*Change since 7 Dec:* principles 1 to 3 (evidence, who decides, disclosure) are now stated as the design's own first principles, above «one screen, one thing»; before, they lived in Sharon's rulings and were repeated page by page. Principle 5 now includes the voice rule (K1).

### 1.2 Tokens, as they are, measured

The product already has the tokens; I recommend **no new colour**. Contrast is computed from the values in `src/app/globals.css`.

| Role | Token | Value | Measured |
|---|---|---|---|
| Text | `--ink-1` / `--ink-2` / `--ink-3` | #1F2A33 / #4E5A64 / #5F6A73 | 14.6 / 7.1 / 5.5 : 1 on white; ink-3 on the canvas 5.3, on an inset 4.9 |
| Surfaces | `--surface-0` canvas, `-1` white card, `-2` inset | #FBFAF7 / #FFFFFF / #F3F1EC | page ground only / cards / quiet wells |
| Primary | `--pintar-primary` (soft, hover) | #245F55 | 7.4 : 1 on white; 6.3 on its soft |
| The one warm | `--status-attention` (+ soft) | #8A5F00 (#F7EED8) | 5.7 on white; 4.9 on its soft: **«di bawah target» only, always with those words** |
| Success, blocked, info | `--status-ok`, `-blocked`, `-info` (+ soft) | #2F6E4A, #8C3B3B, #3D5A80 | 5.3, 6.1, 6.0 on their softs. **Info = a reviewer's note, nothing else** (owner: no new information blue) |
| Bands (marks) | `--pita-penguatan`, `-berkembang`, `-mantap` | #86B3A9, #487A6F, primary | **2.3**, 4.9, 7.4 : 1 on white. **The lowest band's fill is below the 3 : 1 the owner set for marks** (see R9) |
| Link in running text | `--pintar-primary` against ink | | 1.98 : 1, so running-text links are underlined (H1-L01) |
| Type | `--t-*` | display 36, page 30, section 22, subsection 18, body 16/24, small 14/20, eyebrow 12 caps | text never below 12 px; Plus Jakarta Sans |
| Space | `--space-1…9` | 4 8 12 16 24 32 40 48 64 | one 4-point scale |
| Shape | `--radius-sm/md/lg` | 4 / 8 / 12 | cards 12, controls 8 |
| Focus | `*:focus-visible` | 2 px outline in primary, offset 2; **inset on rows (−2)** | the ring is whole or inset, never clipped |

*Change since 7 Dec:* the pill is now defined once (H1-PIL) and every pill carries its text (H1-PILL-TEKS); running-text links underline (H1-L01); the focus ring on rows is inset. All three were in my 7 Dec recommendations and are now built.

### 1.3 The blocks

Five blocks, one vocabulary page; their pages are in `blok/` and are the specification. Only what changed since 7 Dec is listed.

| Block | Changed since 7 Dec | Why |
|---|---|---|
| 01 Kartu keputusan | Built for «Menunggu Anda» (`MenungguAnda.tsx`, AR-D); the six row keys are rewritten agreement-free in English (Daisy v1); the admin's rows are **not** yet this block (they are `config.menunggu.*` under «Yang menunggu») | It exists in code, so adoption is an extension, not a new build |
| 02 Kotak dan Partisipasi | The bar replaces dots above 12 **on a phone only**; the dots stay at 1280 | Daisy caught my page contradicting my own phone line |
| 03 Belum dapat disimpulkan | «Belum dapat disimpulkan.» is a new key (not a result state); one phrase for an unreadable class is an owner decision | It exists nowhere in the product today |
| 04 Dasar dan batas | The basis line is new wording; the limits sentences exist | Drawn on every board; the honesty block |
| 05 Syarat lulus | State words «Terpenuhi / Belum terpenuhi» added; the child's gloss waits for Sharon | A condition is not «lulus» |

**Settled by the product since 7 Dec, and so withdrawn from my concept boards:** the sign-in exceptions (my concept 01 drew three situation rows; M1 built five stacked rules with their full text, under Sharon's confidentiality rulings, and that is now the design); «versi lain»; «Giliran Anda» as a name; the «sudah Anda buka» tracking (never wanted).

## 2 · What I saw in the product (the evidence for §3)

All «seen» items are in `final/`. Images are of the synthetic audit world at 1280 and 390 px.

| # | Seen | Where |
|---|---|---|
| S-1 | The leader's page draws **the same sentence four times** («Belum ada bukti yang memenuhi syarat untuk angka ini.») in four cards, each with its own «Sekarang 0 murid; perlu n». The words are right; the repetition is long, especially at 320 | `pimpinan-1280/390.png` (the dean's page shows the same in the empty school) |
| S-2 | Section headings on that page are **two things**: lettered badges (A KEPUTUSAN, B, D, E, F) in eyebrow style, and section C as a large heading with the same badge | `pimpinan-1280.png` |
| S-3 | «Kesiapan bukti» (E) sits on a **blue fill** (`.pin-kesiapan` uses `--status-info-soft`), the colour that means a reviewer's note | the dean's `/pimpinan`, same band |
| S-4 | The teacher's class page opens with the class name and three setup facts (subject, learners enrolled, material available), then **five buttons of near-equal weight**, one of them labelled «Langkah berikutnya» (the name of a card kind). The evidence («0/3 mengumpulkan») sits inside a status row. There is no headline sentence of the kind my concept 02 drew | `mengajar-kelas-1280.png` |
| S-5 | The admin's Konfigurasi lists: **the chevron sits at a different x on every row** (it follows the label's end, not the row's edge), so the lists look ragged | `konfigurasi-1280.png` |
| S-6 | The learner's chapter page is **already close to the grammar**: one thing (the next step in a teal card), a five-step path, lessons below | `belajar-bab-1280.png` |
| S-7 | The learner of «Kelas 5» is addressed as **«Anda»** («Semua yang disediakan untuk Anda…») in the audit world. **Daisy's answer (17 Dec): by design unless the school or Tingkat name holds an SD word; K1 covers the learner's home and tour; Z-UX is checking the world's school name** | first-visit tour on the learner's home; `belajar-bab-1280.png` |
| S-8 | Sign-in: five stacked exceptions separated by hairlines of **uneven spacing**; each is a sentence of full text | `masuk-390.png` |
| S-9 | The «Komputer siapa ini?» screen is clear and calm: two options, each with its consequence, one button | `perangkat-1280.png` |
| S-10 | Every page ends with the same footer block (a person's name, the company, contact links). It is not part of the design language; I hid it in every capture | all |
| S-11 | The context switcher in the sidebar truncates the role name («Dekan Alpha (…», «Guru Siklus (si…») | `pimpinan-1280.png` |

## 3 · Recommendations, ranked by value to people

*«In 4.1» means: with the unit that already touches that page, so the page is changed and walked once. «Later» means after 4.1 or as its own unit.*

| Rank | Recommendation | Why it matters to people | When |
|---|---|---|---|
| R1 | **The teacher's class page: one headline sentence, one primary action, evidence first.** Open with the state in a sentence («2 dari 3 murid belum mengumpulkan; ditutup Selasa»), draw participation as block 02, move the setup facts under it, and make the five buttons one primary plus quiet links; stop using «Langkah berikutnya» as a button label | The teacher's first screen decides whether PINTAR feels like help or like admin. Today the one number that matters is the smallest thing on the page | **In 4.1, with S3a** (Mengajar and the teacher chrome) |
| R2 | **The leader's empty and withheld states: say it once.** One «Belum dapat disimpulkan» block names the four measures and the shared reason once; each measure keeps its own «Sekarang n murid; perlu m» (R-3: no figure, threshold or withheld reason moves) | A leader reading four identical paragraphs learns less than one clear one; at 320 it is a long scroll | **In 4.1, with S2b** (Pimpinan, Dekan) |
| R3 | **Check the learner's voice in a primary school (S-7).** Daisy: K1 covers the learner's home and tour; the audit school reads «Anda» because it fails the SD rule (by design unless its name holds an SD word). **Open: Z-UX confirms the world's school name.** A defect only if the name holds an SD word | A child of ten addressed as «Anda» is the register error K1 exists to remove | **Now, as a check** by Z-UX; a fix in 4.1 only if real |
| R4 | **One section primitive** (S-2): eyebrow label, optional letter badge, heading level fixed by position; section C stops being the exception. Decide with Daisy whether the lettered badges stay (they let a person say «section E» on the phone, which is a real use) or go | The eye relies on a pattern; one break teaches the reader to stop trusting it | **In 4.1, with S2b**, then every later page |
| R5 | **One row-link primitive** (S-5): chevron at the row's right edge, whole row the target, at least 44 px, inset focus ring, plain text when there is no route. It is block 01's row and the Konfigurasi list's row | Ragged chevrons read as a mistake; the primitive also gives the tap target once | **In 4.1, with S2a/S2b** (S2a is already changing these forms) |
| R6 | **Take the blue off «Kesiapan bukti»** (S-3): neutral surface, the figure and its sentence larger. Blue stays a reviewer's note | One colour, one meaning; today the blue says «someone wrote a note» over a system figure | **In 4.1, with S2b** |
| R7 | **A guarantee-test harness for components** (focus ring whole, 44 px, wrapping at 320, anchor landing, one block presentation). It is the foundation's first step. A DOM test library would be a new dependency (Sharon's review) | Without it, «verify once» is a promise | **In 4.1**, before the first block lands (§4) |
| R8 | **The decision card's three kinds as one component**, extending `MenungguAnda`; the admin's «Yang menunggu» rows move onto block-style keys (**Daisy confirmed 17 Dec: five new `menunggu.admin.*` keys; the leader's count line becomes the one key `menunggu.pimpinan.keputusan`**) | One name per meaning on every surface; the admin's decisions sit in «Menunggu Anda» (owner, 7 Dec) | **In 4.1, with S2a/S2b** for the admin; the card's other kinds later |
| R9 | **Lowest-band fill is 2.3 : 1 on white** (§1.2). Check that the ring and hatch carry the 3 : 1 on every drawing of it; if only the fill carries it, darken the fill (an existing teal) or outline it | The owner's own rule for marks (3 : 1) | **In 4.1, with the unit that draws it** (S3a for the class distribution) |
| R10 | **Sign-in exceptions: one rhythm** (S-8): equal spacing, each exception a heading and its sentence. No wording changes; M1 and Sharon's rulings stand | A calmer first screen for the people who struggle most to get in | **Later** (M1 is merged; a spacing-only change, its own small unit) |
| R11 | **Context switcher label** (S-11): show the full role and school, wrapping instead of truncating | A person with two roles must know which one they are acting as | **Later**, with S3a's chrome if it is cheap |
| R12 | **The evidence-derived suggestion and «Lewati»** (new behaviour) | A real help to teachers, but new data about a teacher's decisions on evidence about children (Sharon's D2 (b)) | **Later (4.5)**; owner to confirm placement |

## 4 · Adoption plan

### 4.1 Principle

**Foundation first, then each unit adopts the block it first needs, in the same change as its own words and forms,** so a page is changed and walked once. No separate «design pass» over pages at the end: that would walk every page twice.

### 4.2 The foundation, in steps (sizes are my estimate, in the cadence of H1 and K1: S ≈ one to two days including Sharon's reviews, M ≈ three to four, L ≈ a week)

| Step | What | Size | Notes |
|---|---|---|---|
| F0 | Nothing new in tokens. Record the existing ones as the one list (§1.2) in the grammar | S (docs only) | Already measured here |
| F1 | **Guarantee harness** (R7): a component-test setup and the first guarantee tests (focus ring whole, 44 px, wrapping) | M | Needs Sharon's review of any DOM test dependency; or tests through the existing browser runner |
| F2 | **Row-link primitive** (R5) with its one test per guarantee | S | Touches nothing else until a page adopts it |
| F3 | **Section primitive** (R4) with its test | S | |
| F4 | **Decision card** as the one component (R8), extending `MenungguAnda` | M | The component exists; the work is the three kinds and the admin's keys |
| F5 | **Basis line** (block 04) | M | New wording (Daisy), no new read |
| F6 | **Belum dapat disimpulkan** (block 03) | M | Waits for the one-phrase decision (owner) |
| F7 | **Kotak and Partisipasi** (block 02) | M | New sentences (Daisy), dots versus bar rule |
| F8 | **Syarat lulus** (block 05) | M | Waits for Sharon's check of the child's gloss |

F1 to F4 are the **true foundation** (about **8 to 10 working days** together, in this cadence). F5 to F8 are built **inside the unit that first needs them**, not as a separate foundation unit.

### 4.3 Which unit adopts what, so a page changes once

| Unit (pages it already touches) | Blocks and primitives it adopts | Recommendations carried |
|---|---|---|
| **S2a** (Konfigurasi, in build) | none new: it only moves forms onto the shared wrapper and fixes words | Optionally R5 on its lists if F2 exists first; otherwise Konfigurasi is revisited once, in S4 |
| **S2b** (Pendataan, Pimpinan, Dekan) | 01 card (F4), 03 «cannot yet be read» (F6), 04 basis line (F5), section primitive (F3), row link (F2) | R2, R4, R5, R6, R8 |
| **S3a** (Mengajar and the teacher chrome) | 02 participation (F7), 04 basis line, 01 card, row link | R1, R9, R11 |
| **S3b** (learner and certificate pages) | 05 criteria (F8), 02 tally | R3 if it is a defect; the learner's page is already close (S-6) |
| **S4** (everything left, route by route) | the primitives on whatever remains (Konfigurasi, Pendataan lists, errors) | R5, R4 sweeps |

### 4.4 Two timings for Bob to choose

- **A (recommended): F1 to F4 before S2b** (8 to 10 days), then S2b, S3a, S3b and S4 each adopt as in §4.3. Pages walked once. **Cost: the 4.1 schedule moves by the foundation's length.**
- **B: run S2b to S4 as planned, then one adoption pass.** Cheaper to start, but every page already walked is changed and walked a second time. I do not recommend it for the pages in S2b and S3a, which are the pages the design most changes.

## 5 · What only the owner can decide

1. **One phrase for a class that cannot yet be read:** «Belum dapat dibaca» (the leader's grid) or «Belum cukup bukti…» (today's class report). Blocks F6 and R2. *(The English of «Belum dapat disimpulkan.» is settled by Daisy: «Not enough evidence to say yet.»)*
2. **Whether leaders should tell «nobody has sat» apart from «too few».** Today it is one state; Sharon wants the wording before anything is drawn.
3. **Where the evidence-derived suggestion and «Lewati» sit** (R12): my recommendation is later (4.5), with no stored dismissal in the first release (Sharon's D2 (b)).
4. **Whether this grammar, once Daisy, Sharon and Second Eye have filled their columns, is approved as v1 and the foundation's brief.**

*Not the owner's, so not on this list:* the timing (Bob); R3 (a check by Daisy and Z-UX); whether the lettered section badges stay (mine and Daisy's); the DOM test dependency (Sharon's review); Second Eye's «Built from» (after S2a freezes).

## 6 · Where the evidence for each claim is

The captures in `final/` (named by screen and width), the code on main `f66752ac` (`src/app/globals.css`, `src/components/menunggu/MenungguAnda.tsx`, `src/lib/hle.ts`), my `blok/` pages and `blok/REVIEW-V1.md`, Daisy's `BLOK-DAISY.md` v1 and `alat/blok-harapan.json`, Sharon's three UX-ELEVATE records, and the plan of record's units and order (ACTIVE-GOVERNANCE §7).
