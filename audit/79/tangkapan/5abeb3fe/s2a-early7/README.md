# S2a early walk 7 — ar79/s2a-konfigurasi @ 5abeb3fe (no pin, not a verdict); ID, 1280 and 390, twice in a row; head same at start and end
- Batas ketuntasan (school admin, «Tetapkan»): the form says noValidate, no browser bubble; the refusal is by the right field (mark 150, 0, 70.5: NUMBER field marked with the sentence, line, focus; mark valid + reason empty: REASON field marked), form stays open (ubah=<course>). RED on «typed input back»: after every refusal BOTH the mark and the reason are EMPTY (the reason typed with a bad mark is not back; the valid mark 70 is not back, so press 2 of the reason case flips to the number field). Hypothesis: the form's fields are not registered as eligible for the tab's restore.
- Akhiri pendaftaran, no reason chosen, explanation typed: GREEN. Select marked with «Pilih salah satu alasan yang tersedia.», focus, explanation and date kept, form open.
- Daftarkan kembali (two learners who left, made by two valid «Akhiri» presses): no kind + reason typed: GREEN, the kind select says it in that row only, reason kept, the other row has no mark. A kind and no reason: GREEN, the reason field says it in that row only, kind kept.
Not walked: the date echo of «Perpanjang peran» (asked earlier), 320.
Files: ketuntasan-id-*.jsonl, pindah-id-*.jsonl.

## Echo of the restored date on «Perpanjang peran» (5abeb3fe, ID, 1280, read 2.5 s after the refusal)
The date value is back (2040-01-15) but the echo text under the field still reads «Belum ada tanggal.» (the hint above it: «Setelah 17 Des 2036, tanggal akhir yang sekarang.»). File: roles-echo-id-1280.jsonl (row S2A-RL-P2, key echo).
