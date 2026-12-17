# Kartu keputusan

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1 (rationalisation foundation). What is APPROVED is listed in `README.md`; everything else on this page is a proposal.

*One page per block. Lines: Says (Daisy) · Looks like (Pete) · Words (Daisy) · Reads aloud as (Daisy) · Never (Sharon) · Built from (Second Eye). Draft, 7 December 2026.*

*Seen 17 Dec (final review, `04-FINAL-RECOMMENDATIONS.md`):* «Tidak ada yang menunggu keputusan Anda.» is drawn as the plain empty line, only after a read that succeeded: as specified. The admin's rows are still `config.menunggu.*` under «Yang menunggu» (R8).

## Says, Words, Reads aloud as
*(Daisy, BLOK-DAISY.md c1cc2d4b on lane-daisy, copied verbatim)*

**Says:** «This is for you to do or decide, and why.» One action, its basis, and who decides.

| Name on screen | Meaning | When drawn | Key / source |
|---|---|---|---|
| **Menunggu Anda** | A responsibility already waiting on this person | First. Always when anything waits; the one empty line only after a successful empty read | `menunggu.judul`; rows `menunggu.guru.lepas`, `.lanjut`, `menunggu.pimpinan.keputusan`, `.ulang`, `menunggu.koreksi`, `menunggu.integritas`; empty `menunggu.kosong` |
| **Layak dikerjakan lebih dulu** | A suggestion the person may decline | Only when there is one; never an empty card | `mengajar.layak.eyebrow` (EN «Worth doing first») and the existing `mengajar.layak.*` |
| **Langkah berikutnya** | The next step of a governed path | On a package head or admin path | `studio.state.explain.ACTION_REQUIRED` «Langkah berikutnya, «{langkah}», menunggu Anda.» |

- **Words:** the name is chosen by meaning, never by role («Giliran Anda» is retired as a name). A waiting decision comes before any suggestion. «PINTAR mengusulkan, manusia memutuskan.» is drawn only under real proposals, never under «Menunggu Anda» rows.
- **«usulan, belum ada»:** a suggestion derived from evidence (e.g. «membaca lagi») and a «Lewati» action are new behaviour. Not drawn as settled.
- **Reads aloud as:**
  - The block is one landmark region named by its heading («Menunggu Anda»).
  - Each row is **one link**; its accessible name is the row's own sentence. The chevron is CSS and not announced.
  - Row height ≥44 px, visible focus ring, whole row the target. A row the reader cannot open is plain text, not styled as a link.
  - The empty line is plain text, not a live region.
  - Focus order: the rows, then the suggestion's primary action; a dismiss action is never the first stop.

## Looks like
*(Pete. Drawing: `blok-gambar.png`, this block at 1280 and 390.)*

- **Three kinds, one family of shape.** «Menunggu Anda»: white card, hairline border (`--line`), 14px radius; label in caps 12px; each row is the whole sentence as a link in `--pintar-primary`, underlined, with a quiet chevron at the right (decorative, `aria-hidden`), row height at least 44px across its whole width, hairline between rows, a visible 3px ink focus ring; a row the reader cannot open is plain ink text, not styled as a link. «Layak dikerjakan lebih dulu» and «Langkah berikutnya»: solid primary card, the same 14px radius as the white card, white text (7.39:1), label in caps 12px in a pale teal on primary on primary (5.24:1), basis text a light tint on primary on primary (6.01:1), a title of at most two lines at 17px/800, one basis paragraph at 13px, one white button at least 44px high.
- **Place.** Desktop 1280: right column, top, «Menunggu Anda» above the teal card, 12px apart; the teal card is drawn only when there is a suggestion or a next step. Phone 390: directly under the headline, full width, same order.
- **Empty.** «Menunggu Anda» after a successful empty read: one plain line at body size, no card, no border.
- **Every role, the admin included** (Bob): the admin's «Aktivasi akun · n menunggu» and «Perpindahan · n permintaan» are «Menunggu Anda» rows above the next-step card.
  - *Open, found 17 Dec when reading the code:* on main the admin's waiting rows are not this block's keys. They are `config.menunggu.*` fragments (count first, e.g. «orang menunggu akun di Aktivasi», «pendataan menunggu persetujuan Anda di Pendataan», «murid belum punya kelas…», «paket menunggu tindakan atau tinjauan Anda di Studio») under the label «Yang menunggu»; «Perpindahan · n permintaan» has no such key. **Settled by Daisy (17 Dec, v1.1): new block-style keys** (`menunggu.admin.aktivasi`, `.pendataan`, `.tanpa_kelas`, `.studio`, `.perpindahan`), retiring the `config.menunggu.*` fragments; the leader's count line becomes the one key `menunggu.pimpinan.keputusan`.
