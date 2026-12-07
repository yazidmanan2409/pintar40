# Kartu keputusan

*One page per block. Lines: Says (Daisy) · Looks like (Pete) · Words (Daisy) · Reads aloud as (Daisy) · Never (Sharon) · Built from (Second Eye). Draft, 7 December 2026.*

## Says, Words, Reads aloud as
*(Daisy, BLOK-DAISY.md 93dd709e on lane-daisy, copied verbatim)*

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
- **Drawn on:** concepts 02, 03, 04, 05, 06, 07.

## Never
*(Sharon)*

## Built from
*(Second Eye: the existing reads and keys this block draws on; «belum ada» where it needs new behaviour)*
