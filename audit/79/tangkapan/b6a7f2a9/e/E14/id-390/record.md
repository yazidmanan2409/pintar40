# E14: A certifying pass: the certificate, its print, and a stranger's check by link (id, 390 px)

- Start: audit world; class 8P, pupil 1, the chapter not yet given to the class
- Roles: teacher, pupil, signed-out stranger
- Expected end: «berlaku» with verdict, school and date; no name, no chapter, nothing more
- Script: audit/perjalanan/e14.mjs
- Browser: Chromium
- SHA: b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11
- Verdict: none. Preparation run; the SHA is not the final candidate.
- Steps that differ from what was expected: 0
- Steps NOT JUDGED: 0
- Can this run be a pass: every step compared and matching

| # | By | Action | Expected | Observed | Same? | Capture |
|---|---|---|---|---|---|---|
| 1 | product | The pupil's result after passing | «Lulus» and a way to the certificate | ← Perjalanan belajar Anda MATEMATIKA · PERSAMAAN LINEAR SATU VARIABEL Hasil Lulus. Hasil Uji Penguasaan ini memenuhi kriteria kelulusan bab ini. Lihat sertifikat Persentase penguasaan memenuhi target Terpenuhi. Soal penting dijawab tepat Terpenuhi. 6 dari 6 soal dijawab tepat. Kesempatan ke-1. Ini jumlah keseluruhan, bukan hasil tiap soal. Pada Uji Penguasaan, jawaban yang tepat dan hasil tiap soal tidak ditampilkan. Apa berikutnya →  | yes | 01.png |
| 2 | product | Opens the certificate | the pupil's name, the chapter, the school, the number the database holds, and a way to check it | ← Semua sertifikat PINTAR Bootstrap (OFFICIAL evidence — development and CI only) SERTIFIKAT Putri Ayuningtyas Telah dinyatakan memenuhi kriteria kelulusan yang ditetapkan berdasarkan hasil asesmen pada Materi Pembelajaran: Matematika · Persamaan Linear Satu Variabel. TANGGAL TERBIT 23 Desember 2026 NOMOR SERTIFIKAT DCQBD1YJ/00001 Periksa keaslian Pindai kode ini atau buka tautannya. Halaman itu menunjukkan apakah sertifikat ini benar diterbitkan dan bagaimana keadaannya sekarang. http://127.0.0.1:3999/verifikasi/0_VLRTVpuMRTf0pwVAPwuhEp-fcXqpXuUpTfQQgqgWM Cetak atau simpan PDF Salin tautan pe | yes | 02.png |
| 3 | product | Prints it (a PDF from Chromium, read back as text) | one page with the name, chapter and number; no other person and no menu | 1 page(s): SERTIFIKAT P I N TA R Putri Ayuningtyas Telah dinyatakan memenuhi kriteria kelulusan yang ditetapkan berdasarkan hasil asesmen pada Materi Pembelajaran: Matematika · Persamaan Linear Satu Variabel. TA N G G A L T E R B I T 23 Desember 2026 N O M O R S E RT I F I K AT DCQBD1YJ/00001 DITERBITKAN OLEH PINTAR Bootstrap (OFFICIAL evidence — development and CI only) PERIKSA KEASLIAN Pindai kode ini atau buka tautannya. Halaman itu menunjukkan apakah sertifikat ini benar diterbitkan dan bagaimana keadaannya sekarang. http://127.0.0.1:3999/verifikasi/0_VLRTVpuMRTf0p wVAPwuhEp-fcXqpXuUpTfQQg | yes |  |
| 4 | product | A signed-out stranger opens the check link | «Berlaku», «Lulus», the school and the issue date; no name, no chapter, no score or other personal fact; says the holder's name is on the certificate | Langsung ke isi PINTAR ID EN PEMERIKSAAN Verifikasi Sertifikat Hasil pemeriksaan untuk tautan yang Anda buka. STATUS Berlaku Sertifikat ini benar diterbitkan dan masih berlaku. HASIL Lulus DITERBITKAN OLEH PINTAR Bootstrap (OFFICIAL evidence — development and CI only) TANGGAL TERBIT 23 Des 2026 Halaman ini memastikan sertifikat yang Anda pegang benar diterbitkan. Nama pemegang tertera pada sertifikatnya.  | yes | 03.png |
| 5 | product | The same check as data (/api/verifikasi/…) | exactly pass, predikat, institution, date and validity | 200 {"pass":true,"predikat":null,"institution":"PINTAR Bootstrap (OFFICIAL evidence — development and CI only)","date":"2026-12-23","validity":"BERLAKU"} | yes |  |
| 6 | product | The stranger tries an address that is nobody's | says no certificate is found; no name, chapter or school | Langsung ke isi PINTAR ID EN PEMERIKSAAN Verifikasi Sertifikat Hasil pemeriksaan untuk tautan yang Anda buka. STATUS Sertifikat dengan tautan ini tidak ditemukan. Periksa kembali tautan atau kode yang Anda terima. Halaman ini memastikan sertifikat yang Anda pegang benar diterbitkan. Nama pemegang tertera pada sertifikatnya.  | yes | 04.png |
| 7 | product | The stranger tries the pupil's own certificate page | sent to sign in; nothing of the certificate | /masuk: Langsung ke isi PINTAR ID EN Selamat datang di PINTAR Masuk dengan email atau username, dan password Anda. Email atau username Password 👁 Masuk Lupa password? Akun yang baru dibuka kembali memakai pa | yes | 05.png |
| 8 | fixture | The database's certificate | one, in force | ISSUED, 1 certificate(s) | yes |  |
