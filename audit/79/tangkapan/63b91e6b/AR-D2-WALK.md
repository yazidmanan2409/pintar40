# AR-D2 · the independent walk (Z-UX, 7 Dec 2026)

**Walked:** ar79/ar-d2 **63b91e6b6924dd00f66ad1031b4669325d5681b4** (Bob's «walk» 13:00Z; `git ls-remote` read before and by the guard at the start and end of every run).
**Verdict of the walk:** ACCEPTED, in ID and in EN, at 1280, 390 and 320. This is the walk's verdict on what it asserts, not a merge decision.

| | ID | EN |
|---|---|---|
| package | `ar-d2-hijau-id/BACA.txt` | `ar-d2-hijau-en/BACA.txt` |
| Run validity | ACCEPTED, exit 0 | ACCEPTED, exit 0 |
| Remote head | SAME at start 13:45:18Z and end 13:50:29Z | SAME at start 13:40:47Z and end 13:45:16Z |
| Steps | 24 reached, 0 stopped | 24 reached, 0 stopped |
| Assertions | 123 HIJAU, 0 MERAH | 120 HIJAU, 0 MERAH (the school count of «4-learner topics» is ID-only) |
| siap log | «digests ok (6 running stack containers on the lock's digests)» | same |
| script commit | 6769cdf1 | 6769cdf1 |

**Red first:** `735eb057/ar-d2-merah`: the same walk on the previous head (main 735eb057, its own 324 migrations, the same fixture): FAILED, 54 of 123 MERAH, 24 steps reached.
**Plants:** `ar-d2-tanam`: 12 of 12 turn exactly their own checks red on 63b91e6b (two declared cascades).
**Earlier attempts, kept:** `ar-d2-percobaan` (a rehearsal; an ACCEPTED run on script a07faaea; a VOID EN run caused by the harness's sign-in).

## What the walk covered (the owner's four rules, rendered on the screens)
1. **Mixed-test cell:** class 8V (3 on v1 + 3 on v2): the grid, /bukti and the class report draw «Lebih dari satu tes», no figure, no label, no date, not the dash.
2. **A second version:** 8S/8T/8U carry «Tes A · versi 1», «Tes B · versi 2», «Tes C · versi 1» (two «versi 1» told apart), the letters follow the column order, one note says the figures are not compared, no ranking word or sort control, a «selesai» day on every figure (the database's local day).
3. **Unidentified topic:** KL-3 (one code on two objectives) is drawn as «Topik belum dapat ditentukan», one row per class in that class's column only, never aligned, no code in the grid.
4. **School:** classes pooled, tests never: the school's rows over three tests say «more than one test» and draw no figure (/dekan/ringkasan counts 3; /pimpinan draws the one it shows); the 4-learner topics read «—» with the existing minimum, never «more than one test» (the count 7 vs 3 pins the precedence).
Also the 4-learner class (8W) reveals nothing, the single-test classes keep their figures, and no page scrolls sideways (document width = viewport at all three widths).

## Observations for Bob, Sharon and Daisy (none turned an assertion red; each is a question, not a verdict)
- **O1 · same fault, one level up, outside AR-D2's design.** Class 8V's /bukti draws «Pemahaman 83%» (and «Kenaikan»): the class's mean over its six learners' latest Uji Penguasaan, three on v1 and three on v2, so a combined percentage over two tests. It is chapter mastery (`calc_class_chapter_mastery`), not a topic cell; the design's scope is the topic grid. Words: `words_K8V_bukti`.
- **O2 · the dean's /pimpinan «Capaian kompetensi» draws its first eight rows** (NilaiLaporan `slice(0, 8)`, on main too). Here KL-1 and KL-2, the school rows over three tests, fall beyond them without a count on that page; /dekan/ringkasan counts all three. No figure is shown for them anywhere.
- **O3 · the teacher's pages name the unidentified topic by its code** («KL-3: Lebih dari satu tes. …», «KL-3 90» in a single-test class), while the grid hides the code. One class, so nothing is aligned by display; Daisy to judge.
- **O4 · /bukti figures in a single-test class carry no date, test letter or version** («80»); the design asks for dates on the grid's figures only.

## Stated limits (also in BACA.txt)
Every sitting is finished at load time, so every date is the load day: the school's local day at a midnight crossing is unit-level only (ARD2 test 2c). One school (the bootstrap tenant). The rules' exact numbers are asserted for 8S/8T/8U/8V/8W. The plants are DOM changes in the test browser. Daisy judges words and layout from the PNGs and the `words_*` records against ARD2-KATA. Local db evidence is the runner's word beside ci, which stays the authority.
