# Words a primary-school pupil still meets in «Anda» (Daisy, 23 Dec 2026)

Read on `origin/main` @ `7ced3343c`, by reading only; nothing run or rendered. English is unchanged (an SD row carries the neutral English).

«Stage today»: whether the file that draws the sentence passes the pupil's school stage. Where it says no, a new SD row changes nothing until the stage is passed.

| Key | Where a pupil meets it | SD, Indonesian | SD, English | Stage today |
|---|---|---|---|---|
| `tolak.arti` | refusal page, e.g. «Mulai» refused | Jika ini keliru, tanyakan kepada gurumu. | If you think this is a mistake, ask your teacher. | yes for most callers; not at sertifikat/page.tsx:415 |
| `entry.kosong` | first page, pupil with no class or task | Kamu belum terhubung dengan kelas atau tugas apa pun. Hubungi yang mengurus PINTAR di sekolahmu. | Your account is not linked to any class or role yet. Please ask your school administrator. | no |
| `nav.tempat` | shell label | Tempat kerjamu | Your places | no |
| `jaga.peringatan` | idle warning | Komputer ini belum dipakai selama 4 menit. Sebentar lagi PINTAR menutup layar ini; kamu bisa membukanya lagi dengan PIN. | This computer hasn't been used for 4 minutes. In a moment PINTAR will close this screen; you can open it again with your PIN. | no |
| `sesi.bukan_anda` | bar on a shared computer | Bukan akunmu? | Not your account? | no |
| `tombol.lambat` | any slow button | Jaringan sedang lambat. PINTAR masih bekerja; kamu tidak perlu menekan lagi. | The network is slow. PINTAR is still working; you do not need to press again. | no |
| `galat.arti` | error page | Coba lagi sebentar lagi. Jika masih terjadi, sampaikan kode rujukan di bawah kepada pengelola sekolahmu. | Please try again in a moment. If it keeps happening, give the reference below to your school's administrator. | no |
| `galat.action_failed` | an action fails | Ada kendala di PINTAR. Coba sekali lagi. Bila masih terjadi, sampaikan kode rujukan berikut kepada yang mengurus PINTAR di sekolahmu. | PINTAR ran into a problem. Try once more. If it happens again, give whoever looks after PINTAR at your school the reference that follows. | no |
| `galat.action_not_allowed` | an action is refused | Langkah ini bukan wewenangmu. | This step is not yours to take. | no |
| `pemeliharaan.pita.asesmen` | banner during an assessment | Asesmen yang sedang kamu kerjakan tetap dapat diselesaikan dan dikumpulkan. Pastikan jawaban terakhir sudah «Tersimpan» sebelum mengumpulkan asesmen. | An assessment you are working on can still be finished and submitted. Make sure your last answer shows «Saved» before you submit it. | no |
| `pemeliharaan.pita.berjalan` | banner and maintenance page | Asesmen yang sedang kamu kerjakan tetap dapat diselesaikan dan dikumpulkan. Setelah itu PINTAR tidak dapat dipakai sampai pemeliharaan selesai. | The assessment you are working on can still be finished and submitted. After that, PINTAR cannot be used until maintenance ends. | no |
| `pemeliharaan.pita.biasa` | banner | Selesaikan kegiatanmu dan keluar sebelum pemeliharaan dimulai. | Finish what you are doing and sign out before maintenance begins. | no |
| `pemeliharaan.pita.murid` | banner | Selesaikan yang sedang kamu kerjakan sebelum pemeliharaan dimulai. Pekerjaan yang sudah tersimpan tetap aman. | Finish what you're doing before maintenance begins. Work that's already saved stays safe. | no |
| `pemeliharaan.darurat.kelas_lain` | maintenance page | Karena kamu ada di kelas ini, PINTAR juga tidak dapat kamu pakai di kelas lain sampai penghentian diakhiri. | Because you are in this class, you cannot use PINTAR in your other classes either until the stop is ended. | no |
| `pemeliharaan.kembali.arti` | maintenance page, when over | Tidak ada pemeliharaan yang menghentikanmu saat ini. | No maintenance is stopping you right now. | no |
| `pemeliharaan.terkumpul` | maintenance page, before a time | Asesmenmu sudah terkumpul pukul | Your assessment was submitted at | no |
| `akun.perangkat.PERSONAL` | Akun saya | Komputer pribadimu: kamu tetap masuk hingga 7 hari. | Your personal computer: you stay signed in for up to 7 days. | no |
| `akun.semua.arti` | account menu, sign out everywhere | Akunmu keluar dari setiap komputer dan perangkat tempat kamu masuk, termasuk yang ini. Setelah itu kamu masuk lagi di perangkat yang kamu pakai. | Your account is signed out of every computer and device where you're signed in, including this one. Then you sign in again on the device you use. | no |
| `akun.semua.gagal` | the same, when it fails | PINTAR belum bisa mengeluarkan akunmu dari semua perangkat. Coba lagi. | PINTAR couldn't sign you out everywhere yet. Try again. | no |
| `akun.foto.alt` | Akun saya, photo | Foto profilmu | Your profile photo | no |
| `akun.foto.arti` | Akun saya, photo | Foto ini hanya tampil di profilmu. Foto tidak dicetak di sertifikat. | This photo shows on your profile only. It is not printed on any certificate. | no |
| `akun.foto.dihapus` | after removing a photo | Foto profil dihapus dari profilmu. | The photo is removed from your profile. | no |
| `akun.tinggal.intro_murid` | Akun saya | Akun PINTAR-mu, dan cara meninggalkannya. | Your PINTAR account, and how to leave it. | stage prop to check |
| `akun.tinggal.arti` | Akun saya, leaving | Kamu boleh pergi kapan saja. Inilah yang terjadi bila akun ditutup atau data pribadi dihapus, sebagaimana PINTAR bekerja saat ini. | You may leave at any time. This is what happens when an account is closed or personal data is deleted, as PINTAR works today. | stage prop to check |
| `akun.tinggal.lewat_sekolah` | Akun saya, leaving | Karena kamu murid, permintaan menutup akun atau menghapus data pribadi diajukan oleh sekolah bersama keluargamu. Sampaikan kepada wali kelas atau gurumu. | Because you are a student, a request to close the account or delete personal data is made by the school together with your family. Tell your homeroom teacher or another teacher. | stage prop to check |
| `akun.tinggal.galat.account_learner_via_school` | refusal on leaving | Karena kamu murid, permintaan ini diajukan oleh sekolah bersama keluargamu. Sampaikan kepada wali kelas atau gurumu. | As a student, this request is made by your school with your family. Tell your class teacher. | stage prop to check |
| `akun.tinggal.fakta.akademik` | Akun saya, what stays | Catatan akademik: hasil dan pengerjaan tetap tersimpan di sekolahnya. Setelah penghapusan, catatan itu tanpa namamu. | Academic records: results and sittings stay with their school. After deletion they no longer carry your name. | stage prop to check |
| `lapor.arti` | Lapor masalah (the database refuses a pupil's report) | Ceritakan apa yang terjadi. PINTAR menyertakan halaman ini, peran dan sekolahmu, versi aplikasi, waktu dan perangkatmu secara otomatis. | Tell us what happened. PINTAR attaches this page, your role and school, the app version, the time and your device automatically. | no |
| `lapor.lakukan` | the same form | Apa yang kamu lakukan? | What did you do? | no |
| `lapor.harapan` | the same form | Apa yang kamu harapkan terjadi? | What did you expect to happen? | no |
| `lapor.privasi` | the same form | Laporan disimpan di dalam PINTAR dan hanya dibaca olehmu, Admin sekolahmu dan tim PINTAR. | Reports stay inside PINTAR and are read only by you, your school admin and the PINTAR team. | no |
| `lapor.saya.arti` | Laporan saya | Setiap laporanmu, dengan statusnya dan langkah berikutnya. | Each of your reports, with its status and the next step. | no |
| `lapor.saya.kosong` | Laporan saya | Kamu belum pernah mengirim laporan. | You have not sent a report yet. | no |
| `tur.tip.lagi` | the tour's closing tip | Tur akan muncul lagi saat kamu masuk berikutnya. Bisa juga dibuka dari Bantuan kapan saja. | The tour will appear again next time you sign in. You can also open it from Help any time. | to check: the tour passes a variant |
| `umpanbalik.form.privasi` | feedback form (feature off) | Jawabanmu tidak ditampilkan bersama namamu. Yang dilihat guru adalah ringkasan satu kelas, bukan lembar jawaban satu per satu. | Your answers are not shown with your name. What the teacher sees is a summary for the class, not individual answer sheets. | no |
| `umpanbalik.kirim.belum_terkirim` | feedback (feature off) | Jawabanmu belum terkirim. Kamu bisa mengirimnya lagi sekarang. | Your answers were not sent. You can send them again now. | no |
| `umpanbalik.kirim.tercatat` | feedback (feature off) | Terima kasih. Jawabanmu sudah tercatat. | Thank you. Your answers have been recorded. | no |

37 rows.

## Why the K1 tests did not catch it

K1-G02 reads only the keys already in the stage table: none of them says «Anda», each differs from the base, and only a learner is given it. K1-G01 keeps stage rows off official surfaces. K1-J01 pins the few sentences the journey reads. None asks the other way round: does every sentence a pupil can reach that says «Anda» have an SD row? The test to add: from the learner pages and what they import, every key whose base says «Anda» has an SD row or is on a named list of exceptions, and the file that draws it passes the stage.

## NOT LOOKED AT

- Screens: none opened, no width.
- Keys built at run time: 40 prefixes found in the files; only those with an «Anda» sentence were read, and I judged by hand which a pupil can reach. A key built from a value that is not a template literal is not found at all.
- Text that comes from the database or from a route's answer; e-mail; print; certificate, sign-in, activation, recovery and card surfaces (K1 keeps «Anda» there).
- Sentences that address the pupil without the word «Anda».
- `akun.tinggal.akibat.*` and one further `akun.tinggal.fakta.*` sentence: whether a pupil's account page draws them; they are sent by message.
- Universitas and professional-learning forms.
