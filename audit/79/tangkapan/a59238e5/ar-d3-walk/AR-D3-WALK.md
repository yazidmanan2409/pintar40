# AR-D3 walk: ACCEPTED in ID and EN at 1280, 390 and 320, frozen sha a59238e59e82d25a861522673b10382a6e890eba (ar79/ar-d3)

Walker: Z-UX. Remote head verified at the start and end of both runs (ar79/ar-d3 = a59238e5). Script commit c04a1ed7 (claude/audit-79-world). The product was built from the frozen sha by bangun-app.sh and run by pasang-walk.sh;
the newest migration (20270130120000) was applied first (`migration up --local`), then the world loaded from this product's migrations (ard2-kisi, then ard3-kisi).
- ID: 27 steps reached, 0 stopped, 156 assertions HIJAU, 0 MERAH (BACA.txt in id/).  EN: 0 red, ACCEPTED (BACA.txt in en/).
- Red-first on main 18e238b9 (ar-d3-merah-4/): 15 red in ID and EN. Green here: the same checks, 0 red.
- Classes: 8V (mixed, one chapter), 8X (one mixed chapter + one clean chapter), 8Z (P4-shaped: one chapter on TWO RELEASES by a product-path key correction), 8Y (two chapters, each on one test),
  8S/8T/8U (one test), 8W (below the minimum): the figures withheld where required, unchanged where must not change (8S 83/-17, 8T 93/-7, 8U 73/-27, 8Y 90/-10 with chapter rows 93%/87%, 8X's clean chapter «Pola Bilangan 89% · 6 murid», 8W's old words).
- Plants on this sha (tanam/, ID 1280): vp, vk, vl, xp, xl, zp (a figure written into a clean page) and sp, sk, w, xb, yp, yb, vlama, wlama: 19 assertions went red, exactly the 19 expected, none extra, none missing.

## What the pages now say (for Daisy; the walk asserts absence of figures and unchanged cases, not the sentences)
- 8V, 8X, 8Z /bukti: «Pemahaman» and «Kenaikan» have no figure; one line under them: «Lebih dari satu tes. Ada bab di kelas ini yang diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.»
- 8X's report: «Setiap bab, terpisah: Bangun Datar Lebih dari satu tes. Bab ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung. Pola Bilangan 89% · 6 murid»; Kenaikan carries the same class-level line.
- 8W: its old «Sudah 4 murid mengerjakan … kurang dari 5 murid» words are unchanged.

## Observations, not asserted (for Sharon and Daisy)
1. 8Z (two releases): the report's «Setiap bab, terpisah» shows two rows with the SAME title: «Pola Bilangan Lanjutan 100% · 6 murid» and «Pola Bilangan Lanjutan 67% · 5 murid», with nothing telling a reader which release or test each is. /bukti's topic list likewise shows two identically named rows (0 and 100 for «Menentukan beda barisan aritmetika.»).
2. 8Z: the readiness distribution (/bukti «Sebaran hasil», Mantap 6 / Berkembang 5) still counts all 11 learners together across the two releases. Whether that is by design is Sharon's classification (ARD3-SWEEP.md).
3. The school and cohort figures were not walked here (the world's other classes are under the minimum); AR-D3's change to the school line is covered by the page tests, not this walk.

## Limits
One school (the bootstrap tenant). The words are Daisy's judgment from the PNGs and the words_* records. DOM plants prove the checks can go red; they are not part of the evidence runs.
