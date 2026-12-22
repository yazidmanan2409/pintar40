# The 814: state-claiming sentences not read before (Daisy, 22 Dec 2026)

Read on `origin/main` @ `7ced3343c`, by reading only; nothing run or rendered. Each row: the key, the line that draws it, and the verdict. **MISLEADS**: a person would act wrongly, or believe something is safe, saved, counted or finished when it is not. The wording for a MISLEADS row is in `../KALIMAT-BERGANTUNG-KEADAAN-DAISY.md` or was sent by message. No wording is given for IMPRECISE; it is collected for after 4.1.

How far TRUE goes: for a sentence about a rule, a figure or a refusal, the drawing line or the mapping from the database code, and the database rule where the sentence depends on one that could fail it; for a heading, label or status word, that it is drawn beside its own state. No refusal was provoked and no page was opened.

**Read: 625 of 814. Unread: 189 (UNVERIFIED).**

## (a) What a learner is told before, during and after an assessment

26 of 26 read: 25 TRUE, 1 NOT DRAWN.

| Key | Drawn at | Verdict |
|---|---|---|
| `map.kosong` | `app/belajar/[tugas]/peta/page.tsx:82` | TRUE: the page needs the assignment to be listed, and every lesson of a listed assignment can be opened (`learner_lessons`) |
| `lesson.example.done` | `app/belajar/_components/LessonPlayer.tsx:168` | TRUE |
| `umpanbalik.kirim.bukan_milik` | `app/belajar/umpan-balik/[siklus]/page.tsx:62` | TRUE |
| `lesson.saved` | `app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx:104` | TRUE: drawn only while the server holds the page on screen |
| `pembelajaran.kosong` | `app/belajar/page.tsx:422` | TRUE |
| `pemeliharaan.darurat.arti_kelas` | `app/pemeliharaan/page.tsx:55` | TRUE |
| `pemeliharaan.darurat.arti` | `app/pemeliharaan/page.tsx:61` | TRUE |
| `pemeliharaan.darurat.judul_kelas` | `app/pemeliharaan/page.tsx:54` | TRUE |
| `pemeliharaan.darurat.judul` | `app/pemeliharaan/page.tsx:60` | TRUE |
| `belajar.tanpa_kelas` | `app/belajar/page.tsx:428` | TRUE |
| `pemeliharaan.pita.murid` | `components/pemeliharaan/PengingatPemeliharaan.tsx:141` | TRUE |
| `pemeliharaan.kembali.arti` | `app/pemeliharaan/page.tsx:132` | TRUE: also drawn if the status cannot be read |
| `pemeliharaan.kira_belum` | `app/pemeliharaan/page.tsx:75` | TRUE |
| `assist.none` | drawn nowhere found | NOT DRAWN: no drawing site found |
| `pemeliharaan.aman` | `app/pemeliharaan/page.tsx:81` | TRUE |
| `soal.tak_terkait` | `app/mengajar/[kelas]/soal/page.tsx:185` | TRUE |
| `siklus.lihat_langkah` | `components/siklus/PanelLanjut.tsx:72` | TRUE |
| `umpanbalik.kirim.tak_pasti` | `lib/umpanbalik-kontrak.ts:318` | TRUE |
| `tur.nt.2.judul` | `lib/tur.ts:76` | TRUE: a new assignment needs both assessments (`assign_release_blockers`) |
| `tur.nt.3.isi` | `lib/tur.ts:78` | TRUE |
| `umpanbalik.kirim.tutup` | `lib/umpanbalik-kontrak.ts:314` | TRUE |
| `tur.nt.1.isi` | `lib/tur.ts:74` | TRUE |
| `tur.sm.3.isi` | `lib/tur.ts:114` | TRUE |
| `umpanbalik.kirim.belum_lengkap` | `lib/umpanbalik-kontrak.ts:316` | TRUE |
| `tur.sm.2.judul` | `lib/tur.ts:112` | TRUE: a new assignment needs both assessments (`assign_release_blockers`) |
| `tur.nt.5.judul` | `lib/tur.ts:82` | TRUE |

## (b) What a teacher is told on a form or confirmation that changes something for learners

289 of 289 read: 261 TRUE, 17 IMPRECISE, 8 NOT DRAWN, 3 RECORDED.

