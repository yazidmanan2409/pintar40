# Kotak dan Partisipasi (tally squares, numbered tiles, participation dots)

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1 (rationalisation foundation). What is APPROVED is listed in `README.md`; everything else on this page is a proposal.

*One page per block. Lines: Says (Daisy) · Looks like (Pete) · Words (Daisy) · Reads aloud as (Daisy) · Never (Sharon) · Built from (Second Eye). Draft, 7 December 2026.*

*Seen 17 Dec:* the teacher's class page draws participation as text inside a status row («0/3 mengumpulkan»), not as this block; adoption is S3a (R1). The block's dots were not seen on a live screen (the seeded world has too little evidence).

## Says, Words, Reads aloud as
*(Daisy, BLOK-DAISY.md c1cc2d4b on lane-daisy, copied verbatim)*

**Says:** «How many» (a count drawn as marks), never «which».

| Mark | Means | Words | Reads aloud as |
|---|---|---|---|
| **Learner's result tally (revised 17 Dec, owner)** | The count of questions answered correctly, read as ONE aggregate | «5 dari 6 soal dijawab tepat.» as one sentence, with at most a SINGLE progress bar beneath it (a threshold-free bar, 5 of 6). **No row of boxes**: a row of six boxes could read as question-by-question marking. | The sentence is the accessible name; the bar is decoration only: hidden from assistive technology (shared guarantee 11), never the only carrier of the count, with no percent beside it (Daisy, lane-daisy @ 2d5e2ee8, key `hasil.tepat_dari`) |
| **Square with a number** | One question (Studio), with its own state | The state is a word as well as a mark («ada catatan Anda») | Each square is a control named «Soal 3, ada catatan Anda»; ≥44 px |
| **Dot** | One learner (a teacher's view) | «26 dari 28 sudah mengumpulkan» | The row's sentence is the name; the dots are decorative; never named |

- **Rule:** *a number inside a square = one question; no number = a tally.* One dot is always one learner; above the threshold (12) **on a phone** a thin bar with its threshold mark replaces dots; at 1280 the dots stay (Daisy, 17 Dec). Never dots on a leader's page.
- **Colour:** fill is reserved for «answered correctly» (the learner's result) and for «has submitted» (the dot). It carries no judgement of a person.
- **Never:** see Sharon's section below (position and band only, class minimum, never named, never on a leader's page).

## Looks like
*(Pete. Drawing: `blok-gambar.png`, this block at 1280 and 390.)*

- **Tally square (learner).** 12×12px, 3px radius, gap 4px, no number inside. Filled `--pintar-primary` = answered correctly, outline 1.6px `--ink-3` = not; always filled from the left; followed by the sentence «n dari m soal dijawab tepat.». Never shows which question.
- **Numbered tile (Studio).** 44px high, 7px radius, white with a 1px `--line-strong` border, number centred 12px/700. A number inside means one question to navigate to. Current tile: 2px ink border. «Ada catatan Anda»: a corner mark (top right triangle) plus the word «Catatan» in its accessible name; never a fill. Corner mark in `--status-info` on a `--status-info-soft` tile, with «Catatan» in the accessible name (Bob, corrected 7 Dec).
- **Participation dot.** 10px (8px on phone), one dot = one learner; filled = submitted, outline = not yet; in a wrapping row under the count «26 / 28». Above a threshold of 12 dots per row on phone, a thin bar with a threshold mark replaces dots.
- **Band dots (Sebaran kelas only).** Mantap filled `--pintar-primary`; Berkembang hatched `--pita-berkembang`; Perlu penguatan `--pita-penguatan` with a 2px `--pita-berkembang` ring; always with the band names in the legend.
- **Drawn on:** concepts 01, 02, 03, 06, 07.

## Guarantees
*(Pete, owner direction 7 December: built and verified once in the component, never re-checked page by page. Shared guarantees in README apply too. Each line names its level: `[unit]`, `[component]` or `[browser]`. Design only; nothing is built in 4.1.)*

- **Numbered square (Studio).** `[component]` It is a button at least 44 × 44 px. The current one carries `aria-current`. The focus ring is not clipped by the row that scrolls.
- **Tally and dots carry no meaning alone.** `[component]` Squares and dots are hidden from screen readers. The sentence beside them («5 dari 6 soal dijawab tepat.», «26 dari 28 sudah mengumpulkan.») is always rendered and is what is read aloud.
- **No name can reach a dot.** `[unit]` The component takes counts and bands only, so it has nowhere to receive a name, id, title, tooltip or data attribute. Fill runs from the left, never in the order of a list beside it.
- **Dots or bar.** `[unit]` Above 12 at phone width the dots become a bar, and the threshold mark is explained in text. The dot variant refuses to render on a leader's route.
- **320.** `[browser]` The squares wrap and the strip never scrolls sideways.

## Never
*(Sharon, BLOCKS-NEVER-LINES.md 949b0d20, copied verbatim; her v1 record cb47a94c says these lines stand as written, read 17 Dec)*

Daisy's nevers confirmed: dots never on a leader's page; fill from the left; a dot never named.
Never:
1. **A row of boxes on a learner's result, or a square position that maps to a question** on a tally (certifying sittings disclose counts only). A numbered square for one question is the Studio's own content view, never a learner's result.
2. **A dot that can be tied to a name:** not in alphabetical order, not in the order of any list beside it, with no title, tooltip, hover, data attribute or accessible name (position and band colour only; class minimum; educator over the class only).
3. **Dots on any leader's page,** and never a dot strip from a read other than the one that returns no person.
4. **A colour that carries judgement of a person;** a band colour is a band, with its words.
5. **A dot or square for a class below its minimum.**

## Built from
*(Second Eye: the existing reads and keys this block draws on; «belum ada» where it needs new behaviour. Open: comes after AR-D merges and AR-D2 is built.)*