- **Drawn on:** concepts 02, 03, 04, 05, 06, 07.

## Guarantees
*(Pete, owner direction 7 December: built and verified once in the component, never re-checked page by page. Shared guarantees in README apply too. Each line names its level: `[unit]`, `[component]` or `[browser]`. Design only; nothing is built in 4.1.)*

- **Row = one link, one target.** `[component]` The whole row is the link, at least 44 px tall at every width. The count and the place sit in the link text. The chevron is decoration, hidden from screen readers.
- **No route, no link.** `[unit]` A row whose count has no page serving it renders as plain text, not a link (Sharon, Never 2).
- **Anchor landing.** `[browser]` A row that points to a section on the same page lands with the section heading fully below the sticky header, at 320, 390, 768 and 1280, and focus moves to that heading. The header height comes from the shell, not from each page. (AR-D: the anchor at 320 was missed twice.)
- **Focus ring always whole.** `[component + browser]` Inside a card, list or scroll container, the ring is drawn inset or the container does not clip it. (AR-D: the ring was clipped by `.pin-list`.)
- **Order and empty state.** `[unit]` «Menunggu Anda» comes before any suggestion card. The empty line «Tidak ada yang menunggu…» renders only after a read that succeeded. A failed read renders the error state.
- **One card name per meaning.** `[unit]` The card's label comes from one of three values («Menunggu Anda», «Layak dikerjakan lebih dulu», «Langkah berikutnya»). A page cannot pass in its own label.

## Never
*(Sharon, BLOCKS-NEVER-LINES.md 949b0d20, copied verbatim; her v1 record cb47a94c says these lines stand as written, read 17 Dec)*

Daisy's nevers confirmed: a waiting decision before any suggestion; «PINTAR mengusulkan, manusia memutuskan» never under «Menunggu Anda» rows; the empty line only after a successful empty read.
Never:
1. **A name, reason, kind of case or id** in a row's sentence or its link: a row is a count and a place (D-4). The link is a fixed path or anchor: no learner, session, school or person in the path or query.
2. **A count larger than what the reader may act on**, or a row that links to a page which lists none of what it counts (AR-D routing, e2ae9b98). A row with no serving page is text.
3. **«Nothing waits» over a failed read**, and never the empty line on a surface that has other waiting things of its own.
4. **A suggestion drawn from one learner's result** by name; an evidence-derived suggestion states counts and the topic only, on the section-E gate (c7acb6e1).
5. **A stored dismissal** («Lewati»): none in the first release; stored only on the owner's decision, per teacher, no reason, never a metric (c7acb6e1).
6. **A record of what a reviewer opens** («sudah Anda buka»): not wanted; needs my ruling and the owner's.
7. **The same block on a leader's page drawing the teacher's kinds** (held sitting, continue request) in its headline: the headline sums exactly the kinds the block draws (R-1).

## Built from
*(Second Eye: the existing reads and keys this block draws on; «belum ada» where it needs new behaviour. Open: comes after AR-D merges and AR-D2 is built.)*
