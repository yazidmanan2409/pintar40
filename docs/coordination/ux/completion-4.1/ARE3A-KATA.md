# E3a: the word batch for the first user and the three missing lines (Daisy, 7 Dec 2026)

**For:** Second Eye, Bob and Sharon. One batch, so no unit asks twice. Source of the facts: `ARE3A-IMPACT.md` on `ar79/e3a` (`ede32cfd`) and main. **Three new keys; five existing lines are confirmed to serve before pressing and are pinned unchanged** (`alat/are3a-harapan.json`: SAMA 5, BELUM 3 on main).

## (a) #4, Studio «Koreksi» (move an assignment's release): NO new line
The two existing lines already read correctly before pressing (they say «tidak bisa dipindahkan», not «gagal»): `studio.terbitan.kode.release_move_started` and `studio.terbitan.kode.release_move_no_cycle_definition`. The offered-state line and the press-time refusal are the SAME key (one code, one line). Placement as in ARE4A-KATA (visible beside the disabled button).

## (b) The three «missing» lines
| Button | What I found on main | Words |
|---|---|---|
| **#3** `QUICK_PASS_MARK_MISSING` | `mengajar.cepat.tolak.ketuntasan` already says it, in terms that hold before pressing («belum bisa disediakan untuk kelas … Admin sekolah menetapkannya di Konfigurasi → Batas ketuntasan») | **No new key.** Show the same key in the offered state. It reads the same for an assignment that predates school pass marks. |
| **#8** no chapter / list failed | `mengajar.cepat.bab.kosong` (no chapter made available to this class) EXISTS on the Uji Cepat page, but the empty state offers no way on, and `soalUjiCepat` turns any RPC error into an empty list | **Two new keys:** `mengajar.cepat.bab.kosong.jalan` (the way on, shown after the existing line: «Bab muncul di sini setelah Anda menyediakannya untuk kelas ini di «Siapkan».») and `mengajar.cepat.soal.gagal` (a failed read says so: «Daftar soal belum bisa dimuat. Muat ulang halaman, lalu coba lagi.»). An error must never draw the «empty» line. |
| **#7** result in force, certificate review | The rule EXISTS on main since migration `20270125100000` (`CERT_REVIEW_RESULT_NO_LONGER_PASSES`, with the press-time line `studio.koreksi.galat.cert_review_result_no_longer_passes`). The E3a map's «no rule anywhere (L-67)» is out of date; only the offered-state sentence is missing. | **One new key:** `studio.koreksi.sertifikat.tidak_lulus`, drawn beside the review before any decision is pressed, naming «Cabut» as the decision left: «Hasil ini, setelah dihitung ulang, tidak lagi memenuhi kriteria kelulusan, jadi sertifikatnya tidak dapat dikonfirmasi berlaku. Keputusan yang tersisa adalah «Cabut».» |

## Rules
1. For #7 the offered-state sentence replaces the «Tetap berlaku» action when the result no longer passes (the button is not offered); the press-time line stays for a stale page.
2. For #8 the three states are different and must look different: chapter empty (existing line + `.jalan`), questions empty for a chosen chapter (`mengajar.cepat.tolak.bank` wording family, unchanged), read failed (`soal.gagal`).
3. No count, no jargon, no code in any line. kata-terlarang v3.3: no rule in scope for the new keys.
4. #9 («Siap» and the f4 card) is not worded here: it depends on whether the database enforces the chapter-line rule (E4b4's map); it comes to me then.

## KC1: classes already started stay on the same test (owner's rule, via Bob 22:48Z; reworded 23:38Z)
Facts: `KC1-IMPACT.md` on `ar79/e3a` §3, §7, §8, and Second Eye's run (23:38Z): in ALL four cases (unfinished or later sitting, moved or skipped assignment) the CORRECTED key scores the sitting (`koreksi_kunci_saat_selesai` maps each presented question to its newest version and key and never reads whether the assignment moved). KC1 changes which TEST a started class sits (it stays on its current release), never which key marks it. So the lines say «the same test» and «the corrected key», never «the old key». `studio.kunci.dampak.terbuka` stays true as it is.

| Key | ID | EN | Where |
|---|---|---|---|
| `studio.kunci.konfirmasi.kelas_mulai` | Kelas yang muridnya sudah mulai mengerjakan tes ini tetap mengerjakan tes yang sama, dan hasilnya tetap dinilai dengan kunci yang diperbaiki. Hanya kelas yang belum mulai yang berpindah ke terbitan yang diperbaiki. | Classes whose students have already started this test keep working on the same test, and their results are still marked with the corrected key. Only classes that have not started move to the corrected release. | the confirmation step (beside `studio.kunci.konfirmasi.tanya`), no count |
| `studio.kunci.selesai.kelas_mulai.satu` | 1 penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; hasilnya tetap dinilai dengan kunci yang diperbaiki. | 1 class assignment had already started, so it stays on the same test; its results are still marked with the corrected key. | the result («Selesai. …»), count 1 |
| `studio.kunci.selesai.kelas_mulai.banyak` | {n} penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; hasilnya tetap dinilai dengan kunci yang diperbaiki. | {n} class assignments had already started, so they stay on the same test; their results are still marked with the corrected key. | the same, count above 1; not drawn at 0 |

