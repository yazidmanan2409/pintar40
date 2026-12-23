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
| 6 | «Menyimpan dan menjeda, lalu melanjutkan nanti» / «Murid boleh menyimpan, berhenti, lalu melanjutkan nanti.» | `siklus.bisa.jeda`, `studio.definisi.petunjuk.jeda` | the assessment's rules allow pausing | Uji Penguasaan, which has the pause button | Pemetaan Awal (and any other kind without the button); an Uji Penguasaan after signing in again or changing device, when continuing needs a teacher's permission |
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
| 6 | On an Uji Penguasaan, leaves meaning to come back and cannot until a teacher allows it; on a Pemetaan Awal, looks for a pause button. (Changed from IMPRECISE: I had missed the permission) | ordinary (every sign-out or change of device mid-test) | Start page, one value for both kinds: «Menyimpan jawaban dan melanjutkan nanti; di Uji Penguasaan, setelah masuk lagi atau berganti perangkat, perlu izin guru dulu». Author's hint: «Pada Uji Penguasaan, murid boleh menyimpan, berhenti, lalu melanjutkan nanti; setelah masuk lagi, perlu izin guru.» | “Save your answers and carry on later; in the Mastery Check, after signing in again or changing device, your teacher has to allow it first” / “In a Mastery Check, students may save, stop and carry on later; after signing in again, a teacher has to allow it.” | MISLEADS |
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

## D. The group traced: where a false sentence would cost somebody most

**246** of the 1,123: **125** said to a learner about an answer, an attempt, a result or a certificate; **64** said before an act that cannot be undone; **57** about a person's data (each row counted once). The keys are in `alat/kalimat-kelompok.json`. The other **877** are UNVERIFIED and are not part of this round.

All 246 are now read against what draws them. 21 are in A, B and C above. Of the other **225**, key by key in `alat/kalimat-bukti-225.md`: **202** true by reading; **5** UNVERIFIED; **6** untrue (rows 11 and 13 to 17); **3** sent to Bob by message and not described here; **1** already with Bob (`hasilbelajar.capai`); **1** already recorded (the revocation sentence); **3** belong to a correction not yet on main; **4** are drawn nowhere. Row 12 is a sentence outside the 225. These figures replace the first ones (207 true, 7 untrue), which were wrong: they counted row 12 inside the 225 and one undrawn key as true, and five that I had not proved.

«True by reading» here means: the line or mapping that draws the sentence, and the database rule where the sentence claims what happens to work, a result, data or an act. A status word chosen by a database value was checked at the mapping, not at how the value is reached. Nothing was rendered.

| # | Sentence (ID), key | Untrue when | What the person does or wrongly believes; how often | Smallest true ID / EN | Class |
|---|---|---|---|---|---|
| 11 | «Uji Penguasaan sudah dapat dikerjakan. …» `siklus.siap.saran` | the closing date has passed: neither the chapter page nor the list asks | presses and is refused, or leaves it for later; ordinary where closing dates are used | «Sebaiknya baca semua pelajaran sebelum Uji Penguasaan.» / “It is best to read every lesson before the Mastery Check.” | MISLEADS |
| 12 | «Siap untuk Uji Penguasaan», «Semua pelajaran sudah dibaca.» `siklus.siap.judul`, `siklus.siap.arti` (the block on Belajar) | another chapter is handed in, out of time, ended with no new start, or open again with lessons unread | thinks a test still waits, or the reading is done; rare (needs a second chapter in that state) | Needs code: the block takes every chapter at the Uji step. The chapter page already has the right rule (`barisLangkah`) | MISLEADS |
| 13 | «Setiap kotak satu soal yang dijawab tepat pada Uji Penguasaan.» `hasilbelajar.b_arti` | empty squares are drawn too | the squares and the count beside them show it; ordinary | «Setiap kotak satu soal Uji Penguasaan; yang terisi dijawab tepat.» / “Each square is one Mastery Check question; a filled one was answered correctly.” | IMPRECISE |
| 14 | «… Tercatat di jejak audit sekolah dan terlihat oleh guru kelas ini.» `mengajar.akhiri.alasan.arti` | under ending one sitting, continuing it, or changing the schedule, the class's teachers are not shown the reason | writes it for colleagues who will not see it, and does not tell them; ordinary | «10 sampai 300 karakter. Tercatat di jejak audit sekolah.» / “10 to 300 characters. Recorded in the school's audit trail.” | MISLEADS |
| 15 | «… pencatatan yang keliru dapat dibatalkan dari «Murid yang sudah keluar».» `config.akhiri.arti` | that school year has ended | tries to undo and is refused with the reason; rare | add «selama tahun ajarannya belum berakhir» / “while its school year has not ended” | IMPRECISE |
| 16 | «Anda boleh pergi kapan saja. …» `akun.tinggal.arti` | the reader is a learner (goes through the school) or the only school admin | nothing: the lines below say so; ordinary | drop the first sentence | IMPRECISE |
| 17 | «PINTAR tidak menyimpan alamat email; …» `emailuji.r.intro` | accounts hold the address; only the sending records do not | nothing: an admin-only page; rare | «Catatan pengiriman tidak menyimpan alamat email; …» / “The sending records do not keep the email address; …” | IMPRECISE |

