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

Evidence: (1) `boleh_akhiri_penugasan` and `role_capabilities`: `CAN_ASSIGN_LEARNING` is held by teacher, head of department and school admin; professional releases answer to the platform admin only. (2) `boleh_kelola_pengerjaan` and `CAN_MANAGE_SITTINGS`; the teaching area opens to teachers and heads of department. (3) `my_learning_assignments` selects `ACTIVE`; `app/belajar/page.tsx`. (4) `assign_line_held` counts `DRAFT` and `ACTIVE`. (5) `AkhiriPenugasan.tsx:38`. (6) `PermukaanAsesmen.tsx:251` gives the button to Uji Penguasaan only; `OrientasiAsesmen.tsx:79` does not ask the kind. (7) `KomposisiKelas.tsx:588`. (8) `app/pemeliharaan/page.tsx:64`. (9) `ItemPlayer.tsx:423` and `:455`.

## B. Traced and true in every state they are drawn

| Sentence | Key | States |
|---|---|---|
| «Asesmen ini tidak sedang dibuka.» | `mulai.tolak.jadwal` | before the window, after it, closed, not yet open |
| «Keikutsertaan dalam asesmen ini sudah berakhir.» | `mulai.tolak.tidak_terdaftar` | no active enrolment, or no longer in that class |
| «Asesmen ini sudah ditutup dan tidak dinilai. …» and «… tidak dinilai» in the ending form | `sync.diakhiri_sekolah`, `mengajar.akhiri.konfirmasi` | open sittings are ended unscored; those already past their time are scored as time-outs first |
| «Sertifikat diterbitkan setelah Anda lulus Uji Penguasaan ini.» | `sertifikat.belum.arti` | a certifying result that is not a pass |
| «Belum ada asesmen yang berjalan atau selesai di kelas ini, …» | `mengajar.bukti.kosong` | drawn only when the list has neither an open nor a closed assessment |
| «Laporan dari staf semua sekolah, …» | `lapor.triase.arti_platform` | students are never given the form |

## C. Depend on a state, read but not settled (UNVERIFIED)

`siklus.habis.isi` («Semua yang disediakan … sudah selesai» when an assessment closed without being taken); `pengerjaan.pulih.belum_tersimpan` (the reply-lost case, as in row 8); `pengerjaan.pulih.guru`; `sync.sesi_ditutup`; `sertifikat.disiapkan.arti` and `.tenang` (whether issuing can stay impossible); `laporan.cakupan.sekolah`; `mengajar.kelas.kepala.tanpa_penugasan`; `studio.kanonik.ditarik`; `lapor.privasi` (who else can read a report); `akun.tinggal.fakta.cadangan` («7 hari» is a setting of the hosting, not of the code).

## Already recorded, not repeated here

The retake and extra-attempt promises, the revocation sentence, «Boleh dikerjakan luring», the security email claims, `masuk.f6`, the «diterbitkan sekolah» lines for a PINTAR chapter, the empty hand-in, the figure sentences under Sharon's four database corrections, and one unit not yet on main.
