# PINTAR design grammar · working draft

**Status:** working draft by Pete for Daisy to edit, 7 December 2026. It gathers what the boards, the reviews and the rulings have settled so far. Recommendations only; nothing here changes the product before the post-4.1 sequence allows it. Where a line says *(open)*, it is not settled.

**Purpose:** a builder adding a new PINTAR page should be able to make it look, read and behave like PINTAR from this page alone, without redesigning anything.

**Block pages:** `blok/`, one page per block: Says, Words, Reads aloud as (Daisy) · Looks like (Pete) · Never (Sharon) · Built from (Second Eye; «belum ada» where it needs new behaviour). Division settled by Bob, 7 December. Bob also accepted Daisy's grammar rules as the working rules.

**Owners:** words, accessibility and the design grammar: Daisy. Visual form: Pete, with Daisy. Disclosure and permissions: Sharon. Data meaning: Second Eye. Product decisions: Bob, then the owner.

---

## 1 · Visual identity

- **Type:** Plus Jakarta Sans. Five sizes: headline sentence, result word, section heading, body, label. Nothing on screen below 12px. Numbers in tabular figures.
- **Colour:** the product's tokens only (`globals.css`, tokens v3). Primary `#245F55` for action and a confirmed positive state; the three band teals (`--pita-*`) for the bands, always named; pale teal for supporting areas; grey for neutral, inactive or unavailable; a note is pale teal plus the word «Catatan» (no info blue: Bob, 7 December). `#075056` is the wordmark only.
- **Amber** has one meaning: «di bawah target», always with those words. **One named token** (Bob, 7 December): `--di-bawah-target: #8A5F00` (5.65:1 on white, 4.81:1 on its tint; at least 4.5:1 as text on its tint and 3:1 as a mark). Defined here; built with the 4.5 information blocks, not in 4.1.
- **Every colour is backed by text or shape.** Bands: ring, hatch, fill. Below target: outline and hatch plus words. A note: a corner mark.
- **Space and width:** desktop pages use the width (finding on the left, what is running and what can be done on the right). Phone: one column, 16px gutters, targets at least 44px.

## 2 · Vocabulary: one element, one meaning

| Element | Means | Never |
|---|---|---|
| Filled square (no number) | A tally: a question answered correctly, for a learner, always filled from the left | Which question; any other state |
| Outline square | One question, counted | — |
| Numbered tile | A number inside = one question to navigate to (Studio); a teal corner mark + the word «Catatan» = has your note | "Opened" |
| Dot | One learner; fill, hatch, ring = the three bands; empty = not submitted | On a leader's page; named; ordered as a list; a number per dot |
| Bar | One learning objective, 0–100, with the black target line | Another scale |
| Path | The steps of a journey (learner 5, school setup 3, publication 7) | — |
| Dashed outline | «belum»: a class not yet readable, a figure not yet concluded | A result |
| Grey cell | Not compared or not available («versi lain») | A figure or a direction |

## 3 · Information blocks

A piece is a named block only if it has one meaning, appears on more than one board, and has a disclosure rule (Daisy, accepted by the owner). Kriteria (Syarat lulus), Kesiapan entitas and Anotasi diagnostik (Pemahaman keliru) are named blocks (Daisy, D4). Block names are for the team, never shown on a screen.

| Block | Rule summary | Source |
|---|---|---|
| Kesiapan bukti | The reader's own scope only, stated positively («Lingkup Anda: 12 kelas»); a class they may not see is absent without a word | Sharon |
| Batang tujuan | 0–100, target line, words with any below-target value | Daisy, 4.0 C1 |
| Partisipasi | One dot per learner; a thin bar above a threshold of 12 | Owner |
| Sebaran kelas | Position and band only; only above the class minimum; never on a leader's page; «bukan peringkat» | Sharon |
| Peta tujuan | Each cell the class's own figure; same chapter and version; official latest results; minimum per cell; name order; no totals; no drill to a learner; column states how many sat and the dates | Sharon 3e9a091f |
| Belum dapat disimpulkan | One state; each withheld figure named by class and topic with its distance to the threshold; nothing the reader may not see | Sharon |
| Syarat lulus | The product's condition words | Daisy |
| Pemahaman keliru | The author's interpretation, once per group, neutral; never a learner finding | Owner, Daisy |
| Baris dasar | Under each finding: from what, how many, when; limits once at the foot | — |

## 4 · Interaction grammar

- **Order on a page (every role, the admin included: Bob, 7 December):** «Menunggu Anda» first (decisions others put to you; white list; each row a link with a chevron), then «Layak dikerjakan lebih dulu» (PINTAR's suggestion; teal card; only when there is one) or «Langkah berikutnya» (the next step of a path; teal card).
- **Empty is said, once:** «Tidak ada yang menunggu keputusan Anda.» only after a successful empty read. A failed read never looks like "nothing".
- **A button follows the real eligibility rule,** never a count of what was opened.
- **Recovery:** every refusal says what happened and what changed (nothing, if nothing did). *(to draw with Daisy from AR-D's refusal texts)*
- **Navigation:** phone: a bottom bar of four, the name menu holding Akun, language, Laporkan masalah and Keluar; Bantuan always visible.

## 5 · Language

- Result words: «Lulus» / «Belum lulus»; chapter card «Selesai · Lulus» / «Selesai · Belum lulus». Classes «dapat dibaca» / «belum dapat dibaca»; figures «Belum dapat disimpulkan».
- Headlines are written from the data and say only what the evidence supports. No sentence judges one learner.
- Register: «kamu» for primary learners, «Anda» everywhere else; one register per page.
- «Bukan peringkat, bukan penilaian; PINTAR tidak tahu sebabnya» stays beside any list of names, short. Other policy sentences move to the foot or to the control they concern.

## 6 · Accessibility

- Contrast: text at least 4.5:1, non-text at least 3:1, using the product's tokens.
- Every chart has a text equivalent («Lihat sebagai tabel»); the objective map is a real table with named cells.
- Keyboard: every action reachable in order; focus always visible. *(to check against the audit harness's keyboard walks)*

## 7 · Medium

- **Phone, "what now":** one sentence, one action, a short list; no tables; the map becomes one objective at a time.
- **Desktop, "understanding":** headline, picture, detail; two columns.
- **Paper, "discussing and keeping":** one composed A4 page; readable in black and white; room to write. The plain browser print carries no names. A recorded print may carry section E's names only, with the printer, a reference, and the line that the sheet is the teacher's own.

---

**Not yet in this draft:** recovery and refusal patterns; motion (none beyond what helps orientation); the English glossary; the 320px rules beyond "nothing is cut".
