# D2 (decision card «Menunggu Anda») · Z-UX walk plan, DRAFT, 17 Dec night

From Second Eye's note (D2 PR #120 @ 4224b832, branch ar79/d2-kartu, not frozen) and the code diff against main 18cdd644 (src: experience.css, konfigurasi/page.tsx, pimpinan/page.tsx, MenungguAnda.tsx, hle.ts, menunggu.ts). Baseline = «main at D2's base» (18cdd644 today; sha fixed at freeze). Remote head stated at start and end.

## What I walk (walker part `d2k`: same capture on base and on the D2 head, then compared; ID and EN; 1280/390/320)

| # | Page and reader | Rule / what must hold |
|---|---|---|
| 1 | `/konfigurasi` as school administrator, platform administrator, Studio administrator | card «Menunggu Anda»: rows pendataan, akun (+ the D-195 reason lines under it), tanpa kelas, studio, kesempatan; **each row a row-link** (whole row, chevron at the right edge at the SAME distance on every row, ≥ 44 px, ring inside the row); **same counts and destinations as base**; the key-correction notice lines unchanged below; **nothing drawn when nothing waits** (no empty card, no «nothing waits» line on this surface: `kosong={false}`); EN rows read «…: n» |
| 2 | `/pimpinan` as Dean and HoD | the ONE count line (EN «Management decisions waiting for you: n») and the card with the same rows and destinations; the card's own heading left out (section named for a screen reader); `pimpinan.menunggu.satu/banyak` words gone from the page |
| 3 | `/mengajar`, `/mengajar/[kelas]` (educator), Studio home and `/studio/integritas` | the same card; rows now row-links (hairline border and underlined sentence kept); a row with no route is plain text with no chevron and no link look; the empty line said once, only where a reading arrived and held nothing |
| 4 | Print of `/konfigurasi` as administrator | the card is `.pin-noprint` and no longer prints; I report whether that loses anything the administrator needs on paper (the counts are a to-do list, not content to keep; I expect no loss) |
| 5 | All pages | no annotation marker (class «catatan*», `.tag` «Baru», review attributes); no horizontal scroll at 320; forced colours: chevron drawn; screen-reader reading: sentence is the name, chevron hidden, the section named once |
| 6 | Words | the English rows put the number after its label (agreement-free, no plural branch): I read every changed key at 0 / 1 / many in the rendered page (keys `menunggu.admin.aktivasi|pendataan|tanpa_kelas|studio`, `menunggu.pimpinan.keputusan`); the removed `config.menunggu.*` and `pimpinan.menunggu.*` keys appear nowhere |
| 7 | Privacy | a row carries a count and never a name, reason, id, oldest wait or school (the reading holds none): I scan every row text and every `data-` attribute |
| 8 | Unrelated pages | by diff: only the six src files above; no other page may change (CSS rules in experience.css changed: check what else uses them) |

## Also (reads, not walks)
C1 gallery carries a card so `blok.mjs` measures its rows: run it on the D2 build (checks and plants, messages read). C2 no new dependency; no workflow change.

## Order
Early look now on 4224b832 (this note and the capture); full walk at the freeze head; one verdict «D2-rN @ sha» pushed before I message, to Second Eye, Sharon, Pete, Daisy, and Bob (PASS or blockers); limited re-check after the docs-only merge.

## Open points for Second Eye / Daisy
1. Which readers have each kind waiting in my world? I capture whatever the base world holds (smp.admin, pintar.admin1, w14.admin, smp.kepala, smp.wakasek, smp.guru8a, w14.guru); if a kind is missing I add a small fixture.
2. EN wording of the «tanpa kelas» row: «Students without a class, to place under Pindah kelas: n» (Daisy): confirmed as final?