## E. The other 876, first pass

297 of them say that something will, can or cannot happen, or uses «never», «only», «every», «all», «stays». I read those 297 as sentences and followed **30** of them into code: the ones that looked able to be false (signing out, «nothing was created», what a required question guarantees, what a report passes on, what a maintenance stop does). **29** true by reading, **1** untrue:

| # | Sentence (ID), key | Untrue when | What the person does or wrongly believes; how often | Smallest true ID / EN | Class |
|---|---|---|---|---|---|
| 18 | «Soal wajib selalu disertakan dalam setiap asesmen, jadi …» `kesehatan.catatan_paparan` | a paper is shorter than its question bank and the rules ask for fewer required questions than the bank holds | a reviewer believes every learner was asked every required question; only where a school sets its own shorter paper | «Bila aturan asesmen meminta soal wajib, soal itu diambil lebih dulu, jadi jawabannya cenderung terkumpul lebih cepat dan soal itu cenderung muncul lebih dulu di daftar ini.» / “Where an assessment's rules ask for required questions, those are drawn first, so their answers tend to build up sooner and they tend to appear earlier in this list.” | MISLEADS |

Row 19 is withdrawn (it was `laporan.komposisi.berikutnya_bukti`): the question page under «Lihat bukti» does list, per question, the pupils who need help by name with what each chose, so the sentence is true. I had judged it from a search that missed that list.

Followed: `akun.semua.arti` (sesi_akhiri_semua), `lupa.p_lede` (auth_password_write_guard), `lupa.selesai_isi` (auth_password_write_guard), `email.diubah.sesi` (auth_password_write_guard), `email.aman.diatur_ulang.isi` (admin_reset_recovery), `keamanan.selesai` (admin_reset_recovery; route keamanan/pemulihan), `keamanan.akun.ok.tangguh` (akun_kunci), `akun.dibuka.kredensial_murid` (buka_kembali_akun; akun_kunci), `akun.dibuka.kredensial_staf` (buka_kembali_akun; akun_kunci), `aktivasi.gagal` (route akun/aktivasi), `aktivasi.galat.buat_gagal` (route akun/aktivasi), `aktivasi.galat.kartu` (route akun/aktivasi), `aktivasi.galat.baru_ditolak` (authorize_new_person; route akun/aktivasi), `config.struktur.untuk.arti` (trigger org_nodes_context_fixed (by name)), `studio.tinjau.laporan.arti.penerima` (kunci_laporan_masuk), `galat.ai_plafon` (ai_cadangkan), `config.pemeliharaan.arti` (lib/pemeliharaan-kontrak.ts; maintenance_mulai_tolak), `config.pemeliharaan.darurat.arti` (maintenance_block_for_me), `config.pemeliharaan.darurat.kelas_petunjuk` (maintenance_block_for_me), `pemeliharaan.darurat.kelas_lain` (maintenance_block_for_me), `config.pemeliharaan.kelas_petunjuk` (maintenance_block_for_me; maintenance_draining), `pemeliharaan.tempat.arti` (maintenance_block_for_me; maintenance_draining), `kenaikan.hasil.asesmen` (tutup_asesmen_terbuka), `mengajar.materi.diakhiri_pada` (view scoped_official_sessions), `mengajar.materi.dihentikan_penerbit` (may_start_assessment), `mengajar.akhiri.ok` (akhiri_penugasan), `mengajar.akhiri.ok_tarik` (akhiri_penugasan; view scoped_official_sessions), `mengajar.bukti.kaki` (role_capabilities), `kesehatan.catatan_paparan` (assemble_session; lesson_package_materialise), `laporan.komposisi.berikutnya_bukti` (pages mengajar/[kelas]/bukti, soal, murid).

