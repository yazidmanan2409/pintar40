# AR-D3 · build note (O1: a chapter figure never combines the results of more than one test)

Branch ar79/ar-d3, from main 18e238b9. Migration 20270130120000. Bounds: the owner's of 17:40Z (O1 only; every other manifestation is recorded in ARD3-SWEEP.md, none built).

## What changed
| Where | Change |
|---|---|
| calc_class_chapter_mastery | a chapter row at or above the minimum, standing on more than one definition: mean_mastery null, `withheld: 'definitions'`. A row on one definition has no new key (byte-identical) |
| calc_class_comprehension (Pemahaman) | pools every chapter, so one mixed chapter withholds the whole figure: `withheld {reason 'definitions', chapters n}`; `subgroup` is still decided first |
| calc_class_net_gain (Kenaikan) | a pair is always a pre and a post definition, so the rule is one pre and one post definition per chapter cell; withheld whole, same reason as Pemahaman |
| all three | restated from the latest definitions (20270111100000); ad-hoc sittings (is_ad_hoc) reach no cell; revoked from public, anon, authenticated and service_role, with a DO assert (aclexplode for PUBLIC) |
| metric_evaluate | not restated: it already passes any withheld object through as «dilindungi» |
| KartuKetiadaan, KomposisiKelas (tiada), /bukti | a 'definitions' withheld Pemahaman or Kenaikan draws its label and Daisy's class line (laporan.kelas.banyak_tes) and nothing else about the figure; on /bukti the line is drawn once under the pair |
| KomposisiKelas chapter row | a mixed chapter reads Daisy's laporan.bab.banyak_tes |
| KomposisiSekolah | a withheld institution.net_gain draws its label and laporan.sekolah.banyak_tes, nothing else |
| KisiTopik (/pimpinan grid) | a mixed class's Kenaikan cell reads kisi.tes.banyak (+ kisi.tes.banyak_sr); the row says why once, kisi.kenaikan.banyak_alasan |
| kenaikan_awal_akhir | not changed: it already answers nothing unless the reader's own Kenaikan is ok (M0111:1167-1170), which a mixed class no longer has (ARD3-D08) |

CATALOGUE: unchanged (D-060(c)). Sample is unchanged (people who sat).

## Tests (red first; red on main, green with the migration)
ARD3-D01..D11 and ARD3-M01 (selftest/ard3-db.test.ts, a rolled-back world, plants as text replacements in the deparsed function), ARD3-A01..A06 (selftest/ard3-app.test.ts, rendered). On main 18e238b9 D01, D02, D04, D05, D06 fail on the behaviour (a mixed chapter shows a mean of 1; Pemahaman and Kenaikan draw a figure; an ad-hoc sitting joins the chapter); D03 (single test byte-identical) and D07 (grants) pass there too, as guards. The migration-count pins in experience.test.ts move to 326.

