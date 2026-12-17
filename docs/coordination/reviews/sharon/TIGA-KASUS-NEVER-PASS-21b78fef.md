# The three live cases against the «Never» lines: PASS @ 21b78fefc

Given 07:45Z 17 Dec 2026. Head of claude/design-final 21b78fefce8dd2cfb3a812e66e9f181c01c354ba (docs only; replaces 8b3e5189d). Diff from 8b3e5189d: TIGA-KASUS.md (a revision note), the drawing source, and the a-pimpinan, b-pimpinan and c-pimpinan images. Read in full at 1280: a-pimpinan, b-pimpinan, c-pimpinan; at 390: b-pimpinan and c-pimpinan. d-pembaca, a-hasil, b-kelas, c-kelas are not in this diff; I read d-pembaca and a-hasil at the earlier heads (9c6abc286 and 679761944) and they are unchanged since.

## Against the Never lines and rulings
- 1edea684 item 1 (no dots on a leader page): none. Dots only in the educator's own class views.
- Item 2 as amended and Bob's F3 ruling: on the leader pages the only count is the school's own total (Murid, with the participants figure on the page, b-pimpinan); Kenaikan, Soal wajib and Capaian read the phrase alone; the «27 hasil lain» figure and the Soal wajib bar are gone (c-pimpinan); per-class cells are the phrase alone or «Ada angka.», with no bar and no count; the per-objective learner counts are gone (a-pimpinan).
- e731eab2 and addendum 2a928987e: the «nobody has sat» sentence shows only where the school participants figure is drawn for the same reader and period (b-pimpinan); the Dekan's class view is the phrase alone, identical for 8J and 8K; the reader outside the class gets one sentence for both.
- The aggregate withheld-reason sentences: allowed under the four conditions of TIGA-KASUS-NEVER-CHECK-989066c4.md; the drawing's note states them, including that the one-objective «moved» sentence is the per-row attribution in effect and not to be copied to any new surface. No per-row line names «pindah» or «class».
- Learner result: passes (earlier record). The Dekan role in the audit world: Z-UX confirmed (the school head account).

## Carried to the builds (not drawing defects)
F5 (one response for other-school, out-of-scope and nonexistent class ids, with no chooser); the S2b fixes in NilaiLaporan (no cut at eight rows or a «dan N tujuan lain» line counting objectives; a withheld row prints no learner count), red first, swept over every screen that draws it; the class-summary rebuild carries the two-render test of block 03 item 7.

Verdict: **PASS for the three cases at 21b78fefc.** Not a merge approval and not a build approval; the drawings are proposals. Pinned to 21b78fefc; lapses on any head move.
