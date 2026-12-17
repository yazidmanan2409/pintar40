# PINTAR information blocks

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1: the block pages and their guarantees are the rationalisation foundation's first deliverable. APPROVED: the priority (owner, 7 Dec 06:30Z); the page structure and owners (Bob, 7 Dec 03:25Z); every guarantee names one verification level (owner direction, 7 Dec, in Pete's handover pack); colour roles: `--status-attention` means only «di bawah target», `--status-info` only for a reviewer's «Catatan», no new colour (APPROVED: Bob, 7 Dec 03:25Z, corrected 03:33Z). The guarantees themselves are a proposal; Sharon's confirmation of guarantee 9 is a review, not an approval. `blok-gambar.png` is rendered from `blok-gambar.html`; invented data only.

## Design Rules Version 1 (owner, 17 Dec 2026)

The owner approved Design Rules Version 1 (the five blocks, the vocabulary page and the twelve shared guarantees as they stand in this folder and in `../04-FINAL-RECOMMENDATIONS.md`), applied within 4.1; the units and their timing are set by the coordinator. The three live cases that were shown to the owner (actual results, no sittings, withheld results; today's product beside the grammar at 1280 and 390) are recorded on the branch `claude/design-final` at `10b9005d2`, file `docs/design/ux-elevate/blok/TIGA-KASUS.md` and its images; they are not part of this change.

**Privacy rulings accepted by the owner:** on a leader's class view, the Dekan's included, no class count is shown in 4.1; a subgroup figure (Kenaikan, Soal wajib, Capaian) is the phrase alone and only the school's own total keeps its count. The «nobody has sat» line appears only at whole-school level and in the educator's own class report.

**Refinements of the same day (owner, 17 Dec 2026):** (1) small groups stay private: on a leader's class view, the Dekan's included, zero sittings and below-threshold look the same; the authorised school-wide total and the sample sizes attached to results already shown (e.g. «90% · 10 murid») stay; participant counts for withheld groups are suppressed. (2) A withheld figure is explained by one neutral sentence for the whole block that points at no individual learner, no class and no named objective; withheld rows read the phrase alone. (3) A learner's result reads as an aggregate: «5 dari 6 soal dijawab tepat.» stays, the row of boxes is removed, and a single progress bar is the only visual allowed.

**Implementation conditions (acceptance criteria every design unit carries):**
1. eliminate unnecessary repetition;
2. keep design-review annotations (the «CATATAN» notes, the «BARU» marks) out of production;
3. preserve existing authorised functionality and navigation;
4. withheld-result explanations must never compromise learner privacy;
5. verify desktop, mobile, accessibility and both languages.

**Build notes from the three cases (for S2b):** the leader page's objectives list is not cut at eight rows, or ends with one closed line «dan N tujuan lain» counting objectives (a test at nine rows); a withheld row prints no learner count; the sentence for a reader outside a class is one response for another school's class, an out-of-scope class and a nonexistent class id.

One page per block. Pete drafts «Looks like» and «Guarantees»; Daisy writes «Says», «Words» and «Reads aloud as»; Sharon's rules go under «Never»; Second Eye writes «Built from». Block names are for the team, never shown on a screen.

First five (they appear on almost every board): 01 Kartu keputusan · 02 Kotak dan Partisipasi · 03 Belum dapat disimpulkan · 04 Dasar dan batas · 05 Syarat lulus. Daisy adds one vocabulary page. Anything that implies new behaviour goes to Second Eye and is not drawn as settled.

*OBSERVATION (7 December):* a line copied verbatim from a reviewer carries its source commit, because a later ruling can supersede it. Sharon's first «Never» lines (949b0d20) predated option A, and copying them as they stood copied text she had already replaced (8d7e472a). Before a block page is settled, each copied line is re-pulled from its source.

**Final recommendations (17 Dec):** [`../04-FINAL-RECOMMENDATIONS.md`](../04-FINAL-RECOMMENDATIONS.md) (language, ranked recommendations, adoption plan with sizes, owner decisions; captures in `../final/`). **Adoption plan (v1 draft, 17 Dec):** [ADOPTION-PLAN.md](ADOPTION-PLAN.md): block → shared component → order → the one test per guarantee, and the short list of what is still open.

Drawings: the concept boards in `../konsep/` show each block at 1280 and 390; each page lists where.

## Guarantees: design once, build once, verify once

Owner direction, 7 December: the grammar and one shared set of components come first after 4.1, before any 4.5 build. Each block is built once as a component. The component guarantees the behaviours below, and each guarantee has one test in the component. A page that uses the block does not re-verify them. The examples come from AR-D: the anchor at 320 was missed twice, and the focus ring was clipped by `.pin-list`.

Each guarantee names the one level where it is verified (owner, 7 December):
- `[unit]`: pure logic, for example words from `hle.ts`, or a row that renders as plain text when it has no route.
- `[component]`: a rendered component, for example the focus-ring rule, 44 px, role and accessible name.
- `[browser]`: layout that needs a real page, for example an anchor landing below the sticky header at 320, 390 and 1280, or no overflow at 320.

From 4.5, every new screen inherits these guarantees by default. The shared foundation is the first deliverable of the rationalisation work. Second Eye confirms each level when he writes «Built from», after AR-D and AR-D2.

Every block guarantees:
1. **Words from `hle.ts` keys only.** `[unit]` There are no string literals in the component. A string with no key is marked «baru (AR-G)» until it has one.
2. **Wraps at 320 with no horizontal overflow.** `[browser]` This is checked at 320, 390, 768 and 1280.
3. **Every interactive part is at least 44 × 44 px.** `[component]`
4. **The focus ring is always whole.** `[component + browser]` It is visible with `:focus-visible` and never clipped by a card, list or scroll container: the ring is inset, or the container does not clip.
5. **Anchors land below the sticky header** `[browser]` at every width. The header height comes from the shell, and focus moves to the target heading. The ring shows only on keyboard arrival (`:focus-visible`), never after a mouse click or tap. This is where the AR-H greeting-heading ring gets fixed, once.
6. **Text is at least 12 px.** `[component]` Contrast is at least 4.5:1 on the block's own fills, using product tokens only.
7. **Meaning is never colour, shape or outline alone.** `[component]` There is always a sentence, and it is what is read aloud.
8. **Visible in forced-colours and in print.** `[browser]`
9. **The component sends no tracking or analytics of its own.** `[unit]` Anything that is recorded belongs to the page's route, not to a block. Opening one learner's record is recorded on purpose (audit log), and the static «tercatat» sentence is the only place a block says so. The test asserts that the component imports no analytics or fetch and writes nothing. When AR-G builds, the «tercatat» sentence stays tied to the audit test (`management_learner_detail` → `audit_write 'learner_detail.opened'`). *(Wording by Daisy; confirmed by Sharon.)*
10. **Reading order is the order a person reads the block.** `[component]` The sentence comes first. A figure is read with its unit, then its label («73 persen. Tes A, versi 2, selesai 3 Agu – 12 Nov 2026»). A line that belongs to a row is the next thing read after that row; it is never a tooltip and never announced as an alert. Only a real failure is announced as an alert. *(Daisy)*
11. **Decorative marks are hidden from assistive technology** `[component]` and never repeat the sentence: the chevron, dots, bars and threshold marks. A group of dots or a bar has one name, the summary sentence, not one announcement per dot. *(Daisy)*

12. **Counts read right at 0, 1 and many in English** `[unit]` *(Daisy, 17 Dec; PROPOSAL)*. The number follows its label («Students: 3», «Handed in: 26 of 28»), so no sentence has a singular branch; Indonesian has no plural and keeps its form. The test fills each count key at 0, 1 and many (real counts, not one example).

Each block page lists only what its block adds.

**Images (17 Dec):** the rendered PNG sheets and `blok-gambar.png` are not on main (9 MB of images, no product use). They are kept on branch `claude/hopeful-turing-43hvpr` at `d7a9366e`; the HTML files here draw the same boards and do not need them. Names of the form `PINTAR-0n-….png` below, and `blok-gambar.png` on the block pages, refer to those kept images. The 17 Dec captures of the running product (`final/`) are on branch `claude/design-final` at `c9c2fcc2`.
