# K1: the affirmative-evidence form and its narrowed read (Daisy fbb8ef4b)

Read: KEPUTUSAN-KAMU-SD-TAMBAHAN.md on lane-daisy-k1-prep. Code not yet written to this form; this is a ruling on the read and the rule.

**The narrowed read is confirmed.** The institution's name (by the id taken from the learner's own nodes), the learner's own open placements and their Tingkat names (a Kelas through its parent, by id), and nothing else. The school's other Tingkat are no longer read, so the 60-row cap, the school-list rule, and my C2 and C3 conditions on the school list fall away with that read. One boolean out; names never rendered, echoed or logged; every failure gives «Anda».

**Why the form is safe.** The cost of a doubt is a formal sentence; the evidence is only text the learner can already read. Whoever writes the names is a school administrator, not the learner or a stranger.

**Conditions (they carry over from the module review and apply to the institution's name now that it is the evidence):**
1. ASCII only for both the institution's name and every Tingkat name read: a non-ASCII character in either makes the answer «Anda». Otherwise a look-alike hides the contrary word («SD-ЅMP» with a Cyrillic S would read SD). Length limits kept (40 for a Tingkat, 120 for the institution).
2. Whole-word, lower-casing ASCII only; the contrary check reads both names and wins over the affirmative one (Daisy's «SD-SMP Satu Atap» case).
3. Own-key checks kept (no inherited names), the current period only, every placement parsing to 1 to 6, two periods or none gives «Anda».
4. Plants: one per rule (retire each condition and the table goes red), plus the look-alike case in condition 1, «Mi» inside a longer word is not a word (e.g. «Admi»), and the institution cases Daisy listed.

Everything under K1-MODULE-REVIEW-18c4735a.md that concerns the placement parser, the lookup and the guard stands. The verdict on the module is open until the new sha.
