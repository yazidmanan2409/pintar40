# DS-1 words: the school-wide Murid card names the school (Daisy, 20 Dec 2026, main 150fe59c; post-4.1)

Finding (Z-UX, S2b walk at 66bb8022): with no sitting at the school, the school-wide Murid card reads «Belum ada bukti yang memenuhi syarat untuk angka ini. Sekarang 0 murid; perlu 1. Angka ini muncul setelah murid menyelesaikan asesmen pertamanya.» on every page, class pages included, and never says which group it counts. A reader on a class page can take it for a class count.

Fix (words only, two new keys, used only where the figure is the whole school's; the class and educator keys stay unchanged):

| Key | ID | EN |
|---|---|---|
| `laporan.metrik.belum_ada_bukti.sekolah` | Belum ada bukti di sekolah ini yang memenuhi syarat untuk angka ini. | No qualifying evidence at this school for this figure yet. |
| `ketiadaan.jumlah.murid.sekolah` | Sekarang {have} murid di sekolah ini; perlu {needed}. | Students at this school so far: {have}; needed: {needed}. |

`laporan.muncul.penilaian` («Angka ini muncul setelah murid menyelesaikan asesmen pertamanya.») stays unchanged. English counts follow their label (right at 0, 1 and many). The school's own total is the only count that may show next to a withheld figure (owner's rule), so naming the school adds no figure. Machine-checkable: `alat/ards1-harapan.json` (2 new keys, red first on main). Placement: its own small unit after 4.1, or S4 if the builder prefers; the fix is at the one authority (the card's component), every page that draws it.
