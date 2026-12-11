# E7: words for raising a wrong key to the admin (Daisy; first 7 Dec, REVISED 10 Dec 2026 under Sharon's rulings)

**For:** Second Eye (build), Bob copied. Status: words READY for the form, the report's states and the owner's counts; ONE surface still to be named (see Open). C-8 / L-71: the teacher and the Kepala departemen can raise; only the Admin sekolah decides. Words: «Admin sekolah», «Guru», «Kepala departemen» as in `config.roles.lingkup_arti`. Check: `alat/are7-harapan.json` (37 keys), BELUM 22 (the first 22 are on lane-daisy 38c12ec6) on main.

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

## The own school's section on /studio/tinjau (10 Dec; Sharon's E7 ruling: the optional note is accepted, the closed reason is REQUIRED)

Its own section in the admin's one review queue, working for the owner school's admin AND for a receiving school's admin. The two differ in what the admin may do, so the line under the heading differs (one key each; the build picks by who owns the material); nothing else differs. {sebab} is one of the four closed labels (`mengajar.kunci.lapor.sebab.*`), and the note line is drawn only when a note was written.

| Key | ID | EN |
|---|---|---|
| `studio.tinjau.laporan.judul` | Laporan kunci jawaban keliru | Wrong answer-key reports |
| `studio.tinjau.laporan.baris` | {pelapor} melaporkan satu soal. Alasan: {sebab} | {pelapor} reported a question. Reason: {sebab} |
| `studio.tinjau.laporan.catatan` | Catatan: {catatan} | Note: {catatan} |
| `studio.tinjau.laporan.buka` | Buka soal | Open the question |
| `studio.tinjau.laporan.arti.pemilik` | Anda yang memutuskan apakah kunci soal diperbaiki. Melapor tidak mengubah kunci. | You decide whether the question's key is corrected. A report does not change the key. |
| `studio.tinjau.laporan.arti.penerima` | Kunci materi ini hanya dapat diperbaiki oleh pemilik materi. Laporan ini sampai kepadanya sebagai hitungan, tanpa nama dan tanpa catatan. | Only the material's owner can correct its key. This report reaches the owner as a count, with no name and no note. |
| `studio.tinjau.laporan.kosong` | Belum ada laporan kunci jawaban. | No answer-key reports yet. |

**Rules:** (1) The receiving school's admin sees the reporter and the note (their own school's teachers) and is told plainly that the key is not theirs to correct and what reaches the owner (a count only, no name, no note). No «Buka soal» for them: the owner's question is not theirs to open. (2) The empty state says «yet», true for both. (3) **For Bob and Sharon, not words:** the receiving school's reports should NOT add to AR-D's «waiting» count, because nothing waits on that admin; only the owner school's admin has a decision to make. If you rule they count, `…arti.penerima` must then say what the admin is waiting for, and I reword.

## Addendum (12 Dec): what E7 still needed (Bob's list a to e; Sharon's checklist items 7, 8, 12)

15 more keys, ID and EN, red on main (BELUM 15), `alat/are7-harapan.json` now 37. Every state is a **word beside a line** (D5B-1): the status label (`…status.label.*`) is drawn first, the line follows. Nothing here names the owner school, a teacher or the reporter's note; nothing says «ada kendala».

| Key | ID | EN |
|---|---|---|
| `mengajar.kunci.lapor.galat.batas_harian` | Anda sudah mencapai batas laporan kunci untuk hari ini. Coba lagi besok. | You have reached today's limit of key reports. Try again tomorrow. |
| `mengajar.kunci.lapor.status.label.menunggu` | Belum diputuskan | Not decided yet |
| `mengajar.kunci.lapor.status.label.diusulkan` | Perbaikan diusulkan | Correction proposed |
| `mengajar.kunci.lapor.status.label.ditutup` | Kunci tidak diubah | Key not changed |
| `mengajar.kunci.lapor.status.menunggu_pemilik` | Laporan ini sudah sampai ke pemilik materi. Belum ada keputusan. | This report has reached the material's owner. No decision yet. |
| `mengajar.kunci.lapor.status.diusulkan` | Pemilik materi sudah mengusulkan perbaikan kunci soal ini. Perbaikan berlaku setelah dikonfirmasi orang kedua. | The owner has proposed a correction of this question's key. It takes effect once a second person confirms it. |
| `studio.tinjau.laporan.tutup` | Tidak mengubah kunci | Leave the key unchanged |
| `studio.tinjau.laporan.tutup.sebab` | Pilih alasannya | Choose the reason |
| `studio.tinjau.laporan.tutup.sebab.kunci_benar` | Kunci sudah benar | The key is correct |
| `studio.tinjau.laporan.tutup.sebab.sudah_diperbaiki` | Sudah diperbaiki | Already corrected |
| `studio.tinjau.laporan.tutup.sebab.tanpa_perubahan` | Tidak ada yang perlu diubah | Nothing needs changing |
| `mengajar.kunci.lapor.hasil.kunci_benar` | Kunci soal ini sudah diperiksa dan sudah benar. | This question's key was checked and is correct. |
| `mengajar.kunci.lapor.hasil.sudah_diperbaiki` | Kunci soal ini sudah diperbaiki sebelum laporan ini. | This question's key was corrected before this report. |
| `mengajar.kunci.lapor.hasil.tanpa_perubahan` | Laporan ini sudah diperiksa dan kunci soal tidak diubah. | This report was reviewed and the question's key was not changed. |
| `studio.tinjau.laporan.tutup.selesai` | Laporan ditutup tanpa mengubah kunci. Pelapor akan melihat alasannya. | Report closed without changing the key. The reporter will see the reason. |

