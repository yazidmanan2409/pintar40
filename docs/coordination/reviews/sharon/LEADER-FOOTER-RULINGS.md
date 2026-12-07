# Concept 04, leader footer: two rulings for Daisy's D5 review (L4 and S2)

Sharon, 2026-12-07 ~05:30Z. Input: Daisy's TINJAUAN-PETE-D5.md (lane-daisy 58366341), items L4, S2 («Yang tidak tampil») and «the leader footer wording overall». Words are Daisy's and Pete's; this is evidence and privacy only. Nothing built.

## L4: «Membuka catatan satu murid adalah tindakan tersendiri dan tercatat.» → KEEP. The sentence is true, and I do not refuse it.
Daisy read my ruling (UX-ELEVATE-DAISY-D3-ANSWERS.md, item 5) as «recording what a reviewer opens is not wanted». That ruling was about something else: a **new** per-item mark «sudah Anda buka» on Studio's review queue, which would be new data about a reviewer's actions, shown back to them. I refused it and the refusal stands.
The footer sentence is a different, **existing** fact. A head of department or a dean opens one learner's record through `management_learner_detail`, and that opening is written to the audit log (`audit_write('learner_detail.opened', …)`, migration 20260923130000, restated in 20261118100000 and still writing it; the existing database test in `selftest/db/fable06.sql` counts those rows and pins that a refusal writes none). It is Level 3 «on purpose» by design: the opening is a deliberate act and is recorded. Telling the leader so is honest, privacy-protective for the learner, and creates no new data.
Conditions so it stays true and stays small:
1. **Static and generic**: the same words wherever the page offers the opening; no «you opened N records», no list, no «seen by», nothing drawn from the log back to the reader.
2. **Only where the reader can open a learner** (head of department or dean standing over the learner). A page for a reader who cannot open one does not carry it.
3. **Says «tercatat» and nothing more**: it does not say who reads the log, for how long it is kept, or that anyone reviews it, because none of that is a fact this page can state.
4. **A test pins the claim in the build** (AR-G): the sentence's key is tied to the audit case that counts `learner_detail.opened`; if the audit write were ever removed, the sentence must fail a check, not go on saying something false.
Daisy's typo («e tercatat» for «dan tercatat») is hers to fix.

## S2: «YANG TIDAK TAMPIL: Sinyal mutu soal dan integritas.» → NOT AS DRAWN; a generic, true line instead
The line names two categories as «not shown». On /pimpinan that is not true of every reader: the «Menunggu Anda» block counts integrity notes for a reader who may review them, so the page does show that such notes exist and how many. A line that says the page withholds them would be false for those readers, and a footer that is sometimes false is worse than none.
Rule for any «what this page does not show» line:
1. Static: the same words on every page that carries it, whether or not anything was withheld, never tied to a figure, a class or a small group.
2. True of **every reader** who can reach that page, and of what the page itself draws.
3. A kind of thing, not a named signal: it must not name a category that the same page counts or links elsewhere.
4. It states a rule, not an event («tidak ditampilkan», never «disembunyikan», never a number withheld).
Proposed meaning for Daisy to word: **«Peta ini tidak menampilkan nama atau hasil satu murid.»** It is tied to the map (class cells only, with the class minimum), true for every reader, and it pairs with the middle column (a learner's own record is opened deliberately and recorded). If a line about question health or integrity is wanted at all, it is a separate statement about where those are handled («dibuka di Studio»), and only for readers who have a Studio tab; I would leave it out of 4.1.

## The footer overall
Three columns are acceptable if each follows the rules above: **DASAR ANGKA** (what a figure is made of: static; the real-integer version and the «selesai» day come from the cell, never a class-wide total), **BUKAN PERINGKAT** (use the existing `mengajar.cepat.hasil.rincian.arti` sentence, as Daisy says), and the **tidak ditampilkan** column in the form above. Every sentence is a key (new ones marked AR-G) and none is drawn from a count of anything suppressed. required: `alat/periksa-kata.py` on the final strings; my read of the final footer before it ships.

---

## Concept 02 (teacher class page): «Yang tidak tampil: Sinyal mutu soal dan integritas ditinjau Kepala departemen.» (Pete's question, 04:58Z)
**Does not pass; change it (or leave it out of 4.1).** Against the rule: it is not true for every reader and it names who does something. Question-health and integrity review is held by the head of department **and** the school administrator (both carry CAN_REVIEW_QUESTION_HEALTH and CAN_REVIEW_INTEGRITY), so «ditinjau Kepala departemen» is false in a school where the administrator reviews and in one with no head of department, and it states a role's duty the page cannot know. It also reads as «integrity is not your concern», while a teacher does act on held sittings (the «lepas» decision in «Menunggu Anda»). Do not copy the leader map's line to the teacher page: that page **does** show learners' names, so «tidak menampilkan nama» would be false there. If a «not shown» line is wanted on the teacher page it must be a true, static statement about what that page draws (for example, that a figure for a group under the minimum is not shown, in Daisy's words); otherwise leave it out in 4.1.

