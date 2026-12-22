# PINTAR 4.1 · requirements matrix (closure directive, section A)

**Owner of this record:** Pete. **Directive:** `docs/closure-4.1/DIRECTIVE.md` (branch `claude/quirky-meitner-a04smj` at `591bc3e6d`). **In progress.** Units are reconciled from the original approvals first, then looked for in the specification, the code and the evidence.

**Status words:** VERIFIED PASS · FAIL · UNVERIFIED · EXCEPTION PROPOSED · EXCEPTION ACCEPTED · NOT APPLICABLE. Every row starts UNVERIFIED. «Code read» is a reading of main `35fac7b16` (`src` as at `b6a7f2a90`), not an observation, so it never makes a row pass or fail on its own.
**Finding:** *omitted* (no specification row, not built, no owner decision) · *narrowed* · *moved* (an owner or recorded decision, named) · *—*.

Short names: PoR = `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`; FR = `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md`; spec = the unit's specification.

## S2b · Pendataan, Pimpinan, Dekan (PR #133, head `66bb8022`)

Spec: `docs/post-4.1/S2B-SPEC.md` at `1cc37ec03` (branch `claude/s2b-spec`), written by Pete. Tests: `selftest/s2b-blok.test.ts`, `selftest/s2b-rute.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S2b-01 | Empty sections on Pimpinan and the school summary shrink to the heading and one line; no figure, threshold or withheld reason moves (R-3) | AR-79 plan §0a R-3; PoR 9 Dec 22:20Z (S2b); 17 Dec 02:50Z «R-3 is in S2b» | No | No | the S2b walk kept the «figures do not move» test only | UNVERIFIED | **omitted** |
| S2b-02 | The method sentences move into a «Cara membaca» disclosure (R-3) | Daisy's design reflection R-3, approved as written (owner, 26 Nov) | No | No: the topic grid and «Per kelas» still open with them (`KisiTopik.tsx`, `pimpinan/page.tsx` 273) | none | UNVERIFIED | **omitted** |
| S2b-03 | A basis under each shown figure: instrument, how many, when counted | Design Rules v1 block 04 (owner, 17 Dec); FR §4.3 S2b (F5) | No | In part: source and count told on the figures, not when | design table T1 | UNVERIFIED | **omitted** |
| S2b-04 | The phrase «Belum dapat disimpulkan.» for insufficient evidence on these pages | Owner 17 Dec 07:00Z, 07:06Z | Yes (rows 2, 3) | Yes for withheld rows and blocks | S2B-U02, U04 | UNVERIFIED | — |
| S2b-05 | A withheld row prints no learner count; no count below the minimum on a leader's page | Owner 17 Dec 07:52Z, 07:55Z (1) | Yes (2) | Yes | S2B-U02, U03 | UNVERIFIED | — |
| S2b-06 | Leader class views: no class count; nobody and too few look the same | Owner 17 Dec 07:52Z, 07:55Z | Yes (4) | Yes | S2B-U05, walk `66bb8022` | UNVERIFIED | — |
| S2b-07 | One neutral sentence for a withheld block; the moved-learner and class sentences replaced, on the school summary too; no counts of objectives | Owner 17 Dec 07:55Z (2) | Yes (3) | Yes | S2B-U04, U05b, U08 | UNVERIFIED | — |
| S2b-08 | The objectives list is not cut at eight | Owner 17 Dec 07:52Z | Yes (1) | Yes | S2B-U01 | UNVERIFIED | — |
| S2b-09 | One section primitive on Pendataan, Pimpinan, Dekan | FR §4.3 S2b (F3), R4 | Yes (5) | Yes on the four pages the spec names | S2B-U06 | UNVERIFIED | narrowed: Pimpinan's sub-pages and the intake job page left to S4 (see S4) |
| S2b-10 | Row links on lists of destinations | FR R5 | Yes (6) | Yes | S2B walk | UNVERIFIED | — |
| S2b-11 | «Kesiapan bukti» neutral, its note once | FR R6; PoR 17 Dec 07:09Z | Yes (7) | Yes | S2B-U07 | UNVERIFIED | — |
| S2b-12 | A wrong class id gives one answer | Design Rules build note | Yes (9) | Yes | S2B-J01 | UNVERIFIED | — |
| S2b-13 | The permission catalogue and the governing rules made consistent: a documented precedence rule, with tests | Owner 17 Dec 07:52Z; PoR 08:17Z | Behaviour only; reconciling the catalogue put after 4.1 | Behaviour yes | S2B-U05, U09; **no document stating the rule found** | UNVERIFIED | narrowed: the written rule |
| S2b-14 | A refusal on the key report keeps what the person typed, said where the form is | AR-F authority; PoR 14 Dec 18:54Z (a page a later unit rewrites converts there) | No | No: the note is lost on a refusal (`laporan-kunci-aksi.ts`, both Pimpinan and Mengajar) | none; not in S4's list | UNVERIFIED | **omitted** |
| S2b-15 | The same, for «Catat keputusan», the school code field and `/aktivasi/orang` | as S2b-14; L-88b | No | No | walked by Z-UX | UNVERIFIED | moved to S4 (Chief Architect 22 Dec 05:07Z; L-88b owner 22 Dec) |
| S2b-16 | A refused same-name choice and «Nama ini benar» say so | as S2b-14 | No | No: the answer is not read; the code relies on the list showing what is true | none | UNVERIFIED | **narrowed**, no decision by the owner or coordinator found |
| S2b-17 | A decision refusal says the same thing whatever the cause, held by a test, and walked for another school's decision | Sharon F3, binding (PoR 17 Dec 02:50Z, 04:25Z) | No | Yes by reading (`pimpinan/actions.ts`, one answer) | **the named test and walk not found** | UNVERIFIED | evidence missing |
| S2b-18 | L-97, L-98, L-138 on these pages | AR-79 plan AR-G | — | — | ledger reconciliation | EXCEPTION ACCEPTED (L-97, L-138, owner 22 Dec); UNVERIFIED (L-98, in S4) | moved |
| S2b-19 | L-17 («topik») and L-88b on these pages | AR-79 plan | — | — | ledger reconciliation | UNVERIFIED | moved to S4 (owner 22 Dec) |
| S2b-20 | No design-review annotations in production; existing functions and navigation kept; both languages, desktop, mobile, accessibility | Design Rules v1 conditions 1 to 5 | Yes (§3, §4) | — | S2B-K01, walk `66bb8022` | UNVERIFIED | — |

**One further item on S2b is held back** until Sharon has read it.

## S3a, S3b, S4

Next, in this order.