Rules: no time promise; the count is assignments (the unit the migration counts); the first line is true whichever way KC1's item 5 is decided.

### KC1, Bob's three screens (22:58Z)
- **(a) Studio «Kelas» column and the preview:** covered by `studio.kunci.konfirmasi.kelas_mulai` (one line, before confirming). No second line in the column itself: the column stays a name.
- **(b) The school notice `config.koreksi_kunci.pemberitahuan`: fixed in KC1** (same screen, same rule, and «satu soal» is retired). New text: ID «Penilaian soal di {paket} diperbaiki pada {tanggal}. {a} hasil di sekolah ini dihitung ulang; {c} sertifikat sedang ditinjau.» EN «The marking in {paket} was corrected on {tanggal}. {a} results at this school were recalculated; {c} certificates are under review.» (the neutral clause of ARA-KATA §12: true for any number of corrections). The notice does NOT say which classes were left on the old key: it speaks to the school's recalculated results, and the confirmer sees the left-in-place line on the result. `periksa-kata`: BEDA 1 on main for this key, which is the expected red.
- **(c) `audit.aksi.LEARNING_RELEASE_MOVED`: unchanged.** It records a move; a skipped assignment is not a move.
- **Resolved 23:38Z:** `studio.kunci.dampak.terbuka` stays true as it is (the corrected key scores every sitting); only the three KC1 lines above changed.

### KC1, Sharon's condition (Bob 01:27Z): each other school learns its own classes that stayed on the same test
The reworded school notice (`config.koreksi_kunci.pemberitahuan`, e0862ea5) speaks of recalculated results and cannot carry class names, so ONE added line and one audit line:
| Key | ID | EN | Where |
|---|---|---|---|
| `config.koreksi_kunci.pemberitahuan.kelas_tetap.satu` | Kelas yang tetap memakai tes yang sama: {kelas}. Hasilnya tetap dinilai dengan kunci yang diperbaiki. | The class that stays on the same test: {kelas}. Its results are still marked with the corrected key. | under the school notice, ONE class of THIS school |
| `config.koreksi_kunci.pemberitahuan.kelas_tetap.banyak` | (same ID text) | The classes that stay on the same test: {kelas}. Their results are still marked with the corrected key. | the same, several classes of THIS school |
| `audit.aksi.LEARNING_RELEASE_LEFT` | Kelas tetap memakai tes yang sama setelah kunci jawaban diperbaiki | Class stayed on the same test after an answer-key correction | the audit line for a skipped assignment (sits beside `audit.aksi.LEARNING_RELEASE_MOVED`; the action code is Second Eye's: if he names it differently I keep the text and change the suffix) |
Rules: (1) `{kelas}` lists ONLY the classes of the school reading the notice, by name; (2) never another school's class, and the confirming school sees only the total (the count lines `studio.kunci.selesai.kelas_mulai.*`); (3) not drawn when the school has no such class; (4) no time promise.

### KC1, placement on /konfigurasi (Second Eye via Bob 01:40Z)
- The per-school class line is `config.koreksi_kunci.pemberitahuan.kelas_tetap.satu` / `.banyak` (already on lane-daisy since 12c908db): one extra sentence under the notice item, drawn only when `jumlah_dilewati > 0`, `{kelas}` = THIS school's own class names joined (by « , » and «dan» before the last in ID; «, » and «and» in EN, as the page already joins lists). No count is needed in the sentence.
- **New, because the item now shows for a school that has skips but no recalculated result:** the base sentence «{a} hasil … dihitung ulang; {c} sertifikat sedang ditinjau» would read «0 hasil … 0 sertifikat». For that case only, `config.koreksi_kunci.pemberitahuan.tanpa_hasil`: ID «Penilaian soal di {paket} diperbaiki pada {tanggal}. Tidak ada hasil di sekolah ini yang perlu dihitung ulang.» EN «The marking in {paket} was corrected on {tanggal}. No result at this school needed recalculating.» Drawn instead of the base sentence when `{a}` = 0 and `{c}` = 0; the class line follows it. When `{a}` > 0 or `{c}` > 0 the base sentence stays as reworded at e0862ea5.
