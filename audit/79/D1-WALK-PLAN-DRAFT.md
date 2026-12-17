# D1 (design foundation) · Z-UX walk plan, DRAFT

Prepared 17 Dec from `docs/post-4.1/D1-FOUNDATION-SPEC.md` at claude/d1-spec 508790b6 (section 6 includes Second Eye's answers) and the Design Rules Version 1 conditions (docs/design/ux-elevate/blok/README.md). Nothing here is walked yet: D1 is built after the guard unit merges. I walk the unit's final, not its commits.

## 0 · `blok.mjs`: it does not exist (answer to Bob)

I searched every remote branch (main, claude/d1-spec, claude/audit-79-world and the rest, by file name): **no `blok.mjs` exists anywhere**, and none was ever on my branch. The only blok files are screenshots of my AR-D walks and the concept board HTML. So Second Eye's «lives on your branch» is a misunderstanding; D1 has to write it. What it needs, from the audit package's own conventions (the journeys' Chromium, the package's Playwright):
- **Browser:** one Chromium, headless, from the existing Playwright (no new dependency).
- **Viewports:** 1280×800, 390×844, 320×640, and 768×1024 for the wrapping guarantee (D1-B01 names four widths). Device scale 1.
- **Media modes:** forced colours via `emulateMedia({ forcedColors: "active" })`; print via `emulateMedia({ media: "print" })` (and a PDF render once as a cross-check).
- **No world, no database, no sign-in, no app:** it opens a static page served on its own port; it needs only the built CSS (file name read from the build manifest, never hard-coded) and the page the render script writes. It therefore does **not** use `lib.mjs` `jalan()` (which needs the world) and can run in `journey.mjs`' final pass.
- **Output:** one row per guarantee and element in the package's jsonl form, failure text naming «primitive, guarantee, measured value».
My own measuring script for this kind of check is `audit/perjalanan/ar-h1-ukur.mjs` (world based); it is a model for the row format, not a base to reuse.

## 1 · What the static gallery page must show (before I walk anything)

The page is one file, not a product route. I need to see, at each width:
1. Row-link with a route; a row without a route (plain text, no chevron, no link role); a row with a very long unbroken word; a row wrapping to three lines at 320; first, middle and last row of one list; two lists in sequence.
2. Section primitive: eyebrow only; eyebrow plus letter badge; heading level fixed by position (an h2 section and an h3 section); a long heading wrapping at 320; sticky header present so anchor landing is real.
3. Chevron and badge `aria-hidden`; one accessible name for a group.
4. In-page anchor links to each section; keyboard-focusable elements for the focus-ring check.

## 2 · Checks (each reported per width 1280 / 390 / 320, ID and EN where the page carries words)

| # | Check | How |
|---|---|---|
| A1 | No horizontal scroll at 320, 390, 768, 1280 (document width = window) | measure in `blok.mjs` and re-measure myself |
| A2 | Every link and button box ≥ 44×44 | measured boxes of every interactive element |
| A3 | Focus ring whole: tab through every element, ring box not cut by any ancestor | per element, a screenshot of the ring on the first, a long and the last row |
| A4 | Anchors land below the sticky header at all four widths; heading holds focus; ring shows on keyboard arrival only | follow each in-page link by keyboard and by pointer |
| A5 | Forced colours: row boundary and chevron remain visible | forced-colours screenshot |
| A6 | Print: row and chevron remain, no clipped text | print emulation and PDF |
| A7 | Reading order and names: accessibility tree reads sentence first, chevron absent, group named once | a11y snapshot |
| A8 | Text ≥ 12 px and contrast ≥ 4.5 on the tokens used | computed values vs spec's token list |
| A9 | Zoom 200% and 400% text at 320 (reflow): no loss, no horizontal scroll | page zoom |

## 3 · The one adopting page (Konfigurasi menu lists)

Walk with the built app, world loaded, as pintar.admin1, w14.admin and w16a.admin (the three audiences of the menu), 1280 / 390 / 320, ID and EN, plus print:
- B1 **Same destinations as main:** every menu row leads to the same address and label on main (list captured on the frozen S2a/L2 base vs D1 final), so nothing authorised is lost or added; rows a person may not open stay absent as on main.
- B2 Whole row is the target (click the far right edge of the row, tap at 390); chevron at the right edge on every row, **aligned** (the ragged-chevron finding R5 is the thing D1 claims to fix: measure the chevron x at every row, all equal).
- B3 Row height ≥ 44 on every row; focus ring inset and whole; tab order follows reading order; Enter and Space behaviour as for a link.
- B4 Words: no word changes (Daisy's check is empty by design); I compare ID and EN page text before vs after, line by line: **zero differences**.
- B5 Row-link accepts only a root-relative path: I cannot feed it from the page, so I read the plant list (below) and check each plant's message; I try the three malformed forms on the gallery if the page offers them.
- B6 No annotation marks in production («CATATAN», «BARU», data-design-review attributes and similar) on any page I open; I scan the whole Konfigurasi set and the gallery source.
- B7 Language: switching language keeps the same page and rows; no stored language (Option 1).
- B8 No other page changed: capture the five unrelated pages (Mengajar, Studio package, a learner home, Pimpinan, sign-in) before and after; markup and screenshots equal.

## 4 · Evidence that is not a walk, but I verify it (read, not trust)

- C1 `src/app` has no gallery file or route; the production build's route manifest lists no gallery path (the two stronger checks replacing the refusal test).
- C2 The plants: each D1-U/B plant is red first with the message asserted («row-link: 32 px tall, needs 44» style); I run the plants mode once on the final and quote each conclusion from the API for CI, never "green" before it concludes.
- C3 Floors: `npm run floor` entries for U01..U05 and the **browser layer named separately** (S6).
- C4 The guard scan and no new dependency (package.json and lockfile diff empty of additions).

## 5 · Order and verdict

1. Read the spec/diff at the frozen sha; state remote head at start.
2. `blok.mjs` run (A1..A9) on the static page, ID/EN where words exist, 3 widths + 768.
3. Konfigurasi walk (B1..B8), three personas.
4. C1..C4 reads.
5. One verdict «D1-rN @ sha», remote head at start and end, pushed before I message; to Second Eye, Sharon, Pete, Daisy (words: nothing to review), and Bob for PASS or blockers.

## 6 · Questions I need answered before the freeze

1. Pete or Second Eye: what exactly do the design-review annotations look like in the concept files (class, attribute or text)? I scan for `CATATAN`, `BARU`, `data-design-review|data-review|data-annot` by default.
2. Second Eye: will the gallery page include a sticky header block (needed for A4) and a no-route row (needed for B5)? If not, A4 and the plain-text check cannot be walked.
3. Which port does the static page use, and does the journeys' final pass start it before `blok.mjs`?

## 7 · Answers received (Pete, 17 Dec; spec corrected at claude/d1-spec a31ea2426)

- `blok.mjs` does not exist; D1 writes it in the audit package (Pete's spec line corrected).
- Gallery list in section 1 is what the spec requires; a sticky header block and a no-route row are both in it, so A4 and the plain-text check can be walked. The row-link's three malformed forms are plants, not gallery rows, so B5 stays plant-read.
- Port: the audit package's own, number chosen by the D1 builder; the journeys' final pass starts it before `blok.mjs`.
- **Annotation markers are CSS classes:** `catatan` (45, each with a child `nomor`) inside `catatan-kolom`, plus `catatan-peninjau` and `catatan-baris`; and `class="tag"` with the text «Baru». My production scan (B6, and the S2b/D2 standing check) now flags any class starting «catatan» and any `.tag` reading «Baru», besides the earlier data-attribute and word defaults (walker ar-s1 part s2i updated).
