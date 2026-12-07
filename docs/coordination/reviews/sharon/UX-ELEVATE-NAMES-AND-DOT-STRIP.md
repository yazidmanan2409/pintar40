# Pete's UX-elevate draft (d461517d): names on a printed class page, and the class dot strip

Sharon, 2026-12-07. Recommendations only; nothing is built. Read: docs/design/ux-elevate/02-DESIGN-DIRECTION.md and concept 03 (guru-ponsel-cetak) on claude/hopeful-turing-43hvpr, against the code and migrations on main.

## (1) What a printed class report may show about individual learners, under today's rules

**Today's rule.** «Cetak laporan» prints the report as the signed-in reader sees it; it adds no names of its own and removes none. It is an official, recorded print: the request is written first (fail-closed), returns the printer's name, the instant and a reference, and the footer carries them; a print from the browser's own menu carries «Dicetak dari browser … tanpa nomor referensi». Both are the screen's content on paper.
The only learner names the class report carries are section E, «Murid yang perlu penguatan» (D-195(5), `murid_perlu_penguatan`, migration 20270102100000, restated 20270111100000). It lists, in alphabetical order:
- only learners **in the lowest readiness band** of the catalogue in force (a failed must-be-right gate falls to that band), in a class of learners (never a professional-learning class: D-069), currently placed in the class;
- with, per learner, the questions right out of the total, whether a required question was missed, and the topics to read again; nothing else (no item, no answer, no other personal data);
- only to a reader holding learner.result's non-student audience (today the educator) with a live role scoped at or above that class. A head of department, a dean or a school admin gets nothing from this read, and so prints nothing named.
The rest of the class report is counts, bands, averages and topics with no name. «Belum mengerjakan» is a count, never a band (CR-81).

**So a printed class page may show:** the same section E, to the same reader, as drawn today. Paper adds a retention and circulation risk the screen does not have, which is why the print is recorded. It does not add a rule.