**Stopped here. 842 of the 876 are UNVERIFIED**, among them 263 of the 297 that I read as sentences only. Most of those are refusals said after a single database call, or a label drawn beside its own state, so I expect little from them, but I have not proved it.

## F. Around ending, withdrawing, revoking, handing in and publishing

A second pass, in that order of risk, over every other row of the whole dictionary that speaks of one of those acts: **426** rows not traced above (241 sentences, 185 buttons and short labels). The sentences shown before such an act were already among the 64 in section D. I read all 426 and followed **11** into code, the ones that looked able to be false; **no new sentence that misleads**. The rest were read as words only and are not traced. One wrong name, for after 4.1:

| # | Sentence (ID), key | Untrue when | What the person does or wrongly believes; how often | Smallest true ID / EN | Class |
|---|---|---|---|---|---|
| 20 | «… lewat Pergantian tahun ajaran.» `galat.move_other_year` | always: that section is called «Kenaikan kelas dan kelulusan» | looks for a section by a name it does not have, then finds it; rare | «Kelas tujuan ada di tahun ajaran lain. Murid pindah ke tahun ajaran berikutnya lewat «Kenaikan kelas dan kelulusan».» / “The destination class is in another school year. Students move to the next year under «Promotion and graduation».” | IMPRECISE |

Followed: `galat.move_other_year`, `mengajar.soal.arti`, `mengajar.siap.akibat.3`, `pengerjaan.pulih.perlu_izin_isi`, `peran.cabut.tanpa_admin`, `siklus.di.penguasaan_dikumpulkan_arti`, `config.struktur.konfirmasi.arti`, `config.kembali.arti`, `akun.perangkat.SHARED`, `perangkat.bersama.arti`, `laporan.komposisi.berikutnya_bukti`. Dates and deadlines, then figures, were not traced.

## G. Dates and deadlines, then figures

Read after section F, which had not traced them. 346 rows outside sections A to F mention a date, a time or a deadline, and 261 speak of a figure (49 are in both). I read them as sentences, learner and teacher rows first for dates, and followed **45** into code. Two that are not about the matters I report by message only:

| # | Sentence (ID), key | Untrue when | What the person does or wrongly believes; how often | Smallest true ID / EN | Class |
|---|---|---|---|---|---|
| 21 | «… Murid yang sedang mengerjakan tetap memakai batas waktunya sendiri.» `jadwal.catatan`, `jadwal.ok` | a learner started while there was no closing date and has not finished: that sitting has no deadline of its own, so it follows the assignment's closing date as it now is, and is closed and scored then | a teacher adds a closing date believing those already working are not touched; a closing date is optional, so sittings without one are not unusual | «Murid yang sedang mengerjakan dengan batas waktu tetap memakai batas itu. Yang mulai tanpa batas waktu mengikuti jadwal tutup yang baru, dan saat itu jawabannya dinilai.» (`jadwal.ok` keeps «Jadwal diubah.» in front) / “Students working with a deadline keep it. Those who started without one follow the new closing time, and their answers are scored then.” | MISLEADS |
| 22 | «… Yang mengumpulkan: {n} dari {m} murid.» `mengajar.kelas.kepala.ditutup`; «… Yang belum mengumpulkan, atau belum dinilai, tidak dihitung.» `mengajar.cepat.hasil.arti` | a learner never handed in and the time ran out: the sitting is scored, so they are counted as having handed in and their score is in the average | a teacher believes those learners handed in; ordinary where there is a closing date | «Asesmen sudah ditutup. Yang selesai: {n} dari {m} murid.» and «Rata-rata nilai yang sudah ada. Murid yang belum selesai atau belum dinilai tidak dihitung.» / “The assessment is closed. Finished: {n} of {m} students.” and “The average of the scores so far. Students who have not finished, or are not yet scored, are not counted.” | IMPRECISE |

