# AR-D3 harness, red first on main 18e238b9 (not an acceptance run)

Harness: audit/perjalanan/ar-d3.mjs (AR-D2's fixture ard2-kisi unchanged; nothing is written). Run at 1280, ID and EN, AUDIT_BRANCH=main,
AUDIT_SHA=18e238b9304fc32696cfcd19f32901eb9bbe3ab1 (tree-identical to ar79/ar-d2 63b91e6b). Verdict FAILED, 4 assertions MERAH, in both languages.

Red for the product's reason (8V, mixed, 3 on v1 + 3 on v2):
- /mengajar/8v/bukti: «Pemahaman 83%» and «Kenaikan -17 poin» (EN: Comprehension 83%, Gain -17 points)
- /edukator/ringkasan 8V: «Pemahaman kelas: 83%», «-17 poin» and the pair «100,0% → 83,3%»

Green and must stay green (must-not-change): 8S 83% / -17, 8T 93% / -7, 8U 73% / -27 on /bukti and the report, with «Dari 5 murid · minimum 5»
and the pair; 8W (4 learners) no chapter figure and its sentence unchanged; 8V's three AR-D2 topic sentences on both pages; PRE sittings; no sideways scroll.

Plants (DOM only, this browser): on main sp, sk, w turn D3-K8S-bukti, D3-K8S-lap and D3-W-bukti red (tanam-main/). vp, vk, vl (a figure written into 8V's pages)
can only be proved on a build where 8V is already clean; they are run on the frozen AR-D3 sha.

Not in the world, not asserted: a class with one mixed and one single-test chapter. What the page says instead of the figures is Daisy's judgment (words_* and PNGs).
