# Question 8: assignments left open after the school year ends (walk on main, 23 Dec)

Synthetic world, local stack, Chromium 1280, Indonesian only. Fixture: `audit/perjalanan/penutup-dunia.sql` (year end dates moved back with triggers off; new year, 8N, 9M and the sittings made in the database). Scripts: `audit/perjalanan/penutup-*.mjs`.

## What each screen states, and whether it is true

| Screen | States | True? |
|---|---|---|
| «Kenaikan kelas» (admin) | 5 to 9M, 1 stays in 8N, 1 graduates; one open assessment ended, answers kept; teacher assignments do not move; 8N has no teacher | yes |
| Teacher, Mengajar | «TA 2026/2027» at the top (ended yesterday; the teacher also has 9M of 2027/28); «Statistika Dasar … belum disediakan untuk 8M» as the thing most worth doing; 8M's two assessments «tanpa jadwal tutup, 0/0 mengumpulkan, Berjalan»; nothing waits | assessments and waiting: yes. It recommends work on an emptied class of an ended year |
| Teacher, 9M page | «9M / TA 2026/2027» | **no**: 9M belongs to TA 2027/2028 |
| Teacher, 8M page | «Kelas ini belum punya murid»; chapter «Tanpa batas akhir, Tersedia» | «belum» reads as never had any; it had 7 |
| Learner moved up, and repeating: start page | «Belum ada materi yang disediakan untuk Anda» | yes |
| Graduate: start page | «Anda belum masuk kelas mana pun … Admin sekolah Anda dapat memasukkan Anda ke kelas» | no class: yes. Graduation is not mentioned |
| Moved up and graduate: Hasil belajar | «Lulus · 6 dari 6 soal», link «Hasil lengkap …» | verdict yes. **The link opens «Halaman ini tidak ada»** (both). Control: two learners not moved, same link opens the result |
| Repeater: Hasil belajar | «Pemetaan Awal selesai: 100%. Materi ini ditutup sebelum Uji Penguasaan.» | **no**: the chapter is still open for 8M, and the learner had started the Uji; the move ended it («Kenaikan kelas: tahun ajaran berakhir») |
| Admin, maintenance, whole school | «8 asesmen dijadwalkan berlangsung … Asesmen terakhir diperkirakan selesai 21 Jun 2027» | count matches the open rows (8M's 2 included). **End line: no**, 2 of the 8 have no closing date |
| Admin, maintenance, class 8M only | «2 asesmen dijadwalkan berlangsung», no end line | matches the rows; the class has no learners |
| Archive 8M | refused: «Masih ada guru atau staf yang ditugaskan di sini.» After releasing the teacher: «8M dinonaktifkan.» | yes. The chapter stays ACTIVE and both assessments OPEN with no closing date; the confirm box and result do not mention them; the whole-school count stays 8 |
| Second school, not moved up: learner | «Ini yang sedang berjalan hari ini», «Mulai Pemetaan Awal», «ditutup 21 Jun 2027, sisa 179 hari» | yes by the assessment's dates |
| Second school: teacher | «TA 2026/2027», both assessments «Berjalan» to 21 Jun 2027 | yes by the assessment's dates |

No captured screen says a school year is over.

## Not judged
- Class and school reports show no figures: synthetic schools are left out of official figures.
- Hasil belajar says passed chapters' certificates are in Sertifikat, which is empty: the sittings were made in the database, so no certificate was ever prepared.
- The archive and maintenance steps were walked on the first build of this world (same class state: no learners, one teacher, one open chapter, two open assessments).