Evidence: (21) `start_learning_session` sets a sitting's deadline only when the assignment has a closing date; `pengerjaan_tenggat_efektif` and `pengerjaan_tutup_calon` fall back to the assignment's current `closes_at`; `ubah_jadwal_penugasan` writes it, and its note about sittings left open does not tell the two kinds apart. (22) `lib/pengajar.ts` `pilihBerjalan` counts `SUBMITTED` and `FINALIZED`; a sitting ended by its deadline is scored and becomes `FINALIZED` (`pengerjaan_putus_tenggat`); the Uji Cepat average takes each learner's official result (`mengajar/[kelas]/uji-cepat/hasil`).

Followed and true by reading, among others: the figure per chapter counts each student once (`calc_class_chapter_mastery`); the gain takes the first Pemetaan Awal and the latest Uji Penguasaan of the same release (`calc_class_net_gain`); the bands use each student's latest Uji Penguasaan from any chapter (`calc_class_readiness_distribution`); «60% ke atas», at most 12 metrics, the 30-day role notice and the 4 and 5 minute screen lock match the code.

**Stopped here. Not read against the code by anybody, as far as my record goes: 814 of the 1,123** state-claim sentences. Of the whole dictionary of 4,360 rows, 4,022 have not been followed into code, these 814 among them; most of the rest are rows the first search did not pick up as claiming a state. All of these are UNVERIFIED.

## H. After Sharon's reading of rows 6, 11, 12 and 14 (22 Dec)

These replace the wording given for the same rows above.

**Row 6, TRUE; «guru» is wrong for a professional-learning participant.** Neither place knows who is reading, so neither names a person.
- `siklus.bisa.jeda`: «Menyimpan jawaban dan melanjutkan nanti; di Uji Penguasaan, setelah masuk lagi atau berganti perangkat, perlu diizinkan dulu» / “Save your answers and carry on later; in the Mastery Check, after signing in again or changing device, it has to be allowed first”
- `studio.definisi.petunjuk.jeda`: «Pada Uji Penguasaan, yang mengerjakan boleh menyimpan, berhenti, lalu melanjutkan nanti; setelah masuk lagi, perlu diizinkan dulu.» / “In a Mastery Check, whoever is taking it may save, stop and carry on later; after signing in again, it has to be allowed first.”

**Rows 11 and 12, one code change.** Row 11 is true as advice, but its button stays, so after the closing date the learner presses and is refused. No new sentence is needed; three existing ones fit.
- Test closed by its date: heading «Uji Penguasaan sudah berakhir» (`siklus.di.penguasaan_berakhir`), line «Tanyakan langkah berikutnya kepada guru Anda.» (`siklus.di.penguasaan_berakhir_arti`, SD «…gurumu.»). A participant needs a form with «fasilitator Anda» / “your facilitator”, which does not exist yet.
- Test not yet open: «Asesmen ini tidak sedang dibuka.» (`mulai.tolak.jadwal`).
- In both states: no button to the Uji Penguasaan, no `siklus.siap.saran`, and the chapter is not listed under «Siap untuk Uji Penguasaan» on Belajar (no block when none is left). The lessons stay readable.

**Row 14, TRUE in all three places, not enough on the form that ends or withdraws an assignment.** Two strings.
- The form that ends or withdraws keeps today's: «10 sampai 300 karakter. Tercatat di jejak audit sekolah dan terlihat oleh guru kelas ini.»
- The sitting form and the schedule form: «10 sampai 300 karakter. Tercatat di jejak audit sekolah.» / “10 to 300 characters. Recorded in the school's audit trail.”

## I. The 814, read in four parts

The list is `alat/kalimat-814.md`: each key with the line that draws it and TRUE, IMPRECISE or MISLEADS. Its head carries the count read and unread after each part. The 1,123 came from a word search, so the other rows of the dictionary are not cleared of claims about a state (row 21 is not among the 1,123).

All 814 are read. What it found that misleads: three sentences by message, and row 23.

| # | Sentence (ID), key | Untrue when | What the person does or wrongly believes; how often | Smallest true ID / EN | Class |
|---|---|---|---|---|---|
| 23 | «Banyaknya sertifikat yang berlaku dan dapat diperiksa publik.» `metrik.kredensial.arti`; the same figure in «{v} dari {n} yang pernah terbit; {d} dicabut.» `laporan.sekolah.dasar_sertifikat` | a certificate has been replaced, or prepared and not yet issued: the count takes every certificate that is not revoked | a school's leader reads more valid certificates than exist; after any replacement | Words cannot mend this one: the figure should count issued certificates only (`status = 'ISSUED'`). If the figure stays: «Banyaknya catatan sertifikat yang tidak dicabut, termasuk yang sudah digantikan.» / “Certificate records that are not revoked, including replaced ones.” | MISLEADS |

