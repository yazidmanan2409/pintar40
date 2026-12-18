# D2, the decision card: specification (DRAFT, short, for review)

**Status: DRAFT by Pete (17 Dec), docs only, no code. Not approved.** Follows D1 (the row-link and section primitives and the guarantee harness are on main) and comes before S2b (S2a → L2 → guard → D1 → **D2** → S2b → S3a → S3b → S4). Source: `docs/design/ux-elevate/blok/01-kartu-keputusan.md` (the block), `blok/README.md` (the shared guarantees), `blok/ADOPTION-PLAN.md` (order 1), and the owner's five implementation conditions in `blok/README.md` (carried as §6). **Proportionate by the owner's standing principle:** each test below guards a material risk; a finding in review is labelled BLOCKER, LATER or NOTE.

## 1 · Scope, strictly as approved

D2 builds **one decision-card component** with its three named kinds and one label list, extending what exists (`src/components/menunggu/MenungguAnda.tsx`, which already draws «Menunggu Anda» on Mengajar (`mengajar/page.tsx`, `mengajar/[kelas]/page.tsx`), /pimpinan (its count line is separate), the Studio home and the Studio integrity page; **/konfigurasi does not use it today:** it has its own «Yang menunggu» block with six kinds, which D2 moves onto the component). Read from main by Second Eye, 17 Dec:

| Kind (the label, one list) | Meaning | Exists today |
|---|---|---|
| **Menunggu Anda** | a responsibility already waiting on this person; always first | yes, the first kind |
| **Layak dikerjakan lebih dulu** | a suggestion the person may decline; only when there is one, never an empty card | `mengajar/page.tsx` only, existing `mengajar.layak.*` |
| **Langkah berikutnya** | the next step of a governed path | `studio/paket/[course]/page.tsx` only, existing key `studio.state.explain.ACTION_REQUIRED` |

Each row of the first kind is the D1 **row-link** primitive (whole row one link, 44 px, chevron at the right edge, inset focus ring, plain text when there is no route); D2 does not re-test those.

**The admin's waiting rows on /konfigurasi (Second Eye's ruling, 17 Dec: no behaviour change):** six kinds move into the card as rows: import (`impor`), accounts (`akun`, with its existing D-195 sub-list), classes (`kelas`), Studio, **attempt requests (`kesempatan`, kept as a card row)** and the key-correction notices. **«Perpindahan · n permintaan» is NOT in D2** (no such row exists today; LATER). **Words (Daisy):** new block-style keys (`menunggu.admin.aktivasi`, `.pendataan`, `.tanpa_kelas`, `.studio`, plus the keys for the attempt-request row and the notices, which Daisy names), retiring the `config.menunggu.*` fragments and the label «Yang menunggu» if she confirms; the leader's count line becomes the one key `menunggu.pimpinan.keputusan`. **No other wording changes.**

**Not in D2 (stays out, as approved):** the «Perpindahan» row (LATER, no read exists); the «Lewati» dismissal and any stored dismissal (Sharon, Never 5); the evidence-derived suggestion («membaca lagi») and any record of what a reviewer opens (Never 6): both are new behaviour, a 4.5 candidate; the calculation date on leader pages; any other block (basis line, marks, «belum dapat disimpulkan», pass conditions); any page that does not draw one of the three kinds today. **No migration. No new read except the one in §5 if Second Eye confirms it is missing.**

## 2 · The guarantees D2 tests, once each (red first)

The shared guarantees already tested by D1 (wrap at 320, 44 px, focus ring, anchors, forced colours and print, no tracking, reading order, decorative marks hidden) are **inherited from the primitives and not re-tested here.** D2 tests only what the block adds, plus the counts. Test ids are proposals for Second Eye; each plant must turn its own test red with the failure message asserted. D2 adds its tests to the floor (`npm run floor`).

