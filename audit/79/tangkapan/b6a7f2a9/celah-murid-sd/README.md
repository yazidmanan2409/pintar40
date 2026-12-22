# Z-UX: a primary-school pupil made through the product (line C5), and what the walk found

Commit b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11. Local synthetic world, Chromium, Indonesian, 1280.
Script: `audit/perjalanan/celah-sd.mjs`. The school admin of SD Sintetis Melati records one pupil into 4A on
Pendataan, makes the class card on Aktivasi, and the pupil signs in with it. The card sheet and its PIN are not kept.

| Line | Rows | What is seen | Capture |
|---|---|---|---|
| C5 | 16 to 20, 22, 26 | The pupil is addressed «kamu» on home, tour, chapter, mapping, reading map, lesson, Uji Penguasaan cover and Hasil Belajar; «Anda» only in «Bukan akun Anda?» | sd-5-beranda.png, sd-12-peta.png (complies) |
| C5 | 7, 12 | «Akun saya» and «Laporan saya» say «Anda» to the pupil throughout. The decision of 30 Nov does not name these two pages; the line's «own screens» would take them in | sd-6-akun.png, sd-6-laporan-saya.png |
| Outside the lines (truthful messages) | 19, 22 | With nothing answered, «Selesaikan pemetaan», and in the Uji Penguasaan «Kumpulkan», say «Ada jawaban yang belum tersimpan di server. Pastikan tersambung, lalu tekan sekali lagi.» Nothing was answered and the connection is fine; every further press says the same. The database refuses because the sitting never began (CREATED to SUBMITTED). After one answer is chosen, finishing works | sd-10-selesai-tanpa-jawaban.png, sd-10b-tekan-lagi.png, sd-15b-uji-selesai-2.png |
