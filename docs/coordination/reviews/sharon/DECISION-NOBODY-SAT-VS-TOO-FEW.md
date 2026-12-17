# The owner's decision 2 (17 Dec): «nobody has sat» is told apart from «too few» ONLY where the leader is already authorised to know it · the condition and who holds the authority today

Given 07:05Z, 17 Dec 2026 (clock read). Read from the code on main f66752ac and the metric catalogue's seed; the class-level row is to be confirmed live (below). Neutral: what is shown to whom.

## The line (block 03, «Never» item 7; also in BLOCKS-NEVER-LINES-V1.md)
**«Nobody has sat» is told apart from «too few» for a group only where this reader is already authorised to know it for that same group and the same reporting period:** the same reader is an audience of the participants figure for that group, that figure is drawn on the same page, and it covers the same period. Where it is absent, withheld or not the reader's, the two are one state, no number, byte-identical. Proof: a render with no evidence and one with one learner's evidence below the minimum, for a reader who is not an audience of the participants figure, are byte-identical; for a reader who is, they differ only by the participants figure and its sentence.

## Who holds that authority today (under today's rules)
| Group | Reader | Why | Where it is drawn today |
|---|---|---|---|
| The whole school | The Dekan; the school administrator (the administrator's view confirmed by the owner, 17 Dec) | institution.participants, minimum sample 1, audiences head of department, dean, administrator, narrowed by the node the reader stands at (the head of department is refused the school summary) | /dekan/ringkasan (Z-UX's table, 4fa2a13d: live) |
| A class | The educator of that class; the head of department for classes in their department; the Dean and the administrator for classes in the school | class.participants, minimum sample 1, audiences educator, head of department, dean, administrator (the seed MC-1; **to confirm on the live catalogue**) | /pimpinan's per-class list already tells the two apart: a class with no evidence reads one tag, a class with a headcount or a below-minimum count reads another (pimpinan/page.tsx, the tag by «ada», «bukti_saja», «belum»); the educator's own class report |
| A class the reader does not stand over | Any other reader | the figures are not the reader's: «bukan untuk Anda», one state, nothing counted | the same list |
| **Period** | every reader | every figure of these pages covers all official sittings to the moment of calculation; no year or period filter exists | the school report states it above the figures |

## Where it touches S2b
- /pimpinan's per-class tags and the empty-state rework (R-3, R2): the rework must keep the per-class distinction exactly where the table above gives the authority and nowhere else; the before-and-after test of R-3 (figures, thresholds, withheld reasons equal) is extended by the proof above.
- /dekan/ringkasan: unchanged in what it distinguishes (the school number is on the page); the per-figure withheld line keeps «Sekarang N murid; perlu M» only under the 1edea684 amendment.
- Any new leader surface (D2's decision card, a new class cell) draws the distinction only by this line.

## To confirm live (read-only, one line): the live catalogue's class.participants row (audiences and minimum sample); if it differs from the MC-1 seed, the class row of the table changes and I say so.

## Addendum (17 Dec, after Bob's reading and Daisy's e7ac510c)

**Class level for leaders: operational rule adopted.** Item 2 of ruling 1edea684 bars a number below the class minimum on a leader's page, and the «too few» line carries numbers. So on a leader's class cell or class report the state is the owner's phrase **alone**, with no number and no progress line, whatever the cause. The distinction with its numbers appears only (a) at whole-school level where the participants figure on the same page shows N to this reader (the amendment), and (b) in the educator's own class report, which keeps its fuller line (item 2 exempts it). The per-class tags /pimpinan draws today carry no number and stay as they are; any NEW distinction at class level for leaders needs the live class participants row (still to be read) and an explicit ruling that reconciles it with item 2.

**Daisy's keys against the disclosure rule (reading of e7ac510c, keys only):**
- Leader class cells and reports: `laporan.kisi.belum`, `laporan.kisi.kunci`, `.tanpa_target`, `.kunci_sebagian`, `laporan.komposisi.tertahan`, `laporan.belum_dapat_disimpulkan`, `pimpinan.kesiapan.catatan`: phrase only, no number: MEET the rule.
- `laporan.bab.belum` («… Sekarang {n} murid; perlu {m}.»), the «too few» and «nobody» lines of her item 8, and `laporan.metrik.belum_ada_bukti`: carry a count or the nobody/some distinction: allowed ONLY on the educator's own class report and the whole-school level under the condition. They must never render on a leader's class cell or class report. Required test (red first, in the build that draws them): a leader reader of a class below the minimum renders the phrase alone, byte-identical for no evidence and for one learner below the minimum.
- `mengajar.bukti.intro` and `tur.pg.6.isi` (educator side): fine; they only quote the phrase.

## Addendum 2, 07:31Z 17 Dec: the tension between the catalogue and item 2 of 1edea684 (Bob's request)
**Position: settled for 4.1 by item 2 taking precedence; no ruling needed now.** The catalogue lets a leader read the class participants figure (class.participants: educator, head of department, Dean, administrator; minimum 1; identical MC-1 to MC-10, live-confirmed). Ruling 1edea684 item 2 bars a number below the class minimum on a leader's page; the amendment lifts that only for the school's own total. The stricter rule governs what a page may DRAW; the catalogue governs what a reader may be GIVEN. So in 4.1 no new class-level distinction is drawn for leaders, and the catalogue entry stays as an entitlement no 4.1 leader page uses at class level (the existing class summary a Dean reads draws it today; the grammar replaces it with the phrase alone, a reduction). A ruling is needed only if someone later wants a leader to see a class participants count: then a second amendment to item 2 (I write its condition), and the catalogue needs no change. Two clean-ups follow, not blocking: (1) when the class-summary page is rebuilt, a test that a leader's class page carries no class participants figure (the Never line of block 03 item 7, proof by two renders); (2) the catalogue seed comment should note that the leader audience of class.participants is not drawn in 4.1 (a docs line, no migration).

## Addendum 3, 07:49Z 17 Dec: Bob's ruling on F4 (message of 07:49Z), matched
For 4.1 item 2 takes precedence; on a leader's class view, the Dekan's included, the class count is not shown; the 8J/8K pair renders identically (the phrase alone); the nobody-versus-too-few distinction appears only at whole-school level and in the educator's own class report. Whether the catalogue's class audience for leaders is narrowed or reconciled is a **post-4.1 item**, not a 4.1 change. The drawings already match this at ef92f0a86 (TIGA-KASUS-NEVER-PASS-ef92f0a8.md).
