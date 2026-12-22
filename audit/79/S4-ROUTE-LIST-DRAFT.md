# S4 route list, revised by journey — Z-UX, from e0ada790 (main 407c5eed)

**Documents only; no implementation.** 115 routes (74 pages, 41 handlers). Per the owner's direction, routes and handlers are assigned by the human journey they serve and by who CALLS them, read in `src/`, not by path name. Units as in the plan of record (entry «9 Dec 22:20Z»). Where a code dependency decides, Second Eye is asked to confirm (see the end).

## Summary

| Unit | pages | handlers | what it holds |
|---|---|---|---|
| M1 | 9 | 23 | sign-in, arriving, recovery, activation wizard, locked/device screens, sign-out, QR recovery door |
| S1 | 11 | 1 | Studio |
| S2a | 8 | 3 | Konfigurasi and what it calls |
| S2b | 13 | 4 | Pendataan, Pimpinan, Dekan, and the class-card desk /aktivasi |
| S3a | 14 | 0 | Mengajar, with professional-learning and class-intelligence pages |
| S3b | 14 | 3 | learner pages, the certificate issue and the public check, and `/api/sertifikat/ganti` (Sharon's ruling 20:49Z, record 3595c05f: S3b, after her field review) |
| S4 | 5 | 7 | what no journey unit owns |

## S4 after the revision, and why each stays

S4 shrinks from 7 pages + 40 handlers to what no journey unit owns. Each row names the reason it belongs to none, and who verifies what (so S4 does not become an integration pile: a shared handler is exercised by each caller's own walk; S4 keeps only its own authorisation test).

| Route | Kind | Why no unit owns it | Note |
|---|---|---|---|
| `/akun` | page | Account page of EVERY role, reached from the account menu on every screen (BarisSesi/MenuAkun); photo, own card for staff, «Komputer ini», sign out everywhere. No role unit owns it: a learner reaches it as well as a teacher or a dean. One dedicated account walk (ID+EN, three widths, a learner and a staff person). | genuine S4 |
| `/api/akun/foto` | handler | Called only by FotoProfil on /akun. | with /akun |
| `/api/akun/kartu` | handler | Two callers: /akun (AkunSaya) and the activation wizard on /aktifkan (WizardAktivasi, via aktifkan/kontrak.ts: it reads the card at the end of set-up). /aktivasi does NOT call it (KartuUlang uses /api/akun/kartu-kelas, KartuJadiEmail /api/akun/kartu-ke-email; the path strings in AkunSaya/IdentitasSaya are comments). Corrected 14 Dec on Second Eye's reading of main 407c5eed. | SHARED /akun (S4) and the /aktifkan wizard (M1): assigned to S4 with /akun, M1 asserts the call from the wizard |
| `/api/assets/read-url` | handler | Callers across /studio, /belajar, /akun, /konfigurasi: one storage door. | shared infrastructure, as above |
| `/api/assets/upload-url` | handler | THREE journeys call it: Studio upload (PanelUnggah), the profile photo (/akun) and the report's screenshot (/lapor). One storage door, no single journey. | shared infrastructure: each caller's walk exercises it in its own unit; S4 holds only its authorisation test |
| `/api/dev/[[...tool]]` | handler | Developer tooling behind the proxy (src/proxy.ts, lib/asal.ts); no human journey. Check: absent or refused in production. | genuine S4 |
| `/api/evaluation/assume` | handler | Called by the Evaluation Hub (/evaluasi) and lib/evaluation.ts; with /evaluasi, the evaluator's journey. | genuine S4 |
| `/api/sesi/keluar-semua` | handler | Called by KeluarSemua on /akun and MenuAkun; the account journey. | with /akun |
| `/evaluasi` | page | Evaluation Hub for evaluators (a facility outside production, ADR-0020); the evaluator's journey is no learner, teacher, head or admin journey, so no unit owns it. Reached from the evaluation banner and /api/evaluation/assume. | genuine S4 |
| `/lapor` | page | «Laporkan masalah»: drawn on every screen (TautanLapor, the shell); the reporter's journey crosses all units. See the L-31 section. | genuine S4 (L-31) |
| `/lapor/saya` | page | «Laporan saya»: the reporter's own reports, opened from the account menu and from the confirmation. See the L-31 section. | genuine S4 (L-31) |
| `/pemeliharaan` | page | The one page the proxy sends EVERYONE to during planned or emergency maintenance (its header); a state every unit's users can meet, owned by none. Walk: planned and emergency, signed in and out. | genuine S4 |

## The 11 DECIDE routes, with a recommendation and the journey reason

| Route | Recommend | Journey reason |
|---|---|---|
| `/terkunci` | M1 | Where a locked session is sent; the PIN resumes it, «Bukan akun Anda?» signs out and returns to the sign-in (its own header). Caller: the proxy, PenjagaSesi. |
| `/aktifkan` | M1 | First-time activation wizard (code, name, username, password, PIN, done); reached from the sign-in code screen (/api/aktifkan/kode called by /masuk). |
| `/aktivasi` | S2b | The administrators' desk for issuing class cards and activating people; linked from Pendataan (pendataan/[pekerjaan] «Aktivasi»), Konfigurasi's waiting list and the staff navigation. Journey: enrol a person, then give them a card. |
| `/aktivasi/orang` | S2b | The same desk's per-person e-mail correction (FormKoreksiEmail); reached only from /aktivasi. |
| `/auth/callback` | M1 | The e-mail sign-in link lands here (masuk/actions.ts emailRedirectTo) and exchanges the code; part of the sign-in journey. |
| `/keluar` | M1 | Sign-out ends the session the sign-in began; called from the session menu, /akun, /terkunci, /masuk, /pemeliharaan, the proxy and 5 handlers; one door for all roles, so it is judged with the sign-in edge screens. |
| `/verifikasi/[token]` | S3b | The public certificate check: the page a certificate's QR opens (INV-38). The certificate journey ends here. |
| `/id/[pintarId]` | M1 | The page a PINTAR card's QR opens; its only action is the same door as /masuk/lupa/pin (PIN recovery), public. A recovery entry, not a Pendataan or learner page. |
| `/edukator/ringkasan` | S3a | Class Learning Intelligence; opened from the class page («mengajar/[kelas]»), and also from Pimpinan and Konfigurasi. The teacher's class is the primary journey; the other two links assert entry only. |
| `/pengembangan/[simpul]` | S3a | Professional-learning record; entered from a teacher's Bukti page (mengajar/[kelas]/bukti) and the learner row's refusal back-link. The ruled audiences (facilitator, Kepala departemen, Dekan, admin) get the same page: S3a walks it, with the HoD/Dekan personas added. |
| `/akun` | S4 | Account page of EVERY role, reached from the account menu on every screen (BarisSesi/MenuAkun); photo, own card for staff, «Komputer ini», sign out everywhere. No role unit owns it: a learner reaches it as well as a teacher or a dean. One dedicated account walk (ID+EN, three widths, a learner and a staff person). |

## L-31 — explicit journey coverage («Laporkan masalah», `/lapor`, `/lapor/saya`)

**Who reaches it.** Any signed-in staff person, and a learner only as far as the page that tells them to tell their teacher (D-037); a signed-out visitor is not offered it.
**From where.** (a) The «Laporkan masalah» link `TautanLapor` draws on every screen of every unit (and the shell, `CangkangPengalaman`); it carries the page and any error reference in the address. (b) The account menu's «Laporan saya» (`MenuAkun`) → `/lapor/saya`. (c) The confirmation after sending → `/lapor/saya`. (d) An error page with a reference.
**What one dedicated walk asserts** (ID and EN, 1280/390/320; S4 owns the pages, each unit only asserts that its screens offer the link):
1. From a screen of another unit (a Studio page, a Mengajar page, a Pendataan page) the link opens `/lapor` with that page and the error reference prefilled; the form has the four fields and the optional screenshot.
2. A teacher or admin sends it: the answer is immediate (received, and where to follow it); the screenshot goes through `/api/assets/upload-url` (the shared handler's caller).
3. `/lapor/saya` lists exactly that report, newest first, status «Diterima» and the next step; another reporter's report never appears.
4. **The L-31 promise:** the page says «dalam satu hari sekolah» / «hari sekolah yang sama» only for as long as PR-12/PR-15 stand; the walk records the sentence verbatim and the state of the register, and goes RED if the promise is on screen while PR-12/PR-15 are open (the ledger's finding) — or GREEN with the softened wording once the register decides.
5. A learner account: the page that says to tell the teacher, never the form; a signed-out visitor is not offered the link.
Plants: a form shown to a learner; another reporter's row in «Laporan saya»; the promise string kept after the register's wording changes.

## The resumable runner (`AUDIT_LANJUT`): provisional

It stays provisional; a full rerun is the fallback and the only thing a verdict may rest on until the following is shown. What would demonstrate **real-journey use**:
- a stopped REAL walk (an INFRA stop, not the proof script) resumed on the same frozen sha, and the resumed package compared step by step with a full run's on that sha: same step ids, same assertion ids, same verdict;
- a resumed run on a walk with data-changing steps (E7b) showing the limit holds (half-done act → full rerun);
- the carried steps' evidence unchanged (hashes of their PNGs and rows before and after resuming).
What would show **evidence provenance**: each carried step marked `lanjut` with the run id and start time it came from, the BACA.txt line «Resumed from run … at …; N step(s) carried», the remote-head check (before and after) covering BOTH runs, and the world's state at resume (a database fingerprint taken at the stop and at the resume, equal). A resumed run missing any of these is VOID; a full rerun replaces it.

## Handlers, by caller (what I read)

Callers were found by grepping `src/` and `scripts/` for each handler's path and reading which page mounts the calling component. Handlers with no caller found in `src/`: `/api/aktifkan/periksa`, `/api/masuk/lupa/*`, `/api/masuk/buka-kembali/kirim` are named only through a contract file (`components/aktifkan/kontrak.ts`) or a form `action`; I assigned them to the screen that posts to them.

## Routes

| Unit | Route | Kind | Journey reason (caller read) | Note |
|---|---|---|---|---|
| M1 | `/` | page | The arriving chooser: every sign-in ends at /mulai and then here («Saya mengajar · …»); the E7b walk starts here. |  |
| M1 | `/aktifkan` | page | First-time activation wizard (code, name, username, password, PIN, done); reached from the sign-in code screen (/api/aktifkan/kode called by /masuk). |  |
| M1 | `/api/aktifkan/keadaan` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/kode` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/nama` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/password` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/periksa` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/pin` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/selesai` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/aktifkan/username` | handler | Activation wizard step (components/aktifkan/kontrak.ts names each); the wizard is /aktifkan, reached from the sign-in code screen. |  |
| M1 | `/api/akun/kartu/kirim` | handler | Called only by the activation wizard's contract (aktifkan/kontrak.ts). |  |
| M1 | `/api/akun/pin` | handler | Called only by the activation wizard's contract (aktifkan/kontrak.ts): sets the PIN. |  |
| M1 | `/api/masuk/buka-kembali/kirim` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/masuk/kartu` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/masuk/lupa/kode` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/masuk/lupa/password` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/masuk/lupa/periksa` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/masuk/lupa/pin` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/masuk/password` | handler | Sign-in / recovery door: called from /masuk, /masuk/buka-kembali, the card sign-in and the recovery code screens. |  |
| M1 | `/api/sesi/buka` | handler | Called by LayarTerkunci (/terkunci): the PIN that resumes a locked session. |  |
| M1 | `/api/sesi/detak` | handler | Called by PenjagaSesi (heartbeat) in the root layout: keeps the session; same journey. |  |
| M1 | `/api/sesi/kunci` | handler | Called by PenjagaSesi in the root layout: locks an idle session; the journey continues at /terkunci. |  |
| M1 | `/api/sesi/perangkat` | handler | Called by PilihPerangkat on /perangkat. |  |
| M1 | `/auth/callback` | page | The e-mail sign-in link lands here (masuk/actions.ts emailRedirectTo) and exchanges the code; part of the sign-in journey. |  |
| M1 | `/id/[pintarId]` | page | The page a PINTAR card's QR opens; its only action is the same door as /masuk/lupa/pin (PIN recovery), public. A recovery entry, not a Pendataan or learner page. |  |
| M1 | `/keluar` | handler | Sign-out ends the session the sign-in began; called from the session menu, /akun, /terkunci, /masuk, /pemeliharaan, the proxy and 5 handlers; one door for all roles, so it is judged with the sign-in edge screens. | shared caller set: decided by journey (end of session), not by count |
| M1 | `/masuk` | page | Sign-in screen / recovery screen (the unit's own screens). |  |
| M1 | `/masuk/buka-kembali` | page | Sign-in screen / recovery screen (the unit's own screens). |  |
| M1 | `/masuk/lupa` | page | Sign-in screen / recovery screen (the unit's own screens). |  |
| M1 | `/mulai` | handler | «Every sign-in ends here» (its own header): password, card, link, activation, recovery all pass through it; callers /masuk, root page, konteks.ts. |  |
| M1 | `/perangkat` | page | «Komputer siapa ini?», asked of a staff person right after sign-in on a browser that has not answered (the proxy sends them here); also opened from Akun saya. | also reached from /akun |
| M1 | `/terkunci` | page | Where a locked session is sent; the PIN resumes it, «Bukan akun Anda?» signs out and returns to the sign-in (its own header). Caller: the proxy, PenjagaSesi. |  |
| S1 | `/api/draf-ai` | handler | Called only by DrafAi on /studio/paket/[course]: the author's AI draft. |  |
| S1 | `/studio` | page | The unit's own screens. |  |
| S1 | `/studio/bank` | page | The unit's own screens. |  |
| S1 | `/studio/definisi` | page | The unit's own screens. |  |
| S1 | `/studio/integritas` | page | The unit's own screens. |  |
| S1 | `/studio/kanonik` | page | The unit's own screens. |  |
| S1 | `/studio/kanonik/[terbitan]` | page | The unit's own screens. |  |
| S1 | `/studio/paket/[course]` | page | The unit's own screens. |  |
| S1 | `/studio/pratinjau/[pelajaran]` | page | The unit's own screens. |  |
| S1 | `/studio/tinjau` | page | The unit's own screens. |  |
| S1 | `/studio/tinjau/kunci/[koreksi]` | page | The unit's own screens. |  |
| S1 | `/studio/unggah` | page | The unit's own screens. |  |
| S2a | `/api/akun/hapus-data` | handler | Called by AkunPlatform on /konfigurasi/keamanan (delete my data). |  |
| S2a | `/api/email/uji` | handler | Called by FormEmailUji on /konfigurasi/email-uji. |  |
| S2a | `/api/keamanan/pemulihan` | handler | Called by PemulihanPin on /konfigurasi/keamanan. |  |
| S3b | `/api/sertifikat/ganti` | handler | Called by FormTerbitUlang and FormCabut on /konfigurasi/sertifikat (S2a's page): the admin re-issues or revokes a certificate. **Moved to S3b on 17 Dec by Sharon's ruling (record 3595c05f), after her field review**: S2a asserts only that its page calls it; S3b walks it. | S2a's page calls it; the handler is S3b's |
| S2a | `/konfigurasi` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/[bagian]` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/catatan-masuk` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/email-uji` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/keamanan` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/kesempatan` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/sertifikat` | page | The unit's own screens. |  |
| S2a | `/konfigurasi/staf` | page | The unit's own screens. |  |
| S2b | `/aktivasi` | page | The administrators' desk for issuing class cards and activating people; linked from Pendataan (pendataan/[pekerjaan] «Aktivasi»), Konfigurasi's waiting list and the staff navigation. Journey: enrol a person, then give them a card. | Konfigurasi also links it (waiting count): S2b walks it, S2a only asserts the link |
| S2b | `/aktivasi/orang` | page | The same desk's per-person e-mail correction (FormKoreksiEmail); reached only from /aktivasi. |  |
| S2b | `/api/akun/aktivasi` | handler | Called by FormAktivasi, LembarKartu on /aktivasi. |  |
| S2b | `/api/akun/email` | handler | Called by FormKoreksiEmail on /aktivasi/orang. |  |
| S2b | `/api/akun/kartu-ke-email` | handler | Called by KartuJadiEmail on /aktivasi. |  |
| S2b | `/api/akun/kartu-kelas` | handler | Called by KartuUlang on /aktivasi. |  |
| S2b | `/dekan/ringkasan` | page | The unit's own screens. |  |
| S2b | `/pendataan` | page | The unit's own screens. |  |
| S2b | `/pendataan/[pekerjaan]` | page | The unit's own screens. |  |
| S2b | `/pimpinan` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]/murid` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]/murid/[orang]` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]/soal` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]/umpan-balik` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]/umpan-balik/[siklus]` | page | The unit's own screens. |  |
| S2b | `/pimpinan/[simpul]/umpan-balik/kelas/[kelas]` | page | The unit's own screens. |  |
| S3a | `/edukator/ringkasan` | page | Class Learning Intelligence; opened from the class page («mengajar/[kelas]»), and also from Pimpinan and Konfigurasi. The teacher's class is the primary journey; the other two links assert entry only. | callers in S2a/S2b assert the link only |
| S3a | `/mengajar` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/bukti` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/langkah` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/murid/[orang]` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/siapa` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/siapkan` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/soal` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/uji-cepat` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/uji-cepat/hasil` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/ulang` | page | The unit's own screens. |  |
| S3a | `/mengajar/[kelas]/umpan-balik` | page | The unit's own screens. |  |
| S3a | `/pengembangan/[simpul]` | page | Professional-learning record; entered from a teacher's Bukti page (mengajar/[kelas]/bukti) and the learner row's refusal back-link. The ruled audiences (facilitator, Kepala departemen, Dekan, admin) get the same page: S3a walks it, with the HoD/Dekan personas added. | S2b persona pass may add readers: decide |
| S3b | `/api/certificates/issue` | handler | Called by the learner's player (belajar/_components/ItemPlayer) and lib/sertifikat.ts when the learner finishes: the certificate is issued at the end of the learner journey. |  |
| S3b | `/api/verifikasi/[token]` | handler | Holds the signing secret and recomputes the HMAC; called only by /verifikasi/[token] (and the proxy). |  |
| S3b | `/belajar` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/hasil` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/lanjut` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/pelajaran/[pelajaran]` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/pemetaan` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/penguasaan` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/peta` | page | The unit's own screens. |  |
| S3b | `/belajar/[tugas]/sertifikat` | page | The unit's own screens. |  |
| S3b | `/belajar/asesmen/[penugasan]` | page | The unit's own screens. |  |
| S3b | `/belajar/hasil` | page | The unit's own screens. |  |
| S3b | `/belajar/sertifikat` | page | The unit's own screens. |  |
| S3b | `/belajar/umpan-balik/[siklus]` | page | The unit's own screens. |  |
| S3b | `/verifikasi/[token]` | page | The public certificate check: the page a certificate's QR opens (INV-38). The certificate journey ends here. |  |
| S4 | `/akun` | page | Account page of EVERY role, reached from the account menu on every screen (BarisSesi/MenuAkun); photo, own card for staff, «Komputer ini», sign out everywhere. No role unit owns it: a learner reaches it as well as a teacher or a dean. One dedicated account walk (ID+EN, three widths, a learner and a staff person). | genuine S4 |
| S4 | `/api/akun/foto` | handler | Called only by FotoProfil on /akun. | with /akun |
| S4 | `/api/akun/kartu` | handler | Two callers: /akun (AkunSaya) and the activation wizard on /aktifkan (WizardAktivasi, via aktifkan/kontrak.ts: it reads the card at the end of set-up). /aktivasi does NOT call it (KartuUlang uses /api/akun/kartu-kelas, KartuJadiEmail /api/akun/kartu-ke-email; the path strings in AkunSaya/IdentitasSaya are comments). Corrected 14 Dec on Second Eye's reading of main 407c5eed. | SHARED /akun (S4) and the /aktifkan wizard (M1): assigned to S4 with /akun, M1 asserts the call from the wizard |
| S4 | `/api/assets/read-url` | handler | Callers across /studio, /belajar, /akun, /konfigurasi: one storage door. | shared infrastructure, as above |
| S4 | `/api/assets/upload-url` | handler | THREE journeys call it: Studio upload (PanelUnggah), the profile photo (/akun) and the report's screenshot (/lapor). One storage door, no single journey. | shared infrastructure: each caller's walk exercises it in its own unit; S4 holds only its authorisation test |
| S4 | `/api/dev/[[...tool]]` | handler | Developer tooling behind the proxy (src/proxy.ts, lib/asal.ts); no human journey. Check: absent or refused in production. | genuine S4 |
| S4 | `/api/evaluation/assume` | handler | Called by the Evaluation Hub (/evaluasi) and lib/evaluation.ts; with /evaluasi, the evaluator's journey. | genuine S4 |
| S4 | `/api/sesi/keluar-semua` | handler | Called by KeluarSemua on /akun and MenuAkun; the account journey. | with /akun |
| S4 | `/evaluasi` | page | Evaluation Hub for evaluators (a facility outside production, ADR-0020); the evaluator's journey is no learner, teacher, head or admin journey, so no unit owns it. Reached from the evaluation banner and /api/evaluation/assume. | genuine S4 |
| S4 | `/lapor` | page | «Laporkan masalah»: drawn on every screen (TautanLapor, the shell); the reporter's journey crosses all units. See the L-31 section. | genuine S4 (L-31) |
| S4 | `/lapor/saya` | page | «Laporan saya»: the reporter's own reports, opened from the account menu and from the confirmation. See the L-31 section. | genuine S4 (L-31) |
| S4 | `/pemeliharaan` | page | The one page the proxy sends EVERYONE to during planned or emergency maintenance (its header); a state every unit's users can meet, owned by none. Walk: planned and emergency, signed in and out. | genuine S4 |

## For Second Eye to confirm (code dependencies decide)

- `/api/akun/kartu` (callers `/akun` and the `/aktifkan` wizard, NOT `/aktivasi`): CONFIRMED by Second Eye with this correction: S4 with `/akun`, M1 asserts the wizard's call.
- Second Eye confirmed the other three: `/api/assets/*` (upload-url: Studio upload, `/akun`, `/lapor`; read-url: S2a, S3b, S4, S1), `/api/certificates/issue` (S3b), `/api/sesi/*` (M1; keluar-semua with `/akun`).
- `/api/assets/*` (several callers): shared infrastructure in S4, exercised by each caller's walk.
- `/api/certificates/issue` (called by the learner player and `lib/sertifikat.ts`): S3b.
- `/api/sesi/*` (PenjagaSesi in the root layout): the sign-in/session journey, M1; `keluar-semua` with `/akun`.

## Added for S4 (Bob, 22 Dec 01:40Z): the held Pemetaan Awal

| Unit | Route | State to walk | Source |
|---|---|---|---|
| S4 | `/belajar/[tugas]` | HELD Pemetaan Awal: the chapter page shows no hold and offers «Lanjutkan Pemetaan Awal» (the home card does say it is held) | `tangkapan/a10b84ae/s4k1-held/` |
| S4 | `/belajar/[tugas]/pemetaan`, `/belajar/asesmen/[penugasan]` | the held page itself, primary-school words (Daisy S4-K1: two registers on one page) | `tangkapan/a10b84ae/s4k1-held/` |

World: `audit/dunia/fiksasi/s4-ditahan-sd.sql`. Not yet walked: a held Uji Penguasaan.

---

# S4 refreshed against main 08f36e34 (S3b merged), 22 Dec

Routes: the 115 on main (74 pages, 41 handlers) are exactly the 115 above; none new, none gone. Read from source, not walked, except where «walked» is said. S4 = the plan of record's final sweep: its own pages, the exemptions left, the shared pieces, the items carried to it.

## A. S4's own pages

| Route | Figures drawn | Keys | States | Audience |
|---|---|---|---|---|
| `/akun` | the wait before the card can be sent again (a duration) | `akun.judul`, `akun.intro`, `akun.tinggal.intro_murid`, `akun.perangkat.{judul,ubah,SHARED,PERSONAL}`; card (AkunSaya): `akun.{kartu_judul,kartu_arti,kirim,mengirim,terkirim,belum,coba_dalam,coba_nanti,gagal_muat}`, `aktifkan.memuat`, `auth.card_rujukan`; photo (FotoProfil): `akun.foto.{judul,arti,alt,naik,hapus,dihapus,ok,gagal,besar,batas,jenis}`; leaving (MeninggalkanPintar): `akun.tinggal.{judul,arti,ok,lewat_sekolah,fakta.*,galat.*}`, `tombol.memproses`; everywhere-sign-out: `akun.semua.{judul,arti,tombol,yakin,ya,batal,gagal}`; refusals `evaluasi.akun_tidak_ada`, `auth.not_yet` | evaluation session (refusal) · no person (refusal) · computer SHARED / PERSONAL / unanswered (section absent) · card: not yet, send, sending, sent, cooling down, load failed · photo: none / has one / upload ok, too big, wrong type, failed / removed · leaving: may ask (six facts) / has enrolment (three facts, via school) · open request list · result ok / refused · sign-out-everywhere confirm and failure | LEARNER (no staff role): learner words, no card, no photo. STAFF: staff words, card and photo, shell by working context (pengajar, pimpinan, pendataan, learner). |
| `/lapor` | the error reference code (6 characters) when it came from a failure | `lapor.{eyebrow,judul,arti,murid,halaman,rujukan,lakukan,harapan,terjadi,hentikan,privasi,kirim}`, `galat.rujukan`, `tombol.mengirim`, screenshot `lapor.tangkapan{,.arti,.naik,.siap,.besar,.gagal}`, `bentuk.opsional` | from a page (history-back) / from none · staff form · non-staff: told to tell the teacher, no form · refused by a code / REPORT_FAILED with reference · screenshot uploading, ready, too big, failed | every signed-in role; form for STAFF only. L-31 sentence is `lapor.harapan` / PR-12, PR-15 (walk plan above). |
| `/lapor/saya` | each report's date (in the school's zone) | `lapor.{eyebrow,saya.judul,saya.arti,saya.kosong,diterima,langkah,hentikan.singkat}`, status words (kunciStatusLaporan), page names (kataHalaman) | just sent (`?hasil=diterima`) · empty · list, newest first, with next step when written | the reporter only |
| `/pemeliharaan` | times: since, estimated end, work collected by; class names | `pemeliharaan.{judul,sejak,kira,kira_belum,pesan,terkumpul,aman,langkah}`, `.darurat.{judul,judul_kelas,arti,arti_kelas,kelas_lain,aman,asesmen,langkah}`, `.menjelang.{judul,arti}`, `.tempat.{berlangsung,kelas,sekolah,arti}`, `.pita.{berlangsung,berjalan,menguasai,pukul,selesai_kira}`, `.kembali.{judul,arti,ditahan,tautan}`, `sesi.keluar`, `auth.foot` | signed out → /masuk · EMERGENCY (all / named classes, «other classes» note) · PLANNED stopped (estimate or none, message, collected) · before the window, a refused start (`?mulai=ditolak`) · PLANNED running, one place (class / school) · PLANNED running · over (with «a held sitting» line) | everyone signed in; ALL words are read in the LEARNER persona, staff included. |
| `/evaluasi` | none | NO keys: the page is Indonesian only (`MASIH_ADA`, owner S4) | refused (not an evaluator) · persona list · persona session (banner) · «left the demonstration» · error | evaluator, outside production only |

## B. S4's handlers (authorisation only; each caller's walk exercises the call)

| Handler | Answers read in source |
|---|---|
| `POST /api/akun/foto` | 200 · 400 bad path · 401 signed out · 403 refused · 404 no file · 500 |
| `GET /api/akun/kartu` | 200 card · 403 with a code |
| `GET /api/assets/read-url` | 200 · 400 · 401 · 403 · 404 |
| `POST /api/assets/upload-url` | 200 · 400 · 401 · 403 · 409 other place · 500 |
| `/api/dev/[[...tool]]` | 404 unless `NODE_ENV=development` (there, GET `ping` only) |
| `POST /api/evaluation/assume` | signed out → /masuk; not an evaluator or refused → back to the hub |
| `POST /api/sesi/keluar-semua` | 200 |

## C. Carried into S4 (not S4's own routes)

| Item | Where | State / audience | Source |
|---|---|---|---|
| Held Pemetaan Awal: chapter page offers «Lanjutkan» | `/belajar/[tugas]` | held sitting, learner | walked (result below) |
| S4-K1: «Gurumu…» above «…guru Anda» (`siklus.kartu.ditahan` has an SD form, `tolak.arti` has none) | `/belajar/[tugas]/{pemetaan,penguasaan}`, `/belajar/asesmen/[penugasan]`; a row on `tolak.arti` changes every SD refusal page | primary-school learner | Daisy, `lane-daisy-k1-prep` S4-KATA-CATATAN; walked |
| Language exemption | `/evaluasi` (above). The other entry, the lesson page's `pelajaran.visual.pecahan`, is the lesson page's | every reader | `selftest/arc-lokal.test.ts` MASIH_ADA |
| Old «Siswa» words on a professional-learning class: «Lihat murid yang belum mengumpulkan», `mengajar.kelas.intro` | `/mengajar/[kelas]`, `/langkah` | PD facilitator | walked at S3a |
| Refused Siapkan row: title, origin, date and reason overlap at 1280 | `/mengajar/[kelas]/siapkan` | teacher | walked at S3a |
| Result heading tight under the two pass conditions | `/belajar/[tugas]/hasil` | certifying result | walked at S3b |
| Blocks 02 to 05 «S4 sweeps what remains (Konfigurasi, Studio)» (plan of record, D1 decision) | which pages: Bob / Pete to say; see the count below | | |

Old section pattern still in source (`className="pin-sec"`, not proof each is a section to convert): aktivasi/orang, akun (page and four components), konfigurasi/{sertifikat,staf}, mengajar/[kelas]/{bukti,soal,ulang}, pendataan/[pekerjaan], five pimpinan pages, and components under aktivasi, keamanan, kesempatan, mengajar, menunggu, pendataan, umpanbalik, siklus. Old row links (`<Link className="pin-row">`): studio/page, studio/tinjau.

## D. Not done here
- The leader-surface check at the start of S4 (working agreement, 19 Dec): not run; it belongs to the start of the unit.
- A held Uji Penguasaan; a refused «Mulai» press (waiting for Bob's candidate sha).
