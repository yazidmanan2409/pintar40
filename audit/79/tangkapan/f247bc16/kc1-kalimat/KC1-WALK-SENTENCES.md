# KC1's own sentences on screen, f247bc16168f26ce6215f3225e7ea0761672e311 (ar79/kc1-c), ID and EN at 1280/390/320

Script ar-kc1-kata.mjs (commit on claude/audit-79-world), world ard2-kisi + kc1-kisi + kc2-kisi + kc3-kisi, every correction by the product's calls only (ajukan_koreksi_kunci as a school admin, tegaskan_koreksi_kunci as the other admin or the head of department).
Capture-only: ID 0 red / ACCEPTED, EN 0 red / ACCEPTED. PNGs and words_* per width are in id/ and en/ (standar-<lang>-<width>/langkah.json).
Read as the school admin on /studio/tinjau/kunci/<correction> and /konfigurasi.

(1) The CONFIRMATION step (C1: a pending correction proposed by the second admin, over two started classes, one with a finished sitting). The sentence is in the dialog behind «Konfirmasi perbaikan» (opened, never confirmed; PNG c1-dialog-konfirmasi):
  ID: «Konfirmasi perbaikan. Hasil 1 sesi dihitung ulang. Hasil asli tetap tersimpan. Kelas yang muridnya sudah mulai mengerjakan tes ini tetap mengerjakan tes yang sama, dan hasilnya tetap dinilai dengan kunci yang diperbaiki. Hanya kelas yang belum mulai yang berpindah ke terbitan yang diperbaiki.»
  EN: «Confirm the correction. The results of 1 sittings are recalculated. The original results are kept. Classes whose students have already started this test keep working on the same test, and their results are still marked with the corrected key. Only classes that have not started move to the corrected release.»
(2) The RESULT «Selesai…»:
  ONE skipped (C2, 5 results recalculated): ID «… 1 penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; hasilnya tetap dinilai dengan kunci yang diperbaiki.»  EN «1 class assignment had already started, so it stays on the same test; its results are still marked with the corrected key.»
  SEVERAL (C3, 3 skipped, 1 recalculated; C3b, 2 skipped, 0 recalculated): ID «3 penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; …»  EN «3 class assignments had already started, so they stay on the same test; their results are still marked with the corrected key.»
  NONE (C5, nobody started): the line is absent. ID «Selesai. 0 hasil dihitung ulang pada …. Hasil asli dan jawaban murid tetap tersimpan.» and nothing after it.
(3) /konfigurasi «Yang menunggu» (C4), three notices on the one school:
  (a) with recalculated results: ID «Penilaian soal di Barisan Bilangan Awal diperbaiki pada 8 Des 2026. 5 hasil di sekolah ini dihitung ulang; 0 sertifikat sedang ditinjau. Kelas yang tetap memakai tes yang sama: 8K1 (dunia). Hasilnya tetap dinilai dengan kunci yang diperbaiki.»  EN «… 5 results at this school were recalculated; 0 certificates are under review. The class that stays on the same test: 8K1 (dunia). Its results are still marked with the corrected key.»
  (b) with ONLY skipped classes (chapter «Deret Bilangan Dua», 8O1, 8O2): ID «… Tidak ada hasil di sekolah ini yang perlu dihitung ulang. Kelas yang tetap memakai tes yang sama: 8O1 (dunia), 8O2 (dunia). …»  EN «No result at this school needed recalculating. The classes that stay on the same test: 8O1 (dunia), 8O2 (dunia). …»
  (c) a correction with nobody started: no notice (nothing left in place, and the school notice lists only corrections with something to tell).
NOT PRODUCED: the notice for a SECOND school (with only skipped classes there; and the confirming school's total-only line with no other school's class names): the world holds one school. Rests on KD1-D06.

Observations for Daisy and Sharon, not asserted:
- EN «The results of 1 sittings are recalculated» (dialog) and «1 results recalculated» (result, notice «1 results at this school were recalculated»): the count does not agree in number at 1.
- On the EN /konfigurasi the heading of the section is the Indonesian «Yang menunggu» (the notices under it are English). A word not through the lookup in EN: AR-G.
- The /bukti page for the school admin as the proposer's counterpart: the confirm button and the dialog exist for the second admin only; the head-of-department persona that confirms by function cannot open Studio in this world (not walked).
