# D1, the design foundation: specification (DRAFT, short, for review)

**Status: DRAFT by Pete (17 Dec), docs only, no code. Not approved.** Placed by the coordinator after the guard unit and before D2 and S2b (S2a → L2 → guard unit → **D1** → D2 → S2b → S3a → S3b → S4). It needs Second Eye's input (kept short: §6 asks him four questions) and Sharon's review. Source of the design: `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md` (§1 to §4) and `docs/design/ux-elevate/blok/README.md` (the shared guarantees). **No migration, no words, no change to what any page says or shows, except where §5 names it.**

## 1 · Scope

D1 is F0 to F3 of the foundation:

| Step | What | Result |
|---|---|---|
| **F0** | **The tokens, listed once.** The existing tokens in `src/app/globals.css`, with their measured contrast, are written into the grammar as the one list. **No new token.** A static check keeps the primitives honest: a primitive's CSS uses tokens, never a raw colour, size or spacing | a docs table + `D1-T01` |
| **F1** | **The guarantee harness**: two layers, no new dependency (§3) | tests that every primitive and, later, every block must pass |
| **F2** | **Row-link primitive**: one component for a row that is a link (block 01's row, the Konfigurasi lists' row): whole row is the target, chevron at the row's right edge and hidden from assistive technology, at least 44 px, inset focus ring, plain text when there is no route | one component + its tests |
| **F3** | **Section primitive**: eyebrow label, optional letter badge, heading level fixed by position, so no section is the exception | one component + its tests |

## 2 · The guarantees D1 tests, once each

The twelve shared guarantees are in `blok/README.md`. D1 tests the ones that apply to a primitive; the rest are tested by the block that first needs them (D2 and later).

