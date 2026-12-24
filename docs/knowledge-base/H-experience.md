# H · Design and human experience

**Owner: Daisy.** This page points to the authoritative records for words, screens, accessibility and the learner's and educator's experience. It is an index: the records it names govern, and this page rewrites none of them.

**Status (14 Dec 2026; updated by Pete from the plan of record; Daisy's items are marked TO VERIFY: Daisy, batched by Bob):**
- AR-C, AR-D, AR-D2 (7 Dec), AR-D3 (8 Dec) and every AR-E unit through E7b (14 Dec) are closed on staging. **Correction (22 Dec): the units are closed, the findings are not.** A reading of the code on 22 Dec finds 22 of the 25 findings listed to AR-E still in the product, in whole or in part (one of them since accepted as an exception); most are to be confirmed on screen. The units were counted, and nothing checked the listed findings against them. Main is `407c5eed`.
- AR-F/G/H is in planning, with no unit open. Its words work (the single words record G3a–c and G4, the S2a transfers-language correction, the six against seven AR-G word rules) is Daisy's and is not summarised here. TO VERIFY: Daisy.
- The H records are listed at their paths. The per-batch KATA files (ARC, ARD, ARD2, ARD3, ARE and the later records) live on `lane-daisy` until Bob copies the authoritative set to main; until then, read them there. TO VERIFY: Daisy (current list and head).
- **Labels on this and the other H pages:**
  - **APPROVED** (who, when): decided and in force;
  - **PROPOSAL**: written, not yet decided or built;
  - **OBSERVATION**: what was seen or measured, not a rule.

## 1 · Read first

1. **[A · Product](A-product.md), «The First Experience».** It's the test every H decision answers to: would a teacher, a parent or a ten-year-old understand this screen without being told?
2. **The binding word list:** `docs/coordination/ux/roadmap/TINJAUAN-AR79-PLAN.md` §2.
3. **This domain's own pages:**
   - [H-KOSAKATA](H-KOSAKATA.md): the current words in one place;
   - [H-PRINSIP](H-PRINSIP.md): the principles, with examples;
   - [H-PERIKSA](H-PERIKSA.md): the checklist and the review procedure.
4. **The forbidden-word rules and their reasons:**
   - the rules: `docs/coordination/ux/completion-4.1/kata-terlarang.json`;
   - the reasons: `docs/coordination/ux/completion-4.1/KATA-TERLARANG-CATATAN.md`.

## 2 · Authoritative records

| Topic | Record | Standing |
|---|---|---|
| Binding ID/EN word list: concept names, verdict pairs, words never shown in the UI | `docs/coordination/ux/roadmap/TINJAUAN-AR79-PLAN.md` §2 (also §6, §7) | **binding** |
| **The three outcomes:** «Belum lulus» (known, not met), «Belum dapat ditentukan» (cannot be decided yet), «Tidak dapat dihitung» (excluded). One outcome per text, never confused | `KATA-TERLARANG-CATATAN.md` §v3, enforced by `kata-terlarang.json` v3.2 | **binding** |
| Forbidden words, checked by CI (`selftest/kata-terlarang.json`, an exact copy) | `docs/coordination/ux/completion-4.1/kata-terlarang.json` (the source) and `KATA-TERLARANG-CATATAN.md` (the reason for each rule) | **binding**, v3.2. Change it in the source first, then copy |
| Shared phrases: «as of», «as issued», correction, «not concluded», refusals | `docs/coordination/ux/completion-4.1/KOSAKATA-RIWAYAT-DAN-PENOLAKAN.md` | **binding** |
| Register: «kamu» on SD learners' own screens, «Anda» elsewhere, one register per page | `docs/coordination/ux/completion-4.1/KEPUTUSAN-KAMU-SD.md` | **binding, decided; not yet built** (AR-G, L-158) |
| Recovery screens: one screen, one sentence, one next step | `docs/coordination/ux/completion-4.1/A3-KODE-PEMULIHAN.md` | **binding** |
| Words per batch, written before the code. Each records what was decided and why | `completion-4.1/ARA-KATA.md`, `ARB-KATA.md`, `ARC-KATA.md`, `ARD-KATA.md`, `ARD2-KATA.md`, `ARE-KATA.md`, `CI1B-KATA.md`; `roadmap/CI1-KATA.md`, `CI2-KATA.md`; D2R, Z-V2, C3W, A2 | **records**. The latest batch's record wins where they differ (e.g. ARC §1 corrects ARA's EN «Not passed» to «Not passed yet») |
| AR-D's screen acceptance: M1–M4, the findings and how the evidence was read | `completion-4.1/ARD-WALK-DAISY.md` (with its 7 Dec addendum) | **record**. APPROVED (Daisy, 7 Dec 06:55Z, on `ee51e051`, Z-UX walk `79e2c10e`) |
| Expected strings for the word check, one file per batch | `completion-4.1/alat/{arc,ard,ard2,are}-harapan.json` (later batches: TO VERIFY: Daisy), run with `alat/periksa-kata.py` | **current** |
| Design system: tokens v3, colour, type, layout, motion, accessibility (WCAG 2.2 AA, 44px targets), components, journey compositions | `docs/coordination/ux/sistem-desain/` (README, `project/01–13`, `tokens.json`, `components/`) | **binding** (approved in principle 5 Oct; application ready 8 Oct). Implemented in `src/app/globals.css` and `src/app/experience.css` on main |
| Design doctrine for builders: terminology, states, responsive, accessibility, checklist | `docs/coordination/design/PINTAR-DESIGN-SKILL-SPEC.md` (main) | **binding as doctrine**; specification only; §18 non-canonical |
| Word skill for builders | `.claude/skills/pintar-words/SKILL.md` (main) | **current**; points to the records above |
| The design reflection (R-1 to R-3: one chapter appears once; the 320 note) | `docs/coordination/ux/roadmap/REFLEKSI-DESAIN-2026-11.md` | **binding** (owner-approved) |
| Journeys J1–J12 | `docs/coordination/ux/roadmap/AUDIT-79-SKRIP-PERJALANAN.md` | **current** (replaces its DRAF) |
| The strings themselves | `src/lib/hle.ts` (main) | **implementation**. The records above govern what it may say |
| Accessibility audit and screen-reader procedure | `audit/a11y.mjs`; `docs/completion-4.0/acceptance/SCREEN-READER-SCRIPT.md` (main) | **current** / 4.0 era |

