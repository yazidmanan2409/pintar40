# E7: words for raising a wrong key to the admin (Daisy, 7 Dec 2026)

**For:** Second Eye (build), Bob copied. **Status:** PROPOSAL, 7 keys, pending E7's impact map (it confirms where the button sits and which codes the RPC raises). C-8 / L-71: the teacher and the Kepala departemen can raise; only the Admin sekolah decides. Words: «Admin sekolah», «Guru», «Kepala departemen» as in `config.roles.lingkup_arti`.

| Key | ID | EN |
|---|---|---|
| `mengajar.kunci.lapor` | Laporkan kunci keliru | Report a wrong key |
| `mengajar.kunci.lapor.arti` | Admin sekolah yang memutuskan. Dengan melapor, Anda tidak mengubah kunci soal ini. | A school administrator decides. Reporting does not change this question's key. |
| `mengajar.kunci.lapor.alasan_arti` | Tulis apa yang keliru, 10 sampai 300 karakter. Dibaca Admin sekolah. | Say what is wrong, 10 to 300 characters. The school administrator reads it. |
| `mengajar.kunci.lapor.kirim` | Kirim ke Admin sekolah | Send to the school administrator |
| `mengajar.kunci.lapor.terkirim` | Laporan Anda sudah sampai ke Admin sekolah. Kunci soal ini belum berubah. | Your report has reached the school administrator. This question's key has not changed. |
| `mengajar.kunci.lapor.menunggu` | Soal ini sudah dilaporkan. Admin sekolah belum memutuskan. | This question has been reported. The school administrator has not decided yet. |
| `mengajar.kunci.lapor.galat.tidak_berwenang` | Laporan kunci hanya dapat dikirim oleh Guru atau Kepala departemen yang memakai soal ini. | Only a teacher or head of department who uses this question can report its key. |

**Reused unchanged:** a reason outside 10–300 uses `studio.koreksi.galat.correction_reason_required` («Tuliskan alasannya, 10 sampai 300 karakter.»); the label «Alasan» uses `studio.kunci.alasan`.
**Rules:** (1) «Laporkan kunci keliru» is the finding's own phrase (J7-5). (2) After sending, the reporter sees `terkirim` once, then `menunggu` until the Admin decides; no «dikoreksi» claim before the Admin acts. (3) Reporting never changes the key and never shows a figure. (4) Not a second correction flow: the Admin's decision uses the existing «Perbaiki kunci jawaban» steps.
**Open, for E7's map:** (a) where the report appears for the Admin: it must be counted in AR-D's one «waiting» count, with a line that names the reporter and the reason; tell me the surface and I word it (no key written yet, so nothing ships unworded); (b) any code the RPC raises beyond not-allowed and the reason length: each needs a true-cause line from me before it ships.
**Check:** `alat/are7-harapan.json` (7 keys), BELUM 7 on main. kata-terlarang v3.3: no rule in scope for these keys.
