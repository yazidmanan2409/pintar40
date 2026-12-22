# Sentences whose truth depends on a state (Daisy, 22 Dec 2026)

Read on `origin/main` @ `7ced3343c`: dictionary, the code that draws each line, and the database rules behind it. Nothing was run or rendered, so «true» below means true by reading.

**What was covered.** A search for sentences that claim something is saved, counted, ended, published, or «none / all / yet» found 1,123 of 4,360 rows. I read all of them. I traced to their drawing code only the ones below; the rest are **UNVERIFIED**.

## A. Untrue in at least one state, not in the closure record

| # | Sentence (ID) | Key | Drawn when | True | Untrue |
|---|---|---|---|---|---|
| 1 | «Guru Anda menarik penugasan ini. Hasil Anda tetap tersimpan di sini.» | `hasilbelajar.ditarik` | the assignment is withdrawn (`KomposisiMurid`) | a teacher withdrew it | a head of department or school admin withdrew it; any professional-learning participant (only the platform admin can withdraw theirs) |
| 2 | «Guru Anda mengakhiri asesmen ini. …» / «… diakhiri oleh guru Anda pada {waktu}» | `sync.diakhiri_guru_dinilai`, `sync.diakhiri_guru_tidak_dihitung`, `hasil.diakhiri_guru` | a sitting was ended by a person with the right to manage sittings | a teacher ended it | a head of department ended it (a school admin also holds the right) |
| 3 | «Belum ada materi yang disediakan untuk Anda.» | `cycle.none` | the learner's list is empty; the list holds active assignments only | nothing was ever provided | everything provided has been ended or withdrawn |
| 4 | «Penugasan ini tidak bisa dipindahkan: sudah ada murid yang mulai mengerjakannya. Untuk memakai terbitan lain, buat penugasan baru.» | `studio.terbitan.kode.release_move_started` | a move is refused after a student started | after the current assignment is ended | before that: a second release of the same lesson is refused while one is active |
| 5 | «… Paket pelajarannya tetap terbit dan dapat diberikan lagi.» | `mengajar.akhiri.arti` | the form that ends or withdraws an assignment, always | the release is still offered | its publisher stopped it, or a newer correction replaced it |
| 6 | «Menyimpan dan menjeda, lalu melanjutkan nanti» / «Murid boleh menyimpan, berhenti, lalu melanjutkan nanti.» | `siklus.bisa.jeda`, `studio.definisi.petunjuk.jeda` | the assessment's rules allow pausing | Uji Penguasaan, which has the pause button | Pemetaan Awal (and any other kind without the button) |
| 7 | «Di PINTAR, angka kelas muncul sendiri setelah paling sedikit {perlu} murid mengerjakan Uji Penguasaan. Tidak ada yang perlu dilakukan sekarang.» | `laporan.komposisi.berikutnya_tertahan` | every class figure is withheld | enough students can still sit an open Uji Penguasaan | none is open, or the class has fewer students than the minimum |
| 8 | «… Jawaban yang belum tampil «Tersimpan» belum diterima PINTAR.» | `pemeliharaan.darurat.aman` | the stop page | the answer never reached PINTAR | PINTAR saved it and the reply was lost |
| 9 | «Ada jawaban yang belum tersimpan di server. Pastikan tersambung, lalu tekan sekali lagi.» | `sync.belum_tersimpan` | answers are still held on the device, the server says some are missing, **or a hand-in is refused for any other reason** | the first two | any other refusal (the empty hand-in is one, already known) |
| 10 | «Belum ada asesmen yang berjalan atau selesai di kelas ini, jadi belum ada keadaan untuk dilaporkan.» | `mengajar.bukti.kosong` | the class's evidence page finds no open test and no finished test that has a closing date | no test was run | the test had no closing date and its assignment was ended or withdrawn |

