# D2, the decision card: specification (DRAFT, short, for review)

**Status: DRAFT by Pete (17 Dec), docs only, no code. Not approved.** Follows D1 (the row-link and section primitives and the guarantee harness are on main) and comes before S2b (S2a → L2 → guard → D1 → **D2** → S2b → S3a → S3b → S4). Source: `docs/design/ux-elevate/blok/01-kartu-keputusan.md` (the block), `blok/README.md` (the shared guarantees), `blok/ADOPTION-PLAN.md` (order 1), and the owner's five implementation conditions in `blok/README.md` (carried as §6). **Proportionate by the owner's standing principle:** each test below guards a material risk; a finding in review is labelled BLOCKER, LATER or NOTE.

## 1 · Scope, strictly as approved

D2 builds **one decision-card component** with its three named kinds and one label list, extending what exists (`src/components/menunggu/MenungguAnda.tsx`, which already draws «Menunggu Anda» on /konfigurasi, /pimpinan and the Studio integrity page):

| Kind (the label, one list) | Meaning | Exists today |
|---|---|---|
| **Menunggu Anda** | a responsibility already waiting on this person; always first | yes, the first kind |
| **Layak dikerjakan lebih dulu** | a suggestion the person may decline; only when there is one, never an empty card | Mengajar's existing `mengajar.layak.*` |
| **Langkah berikutnya** | the next step of a governed path | the package head and admin path, existing key `studio.state.explain.ACTION_REQUIRED` |

Each row of the first kind is the D1 **row-link** primitive (whole row one link, 44 px, chevron at the right edge, inset focus ring, plain text when there is no route); D2 does not re-test those.

**Words (settled by Daisy, 17 Dec):** the admin's waiting rows get new block-style keys (`menunggu.admin.aktivasi`, `.pendataan`, `.tanpa_kelas`, `.studio`, `.perpindahan`), retiring the `config.menunggu.*` fragments; the leader's count line becomes the one key `menunggu.pimpinan.keputusan`. **No other wording changes.**

**Not in D2 (stays out, as approved):** the «Lewati» dismissal and any stored dismissal (Sharon, Never 5); the evidence-derived suggestion («membaca lagi») and any record of what a reviewer opens (Never 6): both are new behaviour, a 4.5 candidate; the calculation date on leader pages; any other block (basis line, marks, «belum dapat disimpulkan», pass conditions); any page that does not draw one of the three kinds today. **No migration. No new read except the one in §5 if Second Eye confirms it is missing.**

## 2 · The guarantees D2 tests, once each (red first)

The shared guarantees already tested by D1 (wrap at 320, 44 px, focus ring, anchors, forced colours and print, no tracking, reading order, decorative marks hidden) are **inherited from the primitives and not re-tested here.** D2 tests only what the block adds, plus the counts. Test ids are proposals for Second Eye; each plant must turn its own test red with the failure message asserted. D2 adds its tests to the floor (`npm run floor`).

| # | Guarantee (block 01 and Sharon's Never lines) | Level | Test | Red-first plant |
|---|---|---|---|---|
| 1 | **No route, no link:** a row whose count has no serving page renders as plain text | unit | `D2-U01` | a row with a count and no route rendered as a link |
| 2 | **Order and empty state:** «Menunggu Anda» before any suggestion; the empty line «Tidak ada yang menunggu…» renders only after a read that succeeded; a failed read renders the error state, never the empty line (Never 3); the empty line is plain text, not a live region | unit | `D2-U02` | the suggestion drawn first; the empty line over a failed read; the empty line with `role="status"` |
| 3 | **One card name per meaning:** the label is one of the three values; a page cannot pass its own label; the kind carries its text name (meaning never by colour alone) | unit | `D2-U03` | a page passing a custom label |
| 4 | **A row is a count and a place:** the link is a fixed path or anchor; no learner, session, school, person, reason or id in the sentence, the path or the query (Never 1, 2) | unit | `D2-U04` | a name in the sentence; an id in the path; a query carrying a person |
| 5 | **The headline sums exactly the kinds the block draws** (Never 7); a leader's block never draws the teacher's kinds | unit | `D2-U05` | a leader page whose headline counts a held sitting |
| 6 | **Counts at 0, 1 and many**, ID and EN, for every count key the card draws (shared guarantee 12) | unit | `D2-U06` | «1 held sittings»-style plural; a key with the count after the noun in one language only |
| 7 | **The block is one landmark region named by its heading**; each row's accessible name is its own sentence | unit (rendered markup, as S1-F03 does) | `D2-U07` | the region unnamed; a row named by its chevron |

**Not tested by D2** because D1 owns them: row height, chevron alignment (the R5 finding, walked once on the Konfigurasi menu), focus ring, anchor landing, forced colours, print.

## 3 · Which pages adopt (final, and only these)

Only the pages that draw one of the three kinds today move onto the component, with **no behaviour change**: /konfigurasi, /pimpinan and the Studio integrity page («Menunggu Anda»); Mengajar («Layak dikerjakan lebih dulu»); the package head and the admin path («Langkah berikutnya»). Every row keeps the same destination and the same count as on main. A page's own checks of what the component guarantees are deleted in the same change (one test per guarantee).

## 4 · What Z-UX walks (D2's final, ID and EN, 1280 / 390 / 320)

- Before and after on each adopting page: the same rows, counts and destinations; no row gained or lost; rows the person may not open stay plain text; the order (a waiting decision before a suggestion).
- The admin's waiting rows read as the new keys; the leader's one count line; a failed read shows the error state; an empty successful read shows the one plain line.
- No annotation marks in production (the classes beginning «catatan», the tag «Baru», the rendered review badges); no dismissal control; no new behaviour.

## 5 · What Daisy checks

Only the keys named in §1: the five `menunggu.admin.*` keys, `menunggu.pimpinan.keputusan` and the retired `config.menunggu.*` fragments, in both languages, at 0, 1 and many (the English count after its noun, no bracketed plural). Nothing else may change; she confirms that nothing a person sees is reworded elsewhere.

## 6 · For Second Eye («Built from»; the rest he can leave)

1. Which existing screens and keys each of the three kinds draws on today (so the adopting list in §3 is exact), and whether any of them is not on the list.
2. «Perpindahan · n permintaan» has no such key or read today: is there an existing read that counts it, or does the row wait (a row with no read is not drawn; no new read in D2 without a ruling)?
3. What a card draws when its read fails: the error state of the page, or a block-level line (the plan's open item 5); the test `D2-U02` follows his answer.

## 7 · Acceptance criteria every design unit carries (owner, 17 Dec)

As in the D1 spec §7a (`claude/d1-spec`): (1) no unnecessary repetition; (2) review annotations out of production (a scan keyed to the rendered badge strings and review class names, not to bare tokens such as the dictionary's `…BARU_…` keys); (3) authorised functionality and navigation preserved (same destinations and counts as main); (4) a withheld-result explanation never compromises privacy (no card names a person or reason); (5) verified on desktop and mobile, with accessibility, in both languages.
