# S4 route-by-route list — Z-UX, cut by the plan of record's units

Re-measured on main `407c5eed` (E7b merged): **115 routes, 74 pages and 41 route handlers.** Units from `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`, entry «9 Dec 22:20Z» (as Bob's 04:59Z message names them): M1 sign-in and recovery screens; S1 Studio; S2a Konfigurasi; S2b Pendataan, Pimpinan, Dekan; S3a Mengajar and the teacher chrome; S3b learner and certificate pages; W1/F1/H1/K1 cross-cutting, no routes of their own; **S4 = every route left.** I assigned by the route's first segment; a route whose owner I could not settle from its path is marked **DECIDE** for Bob, with my default.

## Summary

| Unit | pages | handlers |
|---|---|---|
| M1 | 8 | 1 |
| S1 | 11 | 0 |
| S2a | 8 | 0 |
| S2b | 12 | 0 |
| S3a | 13 | 0 |
| S3b | 15 | 0 |
| S4 | 7 | 40 |

«Walk script naming it» is only a pointer (a script that names the path may merely sign in or redirect through it), not coverage proof.

## L-31

`/lapor` and `/lapor/saya` are in S4 (no walk script names either); the «Laporkan masalah» link itself is drawn on every screen by `TautanLapor` and the shell, so each unit's pass will see it, and the wording fix belongs to the PR-12/PR-15 register.

## Routes by unit

| Unit | Route | Kind | Walk script naming it | Owner unit |
|---|---|---|---|---|
| M1 | `/aktifkan` | page | j10 | **DECIDE:** M1 (first sign-in/activation) or S4 |
| M1 | `/aktivasi` | page | j7, j8, j8-pin | **DECIDE:** M1 (first sign-in/activation) or S4 |
| M1 | `/aktivasi/orang` | page | — | **DECIDE:** M1 (first sign-in/activation) or S4 |
| M1 | `/auth/callback` | page | — | **DECIDE:** M1 (sign-in callback) or S4 |
| M1 | `/keluar` | handler | lib | **DECIDE:** M1 (sign-out) or S4 |
| M1 | `/masuk` | page | ar-c-l166, ar-d, ar-d2, ar-d3, ar-ds-sonde, ar-e1, ar-e2a, ar-e3a, ar-e3a-ds, ar-e3b, ar-e3b-pin, ar-e4a, ar-e4a-pemilik, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4c, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e5, ar-e7, ar-e7-sonde, ar-e7b, ar-kc1, ar-kc1-kata, ar-kc2, ar-kc2-pilih, arc-layar-daisy, j1, j10, j11, j12, j2, j3, j4, j5, j6, j7, j8, j9, lib | settled by path |
| M1 | `/masuk/buka-kembali` | page | — | settled by path |
| M1 | `/masuk/lupa` | page | ar-e3b-pin, j10 | settled by path |
| M1 | `/terkunci` | page | j10 | **DECIDE:** M1 (PIN-recovery lock) or S4 |
| S1 | `/studio` | page | ar-d, ar-ds-sonde, ar-e2a, ar-e3a, ar-e3a-ds, ar-e3b, ar-e4a, ar-e4a-pemilik, ar-e4b1, ar-e4d, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-e7-sonde, ar-e7b, ar-kc1-kata, ar-kc2, ar-kc2-pilih, j6, j7, j8 | settled by path |
| S1 | `/studio/bank` | page | — | settled by path |
| S1 | `/studio/definisi` | page | j8 | settled by path |
| S1 | `/studio/integritas` | page | ar-d | settled by path |
| S1 | `/studio/kanonik` | page | ar-e4a, ar-e4a-pemilik, ar-e4d, ar-e4d-sonde, ar-e4d-sonde2 | settled by path |
| S1 | `/studio/kanonik/[terbitan]` | page | ar-e4a, ar-e4a-pemilik, ar-e4d, ar-e4d-sonde, ar-e4d-sonde2 | settled by path |
| S1 | `/studio/paket/[course]` | page | ar-d, ar-ds-sonde, ar-e2a, ar-e3a, ar-e3a-ds, ar-e3b, ar-e4a-pemilik, ar-e4b1, ar-e4d, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, j6, j7 | settled by path |
| S1 | `/studio/pratinjau/[pelajaran]` | page | ar-e4d, ar-e4d-sonde, ar-e4d-sonde2 | settled by path |
| S1 | `/studio/tinjau` | page | ar-d, ar-e7, ar-e7-sonde, ar-e7b, ar-kc1-kata, ar-kc2, ar-kc2-pilih, j7 | settled by path |
| S1 | `/studio/tinjau/kunci/[koreksi]` | page | ar-d, ar-kc1-kata, ar-kc2, ar-kc2-pilih, j7 | settled by path |
| S1 | `/studio/unggah` | page | — | settled by path |
| S2a | `/konfigurasi` | page | ar-a-periksa, ar-e4c, ar-e4d-sonde, ar-e4d-sonde2, ar-e5, ar-kc1-kata, j12, j5, j7, j8, j8-pin, j9 | settled by path |
| S2a | `/konfigurasi/[bagian]` | page | ar-a-periksa, ar-e4c, ar-e4d-sonde, ar-e4d-sonde2, ar-e5, ar-kc1-kata, j12, j5, j7, j8, j8-pin, j9 | settled by path |
| S2a | `/konfigurasi/catatan-masuk` | page | — | settled by path |
| S2a | `/konfigurasi/email-uji` | page | j12 | settled by path |
| S2a | `/konfigurasi/keamanan` | page | — | settled by path |
| S2a | `/konfigurasi/kesempatan` | page | — | settled by path |
| S2a | `/konfigurasi/sertifikat` | page | ar-e4c, j7 | settled by path |
| S2a | `/konfigurasi/staf` | page | — | settled by path |
| S2b | `/dekan/ringkasan` | page | ar-d2, j11 | settled by path |
| S2b | `/pendataan` | page | j8 | settled by path |
| S2b | `/pendataan/[pekerjaan]` | page | j8 | settled by path |
| S2b | `/pengembangan/[simpul]` | page | — | **DECIDE:** S2b (Pimpinan-like) or S4 |
| S2b | `/pimpinan` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]/murid` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]/murid/[orang]` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]/soal` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]/umpan-balik` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]/umpan-balik/[siklus]` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S2b | `/pimpinan/[simpul]/umpan-balik/kelas/[kelas]` | page | ar-d, ar-d2, ar-e7b, j11, j3, j7 | settled by path |
| S3a | `/edukator/ringkasan` | page | — | **DECIDE:** S3a (teacher chrome?) or S4 |
| S3a | `/mengajar` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/bukti` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/langkah` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/murid/[orang]` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/siapa` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/siapkan` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/soal` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/uji-cepat` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/uji-cepat/hasil` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/ulang` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3a | `/mengajar/[kelas]/umpan-balik` | page | ar-c-l166, ar-c-periksa, ar-d, ar-d2, ar-d3, ar-e4b1, ar-e4b2, ar-e4b3, ar-e4d, ar-e4d-kontrol, ar-e4d-sonde, ar-e4d-sonde2, ar-e7, ar-kc1, arc-layar-daisy, j10, j12, j3, j4, j5 | settled by path |
| S3b | `/belajar` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/hasil` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/lanjut` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/pelajaran/[pelajaran]` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/pemetaan` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/penguasaan` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/peta` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/[tugas]/sertifikat` | page | ar-a-periksa, ar-c-l166, ar-c-periksa, ar-e1, ar-e4d-sonde2, arc-layar-daisy, j1, j10, j12, j2, j3, j4, j5, j7 | settled by path |
| S3b | `/belajar/asesmen/[penugasan]` | page | j5 | settled by path |
| S3b | `/belajar/hasil` | page | ar-e4d-sonde2, arc-layar-daisy | settled by path |
| S3b | `/belajar/sertifikat` | page | ar-a-periksa | settled by path |
| S3b | `/belajar/umpan-balik/[siklus]` | page | — | settled by path |
| S3b | `/id/[pintarId]` | page | — | **DECIDE:** S3b (learner ID card?) or S4 |
| S3b | `/verifikasi/[token]` | page | ar-a-periksa, j2, j7 | **DECIDE:** S3b (certificate public check) or S4 |
| S4 | `/` | page | — | settled by path |
| S4 | `/akun` | page | j10, j8, j8-pin | **DECIDE:** shared by every role: S4, or follows each role's unit |
| S4 | `/api/aktifkan/keadaan` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/kode` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/nama` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/password` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/periksa` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/pin` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/selesai` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/aktifkan/username` | handler | — | handler: follows the unit of its page if that unit edits it (/api/aktifkan) |
| S4 | `/api/akun/aktivasi` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/email` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/foto` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/hapus-data` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/kartu` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/kartu-ke-email` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/kartu-kelas` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/kartu/kirim` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/akun/pin` | handler | — | handler: follows the unit of its page if that unit edits it (/api/akun) |
| S4 | `/api/assets/read-url` | handler | — | handler: follows the unit of its page if that unit edits it (/api/assets) |
| S4 | `/api/assets/upload-url` | handler | — | handler: follows the unit of its page if that unit edits it (/api/assets) |
| S4 | `/api/certificates/issue` | handler | — | handler: follows the unit of its page if that unit edits it (/api/certificates) |
| S4 | `/api/dev/[[...tool]]` | handler | — | handler: follows the unit of its page if that unit edits it (/api/dev) |
| S4 | `/api/draf-ai` | handler | j6 | handler: follows the unit of its page if that unit edits it (/api/draf-ai) |
| S4 | `/api/email/uji` | handler | — | handler: follows the unit of its page if that unit edits it (/api/email) |
| S4 | `/api/evaluation/assume` | handler | — | handler: follows the unit of its page if that unit edits it (/api/evaluation) |
| S4 | `/api/keamanan/pemulihan` | handler | — | handler: follows the unit of its page if that unit edits it (/api/keamanan) |
| S4 | `/api/masuk/buka-kembali/kirim` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/masuk/kartu` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/masuk/lupa/kode` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/masuk/lupa/password` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/masuk/lupa/periksa` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/masuk/lupa/pin` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/masuk/password` | handler | — | handler: follows the unit of its page if that unit edits it (/api/masuk) |
| S4 | `/api/sertifikat/ganti` | handler | — | handler: follows the unit of its page if that unit edits it (/api/sertifikat) |
| S4 | `/api/sesi/buka` | handler | — | handler: follows the unit of its page if that unit edits it (/api/sesi) |
| S4 | `/api/sesi/detak` | handler | j10 | handler: follows the unit of its page if that unit edits it (/api/sesi) |
| S4 | `/api/sesi/keluar-semua` | handler | — | handler: follows the unit of its page if that unit edits it (/api/sesi) |
| S4 | `/api/sesi/kunci` | handler | — | handler: follows the unit of its page if that unit edits it (/api/sesi) |
| S4 | `/api/sesi/perangkat` | handler | — | handler: follows the unit of its page if that unit edits it (/api/sesi) |
| S4 | `/api/verifikasi/[token]` | handler | ar-a-periksa | handler: follows the unit of its page if that unit edits it (/api/verifikasi) |
| S4 | `/evaluasi` | page | — | settled by path |
| S4 | `/lapor` | page | — | settled by path |
| S4 | `/lapor/saya` | page | — | settled by path |
| S4 | `/mulai` | handler | — | settled by path |
| S4 | `/pemeliharaan` | page | j12, j5 | settled by path |
| S4 | `/perangkat` | page | j10, j12, lib | settled by path |

## DECIDE (owner unit ambiguous)

- `/aktifkan` (page): default M1; M1 (first sign-in/activation) or S4
- `/aktivasi` (page): default M1; M1 (first sign-in/activation) or S4
- `/aktivasi/orang` (page): default M1; M1 (first sign-in/activation) or S4
- `/auth/callback` (page): default M1; M1 (sign-in callback) or S4
- `/keluar` (handler): default M1; M1 (sign-out) or S4
- `/terkunci` (page): default M1; M1 (PIN-recovery lock) or S4
- `/pengembangan/[simpul]` (page): default S2b; S2b (Pimpinan-like) or S4
- `/edukator/ringkasan` (page): default S3a; S3a (teacher chrome?) or S4
- `/id/[pintarId]` (page): default S3b; S3b (learner ID card?) or S4
- `/verifikasi/[token]` (page): default S3b; S3b (certificate public check) or S4
- `/akun` (page): default S4; shared by every role: S4, or follows each role's unit

## API handlers

41 route handlers sit in S4 by default. A handler is judged by the database/API tests, not by a walk; if a unit changes the page that calls it, the handler follows that unit. Marked in the table by its `/api/<area>` prefix.
