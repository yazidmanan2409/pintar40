# Belum dapat disimpulkan

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1 (rationalisation foundation). APPROVED here: the leader's-grid row follows option A (owner, 7 Dec 04:00Z, AR-D2; words ARD2-KATA v2, Sharon-accepted; row from BLOK-DAISY `2bafd817`). Everything else is a proposal; see `README.md`.


> **Update, 17 Dec 2026 (pointer, after the owner's decisions of that day):** the one phrase on every surface is «Belum dapat disimpulkan.» / «Not enough evidence to say yet.»; «Belum dapat dibaca» is retired (struck through where it still appears below). A figure reads the phrase then «Sekarang N murid; perlu M.»; a class (the educator's own class) reads the phrase then today's sentence. Sharon's Never lines gain item 7 (record e731eab2, «nobody has sat» is told apart from «too few» only where the reader is already authorised for the same group and period) and her addendum 2a928987e (on a leader page a class cell is the phrase alone; numbers, the progress line and the «nobody» line only on the educator's own class and at whole-school level). Daisy's final keys: record lane-daisy @ 4f2eef68. Worked examples: `TIGA-KASUS.md` on the branch `claude/design-final` (not part of this PR).

*One page per block. Lines: Says (Daisy) · Looks like (Pete) · Words (Daisy) · Reads aloud as (Daisy) · Never (Sharon) · Built from (Second Eye). Draft, 7 December 2026.*

*Seen 17 Dec:* on /pimpinan the same unreadable sentence is drawn four times, once per measure. The block should draw the shared reason once and each measure's own «Sekarang n; perlu m» (R2; S2b).

## Says, Words, Reads aloud as
*(Daisy, BLOK-DAISY.md c1cc2d4b on lane-daisy, copied verbatim; leader's-grid row from 2bafd817. «selesai {tanggal}» and «Tes A · versi n» come from ARD2-KATA.md v2.)*

**Says:** «There is not enough yet to say, and here is how far it is.»

| Level | Words (existing) | Key |
|---|---|---|
| A figure | **«Belum dapat disimpulkan.»** + «{n} dari {perlu} murid yang diperlukan.» The lead «Belum cukup data untuk menampilkan angka ini.» exists | `laporan.metrik.belum_cukup_data` |
| A class (leader's grid) | «**Belum dapat disimpulkan**» (new, AR-G) for a header; a cell at or above the minimum that stands on more than one test: «**Lebih dari satu tes**» with no figure, and the reason once under the grid: «Sel «Lebih dari satu tes» tidak menampilkan angka: kelas itu mengerjakan lebih dari satu tes pada topik ini, dan angkanya tidak digabung.» (EN «More than one test» / «A cell marked «More than one test» shows no figure: that class sat more than one test on this topic, and the figures are not combined.»). A cell below the minimum stays the dash. «versi lain» and «diuji dengan versi lain: tidak dibandingkan» are retired. | new (AR-G) |
| A class report | «Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.» exists today | `laporan.komposisi.tertahan` |

- **Sharon's rulings (1edea684), leader's page:** a tiny class shows ~~«Belum dapat dibaca»~~ «Belum dapat disimpulkan» with **no number**; «x dari y yang diperlukan» only where x is the whole of the reader's scope and already at or above the minimum, never for a class below it. On an **educator's own class** today's «Sekarang {n} murid; perlu {m}.» and «3 dari 5 murid yang diperlukan» stay. No dots on any leader page: participation there is a sentence and a thin bar with a threshold mark, counts only.
- **A correction of mine:** in D2 I wrote that «belum cukup bukti» never appears on a screen. It does, on the class report (`laporan.komposisi.tertahan`). The rule that holds: **a figure says «Belum dapat disimpulkan»; a class may keep today's «Belum cukup bukti…»** until the owner decides one phrase for both (AR-G).
- **Words:** one state instead of a card per figure; the numbers («3 dari 5») always in words as well as dots. Never an estimate, never a percent for a withheld figure.
- **Reads aloud as:** one sentence naming what is withheld, how far, and what will make it appear («Belum dapat disimpulkan. 3 dari 5 murid yang diperlukan.»). The dashed outline is never the only cue.

## Looks like
*(Pete. Drawing: `blok-gambar.png`, this block at 1280 and 390.)*

- **One shape.** 12px radius box, 1.5px dashed `--pita-berkembang` border, a faint 135° hatch of pale teal, padding 14×16px. Left: the meter, one dot per learner up to the threshold (filled = counted, outline = still needed); a thin bar with a threshold mark when the threshold is above 12. Right: «Belum dapat disimpulkan.» in bold, then «n dari m murid yang diperlukan.»
- **Inside a cell** (objective map, leader): a cell below the minimum is the existing dash «—», white with a thin outline, no figure and no hatch; the column header says ~~«Belum dapat dibaca»~~ «Belum dapat disimpulkan» for a class below the minimum. A cell whose figure would mix tests is a different state: neutral fill and «Lebih dari satu tes», no figure, at or above the minimum only. The two never share a word. On a leader's page: no number for a class or figure below the minimum, and no bar that would show the proportion; only ~~«Belum dapat dibaca»~~ «Belum dapat disimpulkan» / «Belum dapat disimpulkan.» (Sharon 1edea684). «n dari m» stays on an educator's own class.
- **Several withheld figures:** one box, with a compact list by class and topic, each with its distance to the threshold; never one box per figure.
- **Drawn on:** concepts 00, 02, 03, 04.

## Guarantees
*(Pete, owner direction 7 December: built and verified once in the component, never re-checked page by page. Shared guarantees in README apply too. Each line names its level: `[unit]`, `[component]` or `[browser]`. Design only; nothing is built in 4.1.)*

- **Nothing to leak.** `[unit]` A withheld figure is a state that holds no value, so no percent, estimate or band can be passed into it. On a leader's route, the variant below the minimum carries no «n dari m».
- **Grid cell states are distinct values.** `[unit]` The dash (below the minimum) and «Lebih dari satu tes» are two values with two words. A cell's label cannot be overridden by the page.
- **One box for several figures.** `[component]` The component takes a list and draws one box, never one box per figure.
- **Not colour or outline alone.** `[component + browser]` The sentence is always present. The dashed border stays visible in forced-colours and in print.
- **320.** `[browser]` The meter and the sentence stack, with no horizontal overflow.

## Never
*(Sharon, BLOCKS-NEVER-LINES.md 8d7e472a updated for option A and the footer rulings; **item 2 re-pulled from BLOCKS-NEVER-LINES-V1.md, record cb47a94c; file last changed at 8759f053 on her branch, 17 Dec**; copied verbatim)*

Daisy's nevers confirmed: no estimate, no percent for a withheld figure; the numbers also in words. Daisy's table of levels is consistent with 1edea684 and COMPARABLE-CELLS-RULE.md.
Never:
1. **A value, estimate, range, direction or band** for a withheld figure, and never a zero or «tidak ada» in its place.
2. **A number below the class minimum on a leader's page.** The educator's own class may keep «3 dari 5» as today. **[v1, 17 Dec; AMENDMENT to ruling 1edea684 item 2, accepted by Bob, record RULING-1EDEA684-ITEM2-AMENDMENT.md]** The school's own total («Sekarang N murid; perlu M») may stand beside a withheld school-level figure **only where the participants figure on the same page already shows N to this reader; the whole of the reader's scope only; never a class or a part of the school.**
3. **A not-permitted figure in this state.** A figure the reader may not see is absent, with no gap, no count of what is hidden, no greyed column, no named out-of-scope class. This state is only for figures the reader may see and that lack evidence.
4. ~~**«versi lain» with a figure or a value from the other version.** It is a state of a class inside the reader's scope; it never disguises not-permitted.~~ **Superseded (option A, AR-D2, 7 Dec 2026 ~05:30Z):** «versi lain» is retired. A cell whose figure would mix tests reads **«Lebih dari satu tes»**, with no figure, no percent, no count of tests or learners, no tint and no ordering; it appears only for a cell at or above the minimum (below it the cell is the existing dash, whatever stands behind it). A class on a different test or version reads «Tes A · versi n · selesai {tanggal}»; it never disguises not-permitted.
5. ~~**A cell mixing sittings of two versions,** or two classes on different versions presented as comparable.~~ **Superseded (same):** never a cell mixing sittings of two tests (the figure is withheld once, in the calculator, on every surface); never two classes on different tests or versions presented as comparable: the row says «tidak dibandingkan», the letters (Tes A, Tes B) are the page's and apply to that row only, a date is on every figure, and **no class-wide date or version total** is drawn (a header range included).
5b. **A time threshold or freshness verdict** («berjauhan», «usang») in 4.1: the dates are shown, never judged; a threshold is the owner's choice.
5c. **The word for «not enough data» used for a mixed cell, or the reverse:** the dash (existing key) and «Lebih dari satu tes» are two words for two states; a withheld cell never carries a label that splits it by test.
6. **The reason for a suppression pointed at a figure or class:** the leader's footer sentence stays static.

## Built from
*(Second Eye: the existing reads and keys this block draws on; «belum ada» where it needs new behaviour. Open: comes after AR-D merges and AR-D2 is built.)*

## Withheld results: one neutral sentence (owner refinements of 17 Dec 2026; Daisy, lane-daisy @ f7c9a378, BLOK-DAISY §I)

A withheld figure is explained, never by pointing at an individual learner, a class or a named objective. On a leader page every withheld row reads the phrase alone; the withheld block carries ONE neutral sentence for the whole block, key `laporan.belum_dapat_disimpulkan.blok` (the row-level key `...alasan` is withdrawn): «Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» / «Figures are not shown here so that the result of a smaller part cannot be worked out from them.» It names no class, learner, number or event; it follows the Kenaikan line's register. It replaces the two aggregate sentences (the too-few one and the moved-and-sat-again one); no objective count is printed where it would single out a row. It is not used for a row held for too few learners in the educator's own class report (that row reads the progress line «Sekarang {n} murid; perlu {needed}.») and not for «Lebih dari satu tes». Read aloud as one plain paragraph directly after the block's heading and before its list; each row then reads only «{tujuan}. Belum dapat disimpulkan.» Small groups stay private: on a leader's class view, the Dekan's included, zero sittings and below-threshold look the same; the school-wide total and the sample sizes attached to results already shown (e.g. «90% · 10 murid») stay; participant counts for withheld groups are suppressed.
