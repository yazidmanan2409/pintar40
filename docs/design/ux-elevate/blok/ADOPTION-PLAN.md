# Adoption plan: from block page to shared component (v1 draft)

> **Standing (17 Dec 2026):** PROPOSAL for after formal 4.1 closure. The priority is APPROVED (owner, 7 Dec 06:30Z, reaffirmed 16 Dec): the rationalisation foundation, beginning with the shared components, is the first development work after 4.1. **Nothing here changes the product in 4.1.** The order and the tests below are recommendations for Second Eye and Bob to confirm. Written by Pete; «Built from» stays with Second Eye.

**Principle (owner, 7 Dec):** design once, build once, verify once, reuse everywhere. Each block becomes one component. The component carries the guarantees; each guarantee has **one** test, at one level; a page that uses the block does not re-verify them. From 4.5, every new screen inherits them by default.

## 1 · Block → component → order

Reuse is counted from the concept boards («Drawn on»). The existing code was read on main `f66752ac`; where no shared component was found by name it says so, and Second Eye names the existing screens in «Built from» after S2a freezes.

| Order | Block | Today (read on main) | Becomes | Why this place |
|---|---|---|---|---|
| 1 | **Kartu keputusan** (`01`) | `src/components/menunggu/MenungguAnda.tsx` already draws «Menunggu Anda» as one block (AR-D, C-4) on /konfigurasi, /pimpinan and the Studio integrity page; the pill is defined once (`.pin-pill`, tested by H1-PIL and H1-PILL-TEKS) | The one decision-card component with its three named kinds and one label list; «Menunggu Anda» is the first kind and already exists | Cheapest first step: extend what is built; six boards; it fixes the order rule (a waiting decision before a suggestion) once |
| 2 | **Dasar dan batas** (`04`) | No shared component found | A basis line (what the figure rests on and where it stops), drawn from one source of words | Drawn on **every** concept: the highest reuse, and the block most tied to the product's honesty |
| 3 | **Kotak dan Partisipasi** (`02`) | No shared component found; the question dots are hidden from the reader and the position said once (H1-L87) | One count-as-marks component (square for how many, dot for who took part) | Five boards; it carries the «how many, never which» rule |
| 4 | **Belum dapat disimpulkan** (`03`) | No shared component found | The one «cannot be concluded yet» state, with one phrase per state | Four boards; waits for one wording decision (§3, item 1) |
| 5 | **Syarat lulus** (`05`) | No shared component found | The two pass conditions, drawn the same wherever a result is explained | Two boards; smallest reuse, last |

## 2 · The guarantees and their single tests

The eleven shared guarantees are in `README.md`; each block page lists only what its block adds. Each is verified **once, at one level, in the component**. The proposed home of each test, and what already exists, is below. Test ids are **to be named by Second Eye**; none is built in 4.1.

| Shared guarantee (`README.md`) | Level | The one test | Exists today |
|---|---|---|---|
| 1 Words from `hle.ts` keys only | unit | a source scan: no string literal in the component | the lookup and filling checks of W1 (the helper that fills every sentence) |
| 2 Wraps at 320, no horizontal overflow | browser | one browser check at 320, 390, 768, 1280 | none per component |
| 3 Every interactive part ≥ 44 × 44 px | component | one rendered-size check | none per component |
| 4 Focus ring always whole | component + browser | the ring is inset or the container does not clip | none per component |
| 5 Anchors land below the sticky header | browser | one landing check at the four widths, focus on the heading | none per component |
| 6 Text ≥ 12 px; contrast ≥ 4.5:1 on the block's own fills | component | token contrast check | the link-teal ratio check of H1-L01 |
| 7 Meaning is never colour, shape or outline alone | component | every drawn mark carries text | **H1-PILL-TEKS** (pills) |
| 8 Forced colours and print | browser | one forced-colours and one print render | none |
| 9 No tracking or fetch in the component | unit | the component imports no analytics or fetch | none |
| 10 Reading order is the order a person reads | component | the accessible tree is in sentence order | H1-L87 (position said once) |
| 11 Decorative marks hidden from assistive technology | component | dots, bars, chevrons are `aria-hidden`; one name per group | H1-L87 (dots) |

Block-specific guarantees stay on each block page (for example «No route, no link» for the decision card; one test each). **Second Eye confirms each level** when he writes «Built from».

## 3 · How a screen adopts a block

1. The component lands as its own reviewed unit, with its guarantee tests red first, and no screen changes.
2. Screens adopt it route by route, as the final S-style unit of the foundation, each with a before and after of the screen at 320, 390 and 1280 and its single wording check (Daisy). A screen's own checks of what the component guarantees are deleted **in the same change**, not left (one test per guarantee).
3. A page that wants a seventh block, or a variant of one, goes through the three-condition rule of the grammar (one meaning, more than one board, a disclosure rule) first.

## 4 · What is still open (for Bob to bring to the owner where marked)

1. **Owner:** one phrase for a class that cannot yet be read: «Belum dapat dibaca» (leader grid) or today's «Belum cukup bukti…» (class report). *(Through AR-G; blocks the wording of block `03`.)*
2. **Owner, then Sharon:** whether leaders should tell «nobody has sat» apart from «too few». Today it is one state.
3. **Owner (placement):** the evidence-derived suggestion and the «Lewati» action are new behaviour, a 4.5 candidate (Bob). Confirm they stay out of the foundation.
4. **Owner (approval):** whether this grammar, once Daisy, Sharon and Second Eye have filled their columns, is approved as v1 and becomes the foundation's brief at formal closure, or stays a proposal until the foundation starts.
5. **Second Eye (not the owner):** whether «Sertifikat terbit» may appear on the leader page; whether «Saran dari Uji Penguasaan» shows on a passed result; what a page draws when its read fails. These waited for AR-D and AR-D2; both are built and closed, so they can be answered now or with «Built from» after S2a.
6. **Daisy, AR-G:** a child-level explanation of «soal penting»; the headline sentences of concepts 04 and 06 have no product key yet.
7. **Bob:** the 9.2 MB of concept images: kept on the branch or shipped (a repository-weight question; the html boards work without them).

## Acceptance criteria every design unit carries (owner, 17 Dec 2026)

Design Rules Version 1 is approved. Each design unit (D1, D2, S2b, S3a, S3b, S4 and any unit that draws a block) is accepted only when all five hold, each with its evidence listed in the unit's freeze review: (1) unnecessary repetition eliminated; (2) design-review annotations («CATATAN», «BARU») absent from production, by a scan with a plant; (3) existing authorised functionality and navigation preserved, with the journeys unchanged; (4) withheld-result explanations never compromise learner privacy (no class count on a leader's class view; subgroup figures are the phrase alone; withheld rows read the phrase alone and the withheld block carries one neutral sentence (Daisy, lane-daisy @ f7c9a378), pointing at no learner, class or named objective; a learner's result is one aggregate sentence with at most one progress bar, never a row of boxes; byte-identical renders for a reader who is not an audience); (5) verified at desktop and mobile, for accessibility and in both languages. The D1 spec carries the same list as its section 7a.
