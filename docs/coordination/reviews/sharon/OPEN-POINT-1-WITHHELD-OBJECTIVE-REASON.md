# Open point 1: why one capaian objective reads «— · 10 murid» on the leader page

Given 07:25Z 17 Dec 2026. Read-only, on origin/main (code and migrations) and Z-UX's catalogue read. A code reading is a hypothesis until the path is walked; step (a) below ends with one live read still to do.

## Confirmed now
- **Class participants row, live catalogue (Z-UX, MC-10, identical MC-1 to MC-10 and the seed):** class.participants: scope CLASS, minimum 1, audiences EDUCATOR, HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN. institution.participants: minimum 1, audiences HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN. My authority table for decision 2 stands as sent (the class row was a seed reading; it is now live-confirmed).

## (a) Why the product withholds it (reading)
- The calculator for the competency figure (calc_institution_competency_outcomes, last defined in 20270130110000) returns, per objective, `mean_score`, `learners` (n) and a `withheld` reason, decided in this order: `learners` (n below the minimum), then `class` (a class cell below the minimum, which would let the class be read back by subtraction from the school figure), then `moved` (a learner who moved class and re-sat, same subtraction risk), then `definitions` (more than one test).
- An objective with 10 learners meets the minimum, so its reason is NOT `learners`. `definitions` already draws its own words in the row (NilaiLaporan: banyakTes → «Lebih dari satu tes»). So by the code the reason is **`class` or `moved`**. The row carries it; the row draws a dash and the count only.
- **Still to walk (Z-UX, read only):** the `withheld` value of that objective in the live report payload for the leader, and whether its `learners` is 10. If it is `class` or `moved`, (a) is answered; if it is something else, my reading is wrong and I say so.

## (b) May the reason be told to this reader?
Yes, in words only. The school summary (KomposisiSekolah) already tells the same reader «di salah satu kelas dikerjakan terlalu sedikit murid …» and the moved-class line, for the same objectives, as a count of objectives. Conditions: the line names no class, no learner and no number (it is about the figure, not the people); the `moved` reason is an event about an individual, so it must not be worded as one on a named row: both reasons read ONE neutral line.

## (c) What the page should say (Daisy for the words)
One neutral line under a named objective whose reason is `class` or `moved`, in the register of the existing Kenaikan line («agar hasil bagian yang dikerjakan sedikit murid tidak dapat dihitung darinya»): the figure is not shown so that the result of a smaller part cannot be worked out from it; no «class», no «moved», no number. The existing school-summary count lines stay as they are. A `learners` row reads the phrase alone (F1 of the three-cases check): the count is not printed.

## (d) Defect or design?
A drawing omission in the shared layer, not a computed-but-not-passed reason: NilaiLaporan receives `withheld` and draws a dash plus `jumlah(row.learners)`. Two things to fix once, at that one component: the reason line for `class`/`moved`, and the count printed for a withheld row below the minimum (today «— · 1 murid», «— · 3 murid» on the leader page, a number below the minimum; the school summary deliberately prints none). Unit: **S2b** by default (the leader page), swept over every screen that draws NilaiLaporan, red first (a static test: a withheld row prints no learners count and the reason line is the closed one).

## Severity note (07:43Z 17 Dec, at the coordinator's request; neutral wording)
The leader page prints a learner count beside a withheld objective, including counts below the figure's minimum. **Classification: Low.** Reasons: (1) it is a count of how many learners took the objective, never a score or an identity; (2) the same reader is already an audience of the school participants figure (minimum 1) and of the school total, so the count adds no participation information they do not hold; (3) the school summary prints no count for the same objectives, so the two pages are inconsistent, which the S2b fix removes. It would rise only if a school were so small that an objective's count named a person, which the participants figure already does. **Timing: with S2b**, in the same single component fix; no earlier unit is needed. An earlier, smaller fix is possible (one line in the shared component) but touches every screen that draws it, so it would need the same sweep and a release of its own for no gain in protection. Anything about release is the owner's.
