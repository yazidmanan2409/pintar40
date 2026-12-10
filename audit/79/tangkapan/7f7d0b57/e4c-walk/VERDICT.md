# E4c walk (certificate review «Sedang ditinjau») — frozen 7f7d0b57b18fafb0a1799b7df58599220668344d (ar79/e4c, PR #71), ID and EN at 1280/390/320: ACCEPTED on own assertions

Remote head SAME and «siap: digests ok» in all packages (Product commit 7f7d0b57). ar-e4c.mjs: 21 of 21 green in ID and 21 of 21 in EN (3 widths each). Red first on main 4dc70b3c: Citra without the line and with «Konfirmasi berlaku» enabled.
Reader: the school admin of the W14 school on /konfigurasi/sertifikat. State: the key correction confirmed by the product's own calls (ajukan_koreksi_kunci, tegaskan_koreksi_kunci); two reviews open: Ratih still passes, Citra no longer does.
Citra (result below the mark): line #tinjau-tidak-lulus-<review> shows «Hasil ini, setelah dihitung ulang, tidak lagi memenuhi kriteria kelulusan, jadi sertifikatnya tidak dapat dikonfirmasi berlaku. Keputusan yang tersisa adalah «Cabut».»
    (EN «This result, recalculated, no longer meets the passing criteria, so its certificate cannot be confirmed as valid. The decision left is «Revoke».»); «Konfirmasi berlaku» DISABLED with aria-describedby on that line; «Cabut» present and ENABLED.
Ratih (still passes): no line, «Konfirmasi berlaku» enabled with no description, «Cabut» enabled; pressing confirm works and she becomes CONFIRMED (screenshot 02-e4c-ratih-dikonfirmasi). No sideways scroll at 1280/390/320.
Plant «hapus» (line removed, button enabled, 1280 ID): E4C-1-garis and E4C-1-konfirmasi turn red; E4C-1-cabut, E4C-2-sepi and the rest stay green. The must-nots' plant «tambah» was proven red on main.
Words per width and language: langkah.json (words_halaman, baris_citra.garis) with screenshots.
Limits: the correction is made as SQL through the product's own calls (the screens walk from there); «Cabut» is read as present and enabled, pressing it (a revocation) is not walked.
