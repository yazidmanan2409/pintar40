# PINTAR information blocks

One page per block. Pete drafts «Looks like» and «Guarantees»; Daisy writes «Says», «Words» and «Reads aloud as»; Sharon's rules go under «Never»; Second Eye writes «Built from». Block names are for the team, never shown on a screen.

First five (they appear on almost every board): 01 Kartu keputusan · 02 Kotak dan Partisipasi · 03 Belum dapat disimpulkan · 04 Dasar dan batas · 05 Syarat lulus. Daisy adds one vocabulary page. Anything that implies new behaviour goes to Second Eye and is not drawn as settled.

Drawings: the concept boards in `../konsep/` show each block at 1280 and 390; each page lists where.

## Guarantees: design once, build once, verify once

Owner direction, 7 December: the grammar and one shared set of components come first after 4.1, before any 4.5 build. Each block is built once as a component. The component guarantees the behaviours below, and each guarantee has one test in the component. A page that uses the block does not re-verify them. The examples come from AR-D: the anchor at 320 was missed twice, and the focus ring was clipped by `.pin-list`.

Every block guarantees:
1. **Words from `hle.ts` keys only.** There are no string literals in the component. A string with no key is marked «baru (AR-G)» until it has one.
2. **Wraps at 320 with no horizontal overflow.** This is checked at 320, 390, 768 and 1280.
3. **Every interactive part is at least 44 × 44 px.**
4. **The focus ring is always whole.** It is visible with `:focus-visible` and never clipped by a card, list or scroll container: the ring is inset, or the container does not clip.
5. **Anchors land below the sticky header** at every width. The header height comes from the shell, and focus moves to the target heading.
6. **Text is at least 12 px.** Contrast is at least 4.5:1 on the block's own fills, using product tokens only.
7. **Meaning is never colour, shape or outline alone.** There is always a sentence, and it is what is read aloud.
8. **Visible in forced-colours and in print.**
9. **Nothing records what a reader opens.** The component sends no tracking.

Each block page lists only what its block adds.