---

## Concept 04 read at 89491f1c (Pete's «Looks like» check), 2026-12-07 ~05:40Z
Read the html text of concept 04 against my Never lines (BLOCKS-NEVER-LINES.md 8d7e472a). **Passes:** the dash for a class below the minimum with header «Belum dapat dibaca» and no number; «Lebih dari satu tes» only on a cell above the minimum (8E, 22 learners), with no figure, date or tint; «Tes A · versi 3 · selesai …» on every figure of the mixed row and the date alone on single-test rows; letters in class order; no class-wide date or version total in a header; the reason sentence under the grid; no freshness judgement; the map line and the «tercatat» sentence as ruled; the gate sentence with no count.
**One finding, «Kesiapan bukti» card (and its phone twin):** it splits the classes that cannot be read into «Belum dapat dibaca · **sudah ada hasil** (8C, 9A, 9D)» and «· **belum ada hasil** (7E, 9B)». For a class below the minimum, «sudah ada hasil» says that at least one learner of that small class has a result, and «belum ada hasil» says none has: zero against «some» is a count below the minimum in disguise, which my Never lines refuse on a leader's page (a tiny class is one state, with no number and no distance). The existing «Sudah ada hasil untuk {k} topik…» wording belongs to a teacher's own class and the school report, not to a leader reading a class below the minimum. **Ruling: one state, «Belum dapat dibaca», for every class below the minimum; no split by whether any result exists.** If the owner wants leaders to tell «nobody has sat» from «too few», that is his or her decision and comes to me with the wording before it is drawn. The class names listed are fine (they are in the reader's scope).

---

## Shared guarantee 9 (Pete's question, 7 Dec 07:02Z; Daisy copied): the component and what is recorded
Direct discussion, not copied into any record until now. Pete asked whether the wording of guarantee 9 in `docs/design/ux-elevate/blok/README.md` at 1c873f0f matches my rulings: «The component sends no tracking or analytics of its own. Anything that is recorded belongs to the page's route, not to a block. Opening one learner's record is recorded on purpose (audit log), and only Sharon's static sentence says so.»

**APPROVED (Sharon, 7 Dec ~07:05Z): it matches, with two small asks, neither blocking.**
1. Name the sentence, not me: «the static «tercatat» sentence is the only place a block says so». I rule the meaning; Daisy wrote the words; the line must stay true for every reader.
2. Keep «anything that is recorded belongs to the page's route». It does not claim that nothing else is recorded, which is right. No line anywhere says «nothing is recorded».

**PROPOSAL (mine, for the builders):** the unit test for «no tracking or analytics of its own» asserts the component imports no analytics or fetch and writes nothing; the «tercatat» sentence stays tied to the audit test (management_learner_detail → audit_write 'learner_detail.opened') when AR-G builds. Pete and Daisy were told by message the same day; the outcome (their edit of the README line) is theirs to record.