| Key | Drawn at | Verdict |
|---|---|---|
| `mengajar.bukti.pd.arti` | `app/mengajar/[kelas]/bukti/page.tsx:149` | TRUE |
| `mengajar.layak.terbit` | `app/mengajar/page.tsx:170` | RECORDED: «diterbitkan sekolah» for a PINTAR chapter is already in the record |
| `studio.terbitan.kode.release_school_not_allowed` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `studio.catatan.petunjuk_ganti` | `components/studio/CatatanPeninjau.tsx:128` | TRUE |
| `atur.keadaan.dinilai` | `app/mengajar/[kelas]/siapa/page.tsx:72` | IMPRECISE: «guru» also when a department head or school admin ended it (row 2 family) |
| `studio.paket.masalah.workbook_question_unknown` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `mengajar.akhiri.jenis.withdrawn` | `components/mengajar/AkhiriPenugasan.tsx:88` (built name) | TRUE |
| `pengerjaan.galat.sitting_emergency_held` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `studio.catatan.galat.note_text_invalid` | `lib/catatan-kontrak.ts:35` (built name) | TRUE |
| `studio.soal.ringkasan_galat` | `components/studio/SoalKerja.tsx:109` | TRUE |
| `mengajar.ulang.tak_diketahui` | `app/mengajar/[kelas]/ulang/page.tsx:126` | TRUE |
| `studio.paket.revisi_penjelasan` | `app/studio/paket/[course]/page.tsx:751` | TRUE |
| `studio.konten.kode.content_created_not_ingested` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.integritas.rujukan.hasil.NO_FURTHER_ACTION` | `app/studio/integritas/page.tsx:233` (built name) | TRUE |
| `studio.paket.masalah.option_misconception_unknown` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.kuis.tanpa_kelas` | drawn nowhere found | NOT DRAWN: no `/studio/kuis` page |
| `evaluasi.akun_tidak_ada` | `app/akun/page.tsx:47` | TRUE |
| `studio.paket.periksa_isi_arti` | `app/studio/paket/[course]/page.tsx:683` | TRUE |
| `studio.kunci.selesai.kelas_mulai.banyak` | `app/studio/tinjau/kunci/[koreksi]/page.tsx:105` | TRUE: every sitting in every class is scored with the corrected key (`20270131100000`) |
| `mengajar.cepat.hasil.belum` | `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx:112` | TRUE |
| `mengajar.kesempatan.berlaku` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:184` | TRUE |
| `studio.tinjau.kosong` | `app/studio/tinjau/page.tsx:159` | TRUE |
| `mengajar.siapa.judul` | `app/mengajar/[kelas]/siapa/page.tsx:186` | TRUE |
| `mengajar.ulang.tolak.review_assignment_closed` | `app/mengajar/[kelas]/ulang/page.tsx:97` | TRUE |
| `studio.soal.arti` | `app/studio/paket/[course]/page.tsx:455` | IMPRECISE: «hanya staf Studio sekolah ini»: an Admin PINTAR sees it too |
| `mengajar.soal.kunci_diperbaiki` | `app/mengajar/[kelas]/soal/page.tsx:138` | TRUE |
| `kesehatan.belum_cukup` | drawn nowhere found | NOT DRAWN: no drawing site found |
| `mengajar.kunci.lapor.status.diusulkan` | `app/mengajar/[kelas]/soal/page.tsx:157` | TRUE |
| `studio.paket.pindah.sekarang` | `app/studio/kanonik/page.tsx:193` | TRUE |
| `studio.kunci.alasan.arti` | `components/studio/SoalKerja.tsx:322` | TRUE |
| `mengajar.baris.tidak_dihitung` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:161` | TRUE |
| `studio.terbitan.kode.release_exists` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `studio.koreksi.galat.cert_review_result_no_longer_passes` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `studio.kembali.arti` | `components/studio/LangkahTerbit.tsx:229` | TRUE |
| `mengajar.peserta.kosong` | `lib/mengajar.ts:89` | TRUE |
| `studio.kunci.selesai.kelas_mulai.satu` | `app/studio/tinjau/kunci/[koreksi]/page.tsx:105` | TRUE: as above |
| `pengerjaan.galat.sitting_already_ended` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `mengajar.ulang.tolak.review_not_in_class` | `app/mengajar/[kelas]/ulang/page.tsx:87` (built name) | TRUE |
| `evaluasi.berakhir` | drawn nowhere found | NOT DRAWN: no drawing site found |
| `mengajar.siap.pilih.kosong` | `app/mengajar/[kelas]/siapkan/page.tsx:156` | TRUE |
| `studio.ai.hak_petunjuk` | `components/studio/DrafAi.tsx:177` | TRUE |
| `atur.akhiri.ok_nilai` | `app/mengajar/[kelas]/siapa/page.tsx:77` | TRUE |
| `mengajar.materi.ada_perbaikan` | `app/mengajar/[kelas]/page.tsx:255` | TRUE |
| `mengajar.murid.kosong` | `app/mengajar/[kelas]/page.tsx:344` | TRUE |
| `studio.state.explain.TERBIT` | `app/studio/paket/[course]/page.tsx:417` | TRUE |
| `mengajar.murid1.gerbang` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:113` | TRUE |
| `studio.beranda.tak_ada_tugas` | `app/studio/page.tsx:137` | TRUE |
| `studio.koreksi.galat.cert_review_decision_invalid` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `studio.terbitan.kode.release_move_no_cycle_definition` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `mengajar.berjalan.tanpa_tutup` | `lib/berjalan-tampil.ts:21` | TRUE |
| `studio.soal.riwayat.tetap` | `components/studio/SoalKerja.tsx:251` | TRUE |
| `atur.panel.tanpa_tindakan` | `components/mengajar/AturPengerjaan.tsx:86` | TRUE |
| `studio.unggah.ringkasan_arti` | `components/unggah/PanelUnggah.tsx:296` | TRUE |
| `studio.langkah.periksa.keadaan.basi` | `components/studio/LangkahTerbit.tsx:214` | TRUE |
| `mengajar.cepat.pilih.kosong` | `app/mengajar/[kelas]/uji-cepat/page.tsx:336` | TRUE |
| `mengajar.soal.semua_tepat` | `app/mengajar/[kelas]/soal/page.tsx:190` | IMPRECISE: means all who were asked it, the count above says how many; also includes time-outs |
| `mengajar.baris.tanpa_hasil_resmi` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:192` | TRUE |
| `studio.paket.masalah.workbook_value_unknown` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `mengajar.siapa.catatan` | `app/mengajar/[kelas]/siapa/page.tsx:187` | IMPRECISE: says three lists; the page shows up to seven states |
| `mengajar.akhiri.jenis` | `components/mengajar/AkhiriPenugasan.tsx:82` | TRUE |
| `studio.templat.cara.6` | `components/unggah/templat.ts:279` | TRUE |
| `studio.langkah.buat.arti` | `components/studio/langkah.ts:134` (built name) | TRUE |
| `studio.paket.masalah.revision_course_unknown` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `galat.ai_paket_lolos_periksa_setelah` | `components/studio/DrafAi.tsx:115` | TRUE |
| `mengajar.cepat.hasil.nilai_belum` | `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx:161` | TRUE |
| `studio.paket.masalah.option_reason_missing` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.konten.kode.content_reviewer_not_caller` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `mengajar.layak.kelas_baru` | `app/mengajar/page.tsx:189` | TRUE |
| `studio.hambatan.readiness_no_release` | `lib/terbitan-kontrak.ts:148` (built name) | TRUE |
| `galat.ai_tanpa_tujuan` | `components/studio/DrafAi.tsx:78` | TRUE |
| `mengajar.ulang.riwayat_kosong` | `app/mengajar/[kelas]/ulang/page.tsx:172` | TRUE |
| `studio.langkah.judul` | `components/studio/LangkahTerbit.tsx:351` | TRUE |
| `mengajar.sedia.kode.assign_class_invalid` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `studio.integritas.NO_CONCERN` | `app/studio/integritas/page.tsx:161` (built name) | TRUE |
| `atur.keadaan.tidak_dihitung` | `app/mengajar/[kelas]/siapa/page.tsx:73` | IMPRECISE: «guru» also when a department head or school admin ended it (row 2 family) |
| `mengajar.sedia.kode.assign_cycle_overlap` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `mengajar.langkah.f3w` | drawn nowhere found | NOT DRAWN: no drawing site found |
| `studio.paket.kode.package_has_problems` | `lib/unggah-kontrak.ts:230` (built name) | TRUE |
| `studio.terbitan.kode.release_state_invalid` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `mengajar.cepat.bab.kosong.jalan` | `app/mengajar/[kelas]/uji-cepat/page.tsx:310` | TRUE |
| `galat.ai_belum_diterima` | `components/studio/ai-kata.tsx:15` | TRUE |
| `studio.terbitan.kode.release_same_person` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `studio.terbitan.kode.release_publish_not_allowed` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `mengajar.sedia.kode.assign_class_stopped` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `mengajar.murid1.dikoreksi` | `components/CatatanHitungUlang.tsx:33` | TRUE |
| `studio.kunci.tolak.arti` | `app/studio/tinjau/kunci/[koreksi]/page.tsx:130` | TRUE |
| `studio.hambatan.pola.implausible_distractor` | `lib/terbitan-kontrak.ts:155` (built name) | TRUE |
| `studio.paket.masalah.lain` | `lib/unggah-kontrak.ts:218` | TRUE |
| `studio.definisi.petunjuk.keselamatan` | `lib/aturan-asesmen.ts:64` | TRUE |
| `studio.paket.masalah.item_parallel_cycle_mixed` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.terbitan.kode.release_input_invalid` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `studio.integritas.catatan.arti` | `app/studio/integritas/page.tsx:163` | TRUE |
| `mengajar.berjalan.kosong` | `app/mengajar/[kelas]/page.tsx:208` | TRUE |
| `mengajar.murid1.tujuan_tidak_dihitung` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:236` | TRUE |
| `studio.catatan.i5` | `components/studio/CatatanPeninjau.tsx:71` | TRUE |
| `mengajar.akhiri.jenis.ended` | `components/mengajar/AkhiriPenugasan.tsx:88` (built name) | TRUE |
| `studio.hambatan.readiness_text_warning` | `lib/terbitan-kontrak.ts:148` (built name) | TRUE |
| `mengajar.bukti.mulai` | `components/bukti/KeadaanHariIni.tsx:108` | TRUE |
| `kesempatan.arti` | `app/konfigurasi/kesempatan/page.tsx:36` | IMPRECISE: «Guru meminta» also when a department head or school admin asked (row 2 family) |
| `studio.soal.masalah.item_use_no_test` | `lib/soal-kontrak.ts:44` (built name) | TRUE |
| `mengajar.sedia.kode.assign_line_held` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `kesiapan.catatan` | `app/mengajar/[kelas]/bukti/page.tsx:242` | TRUE |
| `studio.tinjau.laporan.tutup.selesai` | `app/studio/tinjau/page.tsx:113` | TRUE |
| `studio.hambatan.lain` | `lib/terbitan-kontrak.ts:149` | TRUE |
| `mengajar.cepat.hidup.catatan` | `app/mengajar/[kelas]/siapa/page.tsx:251` | TRUE |
| `studio.unggah.tersimpan` | `components/unggah/PanelUnggah.tsx:363` | TRUE |
| `pengembangan.daftar.PENDING` | `components/laporan/KomposisiPengembangan.tsx:85` | TRUE |
| `mengajar.kelas.kepala.dibuka.tak_seorang` | `lib/kepala-kelas.ts:29` | TRUE |
| `studio.paket.masalah.package_empty` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `atur.izinkan.alasan_arti` | `components/mengajar/AturPengerjaan.tsx:194` | TRUE |
| `mengajar.murid1.hasil_arti` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:170` | TRUE |
| `studio.temuan.kosong` | `app/studio/paket/[course]/page.tsx:688` | TRUE |
| `studio.koreksi.sertifikat.tidak_lulus` | `app/konfigurasi/sertifikat/page.tsx:203` | TRUE |
| `studio.catatan.galat.note_exists` | `lib/catatan-kontrak.ts:35` (built name) | TRUE |
| `mengajar.sedia.kode.assign_pre_test_missing` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `studio.paket.masalah.workbook_column_missing` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.tinjau.laporan.tutup.sebab.kunci_tetap` | `lib/laporan-kunci-kontrak.ts:54` | TRUE |
| `mengajar.cepat.bab.arti` | `app/mengajar/[kelas]/uji-cepat/page.tsx:325` | RECORDED: «diterbitkan sekolah» for a PINTAR chapter is already in the record |
| `studio.konten.kode.content_rationale_owed` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `mengajar.langkah.f1` | `components/mengajar/menunggu.ts:17` | TRUE |
| `studio.kanonik.kosong` | `app/studio/kanonik/[terbitan]/page.tsx:37` | IMPRECISE: said of the whole school when the one package opened is no longer permitted |
| `studio.refused` | `app/studio/layout.tsx:34` | TRUE |
| `studio.konten.kode.content_seal_check_errors` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `mengajar.siapa.kosong` | `app/mengajar/[kelas]/siapa/page.tsx:232` | TRUE |
| `mengajar.cepat.hidup.siapa` | `app/mengajar/[kelas]/uji-cepat/page.tsx:166` | TRUE |
| `mengajar.murid1.tujuan` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:227` | TRUE |
| `pengembangan.tanpa_paket` | `components/laporan/KomposisiPengembangan.tsx:114` | TRUE |
| `mengajar.soal.kosong` | `app/mengajar/[kelas]/soal/page.tsx:117` | TRUE |
| `studio.catatan.i5_guru` | `components/studio/CatatanPeninjau.tsx:71` | TRUE |
| `mengajar.murid1.tujuan_arti` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:229` | TRUE |
| `studio.konten.kode.content_transition_invalid` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.terbitan.kode.release_not_ready` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `pengembangan.langkah` | `components/laporan/KomposisiPengembangan.tsx:58` | TRUE |
| `studio.soal.galat.revision_not_published` | `lib/soal-kontrak.ts:29` (built name) | TRUE |
| `mengajar.murid1.tujuan_arti_dihitung` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:229` | TRUE |
| `studio.unggah.media_arti` | `components/unggah/PanelUnggah.tsx:320` | TRUE |
| `kesiapan.belum_post_test` | `lib/nilai-metrik.ts:90` | TRUE |
| `mengajar.kunci.lapor.status.menunggu_pemilik` | `app/mengajar/[kelas]/soal/page.tsx:155` | TRUE |
| `studio.konten.kode.content_mark_stale` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.soal.kosong` | `app/studio/paket/[course]/page.tsx:465` | TRUE |
| `studio.konten.kode.content_publish_check_errors` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.langkah.tunggu.wewenang` | `components/studio/LangkahTerbit.tsx:332` | TRUE |
| `studio.catatan.galat.note_not_allowed` | `lib/catatan-kontrak.ts:35` (built name) | TRUE |
| `studio.paket.kosong` | `app/studio/bank/page.tsx:180` | TRUE |
| `mengajar.layak.sebab` | `app/mengajar/page.tsx:172` | IMPRECISE: the release may still lack a pass mark or a test; the next page says so before the press |
| `studio.koreksi.galat.correction_open_revision` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `studio.ai.tanpa_teks` | `components/studio/DrafAi.tsx:79` | TRUE |
| `studio.kuis.tidak_tersedia` | drawn nowhere found | NOT DRAWN: no `/studio/kuis` page |
| `studio.unggah.contoh_arti` | `components/unggah/PanelUnggah.tsx:226` | TRUE |
| `pengembangan.kosong` | `app/edukator/ringkasan/page.tsx:205` | TRUE |
| `studio.soal.alasan_ditarik` | `app/studio/bank/page.tsx:208` | TRUE |
| `mengajar.langkah.f6w` | `app/mengajar/[kelas]/langkah/page.tsx:84` | TRUE |
| `studio.integritas.ditinjau.kosong` | `app/studio/integritas/page.tsx:180` | TRUE |
| `studio.terbitan.kode.release_not_allowed` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `mengajar.murid1.tugas_kosong` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:150` | TRUE |
| `mengajar.materi.berakhir` | `app/mengajar/[kelas]/page.tsx:301` | TRUE |
| `studio.integritas.kosong` | `app/studio/integritas/page.tsx:146` | TRUE |
| `atur.meta.dinilai` | `lib/pengerjaan-tampil.ts:70` | TRUE |
| `studio.hambatan.readiness_not_validated` | `lib/terbitan-kontrak.ts:148` (built name) | TRUE |
| `studio.konten.kode.content_approve_check_errors` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.kuis.bab_kosong` | drawn nowhere found | NOT DRAWN: no `/studio/kuis` page |
| `studio.definisi.petunjuk.ragu` | `lib/aturan-asesmen.ts:65` | TRUE |
| `pengerjaan.galat.sitting_failed` | `lib/pengerjaan-kontrak.ts:57` | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `studio.templat.cara.4` | `components/unggah/templat.ts:279` | TRUE |
| `pengembangan.tanda` | `components/laporan/KomposisiPengembangan.tsx:116` | TRUE |
| `studio.bucket.ACTION_REQUIRED` | `app/studio/page.tsx:122` (built name) | TRUE |
| `studio.konten.kode.content_withdraw_not_allowed` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `mengajar.murid1.tujuan_kosong` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:240` | TRUE |
| `pengerjaan.galat.sitting_learner_suspended` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `studio.soal.galat.draft_failed` | `lib/catatan-kontrak.ts:37` | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `atur.minta.arti` | `components/mengajar/AturPengerjaan.tsx:176` | TRUE |
| `mengajar.murid1.dihitung_ulang` | `components/CatatanHitungUlang.tsx:33` | TRUE |
| `mengajar.langkah.f4w` | `components/mengajar/menunggu.ts:21` | TRUE |
| `studio.kuis.kosong` | drawn nowhere found | NOT DRAWN: no `/studio/kuis` page |
| `pengerjaan.galat.sitting_class_stopped` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `mengajar.sedia.kode.assign_not_live` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `studio.koreksi.galat.correction_proposer_lapsed` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `kesempatan.baris.hasil_tak_diketahui` | `lib/pengerjaan-kontrak.ts:200` | TRUE |
| `kesempatan.kosong` | `components/kesempatan/DaftarAntrean.tsx:59` | TRUE |
| `studio.langkah.ditarik.arti` | `components/studio/LangkahTerbit.tsx:396` | TRUE |
| `studio.catatan.galat.note_not_sealed` | `lib/catatan-kontrak.ts:35` (built name) | TRUE |
| `mengajar.sedia.kode.assign_release_not_published` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `studio.langkah.terbit.nanti` | `components/studio/LangkahTerbit.tsx:411` | TRUE |
| `studio.konten.kode.content_reviewer_required` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.unggah.mudah_penjelasan` | `app/studio/unggah/page.tsx:162` | TRUE |
| `studio.templat.cara.3` | `components/unggah/templat.ts:279` | TRUE |
| `studio.integritas.rujukan.lanjut.NO_FURTHER_ACTION` | `lib/integritas-kontrak.ts:30` (built name) | TRUE |
| `studio.temuan.akui_semua` | `components/studio/TemuanKelompok.tsx:70` | TRUE |
| `mengajar.kelas.kepala.tanpa_murid` | `lib/kepala-kelas.ts:25` | TRUE |
| `studio.paket.masalah.media_not_uploaded` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `mengajar.siapa.sedang` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:24` | TRUE |
| `galat.ai_belum_diterima_satu` | `components/studio/ai-kata.tsx:15` | TRUE |
| `kesehatan.belum_dikalibrasi` | `supabase/migrations/20260918160000_question_health_trail.sql:59` | TRUE: a signal with no threshold is not flagged |
| `mengajar.murid1.dihitung_ulang_alasan` | `components/CatatanHitungUlang.tsx:37` | TRUE |
| `studio.tinjau.laporan.kosong` | `app/studio/tinjau/page.tsx:117` | TRUE |
| `pengerjaan.galat.sitting_fence_busy` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `mengajar.cepat.hasil.muncul` | `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx:118` | TRUE |
| `studio.soal.tersimpan_periksa` | `lib/soal-layar.ts:104` | TRUE |
| `mengajar.murid1.tujuan_belum_uji` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:234` | TRUE |
| `mengajar.siap.sampai.kosong` | `app/mengajar/[kelas]/page.tsx:247` | TRUE |
| `mengajar.siapa.kosong_peserta` | `lib/mengajar.ts:92` | TRUE |
| `mengajar.cepat.tolak.ketuntasan` | `app/mengajar/[kelas]/uji-cepat/page.tsx:258` | TRUE |
| `studio.state.explain.READY` | `app/studio/paket/[course]/page.tsx:422` (built name) | TRUE |
| `mengajar.sedia.batas_belum` | `app/mengajar/[kelas]/siapkan/page.tsx:234` | TRUE |
| `studio.paket.masalah.workbook_question_without_options` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `mengajar.materi.sub` | `app/mengajar/[kelas]/page.tsx:231` | TRUE |
| `studio.konten.kode.content_check_errors` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `mengajar.bukti.intro_peserta` | `lib/mengajar.ts:95` | IMPRECISE: its second sentence, about counts held and needed, is drawn also when the figures are shown |
| `mengajar.ulang.belum_uji` | `app/mengajar/[kelas]/ulang/page.tsx:124` | TRUE |
| `mengajar.kelas.kosong` | `app/mengajar/page.tsx:205` | TRUE |
| `studio.definisi.petunjuk.jumlah` | `lib/aturan-asesmen.ts:62` | TRUE |
| `pengembangan.paket_kosong` | drawn nowhere found | NOT DRAWN: no drawing site found |
| `studio.langkah.arti` | `components/studio/LangkahTerbit.tsx:352` | TRUE |
| `studio.terbitan.kode.release_move_target_unavailable` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `studio.koreksi.galat.correction_item_not_published` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `studio.unggah.simpan_arti` | `components/unggah/PanelUnggah.tsx:354` | TRUE |
| `studio.kembali.jalan_unggah` | `components/studio/LangkahTerbit.tsx:325` | TRUE |
| `studio.unggah.tanpa_sekolah` | `components/unggah/PanelUnggah.tsx:204` | TRUE |
| `studio.paket.masalah.package_could_not_be_saved` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `atur.akhiri.legenda` | `components/mengajar/AturPengerjaan.tsx:127` | TRUE |
| `studio.paket.masalah.workbook_lesson_unknown` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.koreksi.galat.correction_sitting_not_affected` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `mengajar.materi.kosong` | `app/mengajar/[kelas]/page.tsx:237` | IMPRECISE: also drawn when every material has ended and is listed just below |
| `studio.catatan.galat.note_library_content` | `lib/catatan-kontrak.ts:35` (built name) | TRUE |
| `studio.paket.terbit_bukan_tugas` | `components/studio/LangkahTerbit.tsx:376` | TRUE |
| `studio.paket.masalah.workbook_chapter_unknown` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.terbitan.kode.release_course_not_approved` | `lib/galat-kontrak.ts:473` (built name) | TRUE |
| `studio.konten.kode.content_seal_not_allowed` | `lib/galat-kontrak.ts:476` (built name) | TRUE |
| `studio.kunci.selesai.satu` | `app/studio/tinjau/kunci/[koreksi]/page.tsx:102` | TRUE |
| `studio.kunci.tidak_dapat_dibuka` | `app/studio/tinjau/kunci/[koreksi]/page.tsx:53` | TRUE |
| `studio.unggah.templat_arti` | `components/unggah/PanelUnggah.tsx:219` | TRUE |
| `studio.unggah.masalah_judul` | `components/unggah/PanelUnggah.tsx:415` | TRUE |
| `mengajar.murid.sub` | `app/mengajar/[kelas]/page.tsx:336` | TRUE |
| `mengajar.bukti.intro` | `app/mengajar/[kelas]/bukti/page.tsx:133` | IMPRECISE: its second sentence, about counts held and needed, is drawn also when the figures are shown |
| `mengajar.sedia.kode.assign_exposed_content` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `mengajar.murid1.gerbang_tanpa_tujuan` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:238` | TRUE |
| `studio.definisi.wajib` | `app/studio/definisi/page.tsx:118` | TRUE |
| `atur.akhiri.ok_tidak` | `app/mengajar/[kelas]/siapa/page.tsx:77` | TRUE |
| `studio.paket.masalah.workbook_sheet_missing` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `mengajar.ulang.murid_kosong` | `app/mengajar/[kelas]/ulang/page.tsx:111` | TRUE |
| `studio.koreksi.galat.correction_not_ready` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `mengajar.murid1.hasil_kosong` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:174` | TRUE |
| `studio.soal.galat.draft_edit_conflict` | `lib/soal-kontrak.ts:29` (built name) | TRUE |
| `studio.koreksi.galat.correction_failed` | `lib/soal-kontrak.ts:110` (built name) | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `mengajar.instrumen.sertifikat.arti` | `app/mengajar/[kelas]/siapkan/page.tsx:260` | RECORDED: «diterbitkan sekolah» for a PINTAR chapter is already in the record |
| `mengajar.materi.ditarik_pada` | `app/mengajar/[kelas]/page.tsx:307` | TRUE |
| `mengajar.ulang.gerbang` | `app/mengajar/[kelas]/ulang/page.tsx:126` | TRUE |
| `galat.ai_gagal` | `components/studio/DrafAi.tsx:121` | TRUE |
| `pengerjaan.galat.attempt_not_limited` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `mengajar.murid1.ditarik` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:110` | TRUE |
| `studio.langkah.tunggu.penyusun` | `components/studio/LangkahTerbit.tsx:332` | TRUE |
| `pengembangan.belum_mulai` | `components/laporan/KomposisiPengembangan.tsx:61` | TRUE |
| `studio.soal.galat.draft_sealed` | `lib/soal-kontrak.ts:29` (built name) | TRUE |
| `studio.paket.masalah.workbook_course_row_missing` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `studio.kanonik.izin_berlaku` | `app/studio/kanonik/page.tsx:225` | TRUE |
| `studio.definisi.batas` | `app/studio/definisi/page.tsx:107` | TRUE |
| `mengajar.cepat.hasil.belum_cukup` | `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx:116` | TRUE |
| `studio.paket.masalah.item_correct_missing` | `lib/unggah-kontrak.ts:217` (built name) | TRUE |
| `pengerjaan.galat.window_assignment_ended` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `kesempatan.baris.hasil_gerbang` | `lib/pengerjaan-kontrak.ts:200` | TRUE |
| `studio.kunci.selesai` | `app/studio/tinjau/kunci/[koreksi]/page.tsx:102` | TRUE |
| `studio.koreksi.galat.correction_concurrent` | `lib/soal-kontrak.ts:110` (built name) | TRUE |
| `pengerjaan.galat.passed_in_force` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `mengajar.kunci.lapor.sebab.tidak_ada` | `lib/laporan-kunci-kontrak.ts:14` | TRUE |
| `mengajar.murid1.tujuan_gagal` | `app/mengajar/[kelas]/murid/[orang]/page.tsx:232` | TRUE |
| `mengajar.cepat.bab.kosong` | `app/mengajar/[kelas]/uji-cepat/page.tsx:309` | TRUE |
| `mengajar.sedia.kode.assign_kind_invalid` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `mengajar.sedia.kode.assign_post_test_missing` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `mengajar.kunci.lapor.menunggu` | `app/mengajar/[kelas]/soal/page.tsx:155` | TRUE |
| `mengajar.kunci.lapor.hasil.kunci_tetap` | `lib/laporan-kunci-kontrak.ts:58` | TRUE |
| `atur.izinkan.tidak_ada` | `components/mengajar/AturPengerjaan.tsx:63` | TRUE |
| `studio.catatan.galat.note_not_current` | `lib/catatan-kontrak.ts:35` (built name) | TRUE |
| `studio.paket.pindah.judul` | `app/studio/kanonik/page.tsx:177` | TRUE |
| `studio.hambatan.readiness_item_warning` | `lib/terbitan-kontrak.ts:148` (built name) | TRUE |
| `mengajar.sedia.kode.assign_pass_mark_missing` | `lib/penugasan-kontrak.ts:93` (built name) | TRUE |
| `studio.templat.cara.2` | `components/unggah/templat.ts:279` | TRUE |
| `studio.state.explain.MENUNGGU` | `app/studio/paket/[course]/page.tsx:413` | TRUE |
| `mengajar.soal.terkumpul` | `app/mengajar/[kelas]/soal/page.tsx:112` | IMPRECISE: the count includes sittings closed by time (row 22 family) |
| `kesempatan.gugur_lulus` | `lib/pengerjaan-tampil.ts:89` | TRUE |
| `studio.unggah.buku.arti` | `app/studio/unggah/page.tsx:144` | TRUE |
| `kesempatan.gugur_lulus_diminta` | `lib/pengerjaan-tampil.ts:83` | TRUE |
| `pengerjaan.galat.sitting_end_kind_invalid` | `lib/pengerjaan-kontrak.ts:47` (built name) | TRUE |
| `studio.bucket.RELEASE_STEP` | `app/studio/page.tsx:122` (built name) | TRUE |
| `atur.meta.ditahan_henti` | `lib/pengerjaan-tampil.ts:68` | TRUE |
| `atur.lanjut.arti_tanpa_batas` | `components/mengajar/AturPengerjaan.tsx:151` | IMPRECISE: no deadline of its own, but a closing date still closes it (row 21 family) |
| `atur.lanjut.ok` | `app/mengajar/[kelas]/siapa/page.tsx:77` | IMPRECISE: «sisa waktu yang tersimpan» also on a sitting with no time limit |
| `atur.lanjut.arti` | `components/mengajar/AturPengerjaan.tsx:151` | TRUE |
| `studio.langkah.terbitkan.arti` | `components/studio/langkah.ts:134` (built name) | TRUE |
| `studio.konten.kode.content_publish_not_allowed` | `lib/galat-kontrak.ts:476` (built name) | TRUE |