## Open, for Sharon and the owner
1. Words are Daisy's (lane-daisy a995d03a, ARD3-KATA.md, ard3-harapan.json, 3 keys), exact (ARD3-A03). Her fact questions: (1) the predicate fires only when MORE THAN ONE definition stands behind one chapter's figure; a class that sat one test per chapter, however many chapters, is unchanged (ARD3-D03 pins it byte-identical). (2) A per-chapter row can be mixed (ARD3-D01), so laporan.bab.banyak_tes stays. (3) The grid's Kenaikan row is in (ARD3-A05).
2. institution.net_gain is BUILT (Sharon's sweep review: same pairs, same rule; ONE helper net_gain_cell_mixed serves class net_gain, the before→after line (through its gate) and institution.net_gain; tests ARD3-D10, D11). Its page line is Daisy's school key laporan.sekolah.banyak_tes (lane-daisy 7b70ff77), drawn by the school report (ARD3-A06). institution.safety_gate_pass_rate and the rest are the owner's, not built.
3. Cross-chapter question for the owner (recorded in ARD3-SWEEP.md): Pemahaman pools every chapter, each on its own single test; it is unchanged.
4. Staging S8 expectation: chapter figures, Pemahaman and Kenaikan are unchanged, because staging has no chapter on more than one POST_TEST definition (not verified for pre definitions; the AFTER read will show it).
5. /bukti is a server page: the once-under-the-pair line is in its source and for Z-UX's walk; the cards it draws are tested (ARD3-A01).

## Evidence still to come
The full preflight and the push of the final candidate wait for the safeguard PR (#59) to merge, then main merged in.

## Red-first evidence (run 7 Dec, a clone of main's migrated schema, 325 migrations, this container's own PostgreSQL 16, no Supabase stack)
Tests run against main's schema WITHOUT the migration, then against the schema WITH it (ard3_green): the tests of the db suite, D01-D12 and M01.
| Test | main (before) | with the migration (after) |
|---|---|---|
| D01 chapter row on two tests | RED: the mixed chapter shows a mean of 1 | green |
| D02 below the minimum says nothing new | RED (the plant text does not exist on main) | green |
| D04 Pemahaman | RED: a mixed chapter draws a figure | green |
| D05 Kenaikan (class) | RED: two post tests draw a gain | green |
| D06 ad-hoc reaches no cell | RED: the ad-hoc sitting reached the chapter | green |
| D09 mixed + clean chapter | RED: the mixed chapter is not withheld | green |
| D10 school Kenaikan | RED: 1 pre + 2 post and 2 pre + 1 post draw a figure | green |
| D11 the helper | RED: the helper does not exist | green |
| D12 kenaikan_awal_akhir called directly as the class's teacher | **RED: one row is answered and class.net_gain reads 'ok' for a mixed class (the pair's means leak on main)** | green: zero rows, status 'below_minimum' |
| D03 single-test byte-identity, D07 grants, D08 the gate's text, M01 the observation | pass on both: they are guards, not red-first | pass |
The page tests (A01-A06) read the working tree. Run against main d6f754e4's SOURCE (src/ taken from main, the tests unchanged), ALL SIX ARE RED: a mixed class reads «Angka gabungan ini tidak ditampilkan agar hasil bagian yang dikerjakan sedikit murid … Sekarang 5 murid; perlu 5.» (the too-few-learners words, the wrong cause), the mixed chapter row reads «Belum cukup data: 6 murid; perlu 5.», the grid shows «+12 poin» for a mixed class, the school report says «Sekarang 12 murid; perlu 5.»; and the keys are absent. They are green with the change, and each also has a plant.
D08 reads the function's definition text only; the direct call is D12.

## The readers of class.net_gain's and institution.net_gain's status (Sharon, 19:07Z item 2c): the words follow the REASON, not the status
Every reader below was read in the source; a reader that switched on status alone would have told a teacher the wrong cause. «Handling» is what it does when withheld.reason = 'definitions'.
| Reader | Handling |
|---|---|
| KartuKetiadaan (the evidence card; used by /bukti, the /pimpinan pages, the class and school reports) | the 'definitions' branch FIRST: label and one line (class key, or the school key when metric_id starts with «institution.»), nothing else; `tanpaKalimat` lets /bukti draw the line once under its pair (A01) |
| kalimatJumlah (the «Sekarang n murid; perlu m» line) and muncul.ts (the «it appears when…» line) | 'definitions' returns no sentence; muncul already returns none for a withheld figure (A01) |
| KomposisiKelas, `tiada()` (the class report's Kenaikan section, «Angka lain», A's lead) | 'definitions' first: the class line only; A's lead drops the Pemahaman clause because it needs an ok figure; the before→after lines need an ok Kenaikan (A04) |
| KomposisiKelas, chapter rows | the row's own key (A02) |
| KomposisiSekolah, `tiada()` | 'definitions' first: the school line only (A06) |
| KisiTopik (the /pimpinan grid's Kenaikan row) | the cell says «Lebih dari satu tes», the row says why once (A05) |
| /bukti page (`angka()`) | a non-ok figure goes to KartuKetiadaan with `tanpaKalimat`; the once-under-the-pair line is drawn by the page. A server page: not rendered by the selftest, for Z-UX's walk |
| /pimpinan and /pimpinan/[simpul] | ok figures go to AngkaTerkelola; every non-ok figure goes to KartuKetiadaan (handled above) |
| src/lib/pimpinan.ts, src/lib/pengajar.ts, src/app/pimpinan/page.tsx | only list metric ids and pass the envelope through; no switch on status |
| laporan/cetak/actions.ts (print) | generates through the report template (generate_report); no TypeScript figure of its own |
A class genuinely below the minimum keeps its old words in all of them (A01 and A04 assert «Belum cukup data … 4 murid; perlu 5»).

## The product-only path (Z-UX's probe, 19:51Z) and what a «chapter» is
A key correction (ajukan_koreksi_kunci by the school admin, tegaskan_koreksi_kunci by the head of department) builds a NEW release of the same chapter and moves the class's assignments to it; the finished sittings stay on the first release. So one class has sittings on two releases and two definitions of ONE chapter.
- **(a) Read:** my first detection counted distinct definitions per `plp_release_id`, so it missed this path: each release held one test. FIXED in the same restatements, no new rule: a chapter is its LINEAGE (`course_lineage_root` of the release's course; `courses.supersedes_course_id` chains), and the distinct definitions (and, for Kenaikan, pre and post definitions) are counted across every release of it. The below-minimum suppression stays per release cell, as before. Pemahaman, class Kenaikan and school Kenaikan use it; the chapter ROWS stay per release (each row is one release's own sittings on one test; two rows of the same title after a correction is a display question noted in the sweep, not built).
- **(b) Test ARD3-D13**, product calls only: five learners on the release; ajukan_koreksi_kunci as the school admin; tegaskan_koreksi_kunci as the head of department; five learners on the NEW release with its own POST_TEST definition; the class's Pemahaman and Kenaikan are withheld 'definitions'; a class with no correction draws both; plants take the lineage out of each figure. RED on main (Pemahaman drawn over the old and the corrected release, n = 11, as Z-UX saw), green with the migration. The corrected release has no approved PRE_TEST definition of its own, so the new learners' pre sittings use the original pre definition (a fixture limit: Pemahaman's withholding and the post-side count carry the test).
- **tegaskan_koreksi_kunci is NOT changed** (refusing to move started assignments would be a new rule: the owner's).
- D09's «second chapter» is now a course of its own (a release copied inside the same course is, rightly, the same chapter).

## What the first local preflight found (head c7205887 / ad68c021), and the fix
The full preflight on the real stack (suite and plants) went RED on four things of AR-D3's own making; each was fixed, none was skipped:
1. **F06-P08 (assert_metric_closure): a calculator may call NO helper function** (its real input set would be hidden). The helper `net_gain_cell_mixed` and the use of `course_lineage_root` inside the calculators were both refused. The migration no longer creates a helper: the mixed rule is the same inline expression in class and school net gain, and the lineage walk (courses.supersedes_course_id, bounded at 64 steps, so a cyclic chain ends) is a recursive CTE inside each calculator (Pemahaman, class Kenaikan, school Kenaikan). The migration ends by calling assert_metric_closure() and raising if it does not hold. This also answers Sharon's «one helper»: the platform's own rule forbids one; the rule is one inline expression, pinned by ARD3-D05 (class) and ARD3-D10 (school), and the before→after line inherits through its gate (ARD3-D08, D12). ARD3-D11 is now the closure test.
2. **UX1-S3-BUKTI-01 and W9-K01** read the /bukti page's source for the status check and the one figure rule; the pair moved into PasanganBukti, so both tests read the page and the component (the same assertions; nothing weakened).
3. **F06-S04:** the manifest's «proves» for ARD3-M01 named no artefact; it now does.
4. **The plants control** (db-bob39-gates / db-bob02-gates) was red only through F06-P08.
Lineage depth (Sharon's condition a): ARD3-D14 tests the walk inside the calculators: two corrections in a row reach the root, a cyclic chain ends and is withheld, and a plant cuts the walk's depth.
