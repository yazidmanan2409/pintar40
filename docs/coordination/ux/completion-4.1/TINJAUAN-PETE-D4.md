# Daisy's review of Pete's drawn items at 1cd5e0a6, and the grammar work (7 Dec 2026)

**Read:** `claude/hopeful-turing-43hvpr` at 1cd5e0a6: concept 01 (screen 5), 02, 03, 07 (320 and English), and `02-DESIGN-DIRECTION.md` §5–§6. Read against AR-D (ar79/ar-d), ARD-KATA, ARE-KATA and the product's `hle.ts`.
**Order, as Pete asked:** words, accessibility, layout. Recommendations; I keep the final say on words, Pete on layout and visuals. Evidence, permission and privacy lines go to Sharon via Bob.
**Overall:** the used-up result now says the right thing, the «Menunggu Anda» block is the right shape and in the right place, and the drawn squares are a count. Four things to change, then the grammar.

## 1 · Words

| # | Where | Issue | Change |
|---|---|---|---|
| W1 | 02, 03, 07 (teacher) | **«1 permintaan izin pengerjaan ulang · 8A ›» is not a row a teacher can have.** No retake decision is ever the teacher's: the teacher requests, the approver decides (ARD-KATA, answer 1). | Use AR-D's real teacher kinds (below). The retake row belongs on the approver's `/pimpinan` only. |
| W2 | 02 (class page) | «· 8A» on a row on the class page of 8A. The class page shows only its own items; the class is left out (R-2 rule, ARD-KATA §6). | Drop the class on the class page; keep it on the teacher home. |
| W3 | 02 | The chip **«usulan, belum ada»** sits inside the screen and reads as product text. «belum ada» tells a reader the suggestion does not exist yet. | Draw it outside the screen, in the side notes, like the numbered markers. Inside the screen, nothing. |
| W4 | 02 «Sedang berjalan» | «Uji Penguasaan … jadwal ditutup Sabtu, 12 Des» has no «dibuka …»; «Pemetaan Awal» has both. A Uji Penguasaan carries both (only a Uji Cepat has no «dibuka»). | «dibuka {tanggal} · jadwal ditutup {tanggal}» on both. |
| W5 | 01 screen 5, 07 screen 2 | **«Masih terbuka untuk Anda» sits over both «Baca lagi: …» and the used-up card.** The used-up card is the opposite of «still open». | The heading stays over «Baca lagi» only. The used-up card sits under the result with no heading of its own (its title says it). |
| W6 | 07 (English) | «Mastery Test», «Passed / Not yet passed», «This Mastery Test meets the chapter's pass criteria», «On the Mastery Test, the correct answers…» | **«Mastery Check»** everywhere. Take every English string from `hle.ts` (`siklus.putusan.*`, `hasil.*`, `hasil.target.*`); where there is no key, mark it «new» for AR-G, don't write it freehand. |
| W7 | 01 squares | The row of squares must not read as «these questions were right, these wrong». | The accessible name and the visible sentence are one: **«5 dari 6 soal dijawab tepat.»** Fill from the left, always. See §4 on the grammar. |

**AR-D's real kinds (Pete asked for them).** Keys `menunggu.*`; the block label is `menunggu.judul` «Menunggu Anda» / «Waiting for you»; the empty line is `menunggu.kosong` «Tidak ada yang menunggu keputusan Anda.», drawn only for a successful empty read.

| Role | Row (ID) | EN |
|---|---|---|
| Teacher | «{n} pengerjaan ditahan, menunggu keputusan Anda» | «{n} held sittings waiting for your decision» |
| Teacher | «{n} murid meminta izin melanjutkan» | «{n} students asking to continue» |
| Approver | «{n} keputusan pimpinan menunggu Anda» | «{n} management decisions waiting for you» |
| Approver | «{n} permintaan kesempatan tambahan menunggu persetujuan Anda» | «{n} requests for an extra attempt waiting for your approval» |
| Second person | «{n} perbaikan kunci menunggu konfirmasi Anda» | «{n} key corrections waiting for your confirmation» |
| Integrity reviewer | «{n} catatan integritas menunggu tinjauan Anda» | «{n} integrity notes waiting for your review» |
| Studio package head | «Langkah berikutnya, «{langkah}», menunggu Anda.» | «The next step, «{langkah}», is waiting for you.» |

Draw a count of 2 or more where the plural reads naturally; the build decides singular forms, don't invent them. **The row is the link**; the chevron is drawn in CSS and is not announced.

## 2 · Accessibility