Evidence: (1) `boleh_akhiri_penugasan` and `role_capabilities`: `CAN_ASSIGN_LEARNING` is held by teacher, head of department and school admin; professional releases answer to the platform admin only. (2) `boleh_kelola_pengerjaan` and `CAN_MANAGE_SITTINGS`; the teaching area opens to teachers and heads of department. (3) `my_learning_assignments` selects `ACTIVE`; `app/belajar/page.tsx`. (4) `assign_line_held` counts `DRAFT` and `ACTIVE`. (5) `AkhiriPenugasan.tsx:38`. (6) `PermukaanAsesmen.tsx:251` gives the button to Uji Penguasaan only; `OrientasiAsesmen.tsx:79` does not ask the kind. (7) `KomposisiKelas.tsx:588`. (8) `app/pemeliharaan/page.tsx:64`. (9) `ItemPlayer.tsx:423` and `:455`. (10) `KeadaanHariIni.tsx:56` drops a closed test without a closing date; `akhiri_penugasan` closes a test without setting one, and a closing date is optional.

## A2. What each one leads to, how often, and the smallest true wording

MISLEADS: somebody acts or judges wrongly. IMPRECISE: a word is wrong but nobody does.

| # | What the person does or wrongly believes | How often the state arises | Smallest true ID | Smallest true EN | Class |
|---|---|---|---|---|---|
| 1 | Puts the withdrawal on their teacher; the result and what to do are unchanged | rare (in professional learning only by a platform act) | «Penugasan ini sudah ditarik. Hasil Anda tetap tersimpan di sini.» (SD: «Tugas ini sudah ditarik. Hasilmu tetap tersimpan di sini.») | “This assignment has been withdrawn. Your result stays here.” | IMPRECISE |
| 2 | Puts the ending on their teacher; what was scored or kept is said correctly, and the teacher is still whom they would ask | rare | «Asesmen ini diakhiri sebelum Anda mengumpulkannya. Jawaban yang sudah tersimpan dinilai.» The not-counted and results-page forms change only their first sentence in the same way; SD uses «kamu» | “This assessment was ended before you handed it in. The answers already saved are scored.” | IMPRECISE |
| 3 | A learner who has had work reads that none was ever given; their results are still on the results page and there is nothing to do | ordinary at the end of a term, if assignments are ended | «Tidak ada materi untuk Anda saat ini.» (SD: «Tidak ada materi untukmu saat ini.») | “There is no material for you right now.” | IMPRECISE |
| 4 | Makes a new assignment as told and is refused; that refusal points back to moving, which is refused. Neither names ending | rare (only when another release is wanted after work has started) | «Penugasan ini tidak bisa dipindahkan: sudah ada murid yang mulai mengerjakannya. Untuk memakai terbitan lain, akhiri penugasan ini dulu, lalu buat penugasan baru.» | “This assignment cannot be moved: a student has already started it. To use another release, end this assignment first, then make a new one.” | MISLEADS |
| 5 | Ends an assignment, which cannot be undone, believing it can be given again | rare | «Murid kelas ini tidak dapat memulai lagi materi ini. Hasil, sertifikat dan kemajuan belajar yang sudah ada tetap tersimpan.» | “Students in this class can no longer start this material. Results, certificates and learning progress already recorded are kept.” | MISLEADS |
| 6 | Looks for a pause button on a Pemetaan Awal; leaving keeps the saved answers, and the closing date is the same either way | ordinary where the rule is switched on for a Pemetaan Awal | Start page: «Menyimpan jawaban, lalu melanjutkan nanti». Author's hint: «Pada Uji Penguasaan, murid boleh menyimpan, berhenti, lalu melanjutkan nanti.» | “Save your answers and carry on later” / “In a Mastery Check, students may save, stop and carry on later.” | IMPRECISE |
| 7 | A teacher waits for figures and does nothing, while no Uji Penguasaan is open or the class is too small for them ever to appear | ordinary | «Di PINTAR, angka kelas muncul sendiri setelah paling sedikit {perlu} murid mengerjakan Uji Penguasaan.» | “In PINTAR, the class figures appear by themselves once at least {perlu} students have sat the Mastery Check.” | MISLEADS |
| 8 | Believes a saved answer was lost. The error is on the cautious side: after the stop the page shows what is held | only by a platform act, and then only with a lost reply | «Apa pun yang sudah tersimpan tetap aman dan tidak dihapus. Jawaban yang belum tampil «Tersimpan» belum pasti tersimpan di PINTAR.» | “Everything already saved is safe and has not been deleted. An answer that did not show «Saved» may not be saved in PINTAR.” | IMPRECISE |
| 9 | Blames the connection or their answers, keeps pressing, and does not ask for help | rare (the empty hand-in, already recorded, is the usual one) | «Asesmen ini belum terkumpul. Pastikan tersambung, lalu tekan sekali lagi.» What is lost, «some answers are not saved», is already shown per question (the number strip, and «Tersimpan» on the Uji Penguasaan) | “This assessment has not been handed in yet. Make sure you are connected, then press again.” | MISLEADS |
| 10 | A head of department or teacher reads that no test was finished in the class | rare (an assignment made without a closing date, then ended) | «Tidak ada asesmen yang sedang berjalan di kelas ini.» | “No assessment is running in this class at the moment.” | MISLEADS |

