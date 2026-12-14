# S4 route-by-route list — DRAFT for Bob (Z-UX, 14 Dec)

**Status: draft, for naming before S1 starts.** Source: every `page.tsx` and `route.ts` under `src/app` on origin/main def837d3 (114 routes: 73 pages, 41 route handlers). No product code was read beyond the file tree; no route was walked for this list.

**What I could not read from the repository:** the definitions of S1, S2, S3 and S3b of the F/G/H plan (the plan is not in the tree; `D-093` uses S1..S3b for something else, the operational switch inventory, which I did not take to be the same). So this list names ALL routes, and the column **Left after S1–S3b?** is left for Bob to fill (strike the routes S1–S3b take). A route is `walked` when one of my Audit-79 walk scripts (`audit/perjalanan/*.mjs`) names its path; that is a pointer, not coverage proof, and a script that names a path may only sign in or redirect through it.

## L-31 (named by Bob)

Ledger row L-31 (`docs/post-4.1/AUDIT-79-LEDGER.md`): «Laporkan masalah» promises «dalam satu hari sekolah» / «hari sekolah yang sama» while PR-12 and PR-15 are open. Routes: **`/lapor`** (the report form) and **`/lapor/saya`** (the person's own reports); neither is named by any walk script, so L-31 has no walked route yet. The link itself is drawn on every screen by `TautanLapor` (`src/components/lapor/TautanLapor.tsx`) and the shell (`CangkangPengalaman.tsx`), and again on `/konfigurasi`. Per the ledger the register owns the fix; J5 observes it.

## Totals by walk pointer

| | pages | route handlers |
|---|---|---|
| named by a walk script | 57 | 4 |
| named by none | 16 | 37 |

Route handlers (`/api/...`) are not screens: they are judged by the database/API tests, not by a walk. If S4 means screens only, 16 pages are the working set.

## Routes

| Route | Kind | Walk script naming it | Left after S1–S3b? |
|---|---|---|---|
| `/aktifkan` | page | j10 | |
| `/aktivasi/orang` | page | — | |
| `/aktivasi` | page | j7,j8,j8-pin | |
| `/akun` | page | j10,j8,j8-pin | |
| `/api/aktifkan/keadaan` | route handler | — | |
| `/api/aktifkan/kode` | route handler | — | |
| `/api/aktifkan/nama` | route handler | — | |
| `/api/aktifkan/password` | route handler | — | |
| `/api/aktifkan/periksa` | route handler | — | |
| `/api/aktifkan/pin` | route handler | — | |
| `/api/aktifkan/selesai` | route handler | — | |
| `/api/aktifkan/username` | route handler | — | |
| `/api/akun/aktivasi` | route handler | — | |
| `/api/akun/email` | route handler | — | |
| `/api/akun/foto` | route handler | — | |
| `/api/akun/hapus-data` | route handler | — | |
| `/api/akun/kartu-ke-email` | route handler | — | |
| `/api/akun/kartu-kelas` | route handler | — | |
| `/api/akun/kartu/kirim` | route handler | — | |
| `/api/akun/kartu` | route handler | — | |
| `/api/akun/pin` | route handler | — | |
| `/api/assets/read-url` | route handler | — | |
| `/api/assets/upload-url` | route handler | — | |
| `/api/certificates/issue` | route handler | — | |
| `/api/dev/[[...tool]]` | route handler | — | |
| `/api/draf-ai` | route handler | j6 | |
| `/api/email/uji` | route handler | — | |
| `/api/evaluation/assume` | route handler | — | |
| `/api/keamanan/pemulihan` | route handler | — | |
| `/api/masuk/buka-kembali/kirim` | route handler | — | |
| `/api/masuk/kartu` | route handler | — | |
| `/api/masuk/lupa/kode` | route handler | — | |
| `/api/masuk/lupa/password` | route handler | — | |
| `/api/masuk/lupa/periksa` | route handler | — | |
| `/api/masuk/lupa/pin` | route handler | — | |
| `/api/masuk/password` | route handler | — | |
| `/api/sertifikat/ganti` | route handler | — | |
| `/api/sesi/buka` | route handler | — | |
| `/api/sesi/detak` | route handler | j10 | |
| `/api/sesi/keluar-semua` | route handler | — | |
| `/api/sesi/kunci` | route handler | — | |
| `/api/sesi/perangkat` | route handler | — | |
| `/api/verifikasi/[token]` | route handler | ar-a-periksa | |
| `/auth/callback` | page | — | |
| `/belajar/[tugas]/hasil` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]/lanjut` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]/pelajaran/[pelajaran]` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]/pemetaan` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]/penguasaan` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]/peta` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/[tugas]/sertifikat` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/asesmen/[penugasan]` | page | j5 | |
| `/belajar/hasil` | page | ar-e4d-sonde2,arc-layar-daisy | |
| `/belajar` | page | ar-a-periksa,ar-c-l166,ar-c-periksa,ar-e1,ar-e4d-sonde2,arc-layar-daisy,j1,j10,j12,j2,j3,j4,j5,j7 | |
| `/belajar/sertifikat` | page | ar-a-periksa | |
| `/belajar/umpan-balik/[siklus]` | page | — | |
| `/dekan/ringkasan` | page | ar-d2,j11 | |
| `/edukator/ringkasan` | page | — | |
| `/evaluasi` | page | — | |
| `/id/[pintarId]` | page | — | |
| `/keluar` | route handler | lib | |
| `/konfigurasi/[bagian]` | page | ar-a-periksa,ar-e4c,ar-e4d-sonde,ar-e4d-sonde2,ar-e5,ar-kc1-kata,j12,j5,j7,j8,j8-pin,j9 | |
| `/konfigurasi/catatan-masuk` | page | — | |
| `/konfigurasi/email-uji` | page | j12 | |
| `/konfigurasi/keamanan` | page | — | |
| `/konfigurasi/kesempatan` | page | — | |
| `/konfigurasi` | page | ar-a-periksa,ar-e4c,ar-e4d-sonde,ar-e4d-sonde2,ar-e5,ar-kc1-kata,j12,j5,j7,j8,j8-pin,j9 | |
| `/konfigurasi/sertifikat` | page | ar-e4c,j7 | |
| `/konfigurasi/staf` | page | — | |
| `/lapor` | page | — | |
| `/lapor/saya` | page | — | |
| `/masuk/buka-kembali` | page | — | |
| `/masuk/lupa` | page | ar-e3b-pin,j10 | |
| `/masuk` | page | ar-c-l166,ar-d,ar-d2,ar-d3,ar-ds-sonde,ar-e1,ar-e2a,ar-e3a,ar-e3a-ds,ar-e3b,ar-e3b-pin,ar-e4a,ar-e4a-pemilik,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4c,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e5,ar-e7,ar-e7-sonde,ar-e7b,ar-kc1,ar-kc1-kata,ar-kc2,ar-kc2-pilih,arc-layar-daisy,j1,j10,j11,j12,j2,j3,j4,j5,j6,j7,j8,j9,lib | |
| `/mengajar/[kelas]/bukti` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/langkah` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/murid/[orang]` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/siapa` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/siapkan` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/soal` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/uji-cepat/hasil` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/uji-cepat` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/ulang` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar/[kelas]/umpan-balik` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mengajar` | page | ar-c-l166,ar-c-periksa,ar-d,ar-d2,ar-d3,ar-e4b1,ar-e4b2,ar-e4b3,ar-e4d,ar-e4d-kontrol,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-kc1,arc-layar-daisy,j10,j12,j3,j4,j5 | |
| `/mulai` | route handler | — | |
| `/pemeliharaan` | page | j12,j5 | |
| `/pendataan/[pekerjaan]` | page | j8 | |
| `/pendataan` | page | j8 | |
| `/pengembangan/[simpul]` | page | — | |
| `/perangkat` | page | j10,j12,lib | |
| `/pimpinan/[simpul]/murid/[orang]` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan/[simpul]/murid` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan/[simpul]` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan/[simpul]/soal` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan/[simpul]/umpan-balik/[siklus]` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan/[simpul]/umpan-balik/kelas/[kelas]` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan/[simpul]/umpan-balik` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/pimpinan` | page | ar-d,ar-d2,ar-e7b,j11,j3,j7 | |
| `/studio/bank` | page | — | |
| `/studio/definisi` | page | j8 | |
| `/studio/integritas` | page | ar-d | |
| `/studio/kanonik/[terbitan]` | page | ar-e4a,ar-e4a-pemilik,ar-e4d,ar-e4d-sonde,ar-e4d-sonde2 | |
| `/studio/kanonik` | page | ar-e4a,ar-e4a-pemilik,ar-e4d,ar-e4d-sonde,ar-e4d-sonde2 | |
| `/studio` | page | ar-d,ar-ds-sonde,ar-e2a,ar-e3a,ar-e3a-ds,ar-e3b,ar-e4a,ar-e4a-pemilik,ar-e4b1,ar-e4d,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,ar-e7-sonde,ar-e7b,ar-kc1-kata,ar-kc2,ar-kc2-pilih,j6,j7,j8 | |
| `/studio/paket/[course]` | page | ar-d,ar-ds-sonde,ar-e2a,ar-e3a,ar-e3a-ds,ar-e3b,ar-e4a-pemilik,ar-e4b1,ar-e4d,ar-e4d-sonde,ar-e4d-sonde2,ar-e7,j6,j7 | |
| `/studio/pratinjau/[pelajaran]` | page | ar-e4d,ar-e4d-sonde,ar-e4d-sonde2 | |
| `/studio/tinjau/kunci/[koreksi]` | page | ar-d,ar-kc1-kata,ar-kc2,ar-kc2-pilih,j7 | |
| `/studio/tinjau` | page | ar-d,ar-e7,ar-e7-sonde,ar-e7b,ar-kc1-kata,ar-kc2,ar-kc2-pilih,j7 | |
| `/studio/unggah` | page | — | |
| `/terkunci` | page | j10 | |
| `/verifikasi/[token]` | page | ar-a-periksa,j2,j7 | |

## Pages no walk script names (16)

- `/aktivasi/orang`
- `/auth/callback`
- `/belajar/umpan-balik/[siklus]`
- `/edukator/ringkasan`
- `/evaluasi`
- `/id/[pintarId]`
- `/konfigurasi/catatan-masuk`
- `/konfigurasi/keamanan`
- `/konfigurasi/kesempatan`
- `/konfigurasi/staf`
- `/lapor`
- `/lapor/saya`
- `/masuk/buka-kembali`
- `/pengembangan/[simpul]`
- `/studio/bank`
- `/studio/unggah`