| Guarantee | Level | Test (proposed id) | **Red-first plant** (each must turn its own test red, failure message asserted) |
|---|---|---|---|
| 1 Words from keys only | unit | `D1-U01` static scan: a primitive's source has no string literal that reaches the screen | a literal sentence added to the primitive |
| 2 Wraps at 320, no horizontal overflow | browser (static page, at the unit's final) | `D1-B01` static page at 320 / 390 / 768 / 1280: document width equals the window | a fixed `min-width` on the row; a long unbroken word without wrapping |
| 3 Every interactive part ≥ 44 × 44 px | browser (static page, at the unit's final) | `D1-B02` measured box of each link and button on the page | the row's height set to 32 px; padding removed |
| 4 Focus ring always whole | browser (static page, at the unit's final) | `D1-B03` focus each interactive element; the ring box is not cut by any ancestor's overflow | `overflow: hidden` on the list; an outline offset outward in a clipping container |
| 5 Anchors land below the sticky header | browser (static page, at the unit's final) | `D1-B04` (section primitive): follow an in-page anchor at the four widths; the heading is fully below the header and holds focus | scroll offset set to 0; focus not moved |
| 6 Text ≥ 12 px, contrast ≥ 4.5 : 1 on its own fill | unit | `D1-U02` computed from the token values the primitive uses | a 11 px label; a text token on a fill that measures below 4.5 |
| 8 Forced colours and print | browser (static page, at the unit's final) | `D1-B05` render once with forced colours and once in print: row and chevron remain visible | a colour-only separator; a chevron drawn as a background image |
| 9 No tracking or fetch in a primitive | unit | `D1-U03` static: the primitive imports no analytics, no fetch, writes nothing | an analytics import added |
| 10 Reading order is the order a person reads | unit | `D1-U04` the rendered markup's order: the sentence, then any figure | the chevron placed before the text in source order |
| 11 Decorative marks hidden from assistive technology | unit | `D1-U05` every chevron and badge is `aria-hidden`; a group has one name | `aria-hidden` removed from the chevron |

Not in D1 (they belong to blocks): guarantee 7 (meaning never by colour alone; tested by H1-PILL-TEKS for pills, by D2 for the card), guarantee 12 (counts at 0, 1 and many; tested where a count key is drawn).

## 3 · The harness (F1), without a new dependency

Per the coordinator: use the existing browser runner; a new DOM test library only if truly better, and then Sharon first.

**Harness shape, as ruled by Sharon and accepted by the coordinator (17 Dec), replacing the earlier fixture-from-a-script idea:**

- **No DOM-library dependency.** If one is ever wanted for event or tree behaviour, it goes to Sharon first, with its name, version, maintainers and transitive tree.
- **Markup-level guarantees stay static** (`selftest`, the static runner): render the real component to markup in a child process, as the existing S1-F03 test does, and scan source with the TypeScript compiler API. `D1-U01..U05` use those. They run in every PR's CI.
- **The four layout guarantees run in the real browser** (the journeys' Chromium, the audit package's Playwright): whole focus ring, 44 px targets, wrapping at 320, anchor landing (`D1-B01`, `B02`, `B03`, `B04` are these four; `D1-B05`, forced colours and print, runs the same way). **There is no app route and no gallery in the product (Sharon's review of 8f7d6661b, S1, adopted):** a script renders the real components to markup in a child process, links the built CSS, and writes one static page; the audit package serves that page on **its own port**, so it works in the journeys, which start the audit world as a production build. Because there is nothing to refuse, the red-first refusal test is replaced by **two stronger checks**: (1) **no gallery file or route exists under `src/app`**; (2) **the production build's route manifest lists no gallery path**.
- **Browser plants (S2):** each browser guarantee has its plant; they run **once, in a plants mode, in the final pass**, and are counted in the floor.
- **When they run:** measured at **1280, 390 and 320**, at each unit's **final** together with the journeys, **not in every PR's CI**. The unit layer carries the per-PR load.

- **The row-link accepts only a root-relative path (S3):** not `//host`, not a full URL, not `javascript:`, and not a path built from free text; plants for each.
- **The no-tracking scan (S4)** (guarantee 9, `D1-U03`) lists what it refuses: `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, a dynamic network import, `new Image().src`, a remote `url()` in CSS, an external `src` or `href`, and storage writes; **one plant each**.
- **A workflow change (S5)**, if one is ever needed, is the owner's, with Sharon's review; the plan is that none is needed.
- **Failure messages name the primitive, the guarantee and the measured value** (for example «row-link: 32 px tall, needs 44»), so a plant is proved by its message, not its exit code.

## 4 · Floors

Every D1 test is added to the manifest and counted by the test-loss guard (the guard unit): a floor entry per layer, **and the floor names the browser layer separately (S6)**.

## 5 · Which pages adopt anything in D1

- **Exactly one page adopts, as D1's proof: the Konfigurasi menu lists take the row-link primitive** (the ragged chevrons, R5). Konfigurasi is S2a's page; D1 starts after S2a merges, so there is no clash. It is walked once by Z-UX.
- **No other page adopts anything.** Every other page waits for the unit that already touches it (S2b: Pimpinan, Dekan, Pendataan; S3a: Mengajar; S3b: learner and certificate pages; S4 sweeps the rest). The section primitive lands unused except on its own static page; its first pages are in S2b.
- **Sign-in, Studio and certificate pages are untouched.**

## 6 · For Second Eye (four questions; the rest he can leave)

1. Can the static page be built from the real components and the built CSS by a short script and served by the audit package on its own port, with no route in the app?
2. Can `blok.mjs` (the layout measurements) run inside the journeys' final pass with no workflow change?
3. Does the Konfigurasi list's row-link change touch anything S2a leaves half-done?
4. Is any of D1-U01..U05 already covered by a test he has (so we do not test a guarantee twice)?

**Second Eye's answers (17 Dec; he has read D1, not built or run it) and what each changes in this spec:**

1. **Static page: feasible.** The existing render test (S1-F03) already renders the real form-action component and fields to markup in a child process. Before building, check how the audit package serves its own pages beside the journeys' app. The built CSS file names carry a content hash, so the script reads the build manifest for the name and never hard-codes it.
2. **`blok.mjs` in the final pass: yes, with no workflow change** (note: `blok.mjs` does not exist on any branch yet; **D1 writes it**, in the audit package, as a new script, and the walk plan lists its needs), provided it lives in the audit package and the last step of `journey.mjs` imports or spawns it. He has read only its screenshots, not the script, so its browser and viewport needs are **unconfirmed**; the D1 build confirms them first.
3. **Konfigurasi menu change leaves nothing half-done.** S2a does not touch the Konfigurasi components (the menu navigation and the section-return component: zero lines). Only tests that read the menu markup need restating in D1.
4. **None of D1-U01..U05 is already covered.** Nearest are the S1-F03 render technique and the S1-L01/A2A locale scanners (neither says «no literal sentence in a primitive»). The chevron and aria checks of H1 (c4, c6) live on the unmerged H1 layout branch: **check them against U05 before building.** The guard unit adds a test floor: **D1 runs `npm run floor` when it adds U01..U05**, and D1 is built after the guard unit merges.

## 7a · Acceptance criteria every design unit carries (owner, 17 Dec 2026, Design Rules Version 1 approved)

The owner approved Design Rules Version 1 and set five implementation conditions. They are acceptance criteria for D1 and for every later design unit (D2, S2b, S3a, S3b, S4, and any unit that draws a block):

1. **Eliminate unnecessary repetition.** One state per screen instead of one card per figure; a sentence is not repeated where the page already says it. Evidence: the unit's before-and-after images and the count of repeated sentences on the walked pages.
2. **Design-review annotations stay out of production.** The «CATATAN» notes and the «BARU» marks exist only in review drawings. The scan is **case-sensitive and keyed to the markers, not the bare word**, and it matches the **rendered badge strings and the review class names** (the classes `catatan`, `nomor`, `catatan-kolom`, `catatan-peninjau`, `catatan-baris`, and the tag «Baru»), never a bare upper-case token: dictionary key names such as `hasil.delta.BARU_PEMETAAN` and `hasil.delta.BARU_PENGUASAAN` end up in the built JavaScript and must not fire it (Daisy, 17 Dec); the plant proves it with one rendered badge (red) and one such key name (green) («Baru» is ordinary copy, for example «Baru 1 dari 1 murid…»): the annotation component or class marker, the upper-case «CATATAN» and «BARU» badge strings, «Dijawab …» notes, review-page mock names, reader-pair labels, and any import from `docs/design`, in `src` AND in the built output; one plant each, listed in the manifest and counted by the floor.
3. **Existing authorised functionality and navigation are preserved.** Evidence: the journeys pass unchanged; every link and action a role had before the unit it still has, and none is added for a role that did not have it. Where a ruling removes text a journey asserts (for example a class count on a leader's page), that journey change is itself named in the unit and reviewed.
4. **Withheld-result explanations never compromise learner privacy.** The conservative rulings accepted by the owner apply: on a leader's class view, the Dekan's included, no class count appears in 4.1; subgroup figures are the phrase alone, and only the school's own total keeps its count; a withheld row prints no learner count; withheld rows read the phrase alone, with ONE neutral sentence for the withheld block (no class, learner, number or event, and no pointer to a named objective); small groups stay private (on a leader's class view, the Dekan's included, zero sittings and below-threshold look the same; the school-wide total and the sample sizes of results already shown stay, participant counts for withheld groups are suppressed); a learner's result is one aggregate sentence with at most one progress bar, never a row of boxes. Evidence: Sharon's Never lines, the before-and-after proof (a group with no evidence and the same group with one learner's evidence render byte-identically for a reader who is not an audience), and a sweep of every screen that draws the figure. Plus the Check P render test per cause (a figure withheld for «moved» and one withheld for «class» render byte-identically), and a test that a reason line is drawn only for a reader who is an audience of the figure.
5. **Verified at desktop and mobile, for accessibility, and in both languages.** Evidence: the browser layer at 1280, 390 and 320 at the unit's final, the accessibility guarantees (focus ring, 44 px, wrapping, anchors, forced colours and print), and the key check that every new word exists in Indonesian and English, with the English counts right at 0, 1 and many.

The unit's freeze review lists the five, each with its evidence, as a table; a unit with one unmet is not frozen.

## 7 · Evidence at the freeze

Sharon's conditions as for any unit; each plant red first with its message asserted; full CI; the one walked page (Konfigurasi lists at 320, 390, 1280 and print) by Z-UX; Daisy's wording check is empty by design (no word changes).

**Size (my estimate, in the cadence of H1 and K1): about 6 to 8 working days for D1** (F0 about 1; F1 about 3 to 4; F2 and F3 about 1 to 2 each; the walk and reviews included). The 8 to 10 days in the final recommendations covered F0 to F4; F4 is now D2.
