# AR-D3 harness v2, red first on main 18e238b9 (not an acceptance run); supersedes ar-d3-merah/

Added per Bob's ruling (17:46Z, Sharon 17:51Z): fixture ard3-kisi.sql (applied after ard2-kisi; the walk loads both) and steps K8X, K8Y.
Run at 1280, ID and EN, AUDIT_BRANCH=main, AUDIT_SHA=18e238b9304fc32696cfcd19f32901eb9bbe3ab1. Verdict FAILED, 9 assertions MERAH in both languages.

Red for the product's reason:
- 8V (mixed, one chapter): 4 (Pemahaman 83% and Kenaikan -17 poin on /bukti; Pemahaman kelas 83%, -17 poin, 100,0% → 83,3% on the report)
- 8X (chapter «Bangun Datar» MIXED 3+3, chapter «Pola Bilangan» single-test; 6 learners): 5 — /bukti Pemahaman 90% and Kenaikan -10 poin; report
  «Pemahaman kelas: 90%», «-10 poin», «100,0% → 90,3%», and the mixed chapter's row «Bangun Datar 92% · 6 murid» (a pooled figure of two tests)

Green and must stay green (must-not-change):
- 8X: chapter B's row «Pola Bilangan 89% · 6 murid» KEEPS its figure; its topic cells (beda barisan 67, suku berikutnya 100) and its three «Lebih dari satu tes» sentences
- 8Y (two chapters, each on ONE test; 5 learners): Pemahaman 90% / Kenaikan -10 poin / 100,0% → 90,0% and its chapter rows «Bangun Datar 93% · 5», «Pola Bilangan 87% · 5»
  (the cross-chapter figure; whether it should be withheld is the owner's open question, AR-D3 does not change it)
- 8S 83%/-17, 8T 93%/-7, 8U 73%/-27; 8W no chapter figure and its sentence; 8V's three topic sentences; no sideways scroll; PRE-sidang and PRE-bab (the sittings per class and chapter)

Plants run on main (tanam-main/; DOM only): sp, sk, w, xb, yp, yb turn D3-K8S-bukti/-lap, D3-W-bukti, D3-X-bab-bersih-tetap, D3-Y-bukti and D3-Y-bab-tetap red.
Not run here (need a build where 8V and 8X are already clean): vp, vk, vl, xp, xl — run on the frozen AR-D3 sha.
