# E08: a new learner's initial mapping becomes a reading map that matches the answers (id, 390 px)

- Start: a learner of the synthetic class 5S with material provided and no sitting (seeded world)
- Roles: learner
- Expected end: the map matches answers worked out by hand, and the recommended lesson opens
- Script: audit/perjalanan/e08.mjs
- SHA: b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11
- Verdict: none. Preparation run; the SHA is not the final candidate.
- Steps that differ from what was expected: 1

| # | By | Action | Expected | Observed | Same? | Capture |
|---|---|---|---|---|---|---|
| 1 | product | Learner signs in and reads «Belajar» | the chapter, with Pemetaan Awal as the next step | BELAJAR Halo, Siswa Ini yang sedang berjalan hari ini. LANGKAH BERIKUTNYA Matematika · Pecahan Mulai dari Pemetaan Awal Pemetaan Awal Peta Bacaan Personal Pelajaran Uji Penguasaan Hasil Mulai Pemetaan Awal Lihat semua langkah Pembelajaran Anda MATEMATIKA · KELAS 5 Pecahan Mulai dari Pemetaan Awal [footer] | yes | 01.png |
| 2 | product | Opens Pemetaan Awal | says it is not an exam, before starting | ← Perjalanan belajar Anda MATEMATIKA · KELAS 5 · PECAHAN Pemetaan Awal Ini bukan ujian. Jawaban Anda dipakai untuk menyusun peta bacaan yang pas. JUMLAH SOAL 5 DITUTUP Senin, 21 Jun 2027, 02.40 WIB Sisa 179 hari YANG BISA DILAKUKAN Menandai soal dan kembali lagi Meminta arah berpikir bila sebuah soal terasa buntu Tentang catatan sesi Selama asesmen |  | 02.png |
| 3 | product | The first question, answered | one question, its options, progress | Soal 1 dari 5 Penyebut yang sama untuk 1/2 dan 1/5 adalah? A 10 B 7 C 2 D 5 Kembali Berikutnya |  | 03.png |
| 4 | fixture | What was drawn and how it was answered (from the authored keys) | five questions of the chapter | MTK5-2.1 wrong, MTK5-2.2 safety right, MTK5-1.1 right, MTK5-1.1 wrong, MTK5-1.1 right | yes |  |
| 5 | product | «Selesaikan pemetaan» | lands on the reading map | /belajar/<id>/peta: ← Perjalanan belajar Anda PEMETAAN SELESAI. PETA BACAAN ANDA SUDAH SIAP. Peta Bacaan Personal Mulailah dari kartu paling atas. Urutannya sudah disusun untuk Anda. Saran dari Pemetaan Awal PERLU DIBACA Menyamakan penyebut dua pecahan. Kembali ke gambar pecahan: perhatikan bahwa penyebut menyatakan ba |  | 04.png |
| 6 | fixture | What the database holds for the sitting | finished, with five answers | FINALIZED, answers 5 | yes |  |
| 7 | product | Reads the reading map | in this order: WAJIB «Menyamakan penyebut dua pecahan.» (0/1) · DISARANKAN «Menjelaskan arti pecahan senilai.» (2/3) · KUAT «Menjumlahkan dua pecahan berpenyebut berbeda.» (1/1) | PERLU DIBACA «Menyamakan penyebut dua pecahan.» · SEBAIKNYA DIBACA «Menjelaskan arti pecahan senilai.» · SUDAH KUAT «Menjumlahkan dua pecahan berpenyebut berbeda.» | yes | 05.png |
| 8 | product | Reads why each card is there | a reason on every card | Menyamakan penyebut dua pecahan.: Kembali ke gambar pecahan: perhatikan bahwa penyebut menyatakan banyaknya bagian, bukan jumlah yang ditambahkan. · Menjelaskan arti pecahan senilai.: Bandingkan dua gambar pecahan berdampingan sebelum melihat angkanya. · Menjumlahkan dua pecahan berpenyebut ber: Jawaban Anda di Pemetaan Awal untuk bagian ini sudah tepat. Anda boleh membacanya sekilas. | yes |  |
| 9 | product | Looks for a score on the map's page | no score, percentage or count of wrong answers | none found | yes |  |
| 10 | product | Looks for the way to the recommended lesson | a way to the first card's lesson | Buka pelajarannya | yes |  |
| 11 | product | Opens it | the lesson «Menjumlahkan Pecahan», the top card's | ← Perjalanan belajar Anda MENGENAL PECAHAN Pecahan Senilai Dua pecahan bisa terlihat berbeda tetapi bernilai sama. Bagian bacaan Bagian 1 · halaman 3–8 Apa itu pecahan senilai Pecahan senilai adalah dua pecahan yang menunjukkan bagian yang sama besar, walaupun angkanya berbeda. Pelajaran 1 dari 2, h | **no** | 06.png |
| 12 | product | Looks on the chapter's page for the lessons | a way to «Menjumlahkan Pecahan» | Mulai pelajaran · MENGENAL PECAHAN Pecahan Senilai Mulai · MENGENAL PECAHAN Menjumlahkan Pecahan Mulai | yes | 07.png |
| 13 | product | Opens it from there, before reading the other lesson | the lesson opens | ← Perjalanan belajar Anda MENGENAL PECAHAN Menjumlahkan Pecahan Menjumlahkan pecahan dimulai dengan menyamakan penyebutnya. Bagian bacaan Bagian 2 · halaman 9–15 Penyebut yang sama Kalau penyebutnya s | yes | 08.png |
| 14 | product | Goes back to the map | the same map in the same order | Menyamakan penyebut dua pecahan. · Menjelaskan arti pecahan senilai. · Menjumlahkan dua pecahan berpenyebut berbeda. | yes | 09.png |
