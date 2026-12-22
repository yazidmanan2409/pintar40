# Design Rules Version 1 · the inventory (step 2, draft)

**What this is:** every page and printed or sent form a person can meet, with who meets it and which states to look at. It is the row list for the compliance table (step 3). Checklist: `DESIGN-V1-CHECKLIST-DRAFT.md`.

**Basis:** code on main `b6a7f2a90`, read on 22 Dec. **A code reading, not a walk:** roles and states are where to look, and the screens settle them. Where a role is «the database decides», the page shows a refusal to anyone else.

**Roles:** Public (signed out) · Murid · Guru · Kadep/Dekan · AS (Admin sekolah) · AP (Admin platform) · Studio (holds a Studio capability) · Any (any signed-in person).
**States:** **F** filled · **E** empty · **W** withheld (too little evidence, held or not yet) · **R** refused (no permission or not found). Waiting, error and ended-session states are in part B.

## A. The 74 pages

| # | Page | Who | States |
|---|---|---|---|
| | **Arrival and account (14)** | | |
| 1 | `/` (doors; place chooser when signed in) | Public, Any | F, E, «why you were sent here» |
| 2 | `/masuk` | Public | F, refused sign-in, session ended |
| 3 | `/masuk/lupa` | Public | steps, refused |
| 4 | `/masuk/buka-kembali` | Public | form, sent |
| 5 | `/aktifkan` | Public | steps, refused |
| 6 | `/auth/callback` | Public | working, link expired |
| 7 | `/akun` | Any | F per role, R |
| 8 | `/perangkat` | staff | F |
| 9 | `/terkunci` | Any | F, wrong PIN |
| 10 | `/pemeliharaan` | Any | planned, under way |
| 11 | `/lapor` | Any | form, received |
| 12 | `/lapor/saya` | Any | F, E |
| 13 | `/evaluasi` | evaluators | F, R |
| 14 | `/id/[pintarId]` | Public | F, not found |
| | **Public verification (1)** | | |
| 15 | `/verifikasi/[token]` | Public | valid, revoked, recalculated, unknown |
| | **Belajar and professional learning (14)** | | |
| 16 | `/belajar` | Murid | F, E, open sitting |
| 17 | `/belajar/[tugas]` | Murid | each stage |
| 18 | `/belajar/[tugas]/pelajaran/[pelajaran]` | Murid | F, R |
| 19 | `/belajar/[tugas]/pemetaan` | Murid | F, R «belum ada», refused start |
| 20 | `/belajar/[tugas]/peta` | Murid | F, E, R |
| 21 | `/belajar/[tugas]/lanjut` | Murid | F, R |
| 22 | `/belajar/[tugas]/penguasaan` | Murid | F, R «belum ada», refused start |
| 23 | `/belajar/[tugas]/hasil` | Murid | met, not met, W (no verdict), R |
| 24 | `/belajar/[tugas]/sertifikat` | Murid | issued, not yet, under review, revoked, R |
| 25 | `/belajar/asesmen/[penugasan]` | Murid | sitting, submitted, refused start, R |
| 26 | `/belajar/hasil` | Murid | F, E |
| 27 | `/belajar/sertifikat` | Murid | F, E, under review |
| 28 | `/belajar/umpan-balik/[siklus]` | Murid | form, sent, R |
| 29 | `/pengembangan/[simpul]` | facilitator, Kadep/Dekan, AS | F, E, R |
| | **Kelas (12)** | | |
| 30 | `/mengajar` | Guru | F, E, W, things waiting |
| 31 | `/mengajar/[kelas]` | Guru | F, E, R |
| 32 | `/mengajar/[kelas]/siapa` | Guru | F, E, R |
| 33 | `/mengajar/[kelas]/murid/[orang]` | Guru | F, E, W, R |
| 34 | `/mengajar/[kelas]/bukti` | Guru | F, W, R |
| 35 | `/mengajar/[kelas]/soal` | Guru | F, E, R |
| 36 | `/mengajar/[kelas]/langkah` | Guru | F, R |
| 37 | `/mengajar/[kelas]/siapkan` | Guru | F, E, disabled with reason, R |
| 38 | `/mengajar/[kelas]/ulang` | Guru | F, E, R |
| 39 | `/mengajar/[kelas]/uji-cepat` | Guru | F, E, disabled with reason, R |
| 40 | `/mengajar/[kelas]/uji-cepat/hasil` | Guru | F, E, still being done, R |
| 41 | `/mengajar/[kelas]/umpan-balik` | Guru | F, E, W (too few), R |
| | **Ringkasan and Pimpinan (10)** | | |
| 42 | `/edukator/ringkasan` | Guru, Kadep/Dekan, AS | F, E, W (class and figure), R |
| 43 | `/dekan/ringkasan` | Kadep/Dekan | F, E, W, R |
| 44 | `/pimpinan` | Kadep/Dekan | F, E, W, things waiting, R |
| 45 | `/pimpinan/[simpul]` | Kadep/Dekan | F, E, W, R |
| 46 | `/pimpinan/[simpul]/murid` | Kadep/Dekan | F, E, R |
| 47 | `/pimpinan/[simpul]/murid/[orang]` | Kadep/Dekan | F, E, W, R |
| 48 | `/pimpinan/[simpul]/soal` | Kadep/Dekan | F, E, R |
| 49 | `/pimpinan/[simpul]/umpan-balik` | Kadep/Dekan | F, E, R |
| 50 | `/pimpinan/[simpul]/umpan-balik/[siklus]` | Kadep/Dekan | F, W (too few), R |
| 51 | `/pimpinan/[simpul]/umpan-balik/kelas/[kelas]` | Kadep/Dekan | F, E, R |
| | **Studio (11)** | | |
| 52 | `/studio` | Studio | F, E, things waiting |
| 53 | `/studio/unggah` | Studio (draft) | form, questions, refused file |
| 54 | `/studio/paket/[course]` | Studio | each lifecycle stage, E, disabled with reason, R |
| 55 | `/studio/tinjau` | Studio (review) | F, E |
| 56 | `/studio/tinjau/kunci/[koreksi]` | Studio (review) | F, R |
| 57 | `/studio/kanonik` | Studio | F, E, disabled with reason |
| 58 | `/studio/kanonik/[terbitan]` | Studio | F, E |
| 59 | `/studio/pratinjau/[pelajaran]` | Studio | F, E |
| 60 | `/studio/definisi` | AS, AP | form, E |
| 61 | `/studio/bank` | Studio | F, E |
| 62 | `/studio/integritas` | Studio (integrity review) | F, E, things waiting |
| | **Konfigurasi and people (12)** | | |
| 63 | `/konfigurasi` | AS, AP | F, E, things waiting, R |
| 64 | `/konfigurasi/[bagian]` (every section of 63) | AS, AP | each section: F, E, R |
| 65 | `/konfigurasi/staf` | AS, AP | find, change, review, confirm, R |
| 66 | `/konfigurasi/sertifikat` | AS, AP | F, E, under review, disabled with reason, R |
| 67 | `/konfigurasi/kesempatan` | AS | F, E, R |
| 68 | `/konfigurasi/keamanan` | AS, AP | F, E, R |
| 69 | `/konfigurasi/catatan-masuk` | AS, AP | F, E, R |
| 70 | `/konfigurasi/email-uji` | AP | F, held, R |
| 71 | `/pendataan` | people capability | F, E, R |
| 72 | `/pendataan/[pekerjaan]` | people capability | each phase, R |
| 73 | `/aktivasi` | people capability, AP | F, E, cards made, R |
| 74 | `/aktivasi/orang` | people capability, AP | F, E, R |

