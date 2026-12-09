# E4d probe, COMPLETE (Sharon's request, Bob 21:16Z): what the RECEIVING school sees of distributed content. Main 4dc70b3c, ID, 1280, the two-school world (id-1280-completa/; id-1280-lari1 and -lari2-sebagian are earlier, partial runs)

ar-e4d-sonde2.mjs records, it does not judge; the classes below are read from what it recorded. Receiver: school A (Rajawali): teacher ds.a.guru, admin ds.a.admin, head ds.a.kaprodi, learners ds.a.murid1 (8A, started) and ds.a.murid2 (8B, not started).
Controls on a school's OWN chapter: Ayu (w10.guru) and Intan (w2.murid_pin). Counter-case: a receiving class with no assignment (8C) and its teacher ds.a.guru3 (world-building).

(1) Uji Cepat chapter picker: EMPTY. «Belum ada bab yang disediakan untuk kelas ini…» for school A's teacher, though that class page says «MATERI TERSEDIA 1» and «Siapkan» lists the chapter. Control: two chapters, 12 questions.
(2) Mengajar home «one thing»: the class-without-material nudge WORKS for the receiving school (8C: «Materi yang diterbitkan sekolah belum disediakan untuk 8C · Siapkan materi»).
    The course-based suggestion (satuHal) is UNPROVEN: not shown for school A's 8A, but the control (Ayu) shows only the same kind of nudge, so the world holds no positive control for it. Reading of the code: satuHal reads `courses` rows
    (subject, stage, grade) that a receiving school cannot read; not verified by a page.
(3) Ulang page: REFUSED («Halaman ini belum tersedia untuk akun Anda») for the receiving teacher on distributed content; the control works. BROKEN for distributed content.
    Soal page (per-question evidence): WORKS for the receiving teacher.
(4) Links from a received release:
    - the receiving teacher's class page carries ONE link into the owner's Studio, /studio/paket/<course of the correction>#koreksi: it lands on the REFUSAL page, not an empty-looking one.
    - the admin: /studio/kanonik, a release's page, and its lesson preview (/studio/pratinjau/<lesson>?kanonik=1) all WORK (read-only: «Hanya dapat dibaca dan disediakan untuk kelas»); /studio/paket/<owner's course> lands on the refusal page.
    - FINDING for Sharon's rule (4): /studio/pratinjau/<lesson> typed WITHOUT ?kanonik=1 shows an EMPTY-LOOKING Studio page («Belum ada paket di sini.») to the admin; no link on any visited page leads there (all carry ?kanonik=1), so it is reachable only by typing the address.
    - every other link on the visited pages stays in the receiver's own screens (Mengajar, Konfigurasi, the school's own Studio, /lapor, /akun).
(5) Learner surfaces: the started learner: Belajar home, the chapter page, the lesson reader (content shown), Penguasaan, Hasil, Lanjut and Hasil Belajar all WORK on distributed content. The not-started learner: home, chapter page, Pemetaan, the lesson reader (through its own link) and Hasil Belajar WORK;
    Peta, Hasil and Lanjut say «Halaman ini tidak ada» (no result exists yet; not compared with a not-started control, so not claimed as distributed-specific). Sertifikat: refusal for both a control learner and the not-started one.
    (My first run sent the not-started learner to class 8A's assignment, and used the owner's release lesson id for a learner on the correction release: both my errors, corrected in the complete run.)
(6) distributed_releases(): the receiving TEACHER passes it (one row: the ACTIVE canonical chapter), as do the admin and the head of department; the learner and the control teacher (no distributions) get no rows.
Limits: ID at 1280 only; EN and 390/320 not run (a probe). Nothing built for E4d.
