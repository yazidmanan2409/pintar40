# PINTAR design grammar · working draft

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `blok/README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1: the visual and words layer of the rationalisation foundation. The priority is APPROVED (owner, 7 Dec 06:30Z: the grammar and shared components come first after 4.1, before any 4.5 build); the content below is a proposal until that work opens. APPROVED within it: one page per block with Says/Words/Reads aloud as by Daisy, Looks like by Pete, Never by Sharon, Built from by Second Eye (Bob, 7 Dec 03:25Z); Daisy's definition of an information block and «Langkah berikutnya» (owner endorsement, 7 Dec 03:25Z); colour roles: `--status-attention` means only «di bawah target», `--status-info` only for a reviewer's «Catatan», no new colour (APPROVED: Bob, 7 Dec 03:25Z, corrected 03:33Z).

**Status:** working draft by Pete with Daisy's edits applied (a9ecf5b7), 7 December 2026. §4–§6 are Daisy's text. It gathers what the boards, the reviews and the rulings have settled so far. Recommendations only; nothing here changes the product before the post-4.1 sequence allows it. Where a line says *(open)*, it is not settled.

**Final (17 Dec):** the language, the ranked recommendations and the adoption plan are in [`04-FINAL-RECOMMENDATIONS.md`](04-FINAL-RECOMMENDATIONS.md); this page remains the 7 Dec working draft and the block pages are the specification.

**Purpose:** a builder adding a new PINTAR page should be able to make it look, read and behave like PINTAR from this page alone, without redesigning anything.

**Block pages:** `blok/`, one page per block: Says, Words, Reads aloud as (Daisy) · Looks like (Pete) · Never (Sharon) · Built from (Second Eye; «belum ada» where it needs new behaviour). Division settled by Bob, 7 December. Bob also accepted Daisy's grammar rules as the working rules.

**Owners:** words, accessibility and the design grammar: Daisy. Visual form: Pete, with Daisy. Disclosure and permissions: Sharon. Data meaning: Second Eye. Product decisions: Bob, then the owner.

---

## 1 · Visual identity

- **Type:** Plus Jakarta Sans. Five sizes: headline sentence, result word, section heading, body, label. Nothing on screen below 12px. Numbers in tabular figures.
- **Colour:** the product's tokens only (`globals.css`, tokens v3). `--pintar-primary` for action and a confirmed positive state; the three band teals (`--pita-*`) for the bands, always named; pale teal for supporting areas; grey for neutral, inactive or unavailable; a reviewer's note: the existing `--status-info` as a corner mark plus the word «Catatan» (Bob, corrected 7 December). No new colour. The wordmark colour is for the wordmark only.
- **Amber** has one meaning: «di bawah target», always with those words. **No new token** (Bob, corrected 7 December): the existing `--status-attention` (soft `--status-attention-soft`; 5.65:1 on white). The decision is its meaning: in the grammar it is reserved for «di bawah target» in the information blocks; existing attention uses elsewhere stay as they are (Daisy). Nothing is built or changed in 4.1.
- **Every colour is backed by text or shape.** Bands: ring, hatch, fill. Below target: outline and hatch plus words. A note: a corner mark plus «Catatan». An unmet condition: a neutral ink ring and its words, never amber.
- **Space and width:** desktop pages use the width (finding on the left, what is running and what can be done on the right). Phone: one column, 16px gutters, targets at least 44px.

## 2 · Vocabulary: one element, one meaning

| Element | Means | Never |
|---|---|---|
| Filled square (no number) | A tally: a question answered correctly, for a learner, always filled from the left | Which question; any other state |
| Outline square | Not answered correctly, counted. A tally, never which question | A per-question state |
| Numbered tile | A number inside = one question to navigate to (Studio); a teal corner mark + the word «Catatan» = has your note | "Opened" |
| Dot | One learner; fill, hatch, ring = the three bands; empty = not submitted | On a leader's page; named; ordered as a list; a number per dot |
| Bar | One learning objective, 0–100, with the black target line | Another scale |
| Path | The steps of a journey (learner 5, school setup 3, publication 7) | — |
| Dashed outline | «belum»: a class not yet readable, a figure not yet concluded | A result |
| Grey cell | «Lebih dari satu tes»: a cell at or above the minimum whose figure would mix tests; no figure (option A, AR-D2; «versi lain» retired) | A figure or a direction |

## 3 · Information blocks

A piece is a named block only if it has one meaning, appears on more than one board, and has a disclosure rule (Daisy, accepted by the owner). Kriteria (Syarat lulus), Kesiapan entitas and Anotasi diagnostik (Pemahaman keliru) are named blocks (Daisy, D4). Block names are for the team, never shown on a screen: on screen the words are «Persentase memenuhi target», «Soal penting dijawab tepat», «tafsiran penulis soal».

| Block | Rule summary | Source |
|---|---|---|
| Kesiapan bukti | The reader's own scope only, stated positively («Lingkup Anda: 12 kelas»); a class they may not see is absent without a word | Sharon |
| Batang tujuan | 0–100, target line, words with any below-target value | Daisy, 4.0 C1 |
| Partisipasi | One dot per learner; on a phone a thin bar above a threshold of 12 (at 1280 the dots stay) | Owner |
| Sebaran kelas | Position and band only; only above the class minimum; never on a leader's page; «bukan peringkat» | Sharon |
| Peta tujuan | Each cell the class's own figure; same chapter and version; official latest results; minimum per cell; name order; no totals; no drill to a learner; column states how many sat and the dates | Sharon 3e9a091f |
| Belum dapat disimpulkan | One state; each withheld figure named by class and topic with its distance to the threshold; nothing the reader may not see | Sharon |
| Syarat lulus | The product's condition words | Daisy |
| Pemahaman keliru | The author's interpretation, once per group, neutral; never a learner finding | Owner, Daisy |
| Baris dasar | Under each finding: from what, how many, when; limits once at the foot | — |

## 4 · Interaction grammar

*(Daisy's replacement text, GRAMMAR-DAISY-EDITS.md a9ecf5b7, applied verbatim)*

- **Order on a page:** «Menunggu Anda» first; then «Layak dikerjakan lebih dulu» (a suggestion, only when there is one) or «Langkah berikutnya» (the next step of a path). A waiting decision always comes before a suggestion.
- **One shape for «Menunggu Anda»:** a small uppercase label, one row per kind (count and its own words), each row one link to where it is decided, a clear gap before whatever follows. The same component for every role. Where the count line above already says «menunggu Anda», the label is dropped.
- **Empty is said once, and only when true:** «Tidak ada yang menunggu keputusan Anda.», plain small text, after a *successful* empty read. A *failed* read never draws that line (*open: Second Eye, what the page draws instead on a failed read*).
- **A button follows the real rule**, never a count of what was opened or looked at.
- **Recovery: say what happened, then what changed, then one next step.** The product already does this; keep the order:
  - the act did not happen: «Keputusan belum tercatat. Coba sekali lagi.» (`pimpinan.aksi.gagal`);
  - nothing was done by the refusal: «Halaman perlu dimuat ulang; tidak ada yang diperiksa.» (`akuntabilitas.hasil.permintaan_ditolak`), «Cetakan belum dapat dicatat, jadi belum dicetak. Coba lagi.» (`laporan.cetak.gagal`);
  - something changed underneath: «Ada yang berubah sejak pemeriksaan, jadi belum ada yang dicatat. Periksa daftarnya sekali lagi.» (`pendataan.konfirmasi.gagal`);
  - the reader's own page cannot be opened: «PINTAR belum bisa membuka soal paket ini. Muat ulang halaman ini; jika tetap gagal, hubungi admin sekolah Anda.» (`studio.soal.gagal`).
  - **Refusal says who the page is for, not who the reader is not:** «Halaman ini untuk Kepala departemen dan Dekan, dalam lingkup yang mereka pimpin.» (`pimpinan.ditolak`). A refusal never names what lies beyond the reader's scope.
  - Never «Terjadi kesalahan»; never a code; never blame («Anda salah»). One next step, or none when nothing can be done.
- **Navigation:** Bantuan, Laporkan masalah, ID/EN and Keluar are reachable on every page, phone included (the name menu holds the last three). A result page always has a visible way to «Laporkan masalah».

## 5 · Language

*(Daisy's replacement text, a9ecf5b7, applied verbatim)*

- **Result words:** «Lulus» / «Belum lulus»; chapter card «Selesai · Lulus» / «Selesai · Belum lulus»; undecided «Belum dapat ditentukan»; no figure «Tidak dapat dihitung». A figure not yet readable: «Belum dapat disimpulkan». A class: today's «Belum cukup bukti…» or «belum dapat dibaca» (*open: AR-G picks one*).
- **Headlines are written from the data** and say only what it supports; never a sentence that judges one learner, never a mastery claim per objective to a learner.
- **Register:** «Anda» today everywhere; «kamu» for primary learners is decided but unbuilt (AR-G); one register per page; ID and EN are a pair, so no string ships without both, and English uses the product's glossary («Mastery Check», never «Mastery Test»).
- **One fact, one phrase.** «Persentase memenuhi target», «Soal penting dijawab tepat», «dibuka {tanggal}», «jadwal ditutup {tanggal}», «tanpa jadwal tutup». No bare dates.
- **Numbers:** digits in counts and lines («1 keputusan», not «Satu keputusan»), words only in sentences that read as prose.
- **Policy sentences:** «Bukan peringkat…» beside any list of names, short; the others at the foot or beside the control they concern. The leader's footer sentence is static and generic (Sharon).
- **Forbidden words** (kata-terlarang v3.3, scoped by key): checked before any string ships.

## 6 · Accessibility

*(Daisy's replacement text, a9ecf5b7, applied verbatim; WCAG 2.2 AA)*

- **Contrast:** text ≥4.5:1, non-text ≥3:1, from the product's tokens; computed, not eyeballed (ink-3 #5F6A73 5.53:1 on white; amber #8A5F00 5.65:1; white on #245F55 7.39:1). The light band teal needs a darker outline.
- **Colour is never alone:** every state also has a word or a shape; bands: ring, hatch, fill; below target: outline, hatch and the words «di bawah target».
- **Type:** nothing below 12 px; 16 px body on the phone; text reflows at 200% zoom with no horizontal scroll at 320 px.
- **Targets:** ≥44 px (`--control-md`); a row that is a link is ≥44 px high across its whole width; visible focus ring on every control; the first stop after a headline is the primary action, never a dismiss.
- **Names:** every block has one accessible sentence that carries its numbers (a dot strip: «26 dari 28 sudah mengumpulkan»; a spread: «7 di pita Perlu penguatan, 10 Berkembang, 9 Mantap; 2 belum mengumpulkan; target 60%»; squares: «5 dari 6 soal dijawab tepat»). The marks are decorative. A chevron is not announced.
- **Charts and maps:** each has «Lihat sebagai tabel»; the objective map is a real table with named cells; a table at 320 stacks (class name, then its figure).
- **Order:** reading order is the visual order at every width; the same order at 390 and 320.
- **Disclosure:** an explanation a learner needs («Soal penting belum tepat») is open by default; a folded one has a visible button («Apa artinya?»), `aria-expanded`, ≥44 px.
- **Language:** the page `lang` follows ID/EN; a mixed-language phrase is marked.
- **Motion:** none beyond what helps orientation; honours reduced motion.
- **Keyboard:** every action reachable in order, focus never lost on redraw (*to check against the audit harness's keyboard walks*).

## 7 · Medium

- **Phone, "what now":** one sentence, one action, a short list; no tables; the map becomes one objective at a time.
- **Desktop, "understanding":** headline, picture, detail; two columns.
- **Paper, "discussing and keeping":** one composed A4 page; readable in black and white; room to write. The plain browser print carries no names. A recorded print may carry section E's names only, with the printer, a reference, and the line that the sheet is the teacher's own.

---

**Not yet in this draft:** what a page draws on a failed read (Second Eye); the English glossary as a list; the phone bottom bar is «usulan, belum ada».

---

**Settled on 7 December (Bob):** one cautionary colour, the existing `--status-attention`, meaning «di bawah target» in the information blocks; a reviewer's note uses the existing `--status-info` with «Catatan» and a corner mark; no new colour. The admin's decisions are «Menunggu Anda» rows. Daisy's grammar rules are the working rules. Still open, not ours: what a page draws on a failed read (Second Eye); one phrase for a class not yet readable (AR-G).
