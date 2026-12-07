# AR-D3: words for the class figures that stand on more than one test (Daisy, 7 Dec 2026)

**Status:** PROPOSAL, for Second Eye (build, `ar79/ar-d3`), Sharon and Bob. Placement: the owner approved AR-D3 before AR-E (17:25Z), on my O1 finding and Sharon's ruling that «pooling different tests into one percentage is prohibited» reaches the chapter-level figures.
**Source of the facts:** `ARD2-KATA.md` §2 verdict (O1), main `18e238b9` (`calc_class_comprehension`, `calc_class_net_gain`, `KomposisiKelas.tsx`, `bukti/page.tsx`, `KisiTopik.tsx`).
**Rule:** one fact, one phrase. The word is the same word AR-D2 uses («Lebih dari satu tes»); no figure, no dash, no count, no estimate.

## What is withheld, and where it is drawn today (main `18e238b9`)

| Surface | Figure | What the walk showed (class 8V) |
|---|---|---|
| `/mengajar/[kelas]/bukti` | «Pemahaman» and «Kenaikan» tiles | «Pemahaman 83%» · «Kenaikan -17 poin» |
| Class report, A's lead | the clause «Pemahaman kelas: 83%.» | in the lead sentence |
| Class report, «Angka lain» | «Pemahaman» when not in the lead | its own tile |
| Class report, «Kenaikan» section | the change, its «Dihitung dari {p} pasangan …» line and the «Rata-rata kelas 100,0% → 83,3%» line | the average line shows the same pooled 83,3% |
| Class report, per-chapter rows (`class.chapter_mastery`) | a chapter's mean | only where a class has two or more chapters |
| `/pimpinan` grid, the «Kenaikan» row | the class's cell | «-17 poin» in 8V's column, beside topic cells that say «Lebih dari satu tes» |

## The words (three new keys)

| Key | ID | EN | Used where |
|---|---|---|---|
| `laporan.kelas.banyak_tes` | Lebih dari satu tes. Ada bab di kelas ini yang diuji dengan lebih dari satu tes, jadi angkanya tidak digabung. | More than one test. A chapter in this class was tested with more than one test, so the figures are not combined. | `/bukti`, the report's «Kenaikan» and «Pemahaman», in the figure's place |
| `laporan.bab.banyak_tes` | Lebih dari satu tes. Bab ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung. | More than one test. This chapter was tested with more than one test, so the figures are not combined. | one chapter's row, only if such a row can occur |
| `kisi.kenaikan.banyak_alasan` | Kenaikan kelas yang mengerjakan lebih dari satu tes tidak ditampilkan, karena angkanya tidak digabung. | A class that sat more than one test has no Gain shown, because the figures are not combined. | one note under the grid's «Kenaikan» row, drawn only when a cell of that row shows the word |

- **The grid's cell** uses the existing `kisi.tes.banyak` («Lebih dari satu tes») and its reading-aloud line `kisi.tes.banyak_sr`. No new cell key.
- **Why the class line says «Ada bab di kelas ini», not «Bab ini»:** I approved «Bab ini …» on the reading that the figure is one chapter. The database says otherwise: `calc_class_comprehension` is the mean over **all** the class's Mastery Checks, across chapters. «Bab ini» would misname it. «Ada bab di kelas ini yang diuji dengan lebih dari satu tes» is true for one chapter and for several. The owner's own words stay for a single chapter's row (`laporan.bab.banyak_tes`).
- **«Kenaikan» needs no word of its own beyond this.** Its reason is the same fact. The sentence is the same, and the label «Kenaikan» above it says which figure is withheld.

## What the page draws when a figure is withheld

1. **Label stays.** «Pemahaman» and «Kenaikan» keep their labels, so a reader knows which figure is missing.
2. **The line stands where the value stood**, drawn once per section. On `/bukti`, where the two tiles sit side by side, the line is drawn **once under the pair**, not twice.
3. **Nothing else about the figure is drawn:**
   - no «Dari {n} murid · minimum {m}»;
   - no «Dihitung dari {p} pasangan …» (`laporan.komposisi.kenaikan_dari*`);
   - no «Rata-rata kelas … → …» line (`awal_akhir`), because its second number is the pooled figure;
   - no «Topik mana yang paling menurunkan angka ini …» and no «Baca bersama Pemahaman …» (they refer to a figure that is not there);
   - A's lead drops the clause «Pemahaman kelas: …» and keeps its other counts.
4. **Reads aloud:** the label, then the line as plain text. The existing `kisi.tes.banyak_sr` serves a grid cell. Nothing is announced as an alert.
5. **Precedence (as AR-D2):** a figure below the class minimum keeps its own words («Belum cukup data …»). «Lebih dari satu tes» is drawn only at or above the minimum, so a small group never reveals that more than one test stands behind it.
6. **Never:** a percentage, a change, a range, a dash for this state, or a count of tests.

## Must-nots (for a red plant)

- A class that sat **one** test, however many chapters, still shows «Pemahaman» and «Kenaikan» exactly as today.
- A class below the minimum still reads «Belum cukup data …», never «Lebih dari satu tes».
- A mixed-test class draws no «%» next to «Pemahaman» and no «poin» next to «Kenaikan» on **any** of the six surfaces above.

## Questions for Second Eye (facts, not words)

1. **What is the predicate?** I assume: a chapter inside the figure has results on more than one test definition (the same predicate as AR-D2). If it also fires for a class that sat one test per chapter, nearly every multi-chapter class loses «Pemahaman», and that is Bob's and the owner's to know. Please tell me which.
2. **Can a per-chapter row be mixed?** If yes, `laporan.bab.banyak_tes` is drawn there. If no, delete the key.
3. **The grid's «Kenaikan» row** (`KisiTopik.tsx`, two places): please include it, or the grid says «Lebih dari satu tes» for 8V's topics and «-17 poin» for 8V's change in the same column.

## For Sharon (which figures the rule reaches)

My list is `class.comprehension`, `class.net_gain`, its before-and-after average, and `class.chapter_mastery`. Two others pool sittings across tests and I have not worded them: `institution.net_gain` and `institution.safety_gate_pass_rate`. **Please name which metric ids the rule reaches; I word only those.** The band counts («Mantap 4 · Berkembang 2») count each learner by their own result and I read them as outside the rule.

## Walk (Z-UX)

On class 8V: `/bukti`, the class report (A's lead, «Angka lain», «Kenaikan»), and the `/pimpinan` grid's «Kenaikan» row, at 1280, 390 and 320, ID and EN. Unchanged: 8S, 8T and 8U (figures as today), 8W (below the minimum). **Words:** `alat/ard3-harapan.json` against `hle.ts`, three keys.

## Addendum — school level (18:39Z)

The school report's net gain (`institution.net_gain`) joins AR-D3 (Sharon). The class line says «Ada bab di kelas ini», which misnames the school's figure, so the school report has its own key:

- `laporan.sekolah.banyak_tes` — ID «Lebih dari satu tes. Ada bab di sekolah ini yang diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.» EN «More than one test. A chapter in this school was tested with more than one test, so the figures are not combined.»

Same draw rules as the class line: label and line only; no count, no pairs line, no before→after line. Below the minimum keeps its own words. kata-terlarang v3.3: 0 hits. The metric-level question (`laporan.metrik.beberapa_tes`) is answered separately: no new key; use `laporan.kelas.banyak_tes` for a class-level figure and `laporan.bab.banyak_tes` for a chapter row.
