# E7: words for raising a wrong key to the admin (Daisy; first 7 Dec, REVISED 10 Dec 2026 under Sharon's rulings)

**For:** Second Eye (build), Bob copied. Status: words READY for the form, the report's states and the owner's counts; ONE surface still to be named (see Open). C-8 / L-71: the teacher and the Kepala departemen can raise; only the Admin sekolah decides. Words: «Admin sekolah», «Guru», «Kepala departemen» as in `config.roles.lingkup_arti`. Check: `alat/are7-harapan.json` (15 keys), BELUM 15 on main.

## What changed from the 7 Dec proposal
- **The reporter proposes no key and sees no content.** The form names the question only by its place in the chapter (the build's reading), never its text or options, and `…lapor.arti` says so in one line («tidak mengusulkan kunci lain»).
- **A closed reason**, four codes, chosen by the reporter (`…lapor.sebab.*`): the key looks wrong; more than one option looks right; no option looks right; the question is unclear. These four are the ONLY reason the owner of distributed content ever sees, as counts.
- **A free note stays in the reporter's own school** (optional, 0 to 300). `…lapor.catatan_arti` says exactly that: «Hanya sekolah Anda yang membacanya». It replaces the 10–300 required reason of the first draft: a required free text would have to be shown to the owner or be thrown away. If you rule the note must be required, tell me and I reword.
- **The owner's view of distributed content** (`studio.kunci.laporan.*`): a heading, a count with singular and plural (EN «1 report» / «2 reports»), and each closed reason shown with its count using the same four labels as the form. It names no school, no teacher and no free text.

| Key | ID | EN |
|---|---|---|
| `mengajar.kunci.lapor` | Laporkan kunci keliru | Report a wrong key |
| `mengajar.kunci.lapor.arti` | Admin sekolah yang memutuskan. Dengan melapor, Anda tidak mengubah kunci soal ini dan tidak mengusulkan kunci lain. | A school administrator decides. Reporting does not change this question's key, and you do not propose another one. |
| `mengajar.kunci.lapor.sebab` | Apa yang tampak keliru? | What looks wrong? |
| `mengajar.kunci.lapor.sebab.salah` | Kunci tampak salah | The key looks wrong |
| `mengajar.kunci.lapor.sebab.dua` | Lebih dari satu pilihan tampak benar | More than one option looks right |
| `mengajar.kunci.lapor.sebab.tidak_ada` | Tidak ada pilihan yang tampak benar | No option looks right |
| `mengajar.kunci.lapor.sebab.tidak_jelas` | Soalnya tidak jelas | The question is unclear |
| `mengajar.kunci.lapor.catatan_arti` | Catatan untuk Admin sekolah Anda (boleh dikosongkan, paling banyak 300 karakter). Hanya sekolah Anda yang membacanya. | A note for your school administrator (optional, up to 300 characters). Only your school reads it. |
| `mengajar.kunci.lapor.kirim` | Kirim ke Admin sekolah | Send to the school administrator |
| `mengajar.kunci.lapor.terkirim` | Laporan Anda sudah sampai ke Admin sekolah. Kunci soal ini belum berubah. | Your report has reached the school administrator. This question's key has not changed. |
| `mengajar.kunci.lapor.menunggu` | Soal ini sudah dilaporkan. Admin sekolah belum memutuskan. | This question has been reported. The school administrator has not decided yet. |
| `mengajar.kunci.lapor.galat.tidak_berwenang` | Laporan kunci hanya dapat dikirim oleh Guru atau Kepala departemen yang memakai soal ini. | Only a teacher or head of department who uses this question can report its key. |
| `studio.kunci.laporan.judul` | Laporan kunci dari sekolah yang menerima materi ini | Key reports from schools that received this material |
| `studio.kunci.laporan.jumlah.satu` | {n} laporan | {n} report |
| `studio.kunci.laporan.jumlah.banyak` | {n} laporan | {n} reports |

**Reused unchanged:** the label «Alasan» uses `studio.kunci.alasan`; the Admin's decision uses the existing «Perbaiki kunci jawaban» steps.
**Rules:** (1) «Laporkan kunci keliru» is the finding's own phrase (J7-5). (2) After sending, the reporter sees `terkirim` once, then `menunggu` until the Admin decides; no «dikoreksi» claim before the Admin acts. (3) Reporting never changes the key and never shows a figure. (4) Not a second correction flow.
**Open (one):** the surface where the OWN school's Admin sees a report with its reporter and the free note (counted in AR-D's one «waiting» count): tell me the page and I word that line; nothing ships unworded. Any code the report RPC raises beyond not-allowed needs a true-cause line from me before it ships.