| # | Finding | Change |
|---|---|---|
| A1 | **320, concept 07:** the condition explanations are folded with no visible way to open them. A ten-year-old who sees «Soal penting belum tepat» has no way to learn what it means. | The condition that is **not met** is open by default. The met one may be folded. The control is a real button with a visible label («Apa artinya?»), ≥44 px, with `aria-expanded`. |
| A2 | **Order differs between 390 and 320** («Baca lagi» above the used-up card at 390, below it at 320). Reading order and visual order must match; and one order serves everyone. | One order at every width: result → why → «Baca lagi» → the used-up card. |
| A3 | **Row targets:** the «Menunggu Anda» rows on 02 are ≈40 px high. | ≥44 px (`--control-md`), the whole row the link, visible focus ring. |
| A4 | Amber **#8A5F00**: **5.65:1** on white, 5.36:1 on the page ground, 4.81:1 on #F7EBDD. Passes for text. | Keep. Still always with its words, never colour alone (the hatch is right). |
| A5 | White on primary **#245F55** is **7.39:1**; the dark suggestion card passes. | Keep. |
| A6 | The dot meter and the spread each need one accessible sentence (my D2 C7, C8). Not yet on the sheet. | Add the sentence to the block's spec (§4). |

## 3 · Layout

- **Used-up result (01 screen 5, 07 screen 2):** the order above; the card is quiet (not a warning box, not amber): a statement and one sentence of what to ask. No button where nothing can be done.
- **02:** about 220 px of empty space in the left column under the basis line, at 1280, while the right column catches up (I raised ~170 px before). Start «Sebaran kelas» directly under the headline; let the right column be longer.
- **02:** the dark «Layak dikerjakan lebih dulu» card under the white «Menunggu Anda» card is the right order and the right weight: the white block says «this is yours», the teal one «this is suggested». Keep.
- **Phone (03, 07):** «Menunggu Anda» first, then the suggestion. Right.

## 4 · The grammar: my answers to the owner's §6, and how to divide the work

**1. The square.** Agreed that a square is always about a question. But the learner's squares are a **tally**, and Studio's are **questions**: that is two meanings in one shape. One rule resolves it: **a number inside a square means one question; no number means a tally.** The learner's squares are unnumbered and filled from the left («5 dari 6 soal dijawab tepat»); Studio's are numbered and carry their own state. (The learner is never shown which questions: INV, Mastery Check result.)

**2. Specialised blocks.** Agreed: *Kriteria*, *Kesiapan entitas*, *Anotasi diagnostik* stay as named blocks. The **block names are for the team; a screen never shows a block name**, only its words. On screen the pass conditions read «Persentase memenuhi target» / «Soal penting dijawab tepat» (existing), and the diagnostic note keeps «tafsiran penulis soal».

**3. Colour roles.** Agreed, with one change: **no new blue.** The product has no info colour, and adding one is a product-token decision for Bob. A note is pale teal plus the word «Catatan»; shape and word carry it. If the owner wants blue, Bob decides. Amber only for «di bawah target», with its words (rule I decided in D3).

**4. Three names by meaning.** Agreed, never by role: «Menunggu Anda» (white list, responsibility, first), «Layak dikerjakan lebih dulu» (teal suggestion, only when there is one), **«Langkah berikutnya»** (teal path step; the product's own `studio.state.explain.ACTION_REQUIRED`). **«Giliran Anda» is retired as a name** (still in your §5 table): use «Langkah berikutnya».

**Division of the work (practical, not a manual).** One page per block, five lines each:

| Line | What it holds | Who |
|---|---|---|
| **Says** | one sentence: the one thing the block tells | Daisy |
| **Looks like** | shape, tokens (the product's only), sizes, one drawing at 1280 and 390 | Pete |
| **Words** | the exact strings, each tied to an existing key or marked «new, AR-G»; ID and EN | Daisy |
| **Reads aloud as** | the accessible name, focus order, target size, the text alternative | Daisy |
| **Never** | what the block must not show or imply (evidence, permissions, privacy) | Sharon via Bob |

- **Start with five blocks that appear on every board:** Kartu keputusan, Kotak/Partisipasi (the two dot-and-square shapes, one rule), Belum dapat disimpulkan, Dasar dan batas, Kriteria. The other six follow.
- **Pete** drafts «Looks like» from §5 and §6 and the six boards; **I** fill «Says», «Words» and «Reads aloud as» in the same file; Sharon's «Never» comes via Bob. Pete and I sign nothing that needs new behaviour: any block that implies a new product behaviour (a derived suggestion, «Lewati», a stored state) is listed for Second Eye, not drawn as settled.
- **Medium and language** (phone, print, English, 320) are lines in each block's page, not separate documents.
- **One vocabulary page** (mine): every block name, state word and card name, so the team has one list.

I'd keep the whole to about one page per block and one vocabulary page. The owner signs off the grammar; Bob classifies.

## What I did not judge

Boards 04–06 revisions after 7252156f (not requested in this round), the sign-in exception labels (not drawn), and anything about the certificate beyond the plum band.
