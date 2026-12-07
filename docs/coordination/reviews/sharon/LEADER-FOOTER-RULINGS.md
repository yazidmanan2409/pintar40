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
