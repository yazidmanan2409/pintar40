# D1 early look @ 84c329053ae261fa6183da5631104174a453e419 (PR #116, NOT frozen; early findings, not a verdict)

Remote head ar79/d1-fondasi at start and end of the walk: 84c32905 (d1w-head files / BACA.txt of each run). The base side was built from 05773d26 (D1's merge base); the gate marked the base runs STALE only because main has since moved to eff773d5 with changes that do not touch the Konfigurasi page or shared UI (git diff names no konfigurasi, globals or components file), so the base data is used as data for comparison only.

## blok.mjs (audit/blok.mjs, built from this sha; first run was discarded: the stack was down and the build stale)
- blok: 24 check(s), 0 red. Plants mode: 5 of 5 red as expected, each with its message.

## Konfigurasi menu index, four personas, ID and EN, 1280/390/320 (walker part d1k)
- Same destinations, labels and rows as the base: row counts 14/7/14/15, same links and same page text, ID and EN, all widths (comparison in the run files). Rows are 44 px; no horizontal scroll; no review annotations (0).
- **FINDING D1-K1 (blocks D1's one adopting claim): the chevron is NOT at the row's right edge.** Distance from the chevron to the row's right edge is 360 to 437 px at 1280 (24 to 90 px at 320) and differs per row by the text length: the same ragged chevrons as the base (identical numbers). Screenshots: shots/d1-head-1280-smp.admin.png vs shots/base-1280-smp.admin.png. Likely cause (code reading, hypothesis until fixed): the row is `display:flex; justify-content:space-between` with THREE flex children (the text, the chevron, and the empty TandaTautan span, a flex item of zero width), so space-between puts the chevron in the middle slot. blok.mjs does not see it: its gallery page has no TandaTautan and its D1-B05 only checks that the chevron is drawn, not where.