| # | Guarantee (block 01 and Sharon's Never lines) | Level | Test | Red-first plant |
|---|---|---|---|---|
| 1 | **No route, no link:** a row whose count has no serving page renders as plain text | unit | `D2-U01` | a row with a count and no route rendered as a link |
| 2 | **Order and empty state:** «Menunggu Anda» before any suggestion; the empty line «Tidak ada yang menunggu…» renders only after a read that succeeded; a failed read keeps today's behaviour (the card draws nothing and the page's counts do not claim «nothing waits»; never the empty line, Never 3); the empty line is plain text, not a live region | unit | `D2-U02` | the suggestion drawn first; the empty line over a failed read; the empty line with `role="status"` |
| 3 | **One card name per meaning:** the label is one of the three values; a page cannot pass its own label; the kind carries its text name (meaning never by colour alone) | unit | `D2-U03` | a page passing a custom label |
| 4 | **A row is a count and a place:** the link is a fixed path or anchor; no learner, session, school, person, reason or id in the sentence, the path or the query (Never 1, 2) | unit | `D2-U04` | a name in the sentence; an id in the path; a query carrying a person |
| 5 | **No count line beside the card on /pimpinan**: the card is the headline and each row's count is its own kind's only (Never 7); a leader's block never draws the teacher's kinds | unit | `D2-U05` | a leader page that draws a separate count line beside the card, or a row count that includes another kind (a held sitting) |
| 6 | **Counts at 0, 1 and many**, ID and EN, for every count key the card draws (shared guarantee 12) | unit | `D2-U06` | «1 held sittings»-style plural; a key with the count after the noun in one language only |
| 7 | **The block is one landmark region named by its heading**; each row's accessible name is its own sentence | unit (rendered markup, as S1-F03 does) | `D2-U07` | the region unnamed; a row named by its chevron |

**Not tested by D2** because D1 owns them: row height, chevron alignment (the R5 finding, walked once on the Konfigurasi menu), focus ring, anchor landing, forced colours, print.

## 3 · Which pages adopt (final, and only these)

Only the pages that draw one of the three kinds today (and /konfigurasi's own waiting block, which is that kind) move onto the component, with **no behaviour change**: Mengajar (both pages), /pimpinan, the Studio home and integrity page and /konfigurasi («Menunggu Anda»); Mengajar («Layak dikerjakan lebih dulu»); the package head page («Langkah berikutnya»). Every row keeps the same destination and the same count as on main. A page's own checks of what the component guarantees are deleted in the same change (one test per guarantee).

## 4 · What Z-UX walks (D2's final, ID and EN, 1280 / 390 / 320)

- Before and after on each adopting page: the same rows, counts and destinations; no row gained or lost; rows the person may not open stay plain text; the order (a waiting decision before a suggestion).
- The admin's six waiting rows (including attempt requests and key-correction notices) read as the new keys, with the same counts and destinations as main; the leader's one count line; a failed read behaves as today; an empty successful read shows the one plain line.
- No annotation marks in production (the classes beginning «catatan», the tag «Baru», the rendered review badges); no dismissal control; no new behaviour.

## 5 · What Daisy checks

Only the keys named in §1: the `menunggu.admin.*` keys (including the two for attempt requests and the notices), `menunggu.pimpinan.keputusan`, the retired `config.menunggu.*` fragments and whether «Yang menunggu» is retired, in both languages, at 0, 1 and many (the English count after its noun, no bracketed plural). Nothing else may change; she confirms that nothing a person sees is reworded elsewhere.

## 6 · Second Eye's answers (17 Dec, from the code on main) and what they settle

1. **Existing screens and keys:** as in §1; /konfigurasi has its own six-kind block.
2. **«Perpindahan»:** no row exists; out of D2 (LATER).
3. **A failed read:** the card draws nothing today and /konfigurasi's counts fall to 0 with the block absent; D2 keeps that (no behaviour change). The card's label is D1's Bagian heading (the label stays the region's heading, drawn in the eyebrow style, text from the three-value list).

## 7 · Acceptance criteria every design unit carries (owner, 17 Dec)

As in the D1 spec §7a (`claude/d1-spec`): (1) no unnecessary repetition; (2) review annotations out of production (a scan keyed to the rendered badge strings and review class names, not to bare tokens such as the dictionary's `…BARU_…` keys); (3) authorised functionality and navigation preserved (same destinations and counts as main); (4) a withheld-result explanation never compromises privacy (no card names a person or reason); (5) verified on desktop and mobile, with accessibility, in both languages.