## 3 · Superseded: do not follow

| Record | Superseded by |
|---|---|
| `docs/product/PINTAR-DESIGN-LANGUAGE.md` («PINTAR 2.0», calls itself canonical) | Superseded by the design system v3 (`docs/coordination/ux/sistem-desain/`) and its implementation in `globals.css`. Historical. |
| `docs/coordination/ux/TERMINOLOGY-V1-FREEZE-PACKAGE.md` and its proposal, change-impact and 4.0 inventory | Superseded in part by `TINJAUAN-AR79-PLAN.md` §2 and the per-batch KATA records. Where they differ, §2 wins. Historical. |
| `src/lib/hle.ts`, `src/app/globals.css` and `experience.css` on `ux-1/daisy-experience` | October snapshots. Read the code on main only. |

## 4 · How H work is reviewed (in practice today; a short procedure page will follow)

- **Words before code.** The batch's KATA record fixes the words, ID and EN, before the builder writes them. A mechanical word check (`completion-4.1/alat/periksa-kata.py` with the batch's expected strings) compares the built string table.
- **Captures at 1280, 390 and 320** for any screen that changes the learner bar or a result page.
- **Two readings:** against the word list, then as someone seeing PINTAR for the first time (a teacher between lessons, a parent on a phone, a ten-year-old). A second reader (a sub-agent) is allowed; the verdict stays Daisy's.
- **Verdicts:** PASS, or open items with their words, recorded in the batch's KATA record.

## 5 · Journeys and recovery

| Journey | Who | Where |
|---|---|---|
| J1 First day (SD) · J2 One chapter, start to certificate · J3 The gate, the retake, the new result · J4 An interrupted sitting | learner | `docs/coordination/ux/roadmap/AUDIT-79-SKRIP-PERJALANAN.md` §2; the composed screens in `sistem-desain/project/` (J1–J7) |
| J5 A teacher's week · J6 Authoring with AI drafts · J7 A key correction after results exist | teacher | the same |
| J8 A school year set up · J9 A promotion, then a transfer · J10 Locked out · J11 Reading the school · J12 Operating PINTAR | admin, head, operator | the same |
| Recovery: an interrupted or moved sitting, permissions, nothing to resume | learner and teacher | `docs/coordination/ux/completion-4.1/A3-KODE-PEMULIHAN.md` |
| Time running out, held, ended, past the deadline | learner and teacher | `ARC-KATA.md` §9 and rows 3 and 4 |