The proposed wording names no actor in 1 and 2 and no state anywhere, so no code has to choose. Row 8 already has these words in my S4 words table.

## B. Traced and true in every state they are drawn

| Sentence | Key | States |
|---|---|---|
| «Asesmen ini tidak sedang dibuka.» | `mulai.tolak.jadwal` | before the window, after it, closed, not yet open |
| «Keikutsertaan dalam asesmen ini sudah berakhir.» | `mulai.tolak.tidak_terdaftar` | no active enrolment, or no longer in that class |
| «Asesmen ini sudah ditutup dan tidak dinilai. …» and «… tidak dinilai» in the ending form | `sync.diakhiri_sekolah`, `mengajar.akhiri.konfirmasi` | open sittings are ended unscored; those already past their time are scored as time-outs first |
| «Sertifikat diterbitkan setelah Anda lulus Uji Penguasaan ini.» | `sertifikat.belum.arti` | a certifying result that is not a pass |
| «Laporan dari staf semua sekolah, …» | `lapor.triase.arti_platform` | students are never given the form |
| «Semua yang disediakan untuk Anda sudah selesai. …» | `siklus.habis.isi` | drawn only when no assigned chapter is unfinished and nothing is open; a missed assessment leaves its chapter as the next step |
| «Anda melanjutkan di sini. Jangan keluar dari akun sampai asesmen ini selesai …» | `pengerjaan.pulih.guru` | drawn after a continuation a teacher allowed; signing out does need a new one |
| «… Sertifikat akan muncul di sini … setelah diterbitkan.» «Tidak ada yang perlu dilakukan. …» | `sertifikat.disiapkan.arti`, `.tenang` | no time is promised, the page asks again each time it opens, and the learner has nothing to do |
| «Angka dihitung {waktu} dari semua bukti sekolah ini, di setiap tahun ajaran, sampai saat itu.» | `laporan.cakupan.sekolah` | computed on each load from the school's official sittings, with no year filter |
| «Belum ada asesmen di kelas ini.» | `mengajar.kelas.kepala.tanpa_penugasan` | no open, scheduled or closed test (an ended one counts as closed). A read that fails also draws it |
| «Izin untuk paket ini sudah berakhir. … pengerjaan baru tidak dibuka lagi.» | `studio.kanonik.ditarik` | a new sitting is refused once the package is no longer shared; one under way is left alone |
| «Laporan … hanya dibaca oleh Anda, Admin sekolah Anda dan tim PINTAR.» | `lapor.privasi` | report text and screenshot go to those three only; the audit trail records that a report was made, not its text |

## C. Depend on a state, read but not settled (UNVERIFIED)

`pengerjaan.pulih.belum_tersimpan` (the reply-lost case, as in row 8); `sync.sesi_ditutup`; akun.tinggal.fakta.cadangan (the period it states: not checked).

## D. The group traced next: where a false sentence would cost somebody most

**246** of the 1,123: **125** said to a learner about an answer, an attempt, a result or a certificate; **64** said before an act that cannot be undone; **57** about a person's data (each row counted once). The keys are in `alat/kalimat-kelompok.json`, chosen by reading the sentence, not yet its code. 18 have a verdict above, 3 are listed in C, **225 are still to trace**. The other **877** are UNVERIFIED and are not part of this round.

## Already recorded, not repeated here

The retake and extra-attempt promises, the revocation sentence, «Boleh dikerjakan luring», the security email claims, `masuk.f6`, the «diterbitkan sekolah» lines for a PINTAR chapter, the empty hand-in, the figure sentences under Sharon's four database corrections, and one unit not yet on main.