Evidence: (23) `calc_institution_verified_credentials` counts `revoked_at is null` over `scoped_certificates`; a replacement sets the old certificate to `SUPERSEDED` and leaves `revoked_at` empty, and a row starts as `ELIGIBLE`. It may be one of the figure corrections already recorded; I could not tell from what I hold.

## J. Row 18 withdrawn (Sharon, 22 Dec)

`kesehatan.catatan_paparan` is NOT DRAWN: no screen draws the key. The wording proposed in row 18 is withdrawn, and would not always be true: required questions are drawn first, but only as many as the rule asks. If a screen ever draws the key, it gets words then. Section E's count of one untrue sentence among the thirty followed is therefore none that a person reads.

## K. Row 21, words after Sharon's walk (22 Dec)

The words in row 21 were not true in one case: a learner who started while there **was** a closing date keeps that limit, whether the date is later moved earlier or later, a Pemetaan Awal too. These replace them. `jadwal.ok` keeps «Jadwal diubah.» in front.

- ID: «Murid yang sudah mulai tetap memakai batas yang sudah ia punya; memajukan atau mengundur tanggal tutup tidak mengubahnya. Hanya murid yang mulai ketika belum ada batas sama sekali mengikuti tanggal tutup yang baru, dan saat itu jawabannya dinilai.»
- EN: “Students who have already started keep the limit they already have; moving the closing date earlier or later does not change it. Only a student who started when there was no limit at all follows the new closing date, and their answers are scored then.”

## L. The longer rows the word search missed

The 1,123 came from a word search. The other rows of five words or more (1,027 once those followed earlier are taken out) are now read for meaning: `alat/kalimat-1027.md`. Rows of fewer than five words are not checked. One public row that misleads; others by message.

| # | Sentence (ID), key | Untrue when | What the person does or wrongly believes; how often | Smallest true ID / EN | Class |
|---|---|---|---|---|---|
| 24 | «Beberapa soal, satu jendela pendek. Hasilnya menjadi bukti pembelajaran seperti asesmen lain.» `mengajar.langkah.f5w` | always: the class mastery and gain figures take the Pemetaan Awal and the Uji Penguasaan only, never a Uji Cepat | a teacher expects the class figures to move after a Uji Cepat; ordinary | «Beberapa soal, satu jendela pendek. Hasilnya tercatat, tetapi tidak masuk angka penguasaan kelas.» / “A few questions, one short window. The results are recorded, but they do not go into the class mastery figures.” | MISLEADS |

## M. Row 23, the certificate count: the words (23 Dec)
Sharon agrees with row 23. Valid means issued and not under review; «ever issued» means issued, revoked and replaced, never one only prepared. The owner has not decided yet. It needs code: today the revoked figure is the difference between the two numbers, which would call replaced and under-review certificates revoked.
| Key | ID | EN |
|---|---|---|
| `laporan.sekolah.dasar_sertifikat` | «{v} berlaku dari {n} yang pernah terbit», then each only when not zero «; {d} dicabut», «; {g} digantikan», «; {t} sedang ditinjau», then «.» | “{v} valid of {n} ever issued” + “; {d} revoked” + “; {g} replaced” + “; {t} under review” + “.” |
| the same, all three zero | «{v} berlaku dari {n} yang pernah terbit.» | “{v} valid of {n} ever issued.” |
| the same, none ever issued | «Belum ada sertifikat yang terbit.» | “No certificate has been issued yet.” |
| `metrik.kredensial.label` | «Sertifikat berlaku» | “Valid certificates” |
| `metrik.kredensial.arti` | «Banyaknya sertifikat yang berlaku sekarang. Yang dicabut, digantikan, atau sedang ditinjau tidak dihitung.» | “How many certificates are valid now. Revoked, replaced and under-review ones are not counted.” |

## Already recorded, not repeated here

The retake and extra-attempt promises, the revocation sentence, «Boleh dikerjakan luring», the security email claims, `masuk.f6`, the «diterbitkan sekolah» lines for a PINTAR chapter, the empty hand-in, the figure sentences under Sharon's four database corrections, and one unit not yet on main.