## (c) What an administrator is told about accounts, roles, transfers and certificates

310 of 310 read: 283 TRUE, 23 IMPRECISE, 3 MISLEADS, 1 NOT DRAWN.

| Key | Drawn at | Verdict |
|---|---|---|
| `akun.semua.judul` | `components/sesi/KeluarSemua.tsx:40` | TRUE |
| `aktivasi.staf.gagal.KARTU_TIDAK_ADA` | `components/aktivasi/KartuJadiEmail.tsx:128` (built name) | TRUE |
| `aktivasi.staf.alasan.arti` | `components/aktivasi/KartuJadiEmail.tsx:110` | TRUE |
| `keamanan.gagal.ALASAN_KOSONG` | `components/keamanan/PemulihanPin.tsx:96` (built name) | TRUE |
| `akun.semua.ya` | `components/sesi/KeluarSemua.tsx:46` | TRUE |
| `audit.aksi.RELEASE_FROZEN` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `config.menunggu.alasan.pendataan` | `app/konfigurasi/page.tsx:925` | TRUE |
| `config.pindah.tanpa_tujuan` | `app/konfigurasi/page.tsx:1176` | TRUE |
| `aktivasi.staf.peran_berakhir` | `components/aktivasi/FormAktivasi.tsx:311` | TRUE |
| `akun.tinggal.galat.account_not_closed` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `auth.belum_siap` | `components/aktifkan/Langkah.tsx:65` | TRUE |
| `akun.foto.ok` | `components/akun/FotoProfil.tsx:83` | TRUE |
| `akuntabilitas.tidak_lengkap` | `app/konfigurasi/catatan-masuk/page.tsx:133` | TRUE |
| `aktifkan.kode.USERNAME_ALREADY_SET` | `components/aktifkan/jawaban.ts:175` | IMPRECISE: «tidak bisa diganti»: an Admin PINTAR can correct a username |
| `akun.tinggal.galat.account_platform_role` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `config.kesehatan.sehat` | `components/konfigurasi/KartuKesehatan.tsx:53` | TRUE |
| `aktivasi.ulang.gagal.LAYANAN_TIDAK_TERSEDIA` | `components/aktivasi/KartuUlang.tsx:141` (built name) | MISLEADS: by message |
| `akuntabilitas.hasil.akun_belum_aktif` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `audit.aksi.report_template.saved` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `staf.kosong` | `app/konfigurasi/staf/page.tsx:132` | TRUE |
| `config.pemeliharaan.tabrakan.nihil` | `app/konfigurasi/page.tsx:1504` | TRUE |
| `config.tinjau_sertifikat.alasan.arti` | `app/konfigurasi/sertifikat/page.tsx:198` | TRUE |
| `config.pindah.grup_tingkat` | `app/konfigurasi/page.tsx:1162` | TRUE |
| `aktifkan.kode.PASSWORD_LEMAH.KARAKTER` | `components/aktifkan/jawaban.ts:202` | TRUE |
| `kenaikan.murid.tingkat_saja` | `components/kenaikan/KenaikanKelas.tsx:357` | TRUE |
| `kenaikan.guru.tidak_ada` | `components/kenaikan/KenaikanKelas.tsx:275` | TRUE |
| `akun.semua.yakin` | `components/sesi/KeluarSemua.tsx:43` | TRUE |
| `orang.username.ok` | `app/aktivasi/orang/page.tsx:86` (built name) | TRUE |
| `peran.galat.role_failed` | `lib/galat-kontrak.ts:478` (built name) | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `sertifikat.kelola.kosong` | `app/konfigurasi/sertifikat/page.tsx:278` | TRUE |
| `config.kesehatan.cek.policies_using_true` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `aktivasi.kelas.semua_berkartu` | `components/aktivasi/LembarKartu.tsx:47` | TRUE |
| `orang.alasan.arti` | `app/aktivasi/orang/page.tsx:151` | TRUE |
| `staf.ubah.arti` | `app/konfigurasi/staf/page.tsx:150` | TRUE |
| `auth.tutup_tanya` | drawn nowhere found | NOT DRAWN: no drawing site found |
| `peran.berakhir.judul` | `app/konfigurasi/page.tsx:2127` | TRUE |
| `peran.saya.judul` | `components/peran/PeranSayaBerakhir.tsx:27` | TRUE |
| `config.kesehatan.cek.persons_institution_columns` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `config.koreksi_kunci.pemberitahuan` | `app/konfigurasi/page.tsx:705` | TRUE |
| `config.struktur.kosong` | `components/struktur/PanelStruktur.tsx:107` | TRUE |
| `pindah.menunggu_tujuan` | `app/konfigurasi/page.tsx:1968` | TRUE |
| `config.tinjau_sertifikat.ok_konfirmasi` | `app/konfigurasi/sertifikat/page.tsx:126` | TRUE |
| `aktivasi.staf.gagal.BELUM_MASUK` | `components/aktivasi/KartuJadiEmail.tsx:128` (built name) | TRUE |
| `auth.link_h_exp` | `components/masuk/TukarTautan.tsx:70` | TRUE |
| `audit.aksi.assessment_result.recomputed` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `peran.saya.berakhir` | `components/peran/PeranSayaBerakhir.tsx:30` | TRUE |
| `config.struktur.galat.tempat_nonaktif` | `lib/struktur-kontrak.ts:274` | TRUE |
| `config.tempatkan.arti` | `app/konfigurasi/page.tsx:1228` | TRUE |
| `aktivasi.staf.tanpa_peran` | `components/aktivasi/FormAktivasi.tsx:311` | TRUE |
| `buka_kembali.arti` | `app/masuk/buka-kembali/page.tsx:40` | TRUE |
| `sertifikat.ganti.gagal.cert_nothing_changed` | `app/konfigurasi/sertifikat/page.tsx:145` (built name) | TRUE |
| `pendataan.unggah.perlu_kode` | `app/pendataan/page.tsx:193` | TRUE |
| `config.persiapan.murid.cara` | `app/konfigurasi/page.tsx:1047` | TRUE |
| `aktifkan.kode_ulang_ok` | `components/aktifkan/MintaKode.tsx:159` | TRUE |
| `kenaikan.murid.intro` | `components/kenaikan/KenaikanKelas.tsx:362` | TRUE |
| `config.koreksi_kunci.pemberitahuan.tanpa_hasil` | `app/konfigurasi/page.tsx:712` | TRUE |
| `config.ketuntasan.arti` | `app/konfigurasi/page.tsx:1080` | TRUE |
| `kunci.berakhir.pin` | `components/sesi/LayarTerkunci.tsx:81` | TRUE |
| `keamanan.k.LOCKED` | `components/keamanan/PemulihanPin.tsx:77` (built name) | TRUE |
| `staf.tj.can_publish` | `lib/staf-kontrak.ts:34` (built name) | TRUE |
| `audit.aksi.RELEASE_WITHDRAWN` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `audit.aksi.RELEASE_CREATED` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `aktivasi.staf.arti` | `components/aktivasi/KartuJadiEmail.tsx:82` | TRUE |
| `config.koreksi_kunci.pemberitahuan.kelas_tetap.satu` | `app/konfigurasi/page.tsx:718` | TRUE |
| `aktivasi.kelas.banyak.dikecualikan` | `components/aktivasi/FormAktivasi.tsx:276` | TRUE |
| `audit.aksi.RELEASE_DISTRIBUTION_WITHDRAWN` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `pendataan.periksa.bersih` | `components/pendataan/PeriksaDaftar.tsx:78` | TRUE |
| `config.peserta.tanpa_tempat` | `app/konfigurasi/page.tsx:1336` | TRUE |
| `aktivasi.ulang.gagal.KARTU_TIDAK_ADA` | `components/aktivasi/KartuUlang.tsx:141` (built name) | TRUE |
| `peran.galat.role_last_platform_admin` | `lib/galat-kontrak.ts:478` (built name) | TRUE |
| `pendataan.gagal.judul` | `app/pendataan/[pekerjaan]/page.tsx:378` | TRUE |
| `akuntabilitas.tidak_cocok` | `app/konfigurasi/catatan-masuk/page.tsx:181` | TRUE |
| `aktifkan.belum_lengkap` | `components/aktifkan/jawaban.ts:166` | TRUE |
| `aktifkan.lede` | `components/aktifkan/MintaKode.tsx:185` | TRUE |
| `pendataan.daftar.kosong` | `app/pendataan/page.tsx:154` | TRUE |
| `keamanan.a.identity.recovery_locked` | `components/keamanan/CatatanKeamanan.tsx:22` (built name) | TRUE |
| `audit.aksi.feedback_cycle.closed` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `aktifkan.belum_masuk` | `components/aktifkan/jawaban.ts:163` | TRUE |
| `aktivasi.galat.sesi` | `components/aktivasi/hasil.ts:78` | TRUE |
| `peran.saya.berakhir_platform` | `components/peran/PeranSayaBerakhir.tsx:30` | TRUE |
| `akun.tinggal.galat.account_request_invalid` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `pendataan.peta.tanpa_kelas` | `components/pendataan/BacaDanPetakan.tsx:190` | TRUE |
| `akuntabilitas.hasil.kode_tidak_cocok` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `staf.tidak_dapat_dibuka` | `app/konfigurasi/staf/page.tsx:63` | TRUE |
| `aktivasi.kosong` | `components/aktivasi/FormAktivasi.tsx:298` | TRUE |
| `pendataan.staf.sebelum` | `app/pendataan/[pekerjaan]/page.tsx:273` | TRUE |
| `staf.tj.can_freeze_release` | `lib/staf-kontrak.ts:34` (built name) | TRUE |
| `staf.ubah.ok` | `app/konfigurasi/staf/page.tsx:107` | TRUE |
| `keamanan.akun.ok.aktif` | `components/keamanan/AkunPlatform.tsx:59` (built name) | TRUE |
| `pendataan.maju.gagal_baris` | `app/pendataan/[pekerjaan]/page.tsx:384` | TRUE |
| `sertifikat.cabut.gagal.SUDAH_DICABUT` | `app/konfigurasi/sertifikat/page.tsx:144` (built name) | TRUE |
| `akuntabilitas.hasil.permintaan_ditolak` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `config.tinjau_sertifikat.dikonfirmasi` | `app/konfigurasi/sertifikat/page.tsx:241` | TRUE |
| `kenaikan.murid.kosong` | `components/kenaikan/KenaikanKelas.tsx:353` | TRUE |
| `pendataan.konfirmasi.gagal` | `app/pendataan/[pekerjaan]/page.tsx:269` | IMPRECISE: «Ada yang berubah» also for the other refusals of the same press |
| `lupa.kode_bantu` | `components/aktifkan/LupaPassword.tsx:256` | TRUE |
| `keamanan.gagal.BELUM_MASUK` | `components/keamanan/PemulihanPin.tsx:96` (built name) | TRUE |
| `config.pindah.tanpa_kelas` | `app/konfigurasi/page.tsx:1171` | TRUE |
| `aktifkan.berlaku` | `components/aktifkan/LupaPassword.tsx:235` | TRUE |
| `keamanan.tanpa_email` | `components/keamanan/PemulihanPin.tsx:81` | TRUE |
| `kenaikan.selesai.sesuai` | `components/kenaikan/KenaikanKelas.tsx:150` | TRUE |
| `staf.ubah.tetap` | `app/konfigurasi/staf/page.tsx:204` | TRUE |
| `staf.ubah.alasan_arti` | `app/konfigurasi/staf/page.tsx:194` | TRUE |
| `config.laporan.arti` | `app/konfigurasi/page.tsx:1844` | TRUE |
| `masuk.f6_murid` | `components/aktifkan/LupaPassword.tsx:314` | TRUE |
| `config.kesehatan.cek.functions_executable_by_anon` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `pendataan.mungkin_ganda.dicatat` | `app/pendataan/[pekerjaan]/page.tsx:208` | TRUE |
| `sertifikat.ganti.hasil_dihitung_ulang` | `components/sertifikat/FormTerbitUlang.tsx:66` | TRUE |
| `config.kesehatan.cek.malformed_jalur` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `aktivasi.ulang.kosong` | `components/aktivasi/KartuUlang.tsx:90` | TRUE |
| `config.pemeliharaan.pengumuman.terbit` | `app/konfigurasi/page.tsx:1750` | TRUE |
| `config.roles.lingkup_arti` | `app/konfigurasi/page.tsx:2301` | TRUE |
| `kenaikan.selesai.berikut` | `components/kenaikan/KenaikanKelas.tsx:127` | TRUE |
| `aktifkan.email_tertahan` | `components/aktifkan/jawaban.ts:228` | TRUE |
| `galat.maintenance_planned_node_invalid` | `app/konfigurasi/page.tsx:1506` | TRUE |
| `config.kesehatan.cek.client_storage_policies` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `sertifikat.ganti.tombol` | `components/sertifikat/FormTerbitUlang.tsx:85` | TRUE |
| `staf.galat.staff_failed` | `app/konfigurasi/staf/page.tsx:104` (built name) | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `auth.not_yet` | `app/akun/page.tsx:54` | TRUE |
| `keamanan.akun.ditutup` | `components/keamanan/AkunPlatform.tsx:83` | TRUE |
| `kenaikan.semua.label` | `components/kenaikan/KenaikanKelas.tsx:337` | TRUE |
| `aktivasi.ulang.gagal.BELUM_MASUK` | `components/aktivasi/KartuUlang.tsx:141` (built name) | TRUE |
| `config.tinjau_sertifikat.ok_cabut` | `app/konfigurasi/sertifikat/page.tsx:127` | TRUE |
| `akun.tinggal.galat.account_self` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `pendataan.kode.belum` | `app/pendataan/page.tsx:119` | TRUE |
| `config.persiapan.guru.kurang` | `app/konfigurasi/page.tsx:1039` | TRUE |
| `config.peserta.arti` | `app/konfigurasi/page.tsx:1309` | TRUE |
| `keamanan.akun.tidak_ada` | `components/keamanan/AkunPlatform.tsx:76` | TRUE |
| `audit.aksi.assessment_session.ended_by_deadline` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `audit.aksi.feedback_question_set.published` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `orang.email.gagal.LAYANAN_TIDAK_TERSEDIA` | `components/aktivasi/FormKoreksiEmail.tsx:60` (built name) | MISLEADS: by message |
| `sertifikat.cabut.ok` | `app/konfigurasi/sertifikat/page.tsx:154` | TRUE |
| `pendataan.pratinjau.staf` | `app/pendataan/[pekerjaan]/page.tsx:174` | TRUE |
| `aktifkan.kode_terkirim` | `components/aktifkan/MintaKode.tsx:143` | TRUE |
| `pendataan.masalah.staf` | `lib/pendataan-kontrak.ts:331` | TRUE |
| `config.struktur.tanpa_sekolah` | `app/konfigurasi/page.tsx:1012` | TRUE |
| `kenaikan.tinjau.dari_tingkat` | `components/kenaikan/KenaikanKelas.tsx:166` | TRUE |
| `aktivasi.ulang.pilih` | `components/aktivasi/KartuUlang.tsx:136` | TRUE |
| `peran.galat.role_last_school_admin` | `lib/galat-kontrak.ts:478` (built name) | TRUE |
| `kunci.tanpa_pin` | `components/sesi/LayarTerkunci.tsx:71` | TRUE |
| `keamanan.gagal.TIDAK_ADA` | `components/keamanan/PemulihanPin.tsx:96` (built name) | TRUE |
| `akun.semua.tombol` | `components/sesi/KeluarSemua.tsx:51` | TRUE |
| `sertifikat.cabut.digantikan` | `app/konfigurasi/sertifikat/page.tsx:319` | TRUE |
| `sertifikat.kelola.intro` | `app/konfigurasi/sertifikat/page.tsx:171` | TRUE |
| `buka_kembali.terkirim` | `app/masuk/buka-kembali/page.tsx:41` | TRUE |
| `aktivasi.galat.ditolak` | `components/aktivasi/hasil.ts:82` | TRUE |
| `akun.foto.gagal` | `components/akun/FotoProfil.tsx:85` | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `pendataan.selesai.arti` | `app/pendataan/[pekerjaan]/page.tsx:359` | TRUE |
| `peran.perpanjang.arti` | `app/konfigurasi/page.tsx:2160` | TRUE |
| `kenaikan.selesai.guru_kosong` | `components/kenaikan/KenaikanKelas.tsx:182` | TRUE |
| `aktivasi.tunggu.tidak_cocok` | `components/aktivasi/FormAktivasi.tsx:298` | TRUE |
| `pendataan.unggah.contoh_arti` | `components/pendataan/BacaDanPetakan.tsx:104` | TRUE |
| `keamanan.permintaan.kosong` | `components/keamanan/AkunPlatform.tsx:123` | TRUE |
| `pendataan.periksa.perbaiki` | `components/pendataan/PeriksaDaftar.tsx:112` | TRUE |
| `sertifikat.ganti.gagal.cert_replacement_invalid` | `app/konfigurasi/sertifikat/page.tsx:145` (built name) | TRUE |
| `staf.galat.staff_unknown` | `app/konfigurasi/staf/page.tsx:104` (built name) | TRUE |
| `config.pemeliharaan.pengumuman.kosong` | `app/konfigurasi/page.tsx:1729` | TRUE |
| `akuntabilitas.hasil.pin_ditangguhkan` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `akun.tinggal.galat.account_already_closed` | `components/keamanan/AkunPlatform.tsx:35` | TRUE |
| `config.pemeliharaan.pengumuman.arti` | `app/konfigurasi/page.tsx:1690` | TRUE |
| `aktivasi.staf.ok.2` | `components/aktivasi/KartuJadiEmail.tsx:86` | TRUE |
| `peran.galat.role_busy` | `lib/galat-kontrak.ts:478` (built name) | TRUE |
| `kenaikan.kelas.kosong` | `components/kenaikan/KenaikanKelas.tsx:93` | TRUE |
| `config.kesehatan.cek.client_readable_definer_views` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `config.pemeliharaan.kosong` | `app/konfigurasi/page.tsx:1680` | TRUE |
| `config.kesehatan.cek.overloaded_client_rpcs` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `config.kesehatan.cek.public_buckets` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `akun.tinggal.galat.account_reopen_via_request` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `audit.aksi.feedback_threshold.published` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `pendataan.unggah.bentuk` | `components/pendataan/BacaDanPetakan.tsx:101` | TRUE |
| `keamanan.akun.tutup_lewat_permintaan` | `components/keamanan/AkunPlatform.tsx:88` | TRUE |
| `aktivasi.intro` | `app/aktivasi/page.tsx:120` | TRUE |
| `perangkat.gagal` | `components/sesi/PilihPerangkat.tsx:61` | TRUE |
| `sertifikat.ganti.gagal.cert_holder_deleted` | `app/konfigurasi/sertifikat/page.tsx:145` (built name) | TRUE |
| `pendataan.masalah.lain` | `lib/pendataan-kontrak.ts:413` | TRUE |
| `config.laporan.tanpa_kelas` | `app/konfigurasi/page.tsx:1870` | TRUE |
| `config.koreksi_kunci.pemberitahuan.kelas_tetap.banyak` | `app/konfigurasi/page.tsx:718` | TRUE |
| `config.struktur.galat.bukan_sekolah` | `lib/struktur-kontrak.ts:272` | TRUE |
| `staf.ubah.tambah_tidak` | `app/konfigurasi/staf/page.tsx:175` | TRUE |
| `orang.email.gagal.AKUN_EMAIL_TIDAK_ADA` | `components/aktivasi/FormKoreksiEmail.tsx:60` (built name) | TRUE |
| `akuntabilitas.hasil.pin_terkunci` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `staf.akhiri.peran_berakhir` | `app/konfigurasi/staf/page.tsx:272` | TRUE |
| `kenaikan.selesai.tidak_terbaca` | `components/kenaikan/KenaikanKelas.tsx:139` | TRUE |
| `config.struktur.tingkat_kosong` | `components/struktur/PanelStruktur.tsx:136` | TRUE |
| `config.persiapan.murid.tanpa_kelas` | `app/konfigurasi/page.tsx:1046` | TRUE |
| `config.pertama.arti` | `app/konfigurasi/page.tsx:2254` | TRUE |
| `sertifikat.ganti.ok` | `app/konfigurasi/sertifikat/page.tsx:151` | TRUE |
| `pendataan.masalah.nis_terpakai` | `lib/pendataan-kontrak.ts:337` | TRUE |
| `sertifikat.ganti.gagal.layanan_tidak_tersedia` | `app/konfigurasi/sertifikat/page.tsx:145` (built name) | TRUE |
| `staf.galat.staff_not_active` | `app/konfigurasi/staf/page.tsx:104` (built name) | TRUE |
| `keamanan.permintaan.cara_verifikasi_arti` | `components/keamanan/AkunPlatform.tsx:137` | TRUE |
| `pendataan.peta.sub` | `components/pendataan/BacaDanPetakan.tsx:136` | TRUE |
| `akun.tinggal.galat.account_failed` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `pendataan.nama.gagal` | `app/pendataan/[pekerjaan]/page.tsx:292` | TRUE |
| `kenaikan.akhir.expired` | `components/kenaikan/KenaikanKelas.tsx:396` | TRUE |
| `sertifikat.ganti.gagal.cert_key_invalid` | `app/konfigurasi/sertifikat/page.tsx:145` (built name) | TRUE |
| `audit.aksi.assessment_session.handed_in_by_teacher` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `keamanan.pin_baru` | `components/keamanan/PemulihanPin.tsx:79` | TRUE |
| `pendataan.mungkin_ganda.tanpa` | `app/pendataan/[pekerjaan]/page.tsx:107` | TRUE |
| `peran.perpanjang.sampai_baru` | `app/konfigurasi/page.tsx:2162` | TRUE |
| `akun.pin.tersimpan` | `components/aktifkan/PinBaru.tsx:56` | TRUE |
| `config.pemeliharaan.darurat.baris` | `app/konfigurasi/page.tsx:1550` | TRUE |
| `orang.gagal.IDENTITY_NOT_FOUND` | `app/aktivasi/orang/page.tsx:182` (built name) | TRUE |
| `orang.kosong` | `app/aktivasi/orang/page.tsx:128` | TRUE |
| `sertifikat.kelola.intro.platform` | `app/konfigurasi/sertifikat/page.tsx:171` | TRUE |
| `sertifikat.kelola.tidak_cocok` | `app/konfigurasi/sertifikat/page.tsx:278` | TRUE |
| `audit.aksi.RELEASE_DISTRIBUTION_GRANTED` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `lupa.pin.ditangguhkan` | `components/aktifkan/jawaban.ts:195` | TRUE |
| `aktifkan.kode.PIN_ALREADY_SET` | `components/aktifkan/jawaban.ts:184` | TRUE |
| `kenaikan.langkah.keputusan` | `components/kenaikan/KenaikanKelas.tsx:328` | TRUE |
| `config.kembali.akhir.expired` | `app/konfigurasi/page.tsx:1261` (built name) | TRUE |
| `akun.tinggal.galat.account_not_suspended` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `audit.aksi.learning_assignment.ended` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `config.ketuntasan.belum` | `app/konfigurasi/page.tsx:1092` | TRUE |
| `config.pindah.arti` | `app/konfigurasi/page.tsx:1151` | TRUE |
| `orang.nama.ok` | `app/aktivasi/orang/page.tsx:86` (built name) | TRUE |
| `config.pemeliharaan.umumkan` | `app/konfigurasi/page.tsx:1523` | TRUE |
| `staf.ubah.konfirmasi_admin_lepas` | `app/konfigurasi/staf/page.tsx:229` | TRUE |
| `staf.ubah.antrean` | `app/konfigurasi/staf/page.tsx:209` | TRUE |
| `galat.maintenance_node_invalid` | `app/konfigurasi/page.tsx:1793` | TRUE |
| `config.struktur.galat.gagal` | `lib/struktur-kontrak.ts:277` | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `config.pemeliharaan.tanpa_akhir` | `app/konfigurasi/page.tsx:1568` | TRUE |
| `kunci.berakhir` | `components/sesi/LayarTerkunci.tsx:81` | TRUE |
| `aktifkan.kode.USERNAME_RESERVED` | `components/aktifkan/jawaban.ts:173` | TRUE |
| `staf.ubah.konfirmasi_admin` | `app/konfigurasi/staf/page.tsx:229` | TRUE |
| `orang.gagal.LAYANAN_TIDAK_TERSEDIA` | `app/aktivasi/orang/page.tsx:182` (built name) | IMPRECISE: also the fallback for a lost reply, where the change may have been saved |
| `audit.aksi.staff.ended_at_school` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `akun.tinggal.galat.account_last_school_admin` | `components/akun/MeninggalkanPintar.tsx:35` (built name) | TRUE |
| `pendataan.staf.selesai` | `app/pendataan/[pekerjaan]/page.tsx:354` | TRUE |
| `aktifkan.kode_salah` | `components/aktifkan/jawaban.ts:160` | TRUE |
| `config.persiapan.guru` | `app/konfigurasi/page.tsx:1035` (built name) | TRUE |
| `peran.galat.role_renew_not_live` | `lib/galat-kontrak.ts:478` (built name) | TRUE |
| `keamanan.a.account.card_reissued` | `components/keamanan/CatatanKeamanan.tsx:22` (built name) | TRUE |
| `galat.transfer_source_closed` | `app/konfigurasi/page.tsx:1977` | TRUE |
| `akuntabilitas.hasil.pin_kosong` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `config.angkat.arti` | `app/konfigurasi/page.tsx:2238` | TRUE |
| `pendataan.gagal.baris` | `app/pendataan/[pekerjaan]/page.tsx:388` | TRUE |
| `orang.email.ok.belum` | `components/aktivasi/FormKoreksiEmail.tsx:59` | TRUE |
| `orang.intro.platform` | `app/aktivasi/orang/page.tsx:99` | TRUE |
| `keamanan.gagal.LAYANAN_TIDAK_TERSEDIA` | `components/keamanan/PemulihanPin.tsx:96` (built name) | TRUE |
| `aktivasi.kelas.arti` | `components/aktivasi/FormAktivasi.tsx:226` | TRUE |
| `config.kesehatan.cek.functions_without_search_path` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `staf.akhiri.ok` | `app/konfigurasi/staf/page.tsx:107` | TRUE |
| `pendataan.nama.judul` | `components/pendataan/DaftarNama.tsx:30` | TRUE |
| `pendataan.peta.sama` | `components/pendataan/BacaDanPetakan.tsx:161` | TRUE |
| `keamanan.a.identity.recovery_suspended` | `components/keamanan/CatatanKeamanan.tsx:22` (built name) | TRUE |
| `config.struktur.kelas_kosong` | `components/struktur/PanelStruktur.tsx:123` | TRUE |
| `aktivasi.staf.gagal.LAYANAN_TIDAK_TERSEDIA` | `components/aktivasi/KartuJadiEmail.tsx:128` (built name) | MISLEADS: by message |
| `orang.email.gagal.BELUM_MASUK` | `components/aktivasi/FormKoreksiEmail.tsx:60` (built name) | TRUE |
| `config.ketuntasan.kosong` | `app/konfigurasi/page.tsx:1131` | TRUE |
| `config.kesehatan.cek.tables_without_rls` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `aktivasi.ulang.tidak_ketemu` | `components/aktivasi/KartuJadiEmail.tsx:95` | TRUE |
| `pindah.cari.kosong` | `app/konfigurasi/page.tsx:2060` | TRUE |
| `akun.tinggal.ok` | `components/akun/MeninggalkanPintar.tsx:34` | TRUE |
| `aktivasi.ulang.ya` | `components/aktivasi/KartuUlang.tsx:129` | TRUE |
| `auth.card_failed` | `components/masuk/kartu.ts:96` | TRUE |
| `keamanan.alasan_label` | `components/keamanan/PemulihanPin.tsx:85` | TRUE |
| `lupa.pin.belum_aktif` | `components/aktifkan/jawaban.ts:196` | TRUE |
| `aktifkan.sudah_selesai` | `components/aktifkan/WizardAktivasi.tsx:92` | TRUE |
| `sertifikat.cetak.arti` | drawn nowhere found | TRUE |
| `peran.galat.role_renew_until_invalid` | `lib/galat-kontrak.ts:478` (built name) | TRUE |
| `peran.saya.berakhir_sendiri` | `components/peran/PeranSayaBerakhir.tsx:30` | TRUE |
| `auth.link_p_exp` | `components/masuk/TukarTautan.tsx:71` | TRUE |
| `config.kesehatan.cek.learner_rpcs_guarded_ok` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `staf.galat.staff_self` | `app/konfigurasi/staf/page.tsx:104` (built name) | TRUE |
| `pendataan.masalah.tempat_bentuk` | `lib/pendataan-kontrak.ts:322` | TRUE |
| `config.label.person_new` | `app/konfigurasi/page.tsx:2294` | TRUE |
| `audit.aksi.FINDING_ACKNOWLEDGED` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `audit.aksi.question_health.recomputed` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `audit.aksi.metric_catalogue.published` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `auth.aktifkan_tanya` | `components/masuk/LayarMasuk.tsx:464` | TRUE |
| `config.kesehatan.cek.secdef_without_search_path` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `audit.aksi.account.closed_at_request` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `keamanan.catatan_kosong` | `components/keamanan/CatatanKeamanan.tsx:29` | TRUE |
| `config.kesehatan.cek.anon_table_grants` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `config.peserta.tanpa_calon` | `app/konfigurasi/page.tsx:1312` | TRUE |
| `masuk.sesi_berakhir` | `app/masuk/page.tsx:98` | TRUE |
| `config.pindah.kosong` | `app/konfigurasi/page.tsx:1220` | TRUE |
| `pendataan.unggah.kosong` | `components/pendataan/BacaDanPetakan.tsx:129` | TRUE |
| `audit.aksi.enrollment.ended_with_reason` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `akuntabilitas.hasil.tautan_tidak_terdaftar` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `audit.aksi.learning_assignment.withdrawn` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `audit.aksi.scoring_policy.published` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `lupa.pin.terkunci` | `components/aktifkan/jawaban.ts:230` | TRUE |
| `config.pemeliharaan.pengumuman.tarik.tanya` | `app/konfigurasi/page.tsx:1718` | TRUE |
| `keamanan.intro` | `app/konfigurasi/keamanan/page.tsx:80` | TRUE |
| `config.tempatkan.kosong` | `app/konfigurasi/page.tsx:1249` | TRUE |
| `audit.aksi.LEARNING_RELEASE_MOVED` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `pendataan.kode.beku` | `app/pendataan/page.tsx:115` | TRUE |
| `aktifkan.minta_sering` | `components/aktifkan/jawaban.ts:227` | TRUE |
| `kenaikan.tahun.belum_ada` | `components/kenaikan/KenaikanKelas.tsx:206` | TRUE |
| `staf.galat.role_until_invalid` | `app/konfigurasi/staf/page.tsx:104` (built name) | TRUE |
| `akun.semua.gagal` | `components/sesi/KeluarSemua.tsx:54` | TRUE |
| `keamanan.a.identity.recovery_restored` | `components/keamanan/CatatanKeamanan.tsx:22` (built name) | TRUE |
| `audit.aksi.identity.device_declared` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `peran.perpanjang.alasan_arti` | `app/konfigurasi/page.tsx:2172` | TRUE |
| `config.kembali.kosong` | `app/konfigurasi/page.tsx:1288` | TRUE |
| `config.kesehatan.cek.undeclared_anon_functions` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `config.kesehatan.cek.unclassified_client_rpcs` | `components/konfigurasi/KartuKesehatan.tsx:62` (built name) | IMPRECISE: listed under «Tidak sesuai harapan:» in the words of the expectation, so it can read as the finding |
| `sertifikat.ganti.sama` | `components/sertifikat/FormTerbitUlang.tsx:89` | TRUE |
| `config.tinjau_sertifikat.baris` | `app/konfigurasi/sertifikat/page.tsx:183` | TRUE |
| `akuntabilitas.hasil.tautan_tidak_berlaku` | `lib/akuntabilitas-kontrak.ts:69` (built name) | TRUE |
| `akuntabilitas.saring.tanpa_tanggal` | `app/konfigurasi/catatan-masuk/page.tsx:162` | TRUE |
| `aktivasi.kelas.belum` | `components/aktivasi/LembarKartu.tsx:71` | TRUE |
| `peran.perpanjang.sendiri` | `app/konfigurasi/page.tsx:2160` | TRUE |
| `audit.aksi.evaluator.revoke` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `pendataan.kode.tersimpan` | `app/pendataan/page.tsx:127` | TRUE |
| `audit.aksi.CERTIFICATE_TEMPLATE_SAVED` | `lib/jejak-audit.ts:19` (built name) | TRUE |
| `kenaikan.selesai.ok` | `components/kenaikan/KenaikanKelas.tsx:149` | TRUE |
| `sertifikat.ganti.gagal.cert_not_issued` | `app/konfigurasi/sertifikat/page.tsx:145` (built name) | TRUE |