## B. What people meet that is not one of the 74

| # | Surface | Who |
|---|---|---|
| B1 | Waiting screens: Belajar, Kelas, Pimpinan, Studio, Konfigurasi, Pendataan, Aktivasi (7 files) | by area |
| B2 | Error page, whole-app error page, not-found page | Any, Public |
| B3 | The one refusal page, and the refused «Mulai» line | Any |
| B4 | Bars on every page: evaluation indicator, maintenance notice, idle-session warning; session-ended and offline states while sitting | Any (the last: Murid) |
| B5 | The staff and learner frames (navigation, places, «Laporkan masalah», language, sign out) | Any |
| B6 | Dialogs that confirm a consequential action | staff, Murid |

## C. Printed, sent and downloaded forms

| # | Form | Who |
|---|---|---|
| C1 | Certificate sheet, A4 | Murid; whoever they hand it to |
| C2 | Class card sheet (first cards, replacement) | AS, AP; learners |
| C3 | PINTAR digital card | Any |
| C4 | Printed reports: class summary, dean summary, Pimpinan | Guru, Kadep/Dekan, AS |
| C5 | E-mails (6 layouts, 7 kinds): activation and repeat code, recovery, password changed, digital card, security notice, delivery test | the addressee |
| C6 | Workbooks to download: upload template and example | Studio (draft) |

**Count:** 74 pages (14 + 1 + 14 + 12 + 10 + 11 + 12), and the 12 surfaces and forms in B and C.

## How step 3 reads this

One finding per cause, not per page. A page with no finding is listed as **Complies** only after it has been looked at in the states above; a state nobody could reach is written down as not looked at.
