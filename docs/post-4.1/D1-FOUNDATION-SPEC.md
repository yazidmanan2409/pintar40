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
| 2 Wraps at 320, no horizontal overflow | browser | `D1-B01` fixture at 320 / 390 / 768 / 1280: document width equals the window | a fixed `min-width` on the row; a long unbroken word without wrapping |
| 3 Every interactive part ≥ 44 × 44 px | browser | `D1-B02` measured box of each link and button in the fixture | the row's height set to 32 px; padding removed |
| 4 Focus ring always whole | browser | `D1-B03` focus each interactive element; the ring box is not cut by any ancestor's overflow | `overflow: hidden` on the list; an outline offset outward in a clipping container |
| 5 Anchors land below the sticky header | browser | `D1-B04` (section primitive): follow an in-page anchor at the four widths; the heading is fully below the header and holds focus | scroll offset set to 0; focus not moved |
| 6 Text ≥ 12 px, contrast ≥ 4.5 : 1 on its own fill | unit | `D1-U02` computed from the token values the primitive uses | a 11 px label; a text token on a fill that measures below 4.5 |
| 8 Forced colours and print | browser | `D1-B05` render once with forced colours and once in print: row and chevron remain visible | a colour-only separator; a chevron drawn as a background image |
| 9 No tracking or fetch in a primitive | unit | `D1-U03` static: the primitive imports no analytics, no fetch, writes nothing | an analytics import added |
| 10 Reading order is the order a person reads | unit | `D1-U04` the rendered markup's order: the sentence, then any figure | the chevron placed before the text in source order |
| 11 Decorative marks hidden from assistive technology | unit | `D1-U05` every chevron and badge is `aria-hidden`; a group has one name | `aria-hidden` removed from the chevron |

Not in D1 (they belong to blocks): guarantee 7 (meaning never by colour alone; tested by H1-PILL-TEKS for pills, by D2 for the card), guarantee 12 (counts at 0, 1 and many; tested where a count key is drawn).

## 3 · The harness (F1), without a new dependency

Per the coordinator: use the existing browser runner; a new DOM test library only if truly better, and then Sharon first.

- **Unit layer** (`selftest`, the static runner): source scans and rendered markup. The repository already renders React to static markup server-side and already uses the TypeScript compiler API for source scans; `D1-U01..U05` use those.
- **Browser layer**: the audit package (`audit/`, Playwright, already in CI's journeys job A) gains one module, `blok.mjs`, called from the existing `crawl.mjs`. It loads a **fixture page** (the primitives rendered with synthetic text, built by a script from the real components and the real built CSS) and runs `D1-B01..B05`. **This adds no workflow step** (the crawl already runs); if Second Eye finds that it cannot be called from the crawl without one, it becomes the **one workflow change** and goes to the owner on its own. The fixture is test code, not a product route.
- **Failure messages name the primitive, the guarantee and the measured value** (for example «row-link: 32 px tall, needs 44»), so a plant is proved by its message, not its exit code.

## 4 · Floors

Every D1 test is added to the manifest and counted by the test-loss guard (the guard unit): a floor entry per layer.

## 5 · Which pages adopt anything in D1

- **Exactly one page adopts, as D1's proof: the Konfigurasi menu lists take the row-link primitive** (the ragged chevrons, R5). Konfigurasi is S2a's page; D1 starts after S2a merges, so there is no clash. It is walked once by Z-UX.
- **No other page adopts anything.** Every other page waits for the unit that already touches it (S2b: Pimpinan, Dekan, Pendataan; S3a: Mengajar; S3b: learner and certificate pages; S4 sweeps the rest). The section primitive lands unused except in its own fixture; its first pages are in S2b.
- **Sign-in, Studio and certificate pages are untouched.**

## 6 · For Second Eye (four questions; the rest he can leave)

1. Can the fixture be built from the real components with a short script (server render + the built CSS), or does it need a route?
2. Can `blok.mjs` be called from `crawl.mjs` with no workflow change?
3. Does the Konfigurasi list's row-link change touch anything S2a leaves half-done?
4. Is any of D1-U01..U05 already covered by a test he has (so we do not test a guarantee twice)?

## 7 · Evidence at the freeze

Sharon's conditions as for any unit; each plant red first with its message asserted; full CI; the one walked page (Konfigurasi lists at 320, 390, 1280 and print) by Z-UX; Daisy's wording check is empty by design (no word changes).

**Size (my estimate, in the cadence of H1 and K1): about 6 to 8 working days for D1** (F0 about 1; F1 about 3 to 4; F2 and F3 about 1 to 2 each; the walk and reviews included). The 8 to 10 days in the final recommendations covered F0 to F4; F4 is now D2.