**What Pete's concept 03 needs to change or to ask for:**
1. *The population.* The concept's list is «7 murid di bawah target sekolah», named, with a column to write in. Today's list is the lowest band, not «below the school's target»; the two are different sets (the code itself warns that a result can read as on its boundary while below a 75% target). Naming everyone below target is a new disclosure of individual results and needs an owner decision and a narrow read of its own, as D-195(5) did. Without it, the list on paper must be section E as it is, with its title and population as the screen gives them. The unnamed counts (7 below target) may stand.
2. *«Disarankan membaca lagi».* Acceptable only as what E already says (the topics to read again, with the existing note that it is a list of parts to re-read, not a judgement). Keep «bukan penilaian atas muridnya».
3. *Room to write.* A name beside a blank for handwritten notes makes the paper a personal record about a child that the system cannot see or recall. I would not forbid it; I would (a) print it only from the recorded print, never offer it in the plain browser print (the plain print should omit the named list or the blank column), (b) keep the footer with printer and reference, and (c) add one line on the sheet that it is for the teacher's own use and is to be kept or destroyed with the class's records. Whether schools' retention rules cover paper like this is the owner's and counsel's, not mine.
4. *Who prints.* The page is the educator's; do not offer the named list on a head-of-department or dean print, and do not compose a per-learner list from the counts those readers hold.
5. *Phone.* The named list on a phone screen is the same read; it is not a new surface. «Nama murid hanya tampil di daftar yang hari ini memang sudah menampilkannya» (concept 03's own line) is the right rule; keep it as written.
Could reasonably have been anticipated: yes; the draft already marks the question.

## (2) The class dot strip, unnamed and unordered, against «tidak dibandingkan … bukan peringkat»

**What exists.** `sebaran_murid_kelas` returns one row per learner with an official result: mastery and band only, no person, no name, no id; same reader check as section E (the educator over the class; heads and deans get nothing). The strip in Ringkasan Kelas is drawn from it: aria-hidden, no identity in any attribute, stacked by value on a score axis with the target line.
**View: consistent**, with these conditions for the new strip:
1. A dot is position on the score axis and a band colour; no number, no tooltip, no hover, no title, no data attribute or aria text carrying a learner or an order. Print draws the same.
2. «Unordered» should mean no order that can be read off as a person or a rank: not alphabetical, not the order of the named list, not a single-file ladder from best to worst. Stacking by value on an axis is a distribution, not a ranking, and is what exists. An order that follows the named list's order would let a reader tie each dot to a name; keep them independent.
3. Same gate as section E: draw it only where the class distribution answers «ok» (the catalogue's class minimum is met), so a class of two or three never shows two dots whose owners a teacher can name. I did not verify that the existing strip is gated this way beyond E; the build should check it.
4. Honest limit: for a reader who also holds section E, the lowest-band dots and the named lowest-band learners are the same people, and a teacher can read their own class. This is today's state on screen and adds no new disclosure to the same reader; it is a reason to keep the strip off any leader's page and out of any print a leader receives.
5. The words: «bukan peringkat» belongs on the strip («satu titik, satu murid» already says what a dot is). «Tidak dibandingkan dengan murid lain» is the per-learner record's line; do not borrow it for the class strip, which does show learners side by side. Say instead that the strip shows the spread of the class, not who is where.

## What I need from the owner, if anyone wants more than today
Only item 1.1: naming all learners below the school's target is not available today; it is a decision, with its own narrow read, red first, reviewed by me.

---

## Addendum, 2026-12-07 ~03:15Z: concept 04 (c06e9fcd), the class × objective map at school level; «belum cukup bukti» named or not

**Q: may the class × objective map for a chapter the leader selects appear at school level under today's thresholds?**
Yes, as a change of form. The grid already exists on /pimpinan: `KisiTopik` («topics × classes», CONTOH LAPORAN 3-kadep, approved 7 Nov). Each cell is that class's own `class.topic_mastery` envelope, re-authorized for the reader (audiences: educator, head of department, dean, school admin; class minimum 5 learners), classes only and never teachers, no student, nothing summed across classes (WP7C); a class whose figure the reader may not see is left out without a word. I have no earlier Sharon review record of that grid in my files; I take its approval from the code's own header and the same envelopes and thresholds, and I rely on that, not on a ruling of mine. A map is that table in colour.
Conditions for the map:
1. **The cell is the envelope's value, nothing else.** A cell below the class minimum is the one «belum cukup bukti» shape; no value is estimated or borrowed from other classes. The number is written beside the colour, and «di bawah target» is said in words, not by colour alone (G-03).
2. **No aggregate.** No school-wide row or column figure computed from class cells, no average across classes, no ranking of classes (row order not by result). The existing lead sentence that counts topics below target in more than half the classes is a count and may stay.
3. **Scope is the reader's own.** The class list is the classes the reader may see. «7 dari 12 kelas sudah bisa dibaca» is allowed only if 12 is the reader's own scope; a head of department must not learn how many classes the school has beyond theirs. A class the reader may not see is absent, with no gap, no «n hidden», no greyed column.
4. **A withheld count is the envelope's own.** A header like «3 dari 5» (learners with evidence of the minimum) is acceptable only as the envelope gives it to this reader; it says how many have sat, never who. For a tiny class I would prefer «belum cukup» without the number on the leader's page; Daisy and the owner may keep the number where the teacher's own report already says it.
5. **No names, no per-learner dots, no per-learner drill from the map**; opening one learner stays its own recorded act.
6. **The chapter selector** changes only which chapter's cells are drawn; it adds no new read and no combination of chapters into one figure.

**Q: must each withheld figure be named inside the single «belum cukup bukti» state?**
Yes, compactly. The standing rule (P14, 2b) is that a figure not shown keeps its place and says what it is, how far it is from appearing and what will make it appear. One compact list inside the one state meets it: figure (and class), how far (n of needed), what makes it appear. Two limits:
- **A refusal is not an absence of evidence.** A figure the reader is not permitted to see must not appear in that list or fold into «belum cukup bukti»: it would reveal that it exists and promise that it will appear. Not-permitted stays out without a word; only the figures the reader may see and that lack evidence are listed. The design needs two states in its logic even if the screen shows one.
- **Class and topic only.** Naming the gap by class and topic is fine; never by learner, teacher or a count small enough to point at one person.

---

## Addendum, 2026-12-07 ~03:25Z: Pete's applied version (4cff6023) and the «lain» cell

Pete applied the conditions in full and withdrew his grey line «3 kelas di luar lingkup Anda · 7A, 7B, 7C»: right, naming classes outside the reader's scope disclosed their existence and names. Scope now reads the reader's own («7 dari 12 kelas Anda», «Lingkup Anda: 12 kelas»). The tiny class's header reads «belum cukup» without a number.
**The «lain» cell** (a class that sat a different version of the chapter's Uji Penguasaan, shown with no figure). A permissions view only: acceptable, as a third state for a class that is inside the reader's scope. Conditions:
1. It is a state of a visible class, never a disguise for «not permitted»: not-permitted stays absent without a word; «lain» is drawn only for classes the reader may see.
2. It says what it is in words («diuji dengan versi lain», not the bare «lain»), so it is not read as a result or a grade.
3. No figure and no direction (no arrow, no colour toward the band): the figure is withheld, not softened.
4. It must not be a way to bring a figure the reader may not see back in: it carries no value from the other version.
Not mine: whether versions are comparable is a metric question (and whether the grid today draws the cross-version figure, which I did not verify). If today it does, hiding it changes what the leader sees and belongs with Daisy and the owner as a design decision, not a permissions one.
