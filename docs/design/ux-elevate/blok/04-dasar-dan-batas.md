# Dasar dan batas (basis line and limits)

> **Standing (17 Dec 2026): APPROVED as Design Rules Version 1 (owner, 17 Dec 2026), applied within 4.1, with the implementation conditions listed in `README.md`.** Earlier standing (7 Dec 2026): PROPOSAL for after 4.1 (rationalisation foundation). What is APPROVED is listed in `README.md`; everything else on this page is a proposal.


> **Update, 17 Dec 2026 (pointer):** the phrase for insufficient evidence is now «Belum dapat disimpulkan.» everywhere (owner, 17 Dec); Sharon's Never lines gained item 7 (record e731eab2) and her addendum 2a928987e on what a leader page may count. Where this page quotes an older phrase, read the new one. Worked examples: `TIGA-KASUS.md` on the branch `claude/design-final` (not part of this PR).

*One page per block. Lines: Says (Daisy) · Looks like (Pete) · Words (Daisy) · Reads aloud as (Daisy) · Never (Sharon) · Built from (Second Eye). Draft, 7 December 2026.*

*Seen 17 Dec:* the leader's page states its limits as «Angka ini muncul setelah…» lines; the teacher's class page states no basis. The basis line is not built anywhere yet (F5).

## Says, Words, Reads aloud as
*(Daisy, BLOK-DAISY.md c1cc2d4b on lane-daisy, copied verbatim)*

**Says:** «What this rests on, and what it cannot say.»

- **Basis line, one per finding:** names the instrument, how many, and when it was counted: «Dasar: Uji Penguasaan · 26 dari 28 murid mengumpulkan · dihitung Senin, 7 Des 2026, 09.05 WIB». The version prints **the real integer from `assessment_definitions.version`** (Sharon, fa4afb11), never «1.0.0».
- **Limits, once, at the foot:** the existing short sentences, kept beside any list of names where they apply: «Diurutkan abjad. Bukan peringkat.» (`mengajar.cepat.hasil.rincian.arti`); «Tiga daftar nama, diurutkan abjad. Bukan peringkat, bukan penilaian, dan tidak menyebut sebabnya — PINTAR tidak tahu sebabnya.» (`mengajar.siapa.catatan`).
- **The leader's footer sentence** is static: the same on every school page whether or not anything was suppressed, never tied to a figure or a class; keep it generic (Sharon). «Perbandingan angkatan» is allowed only as a neutral link to the existing page («perbandingan keadaan, bukan peringkat»): year order, never result order, no best/worst language, only groups in the reader's scope.
- **Reads aloud as:** plain text under its finding, reached in reading order; limits are a real list at the foot, not an image. A date carries its label («dibuka», «jadwal ditutup»), never bare.

## Looks like
*(Pete. Drawing: `blok-gambar.png`, this block at 1280 and 390.)*

- **Basis line.** Directly under the finding it supports: a 14px dash in `--ink-3`, then «Dasar:» in bold and the source, count and time at 13px `--ink-2`, on one line where it fits («Uji Penguasaan · 26 dari 28 murid mengumpulkan · dihitung Senin, 7 Des 2026, 09.05 WIB»).
- **Limits.** Once per page, at the foot: a 2px primary rule, then three columns (desktop) or a stack (phone) of a caps label in primary and two lines of 12.5px text: what the figures rest on, what is not shown, and what the page cannot say.
- **Never** a paragraph of limits at the top of a page.
- **Drawn on:** every concept.

## Guarantees
*(Pete, owner direction 7 December: built and verified once in the component, never re-checked page by page. Shared guarantees in README apply too. Each line names its level: `[unit]`, `[component]` or `[browser]`. Design only; nothing is built in 4.1.)*

- **Basis line is formatted once.** `[unit]` It always carries «dihitung», the date with the year, and the time from the server record, shown in the school's time zone. A page passes the data, not the text.
- **Dates live on figures.** `[unit]` Grid headers have no slot for a date. Each figure carries its own «selesai {tanggal}».
- **Footer is static.** `[unit]` It renders once per page from fixed keys. There is no slot for a reason per figure, a count of what is hidden, or a signal the page counts. The «tercatat» sentence renders only for a reader who can open one learner.
- **Print.** `[browser]` The basis line and the footer print exactly as on screen.
- **320.** `[browser]` The footer columns stack, with no horizontal overflow.

## Never
*(Sharon, BLOCKS-NEVER-LINES.md 8d7e472a updated for option A and the footer rulings; **item 9 added from BLOCKS-NEVER-LINES-V1.md, record cb47a94c; file last changed at 8759f053 on her branch, 17 Dec**; copied verbatim)*

Daisy's nevers confirmed: the version prints the real integer (assessment_definitions.version), never «1.0.0»; no bare date; the limits beside any list of names.
Never:
1. **A basis that counts uncounted evidence or says why anything was excluded.** The population is the official counted results in force; a set-aside, correction or review is never named in the basis (L-134).
2. **A learner, a name or a small count that points at a person** in a basis or a limit.
3. **An explanation of the suppression rule per figure,** or the statement that a particular figure was withheld to protect a particular class.
4. **A claim of a cause** (PINTAR does not know why): «bukan penilaian, tidak menyebut sebabnya» stays where names stand.
5. **A date without its label, or a time that is the device's** where the server's was the record.
6. **A comparison drawn as a ranking** («Perbandingan angkatan» is a neutral link to the existing page, year order, never best/worst).
7. **A cell's date as a header or class-wide range** (dates belong to each figure, per cell, with their label «selesai»); and **a «not shown» line that names a signal the same page counts or links** (concept 04's «Yang tidak tampil», concept 02's «ditinjau Kepala departemen» were refused: LEADER-FOOTER-RULINGS.md). A «not shown» line is static and true for every reader of that page.
8. **The sentence «tercatat» about opening a learner's record** may appear only where the reader can open one (head of department, dean), static, and never with anything read back from the audit log (LEADER-FOOTER-RULINGS.md).
9. **[v1, 17 Dec, R-3]** **A figure, a threshold or a withheld reason that moves** when an empty section's method text is shortened: only the method paragraph of an EMPTY section may go; the method text of a populated section stays. The before-and-after test (the figures, the thresholds and the withheld reasons equal, section by section) is the proof.

## Built from
*(Second Eye: the existing reads and keys this block draws on; «belum ada» where it needs new behaviour. Open: comes after AR-D merges and AR-D2 is built.)*