## 6 · Design grammar and the concept boards (Pete)

**Standing: PROPOSAL for after 4.1** (the rationalisation foundation). Recommendations and visual concepts only; no product change. Every name and number in the images is invented (synthetic audit world), and no capture shows the product's footer or a real person.

- **Where:** `docs/design/ux-elevate/` (in PR #56; on main once that merges. TO VERIFY: Bob).
  - `01-INDEPENDENT-ASSESSMENT.md`: OBSERVATION. The first reading of the product, before any collaboration.
  - `02-DESIGN-DIRECTION.md`: the design language and the eight concept boards.
  - `03-GRAMMAR-DRAFT.md`: the working grammar.
  - `blok/`: one page per information block: 01 Kartu keputusan, 02 Kotak dan Partisipasi, 03 Belum dapat disimpulkan, 04 Dasar dan batas, 05 Syarat lulus, plus 00 Kosakata and the drawings `blok-gambar.html`/`.png`. Looks like and Guarantees are Pete's; Says, Words and Reads aloud as are Daisy's; Never is Sharon's; **Built from is Second Eye's and is still open** (it waits on the shared components).
  - `konsep/`: boards 00 to 07, each an HTML source with its PNG.
- **APPROVED (who, when):**
  - the aim «layar PINTAR dikenali tanpa melihat namanya», recognition from a few repeated shapes (owner, 7 Dec);
  - stop adding boards; refine one grammar with Daisy (owner, 7 Dec);
  - one page per block, five blocks first, with those owners (Bob, 7 Dec 03:25Z);
  - colour: `--status-attention` means only «di bawah target»; `--status-info` only for a reviewer's «Catatan»; no new colour (Bob, 7 Dec 03:25Z, corrected 03:33Z);
  - the /pimpinan grid follows option A: «Lebih dari satu tes», with «versi lain» retired (owner, 7 Dec 04:00Z, AR-D2);
  - the priority: shared components and the grammar come first after 4.1 (owner, 7 Dec 06:30Z).
- **PROPOSALS:** the eleven shared guarantees in `blok/README.md`, each verified once at its level (`[unit]`, `[component]` or `[browser]`); every other element of the boards.
- **Evidence rule:** a feature or behaviour the boards draw that is not built is marked «usulan, belum ada» (for example the evidence-derived suggestion and «Lewati»).
- **Method for the boards (OBSERVATION):** drawn from the product's tokens with invented data; each HTML source is rendered to its PNG; every capture is checked for real-person names and for the product footer (hidden in any capture of the product) before it is committed.
- **Open board questions** are listed, with their owners and labels, in `02-DESIGN-DIRECTION.md` (the 7 Dec refreshed table). Not repeated here.

## 7 · Gaps and open items (known)

- **A state-by-state map** of each journey (J1–J12 against its screens and recovery), drawn from the script and the batch records. Still to come.
- **«Built from»** on every block page: Second Eye, after the shared components exist. TO VERIFY: Second Eye.
- **The used-up, not-passed end (ARE-K01, ARE-K01b):** words in `ARE-KATA.md`; AR-E is closed, so its current standing is TO VERIFY: Daisy.
- **The /pimpinan grid words (`ARD2-KATA.md`) and the chapter-figure words (AR-D3):** closed with their batches. TO VERIFY: Daisy for any carried word.
- **Carried to AR-H (APPROVED as carried, Bob):** the held row's duplicated «menunggu keputusan Anda»; the tour notice at 320 and 1280; the greeting heading's focus ring. Carried from KC1 (8 Dec): the class report at 390 and 320, and the English singular at n=1. TO VERIFY: Daisy (whether F/G/H places them).
- **Design refinement** is one batch after 4.1 (owner, 2 Dec). Until then, screens keep the current look.
