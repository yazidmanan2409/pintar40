# Proof table for the 225 (section D of `KALIMAT-BERGANTUNG-KEADAAN-DAISY.md`)

Read on `origin/main` @ `7ced3343c`. «Drawn at» is one line that draws the key, under `src/`; a key can be drawn in more places. «Read» names the function, rule or code behind the promise; where the sentence promises no act, data or result, the drawing line is all there is to read. A function named here was read for the point the sentence claims, not audited. Nothing was run or rendered.

**202** true · **5** UNVERIFIED · **6** untrue · 3 by message · 1 with Bob · 1 already recorded · 3 in the unmerged correction · 4 drawn nowhere. One more untrue sentence found on the way, `siklus.siap.arti` (row 12), is outside the 225.

| Key | Drawn at | Read | Result |
|---|---|---|---|
| `aktifkan.kode_bantu` | components/aktifkan/MintaKode.tsx:166 | activation_code_target | true |
| `aktifkan.m_lede` | components/aktifkan/Langkah.tsx:202 | certificate_prepare (name_as_issued); import_advance | true |
| `aktifkan.w_kartu_terkirim` | components/aktifkan/Langkah.tsx:251 | app/api/aktifkan/selesai (TERKIRIM only after the send) | true |
| `aktivasi.baru.periksa_arti` | components/aktivasi/FormAktivasi.tsx:373 | certificate_prepare (name_as_issued); import_advance | true |
| `aktivasi.staf.konfirmasi` | components/aktivasi/KartuJadiEmail.tsx:112 | authorize_card_conversion; auth_card_email_guard | true |
| `aktivasi.ulang.arti` | components/aktivasi/KartuUlang.tsx:86 | route app/api/akun/kartu-kelas; auth_card_email_guard | true |
| `aktivasi.ulang.konfirmasi` | components/aktivasi/KartuUlang.tsx:125 | route app/api/akun/kartu-kelas; auth_card_email_guard | true |
| `akun.kartu_arti` | components/aktifkan/AkunSaya.tsx:60 | no promise: the drawing line only | true |
| `akun.pin.arti` | components/aktifkan/PinBaru.tsx:59 | my_setup_progress | true |
| `akun.terkirim` | components/aktifkan/AkunSaya.tsx:67 | app/api/aktifkan/selesai (TERKIRIM only after the send) | true |
| `akun.tinggal.akibat.close` | components/akun/MeninggalkanPintar.tsx:54 (built name) | minta_akun; akun_kunci; buka_kembali_akun | true |
| `akun.tinggal.akibat.delete_personal_data` | components/akun/MeninggalkanPintar.tsx:54 (built name) | minta_akun; hapus_data_pribadi | true |
| `akun.tinggal.arti` | components/akun/MeninggalkanPintar.tsx:26 | minta_akun | untrue, row 16 |
| `akun.tinggal.fakta.akademik` | components/akun/MeninggalkanPintar.tsx:31 (built name) | minta_akun; hapus_data_pribadi | true |
| `akun.tinggal.fakta.akses` | components/akun/MeninggalkanPintar.tsx:31 (built name) | minta_akun; akun_kunci; buka_kembali_akun | true |
| `akun.tinggal.fakta.audit` | components/akun/MeninggalkanPintar.tsx:31 (built name) | — | by message |
| `akun.tinggal.fakta.data` | components/akun/MeninggalkanPintar.tsx:31 (built name) | — | by message |
| `akun.tinggal.galat.account_anonymised` | components/akun/MeninggalkanPintar.tsx:35 (built name) | buka_kembali_akun (ACCOUNT_ANONYMISED) | true |
| `akun.tinggal.galat.account_live_attachment` | components/akun/MeninggalkanPintar.tsx:35 (built name) | minta_akun; hapus_data_pribadi | true |
| `akun.tinggal.galat.account_photo_pending` | components/akun/MeninggalkanPintar.tsx:35 (built name) | minta_akun; hapus_data_pribadi | true |
| `akun.tinggal.konfirmasi.close` | components/akun/MeninggalkanPintar.tsx:57 (built name) | minta_akun; akun_kunci; buka_kembali_akun | true |
| `akuntabilitas.kosong` | app/konfigurasi/catatan-masuk/page.tsx:182 | akuntabilitas_buang_lama (scheduled job) | true |
| `akuntabilitas.rujukan_hilang` | app/konfigurasi/catatan-masuk/page.tsx:179 | akuntabilitas_buang_lama (scheduled job) | true |
| `atur.akhiri.dinilai` | components/mengajar/AturPengerjaan.tsx:129 | akhiri_pengerjaan; percobaan_tandai | true |
| `atur.akhiri.dinilai.arti` | components/mengajar/AturPengerjaan.tsx:137 | akhiri_pengerjaan; percobaan_tandai | true |
| `atur.akhiri.tanya_nilai` | components/mengajar/AturPengerjaan.tsx:137 | akhiri_pengerjaan; percobaan_tandai | true |
| `atur.akhiri.tidak` | components/mengajar/AturPengerjaan.tsx:130 | akhiri_pengerjaan; percobaan_tandai | true |
| `atur.akhiri.tidak.arti` | components/mengajar/AturPengerjaan.tsx:141 | akhiri_pengerjaan; percobaan_tandai | true |
| `atur.izinkan.tanya` | components/mengajar/AturPengerjaan.tsx:189 | — | by message |
| `cetak.DICABUT.isi` | components/sertifikat/CetakKeadaan.tsx:38 (built name) | verify_certificate | true |
| `cetak.DICABUT.judul` | components/sertifikat/CetakKeadaan.tsx:38 (built name) | verify_certificate | true |
| `cetak.DIGANTIKAN.isi` | components/sertifikat/CetakKeadaan.tsx:38 (built name) | verify_certificate | true |
| `cetak.DIGANTIKAN.isi_tanpa_tanggal` | components/sertifikat/CetakKeadaan.tsx:38 | verify_certificate | true |
| `config.akhiri.arti` | app/konfigurasi/page.tsx:1200 | akhiri_pendaftaran; tutup_asesmen_terbuka | untrue, row 15 |
| `config.label.mapping_help` | — | — | drawn nowhere |
| `config.tinjau_sertifikat.arti` | app/konfigurasi/sertifikat/page.tsx:177 | verify_certificate; sertifikat_dipersoalkan | true |
| `config.tinjau_sertifikat.cabut.tanya` | app/konfigurasi/sertifikat/page.tsx:210 | revoke_certificate; verify_certificate | true |
| `cycle.locked_until_pretest` | — | — | drawn nowhere |
| `cycle.pemetaan.belum_ada` | app/belajar/[tugas]/pemetaan/page.tsx:55 | may_start_assessment | true |
| `cycle.penguasaan.belum_ada` | app/belajar/[tugas]/penguasaan/page.tsx:57 | may_start_assessment | true |
| `email.aman.admin_catatan` | components/email/keamanan.ts:30 | template components/email/keamanan.ts | true |
| `email.aman.email_dikoreksi.isi` | components/email/keamanan.ts:23 (built name) | auth_email_correction_guard; sesi_akhiri_orang | true |
| `email.aman.terkunci.bukan_anda` | components/email/keamanan.ts:23 (built name) | — | UNVERIFIED: a security promise; not tested |
| `emailuji.r.intro` | components/email-uji/RiwayatEmail.tsx:35 | the delivery records hold a recipient hash | untrue, row 17 |
| `galat.enrolment_ended` | lib/galat-kontrak.ts:479 (built name) | error code mapping; akhiri_pendaftaran | true |
| `galat.learner_moved` | lib/galat-kontrak.ts:479 (built name) | start_learning_session (class recorded once) | true |
| `galat.maintenance_no_new_start` | app/belajar/_components/PermukaanAsesmen.tsx:169 | maintenance_mulai_tolak (15 minutes); trigger enforce_no_new_sitting_in_maintenance | true |
| `galat.place_departed` | lib/galat-kontrak.ts:479 (built name) | error code mapping; akhiri_pendaftaran | true |
| `hasil.belum_lulus_arti` | components/siklus/HasilBersertifikasi.tsx:80 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.delta.BARU_PEMETAAN` | app/belajar/[tugas]/hasil/page.tsx:328 (built name) | no promise: the drawing line only | true |
| `hasil.delta.BARU_PENGUASAAN` | app/belajar/[tugas]/hasil/page.tsx:328 (built name) | no promise: the drawing line only | true |
| `hasil.delta.BELUM_ADA` | app/belajar/[tugas]/hasil/page.tsx:328 (built name) | no promise: the drawing line only | true |
| `hasil.dihitung_ulang` | app/belajar/[tugas]/hasil/page.tsx:211 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.dikoreksi` | app/belajar/[tugas]/hasil/page.tsx:206 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.review.kunci_terkini` | app/belajar/[tugas]/hasil/page.tsx:282 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.safety.missed` | app/belajar/[tugas]/hasil/page.tsx:268 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.safety.ok` | app/belajar/[tugas]/hasil/page.tsx:268 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.safety.tidak_ada` | app/belajar/[tugas]/hasil/page.tsx:262 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.syarat.dua_belum` | components/blok/SyaratLulus.tsx:22 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.syarat.gerbang_belum_arti` | components/blok/SyaratLulus.tsx:19 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.syarat.satu_belum` | components/blok/SyaratLulus.tsx:22 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.tanpa_hasil_resmi` | components/siklus/HasilTanpaPutusan.tsx:13 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.tanpa_hasil_resmi_arti` | app/belajar/[tugas]/lanjut/page.tsx:143 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.target.belum` | app/belajar/[tugas]/hasil/page.tsx:235 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.target.belum_arti` | app/belajar/[tugas]/hasil/page.tsx:235 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.target.belum_arti_peserta` | lib/mengajar.ts:100 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.target.belum_gerbang` | app/belajar/[tugas]/hasil/page.tsx:235 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.target.belum_gerbang_peserta` | lib/mengajar.ts:101 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.tidak_dihitung` | components/siklus/HasilTanpaPutusan.tsx:13 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.tidak_dihitung_arti` | app/belajar/[tugas]/lanjut/page.tsx:143 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasil.ulang_boleh` | components/siklus/HasilBersertifikasi.tsx:116 | may_start_assessment | true |
| `hasil.ulang_boleh_peserta` | lib/mengajar.ts:102 | may_start_assessment | true |
| `hasilbelajar.b_arti` | components/laporan/KomposisiMurid.tsx:155 | components/laporan/KomposisiMurid.tsx; app css | untrue, row 13 |
| `hasilbelajar.belum_ada` | components/laporan/KomposisiMurid.tsx:45 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.belum_berlaku` | components/laporan/KomposisiMurid.tsx:45 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.belum_ditentukan` | components/laporan/KomposisiMurid.tsx:51 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.buka_arti` | app/belajar/page.tsx:509 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.cakupan` | app/belajar/hasil/page.tsx:52 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.capai` | components/laporan/KomposisiMurid.tsx:50 | — | already with Bob |
| `hasilbelajar.ditutup_awal` | components/laporan/KomposisiMurid.tsx:87 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.gerbang` | components/laporan/KomposisiMurid.tsx:131 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `hasilbelajar.kosong` | app/belajar/hasil/page.tsx:58 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.selesai` | components/laporan/KomposisiMurid.tsx:53 | lib/hasil-belajar.ts; my_learning_history | true |
| `hasilbelajar.semua_capai` | components/laporan/KomposisiMurid.tsx:48 | lib/hasil-belajar.ts; my_learning_history | true |
| `keamanan.akun.akibat` | components/keamanan/AkunPlatform.tsx:104 | akun_kunci | true |
| `keamanan.akun.arti` | components/keamanan/AkunPlatform.tsx:44 | akun_kunci | true |
| `keamanan.akun.ok.hapus` | components/keamanan/AkunPlatform.tsx:59 (built name) | minta_akun; hapus_data_pribadi | true |
| `keamanan.permintaan.belum_ditutup` | components/keamanan/AkunPlatform.tsx:152 | minta_akun; hapus_data_pribadi | true |
| `kenaikan.guru.semua_ada` | components/kenaikan/KenaikanKelas.tsx:294 | the person's own confirmation before kenaikan_tetapkan | true |
| `kenaikan.guru.tahu_tanpa` | components/kenaikan/KenaikanKelas.tsx:291 | the person's own confirmation before kenaikan_tetapkan | true |
| `kenaikan.guru.tanpa_tujuan` | components/kenaikan/KenaikanKelas.tsx:277 | kenaikan_tetapkan; kenaikan_populasi | true |
| `kenaikan.intro` | components/kenaikan/KenaikanKelas.tsx:92 | kenaikan_tetapkan; kenaikan_populasi | true |
| `kenaikan.tinjau.intro` | components/kenaikan/KenaikanKelas.tsx:242 | kenaikan_tetapkan; kenaikan_populasi | true |
| `kenaikan.tinjau.kalimat` | components/kenaikan/KenaikanKelas.tsx:297 | kenaikan_tetapkan; kenaikan_populasi | true |
| `lapor.langkah.awal` | app/lapor/saya/page.tsx:58 | policy support_reports_select; list order in lib/lapor-masalah.ts | true |
| `lapor.langkah.awal_kelas` | app/lapor/saya/page.tsx:58 | policy support_reports_select; list order in lib/lapor-masalah.ts | true |
| `laporan.belum_dapat_disimpulkan.blok` | components/bukti/BelumDapat.tsx:33 | metric_evaluate (status only; the inference it prevents not tested) | true |
| `laporan.komposisi.awal_akhir_dilindungi` | components/laporan/KomposisiKelas.tsx:468 | lib/pengajar.ts (DILINDUNGI) | true |
| `laporan.metrik.dilindungi` | key returned by metric_evaluate | metric_evaluate (status only; the inference it prevents not tested) | true |
| `mengajar.akhiri.akibat` | components/mengajar/AkhiriPenugasan.tsx:99 | akhiri_penugasan; view scoped_official_sessions | true |
| `mengajar.akhiri.akibat_tarik` | components/mengajar/AkhiriPenugasan.tsx:103 | akhiri_penugasan; view scoped_official_sessions | true |
| `mengajar.akhiri.alasan.arti` | components/mengajar/AkhiriPenugasan.tsx:78 | riwayat_penugasan_kelas; audit_log policy | untrue, row 14 |
| `mengajar.akhiri.berjalan_kosong` | components/mengajar/AkhiriPenugasan.tsx:59 | akhiri_penugasan_pratinjau | true |
| `mengajar.cepat.akibat` | app/mengajar/[kelas]/uji-cepat/page.tsx:257 | launch_quick_assessment; mode_policy; calc_* | true |
| `mengajar.cepat.intro` | app/mengajar/[kelas]/uji-cepat/page.tsx:292 | launch_quick_assessment; mode_policy; calc_* | true |
| `mengajar.cepat.jendela.arti` | app/mengajar/[kelas]/uji-cepat/page.tsx:370 | launch_quick_assessment; mode_policy; calc_* | true |
| `mengajar.cepat.pilih.arti` | app/mengajar/[kelas]/uji-cepat/page.tsx:332 | launch_quick_assessment; mode_policy; calc_* | true |
| `mengajar.cepat.rv3` | app/mengajar/[kelas]/uji-cepat/page.tsx:236 | launch_quick_assessment; mode_policy; calc_* | true |
| `mengajar.cepat.rv4` | app/mengajar/[kelas]/uji-cepat/page.tsx:236 | launch_quick_assessment; mode_policy; calc_* | true |
| `mengajar.sedia.kode.assign_in_progress` | lib/penugasan-kontrak.ts:93 (built name) | akhiri_penugasan (refusal ASSIGN_IN_PROGRESS) | true |
| `mengajar.siap.intro` | app/mengajar/[kelas]/siapkan/page.tsx:212 | the write is the form's action, app/mengajar/actions.ts | true |
| `mengajar.ulang.tidak_berubah` | app/mengajar/[kelas]/ulang/page.tsx:162 | request_lesson_review (inserts a request only) | true |
| `mulai.tolak.kesempatan_habis` | lib/tolak-mulai.ts:15 | may_start_assessment | true |
| `mulai.tolak.lain` | components/TolakMulai.tsx:29 | may_start_assessment | true |
| `mulai.tolak.materi_ditarik` | lib/tolak-mulai.ts:15 | may_start_assessment | true |
| `orang.nama.arti` | app/aktivasi/orang/page.tsx:148 | certificate_prepare (name_as_issued); import_advance | true |
| `pemeliharaan.aman` | app/pemeliharaan/page.tsx:81 | — | UNVERIFIED: a general safety promise; no single rule to point to |
| `pemeliharaan.darurat.arti` | app/pemeliharaan/page.tsx:61 | — | UNVERIFIED: states why it was stopped; nothing in code to read |
| `pemeliharaan.darurat.arti_kelas` | app/pemeliharaan/page.tsx:55 | — | UNVERIFIED: the same |
| `pemeliharaan.darurat.asesmen` | app/pemeliharaan/page.tsx:65 | pengerjaan_lepas_darurat; pengerjaan_kredit_darurat | true |
| `pemeliharaan.kembali.ditahan` | app/pemeliharaan/page.tsx:133 | pengerjaan_lepas_darurat; pengerjaan_kredit_darurat | true |
| `pemeliharaan.menjelang.arti` | app/pemeliharaan/page.tsx:94 | maintenance_mulai_tolak (15 minutes); trigger enforce_no_new_sitting_in_maintenance | true |
| `pemeliharaan.pita.asesmen` | components/pemeliharaan/PengingatPemeliharaan.tsx:114 | maintenance_block_for_me; maintenance_draining | true |
| `pemeliharaan.pita.asesmen_baru` | app/belajar/_components/PermukaanAsesmen.tsx:168 | maintenance_mulai_tolak (15 minutes); trigger enforce_no_new_sitting_in_maintenance | true |
| `pemeliharaan.pita.berjalan` | app/pemeliharaan/page.tsx:122 | maintenance_block_for_me; maintenance_draining | true |
| `pemeliharaan.pita.murid` | components/pemeliharaan/PengingatPemeliharaan.tsx:141 | — | UNVERIFIED: the same safety promise |
| `pemeliharaan.terkumpul` | app/pemeliharaan/page.tsx:80 | no promise: the drawing line only | true |
| `pendataan.kode.arti` | app/pendataan/page.tsx:120 | issue_institutional_id via import_advance; institutions_namespace_guard | true |
| `pendataan.kode.peringatan` | app/pendataan/page.tsx:123 | institutions_namespace_guard | true |
| `pendataan.kolom.lahir.arti` | components/pendataan/BacaDanPetakan.tsx:148 (built name) | import_row_problems; import_pasangan_daftar | true |
| `pendataan.maju.aman` | components/pendataan/Penggerak.tsx:182 | import_pilot_size; import_advance | true |
| `pendataan.maju.terputus` | components/pendataan/Penggerak.tsx:164 | import_pilot_size; import_advance | true |
| `pendataan.nama.arti` | components/pendataan/DaftarNama.tsx:31 | import_advance; import_confirm | true |
| `pendataan.percontohan.arti` | app/pendataan/[pekerjaan]/page.tsx:192 | import_pilot_size; import_advance | true |
| `pendataan.percontohan.nyata` | app/pendataan/[pekerjaan]/page.tsx:301 | import_pilot_size; import_advance | true |
| `pendataan.pratinjau.akun_arti` | app/pendataan/[pekerjaan]/page.tsx:167 | import_advance; import_confirm | true |
| `pengerjaan.galat.recovery_nothing` | lib/pengerjaan-kontrak.ts:47 (built name) | lanjutkan_di_sini; the sitting's controller check | true |
| `pengerjaan.galat.sitting_not_controller` | app/belajar/_components/ItemPlayer.tsx:677 | lanjutkan_di_sini; the sitting's controller check | true |
| `pengerjaan.pulih.sendiri` | app/belajar/_components/BarisLanjut.tsx:24 | lanjutkan_di_sini; the sitting's controller check | true |
| `pengerjaan.pulih.tanya_isi` | app/belajar/_components/LanjutkanDiSini.tsx:90 | lanjutkan_di_sini; the sitting's controller check | true |
| `pengerjaan.sisa_lima` | app/belajar/_components/ItemPlayer.tsx:731 | pengerjaan_putus_tenggat; finalize_session | true |
| `pengerjaan.waktu_habis` | app/belajar/_components/ItemPlayer.tsx:724 | pengerjaan_putus_tenggat; finalize_session | true |
| `pimpinan.murid.sub` | app/pimpinan/[simpul]/murid/page.tsx:74 | management_learner_detail (audit_write) | true |
| `pimpinan.rincian.tercatat` | app/pimpinan/[simpul]/murid/[orang]/page.tsx:102 | management_learner_detail (audit_write) | true |
| `posttest.submit_confirm` | app/belajar/_components/ItemPlayer.tsx:905 | submit_session; may_continue_session | true |
| `pretest.done` | app/belajar/[tugas]/peta/page.tsx:70 | no promise: the drawing line only | true |
| `sertifikat.belum_ada` | — | — | drawn nowhere |
| `sertifikat.cabut.akibat` | components/sertifikat/FormCabut.tsx:41 | — | already recorded |
| `sertifikat.cabut.alasan.arti` | components/sertifikat/FormCabut.tsx:36 | revoke_certificate; verify_certificate | true |
| `sertifikat.cabut.aman` | components/sertifikat/FormCabut.tsx:42 | revoke_certificate; verify_certificate | true |
| `sertifikat.daftar.kosong` | app/belajar/sertifikat/page.tsx:107 | lib/hasil-belajar.ts; my_learning_history | true |
| `sertifikat.daftar.pengantar` | app/belajar/sertifikat/page.tsx:103 | verify_certificate | true |
| `sertifikat.dicabut.arti` | app/belajar/[tugas]/sertifikat/page.tsx:312 | verify_certificate | true |
| `sertifikat.dicabut.judul` | app/belajar/[tugas]/sertifikat/page.tsx:311 | verify_certificate | true |
| `sertifikat.digantikan.arti` | app/belajar/[tugas]/sertifikat/page.tsx:321 | verify_certificate | true |
| `sertifikat.ditinjau.arti` | app/belajar/[tugas]/sertifikat/page.tsx:298 | verify_certificate; sertifikat_dipersoalkan | true |
| `sertifikat.fakta.dihitung_ulang` | app/belajar/[tugas]/sertifikat/page.tsx:255 | hasil_koreksi_ringkas; page app/belajar/[tugas]/sertifikat | true |
| `sertifikat.fakta.dihitung_ulang_jumlah` | app/belajar/[tugas]/sertifikat/page.tsx:262 | hasil_koreksi_ringkas; page app/belajar/[tugas]/sertifikat | true |
| `sertifikat.fakta.dikonfirmasi` | app/belajar/[tugas]/sertifikat/page.tsx:263 | hasil_koreksi_ringkas; page app/belajar/[tugas]/sertifikat | true |
| `sertifikat.fakta.terbit` | app/belajar/[tugas]/sertifikat/page.tsx:254 | hasil_koreksi_ringkas; page app/belajar/[tugas]/sertifikat | true |
| `sertifikat.ganti.alasan.arti` | components/sertifikat/FormTerbitUlang.tsx:82 | verify_certificate returns no reason | true |
| `sertifikat.ganti.arti` | components/sertifikat/FormTerbitUlang.tsx:38 | sertifikat_koreksi_siapkan | true |
| `sertifikat.periksa.arti` | components/sertifikat/KartuSertifikat.tsx:97 | verify_certificate | true |
| `sertifikat.tidak_ada.arti` | app/belajar/[tugas]/sertifikat/page.tsx:199 | lib/hasil-belajar.ts; my_learning_history | true |
| `siklus.ambang_belum` | app/belajar/[tugas]/hasil/page.tsx:200 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `siklus.catatan.isi` | components/siklus/OrientasiAsesmen.tsx:144 | assert_integrity_never_scores | true |
| `siklus.delta_arti` | app/belajar/[tugas]/hasil/page.tsx:334 | lib/hasil-belajar.ts; my_learning_history | true |
| `siklus.di.penguasaan_berakhir` | lib/siklus.ts:322 | may_start_assessment | true |
| `siklus.di.penguasaan_dikumpulkan` | lib/siklus.ts:320 | may_start_assessment | true |
| `siklus.habis.belum_beranda_peserta` | lib/mengajar.ts:98 | may_start_assessment | true |
| `siklus.habis.belum_isi_peserta` | lib/mengajar.ts:97 | may_start_assessment | true |
| `siklus.habis.belum_judul` | lib/siklus.ts:563 | may_start_assessment | true |
| `siklus.habis.judul` | app/belajar/page.tsx:358 | may_start_assessment | true |
| `siklus.kartu.tidak_dihitung` | app/belajar/_components/PermukaanAsesmen.tsx:153 | akhiri_pengerjaan; percobaan_tandai | true |
| `siklus.putusan.BELUM_CAPAI` | app/belajar/[tugas]/lanjut/page.tsx:143 (built name) | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `siklus.putusan.TANPA_HASIL_RESMI` | app/belajar/[tugas]/lanjut/page.tsx:143 (built name) | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `siklus.putusan.TIDAK_DIHITUNG` | app/belajar/[tugas]/lanjut/page.tsx:143 (built name) | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `siklus.putusan.TIDAK_TENTU` | app/belajar/[tugas]/lanjut/page.tsx:143 (built name) | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `siklus.siap.saran` | app/belajar/[tugas]/page.tsx:150 | lib/siklus.ts penguasaanTerbuka; my_learning_assignments | untrue, row 11 |
| `siklus.target.lanjut_belum` | app/belajar/[tugas]/lanjut/page.tsx:133 | session_outcome; lib/siklus.ts ketuntasan, alasanBelum | true |
| `staf.akhiri.arti` | app/konfigurasi/staf/page.tsx:244 | akhiri_tugas_staf | true |
| `staf.akhiri.tanggal_arti` | app/konfigurasi/staf/page.tsx:263 | akhiri_tugas_staf | true |
| `staf.ubah.antrean_arti` | app/konfigurasi/staf/page.tsx:212 | staf_antrean | true |
| `studio.catatan.petunjuk` | components/studio/CatatanPeninjau.tsx:128 | table catatan_peninjau: no select for signed-in users | true |
| `studio.definisi.versi_baru` | lib/galat-kontrak.ts:470 | save_assessment_definition | true |
| `studio.hambatan.readiness_not_sealed` | lib/terbitan-kontrak.ts:148 (built name) | enforce_release_freeze; enforce_taught_content_immutable | true |
| `studio.kanonik.tarik.akibat` | app/studio/kanonik/page.tsx:229 | withdraw_release_distribution; session insert guard | true |
| `studio.kunci.dampak` | lib/soal-layar.ts:145 | koreksi_kunci_dampak; koreksi_kunci_hitung_untuk | true |
| `studio.kunci.dampak.bila` | lib/soal-layar.ts:146 | koreksi_kunci_dampak; koreksi_kunci_hitung_untuk | true |
| `studio.kunci.dampak.kosong` | lib/soal-layar.ts:140 | koreksi_kunci_dampak; koreksi_kunci_hitung_untuk | true |
| `studio.kunci.dampak.platform` | app/studio/tinjau/kunci/[koreksi]/page.tsx:92 | koreksi_kunci_dampak; koreksi_kunci_hitung_untuk | true |
| `studio.kunci.dampak.satu` | lib/soal-layar.ts:144 | koreksi_kunci_dampak; koreksi_kunci_hitung_untuk | true |
| `studio.kunci.dampak.terbuka` | components/studio/SoalKerja.tsx:341 | nilai_jawaban_berlaku | true |
| `studio.kunci.dampak.terbuka.satu` | components/studio/SoalKerja.tsx:341 | nilai_jawaban_berlaku | true |
| `studio.kunci.dampak.tidak_diterbitkan` | components/studio/SoalKerja.tsx:399 | koreksi_kunci_dampak; koreksi_kunci_hitung_untuk | true |
| `studio.kunci.konfirmasi.kelas_mulai` | app/studio/tinjau/kunci/[koreksi]/page.tsx:122 | tegaskan_koreksi_kunci; migration 20270131100000 | true |
| `studio.kunci.konfirmasi.tanya` | app/studio/tinjau/kunci/[koreksi]/page.tsx:122 | tegaskan_koreksi_kunci; migration 20270131100000 | true |
| `studio.kunci.konfirmasi.tanya.satu` | app/studio/tinjau/kunci/[koreksi]/page.tsx:122 | tegaskan_koreksi_kunci; migration 20270131100000 | true |
| `studio.langkah.kunci.arti` | components/studio/langkah.ts:134 (built name) | enforce_release_freeze; enforce_taught_content_immutable | true |
| `studio.paket.tarik.tanya` | components/studio/LangkahTerbit.tsx:395 | no promise: the drawing line only | true |
| `studio.soal.hapus.tanya` | components/studio/SoalKerja.tsx:216 | hapus_soal_draf | true |
| `studio.unggah.revisi_arti` | components/unggah/PanelUnggah.tsx:280 | enforce_release_freeze; enforce_taught_content_immutable | true |
| `sync.belum_terkirim` | app/belajar/_components/ItemPlayer.tsx:422 | — | in the unmerged correction, not judged |
| `sync.done` | — | — | drawn nowhere |
| `sync.offline` | app/belajar/_components/ItemPlayer.tsx:753 | — | in the unmerged correction, not judged |
| `sync.waktu_habis` | app/belajar/page.tsx:297 | — | in the unmerged correction, not judged |
| `tur.nt.4.isi` | lib/tur.ts:80 | no scoring function reads help use | true |
| `tur.nt.6.isi` | lib/tur.ts:84 | verify_certificate | true |
| `tur.sm.4.isi` | lib/tur.ts:116 | no scoring function reads help use | true |
| `tur.sm.5.isi` | lib/tur.ts:118 | lib/hasil-belajar.ts; my_learning_history | true |
| `tur.sm.6.isi` | lib/tur.ts:120 | verify_certificate | true |
| `umpanbalik.buka.tak_pasti` | lib/umpanbalik-kontrak.ts:473 | no promise: the drawing line only | true |
| `umpanbalik.guru.guna` | app/mengajar/[kelas]/umpan-balik/page.tsx:107 | tables feedback_responses, feedback_opportunities, feedback_thresholds | true |
| `umpanbalik.hasil.belum_cukup_tanggapan` | lib/umpanbalik-kontrak.ts:151 | tables feedback_responses, feedback_opportunities, feedback_thresholds | true |
| `umpanbalik.kirim.sudah` | app/belajar/umpan-balik/[siklus]/page.tsx:92 | tables feedback_responses, feedback_opportunities, feedback_thresholds | true |
| `umpanbalik.kirim.tercatat` | lib/umpanbalik-kontrak.ts:312 | tables feedback_responses, feedback_opportunities, feedback_thresholds | true |
| `verifikasi.belum_lulus` | app/verifikasi/[token]/page.tsx:136 | verify_certificate | true |
| `verifikasi.catatan` | app/verifikasi/[token]/page.tsx:151 | verify_certificate | true |
| `verifikasi.fakta.seperti_terbit` | app/verifikasi/[token]/page.tsx:131 | verify_certificate | true |
| `verifikasi.status.BERLAKU.arti` | app/verifikasi/[token]/page.tsx:65 | verify_certificate | true |
| `verifikasi.status.DICABUT` | app/verifikasi/[token]/page.tsx:69 | verify_certificate | true |
| `verifikasi.status.DICABUT.arti` | app/verifikasi/[token]/page.tsx:69 | verify_certificate | true |
| `verifikasi.status.DIGANTIKAN.arti` | app/verifikasi/[token]/page.tsx:70 | verify_certificate | true |
| `verifikasi.status.DITINJAU.arti` | app/verifikasi/[token]/page.tsx:68 | verify_certificate; sertifikat_dipersoalkan | true |
| `verifikasi.tidak_ditemukan` | app/verifikasi/[token]/page.tsx:124 | no promise: the drawing line only | true |