**(a) Daily cap:** a true cause and a next step; no number, because the limit may change.
**(b) States** for the reporter and, for received material, the receiving school's admin: *waiting* (own school: the existing `mengajar.kunci.lapor.menunggu`; received material: `…status.menunggu_pemilik`, since the reporter's admin does not decide), *proposed* (says only that a correction is proposed and needs a second person; never which key) and *closed*. **SEEN is not worded**: if Sharon keeps it, it is the same label as *waiting* («Menunggu keputusan») with no new line. «Ditolak» / «dismissed» is deliberately not used: it reads as the reporter being rejected; the word is «Kunci tidak diubah».
**(c) Closed dismissal codes** (the owner's admin chooses one, the reporter's school sees its outcome line): `kunci_benar`, `sudah_diperbaiki`, `tanpa_perubahan`. These are MY proposed meanings; **Second Eye: if the build's codes differ in number or meaning, send me the list and I re-word; map each of yours to one of the three outcome lines until then.** `tanpa_perubahan` is also the line for any code with no line of its own.
**(d) The dismiss control** on /studio/tinjau (owner school's admin only): button `…tutup`, a required choice labelled `…tutup.sebab` with the three reasons, and the confirmation `…tutup.selesai`. Proposing a correction stays the existing «Buka soal» link into the existing flow.
**(e) Head of department:** no new key. `…lapor.galat.tidak_berwenang` already names «Guru atau Kepala departemen», and the form, states and outcomes carry no role word, so the same keys serve both. If Sharon rules the HOD form differs, tell me what differs.

## Revision (12 Dec, Sharon's E7 build-time rulings)

States are OPEN, PROPOSED, DISMISSED only (SEEN removed, not worded). Dismissal codes are exactly two, `KEY_STANDS` and `OTHER`; the reporting school sees the outcome line of the code, never the owner's reasoning. This replaces the three proposed reasons of the addendum above:

| Key | ID | EN |
|---|---|---|
| `studio.tinjau.laporan.tutup.sebab.kunci_tetap` (KEY_STANDS) | Kunci tetap berlaku | The key stands |
| `studio.tinjau.laporan.tutup.sebab.lainnya` (OTHER) | Alasan lain | Another reason |
| `mengajar.kunci.lapor.hasil.kunci_tetap` | Kunci soal ini sudah diperiksa dan tetap berlaku. | This question's key was checked and stands. |
| `mengajar.kunci.lapor.hasil.lainnya` | Laporan ini sudah diperiksa dan kunci soal tidak diubah. | This report was reviewed and the question's key was not changed. |
| `mengajar.kunci.lapor.arti.diterima` | Pemilik materi yang memutuskan. Dengan melapor, Anda tidak mengubah kunci soal ini dan tidak mengusulkan kunci lain. | The material's owner decides. Reporting does not change this question's key, and you do not propose another one. |

**Head of department:** no new word. Checked each teacher-form key for a HoD: the form, `kirim`, `terkirim`, `menunggu`, the states and the outcomes name no role; `tidak_berwenang` names Guru and Kepala departemen. ONE key read wrong for a received-material reporter, HoD or teacher: `…lapor.arti` says the school administrator decides, which is false when the material is received. Hence `…lapor.arti.diterima`: the build draws `arti` for own material and `arti.diterima` for received. `alat/are7-harapan.json`: 36 keys (22 + 14), BELUM 36 on main.

## Fix (12 Dec): INTERNAL_WORDS

`mengajar.kunci.lapor.status.label.menunggu` said «Menunggu keputusan»; «Menunggu» is in `INTERNAL_WORDS` and `mengajar.*` is an educator surface, so `t()` would throw. Now ID «Belum diputuskan», EN «Not decided yet». I checked all 21 non-staff-only keys of `are7-harapan.json` against the whole `INTERNAL_WORDS` list (case-sensitive, as the guard does): no other hit. The 15 `studio.*` keys are exempt by prefix. **From now on every words check of mine includes this guard.**
