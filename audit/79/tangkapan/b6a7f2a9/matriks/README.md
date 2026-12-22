# The screens behind the design matrix: what a person sees

Main `b6a7f2a90` (`src` unchanged at `35fac7b16`), 22 Dec, synthetic world. Scripts `audit/perjalanan/matriks.mjs` and `matriks-lihat.mjs` (certificate state built by `ar-e4c.mjs`). Indonesian, 1280, unless the file name says otherwise. No judgement here.

| Screen | Seen | Capture |
|---|---|---|
| Result, not passed (`/hasil`), ID and EN, 1280 and 390 | A warm amber box (`rgb(247, 238, 216)`) with a triangle warning icon around «Belum lulus. …» / «Not passed yet. …»; the two conditions under it say «Terpenuhi.» / «Belum terpenuhi.» | `kotak-hasil-resmi-*` |
| `/lanjut`, not passed, no try left, ID and EN | The same amber box and icon, «Belum lulus. Bab ini sudah selesai dikerjakan.» With a try left, `/lanjut` draws no box | `kotak-lanjut-*` |
| Certificate, reviewed and confirmed | A plain sentence, no box: «Sekolah Anda sudah meninjau hasil yang dihitung ulang. Sertifikat ini berlaku.» | `sertifikat-ditinjau-berlaku` |
| Revoke, from the review card | «Cabut sertifikat {nomor}? Pemeriksaan sertifikat lalu menyebutnya dicabut.» Nothing says it cannot be undone | `cabut-dari-tinjauan` |
| Revoke, from the table | «… Pencabutan tidak dapat dibatalkan; bila perlu, sekolah menerbitkan sertifikat baru. Hasil dan nilai murid tetap tersimpan.» | `cabut-dari-tabel` |
| End assignment refused (a learner started meanwhile) | The refusal is said; the form is redrawn with the reason box empty | `tolak-akhiri-penugasan` |
| End sitting refused (handed in meanwhile) | «Sesi ini sudah berakhir … Tidak ada yang diubah.» The panel now offers another act; its reason box is empty | `tolak-akhiri-sesi` |
| Key report refused (the teacher's role ended meanwhile) | Lands on `/`: «Anda belum terhubung dengan kelas atau tugas apa pun.» The note is gone and nothing says the report was not sent. Other refusals of this form: not walked | `tolak-lapor-kunci` |
| Leader, withheld class report | Two opening paragraphs; the first says the notes below explain the reasons one by one; sections B to F each say only «Belum dapat disimpulkan.» | `ringkasan-kelas-dari-pimpinan` |
| Same report, section G | «Di PINTAR: 8A › «Lihat bukti» memuat jawaban setiap murid per soal.» The dean who reads it is refused that page | `pimpinan-lihat-bukti-ditolak` |
| Leader, withheld school summary | The same opening sentence; «Belum dapat disimpulkan.» without a reason in most sections | `ringkasan-sekolah-dari-pimpinan` |
| Pimpinan | Heading plus one empty or withheld line per section, opening paragraph above | `pimpinan-*` |
| Teacher, withheld figures | The page's opening text explains «Belum dapat disimpulkan»; the cards below say «Belum cukup data …», «Belum ada bukti yang memenuhi syarat …» or «Angka gabungan ini tidak ditampilkan …» | `guru-bukti-ditahan`, `guru-ringkasan-ditahan` |

Database, 8R: the one learner who sat the Uji Penguasaan is no longer a member of the class (no current members), which is why the report reads «Baru 1 dari 0 murid».
