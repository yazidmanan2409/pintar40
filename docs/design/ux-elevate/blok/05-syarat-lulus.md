# Syarat lulus (criteria and their status)

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1 (rationalisation foundation). What is APPROVED is listed in `README.md`; everything else on this page is a proposal.

*One page per block. Lines: Says (Daisy) · Looks like (Pete) · Words (Daisy) · Reads aloud as (Daisy) · Never (Sharon) · Built from (Second Eye). Draft, 7 December 2026.*

*Seen 17 Dec:* not seen on a live screen: the seeded world holds no result page with a figure. Judged from the code and the boards only.

## Says, Words, Reads aloud as
*(Daisy, BLOK-DAISY.md c1cc2d4b on lane-daisy, copied verbatim)*

**Says:** «These are the conditions, and which are met.»

| Words (existing) | Key |
|---|---|
| «Persentase memenuhi target» / «Soal penting dijawab tepat» | `hasil.target.*`, `mengajar.murid1.gerbang` |
| Row = title (same words met or not) + state word «Terpenuhi.» / «Belum terpenuhi.» + for an unmet condition only, its explanation «Ada soal penting yang belum dijawab dengan tepat.» (open by default; yes or no, never how many) | `hasil.target.belum_gerbang`, `mengajar.murid1.gerbang` |
| One unmet: «Satu dari dua syarat belum terpenuhi.»; both: «Dua syarat belum terpenuhi.» | Pete's, kept (true; fits `hasil.target.belum_gerbang`) |
| Result: «Lulus.» / «Belum lulus.» | `hasil.lulus`, `siklus.putusan.*` |

- **Words:** one phrase per fact. A certifying sitting discloses **counts only, never which question** («5 dari 6 soal dijawab tepat»); the must-be-right gate is **yes or no, never how many required questions were missed** (Sharon, 949b0d20). «Target tercapai» is retired by D2R.
- **Reads aloud as:** each condition is a line with its state in words («terpenuhi», «belum terpenuhi»); the **unmet condition's explanation is open by default**; a folded explanation has a visible button («Apa artinya?»), ≥44 px, with `aria-expanded`.

## Looks like
*(Pete. Drawing: `blok-gambar.png`, this block at 1280 and 390.)*

- **One row per condition.** White card, 14px radius, hairline border; a 30px circle at left: met = filled primary with a white check; not met = white circle with a 2px ink ring (`--ink-1`, 14.6:1), no «!», no amber (amber is only «di bawah target»; on a learner's result a warning sign reads as an alarm: Daisy), with the words of the unmet condition; the card's border stays neutral. Title 15px/700, the same words met or not («Persentase memenuhi target», «Soal penting dijawab tepat»); under it the state word («Terpenuhi.» / «Belum terpenuhi.») at 12.5px and, for an unmet condition only, the product's sentence «Ada soal penting yang belum dijawab dengan tepat.» (Daisy); open by default at every width (at 320px too; if ever folded, a visible «Apa artinya?» button at least 44px with `aria-expanded`).
- **Order on a result:** result word → «Satu dari dua syarat belum terpenuhi.» → the conditions → the aggregate count sentence «5 dari 6 soal dijawab tepat.» with a single progress bar (no row of boxes; owner, 17 Dec) → what can be done.
- **Not drawn as settled:** an explanation of what an «important question» is («Soal penting adalah soal yang harus dijawab tepat untuk lulus.») is a new candidate on Daisy's AR-G list, for Sharon to check.
- **Drawn on:** concepts 01, 07.

## Guarantees
*(Pete, owner direction 7 December: built and verified once in the component, never re-checked page by page. Shared guarantees in README apply too. Each line names its level: `[unit]`, `[component]` or `[browser]`. Design only; nothing is built in 4.1.)*

- **Title does not change.** `[unit]` The same title shows whether the condition is met or not. The state is the word «Terpenuhi.» / «Belum terpenuhi.». The mark is hidden from screen readers, and the text carries the meaning.
- **Unmet explanation open by default.** `[component]` It is plain text, not a closed disclosure.
- **The gate is yes/no.** `[unit]` The component receives a boolean for the must-be-right condition, so it has nowhere to receive a count of missed questions or which question.
- **Neutral when unmet.** `[component + browser]` The unmet mark is an ink ring, with no amber and no «!», and stays visible in forced-colours.
- **320.** `[browser]` The rows wrap, and each row is at least 44 px if it is ever made interactive.

## Never
*(Sharon, BLOCKS-NEVER-LINES.md 949b0d20, copied verbatim; her v1 record cb47a94c says these lines stand as written, read 17 Dec)*

Daisy's nevers confirmed: «Target tercapai» retired; no mention of which question; the unmet explanation open by default.
Corrected: «no mention of how many questions» is too broad beside block 2's «5 dari 6 soal dijawab tepat». The rule is: **a certifying sitting discloses counts only, never which question; and the must-be-right gate is a yes/no (never how many required questions were missed).** Please say it that way.
Never:
1. **Which question** was missed, in any state, on any screen.
2. **How many required questions were missed:** the gate is met or not met.
3. **A learner's pass or fail to a reader without CAN_VIEW_LEARNER_RESULT** (a school admin manages sittings but is not an examiner; D322-1). Such a reader sees the generic refusal or nothing.
4. **A reason for a result that was set aside, corrected or recomputed** shown to the learner or a teacher; the sitting says it is not counted, never why.
5. **«Lulus» or «Belum lulus» from a non-certifying sitting** (practice, mapping, quick), and the line «Hasil di sini tidak menerbitkan sertifikat» only from the sitting's structural kind, never from a review outcome or override.
6. **A criterion state for a class or a school that implies a learner's status** (leaders see counts of conditions, not a learner's).

## Built from
*(Second Eye: the existing reads and keys this block draws on; «belum ada» where it needs new behaviour. Open: comes after AR-D merges and AR-D2 is built.)*
