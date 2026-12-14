# AR-G: the single words record (Daisy, 14 Dec 2026)

**Status:** preparation. Documents only; nothing is built or merged from it. It becomes binding when the owner has seen the F/G/H plan and E7b is merged.
**What it is:** the word list decided ONCE, before W1, for G3a (roles and people), G3b (test, verdict and certificate words), G3c (the rest) and G4 (the verdict words). The sources are TINJAUAN-AR79-PLAN §2 (the binding list), `kata-terlarang.json` v3.3, `KEPUTUSAN-KAMU-SD.md` and the carry list. Where this page and a source differ, **the source wins and I correct this page**. A word not named here keeps what the lookup has.
**Read against:** `main` `407c5eed3e13`, `src/lib/hle.ts` (4,336 two-language rows). Every count below was taken from that file on 14 Dec; a count is a starting list, not a promise: the unit that touches a page re-counts on its own frozen sha.

## 0 · How the units use this record (the hand-off to W1)

1. **Per unit, before its code:** I write `alat/<unit>-harapan.json` from this record: the exact ID and EN of every key that unit changes, taken from the row decisions below. The first `periksa-kata.py` run is red on purpose (BELUM/BEDA); green means every key SAMA on the frozen sha. Same as every E unit.
2. **A rename lands in the unit that already changes its page** (Sharon's page-bounded rule, 7 Dec): each page changes once. The *page group* column says which unit that is. Where two units touch one page, the earlier one carries the key and the later one only re-checks it.
3. **The guard stays.** Every words check of mine includes the `INTERNAL_WORDS` guard (a key outside the staff prefixes `studio.`, `config.`, `pimpinan.`, `pendataan.`, `audit.`, `menunggu.` must never show «Menunggu», «Wrong», «Failed», «Salah», «Incorrect», «Penalty», FROZEN and the rest).
4. **Staff-only pages follow the same words.** A staff prefix exempts a key from the `INTERNAL_WORDS` guard only. It never exempts it from the concept list below.
5. **No new CI rule is written from this record.** The seven AR-G rules already in `kata-terlarang.json` become *enforced* as each unit lands (their `berlaku_sejak` says AR-G). Rules for the rows marked «reading check» cannot be machine-decided and stay with me.
6. **The unit's walk asks one question of every changed key:** is the word on screen the word in this record, in ID and EN at 1280, 390 and 320. I judge that from Z-UX's captures of the exact sha, as before.

## 1 · G3a: roles and people

| Concept | ID | EN | Never in the UI | Decision |
|---|---|---|---|---|
| The person learning | **murid** | **student** | «peserta» for a student; «siswa»; EN «learner» | Settled (L-21). 11 EN keys still say «learner» (§5). |
| A teacher | **guru** | **teacher** | «pengajar», «pendidik»; EN «educator» | Settled (L-24). 2 ID keys say «pendidik», 11 EN keys say «educator» (§5). |
| Anyone who works at the school (staff) | **staf** | **staff** / **staff member** | «pegawai», «karyawan» | Used where the sense is wider than teachers (e.g. config.peserta.arti already says «guru atau staf» / «teacher or staff member»). |
| A person enrolled in professional learning | **peserta** | **participant** | for a student | **Decided now:** «peserta» is a different concept from the student. It names a teacher or staff member enrolled in a professional-learning Kelas (`pengembangan.*`, `config.peserta.*`, `config.struktur.peserta.*`, `mengajar.peserta.*`, `mengajar.fakta.peserta`). It stays. A count of *students* on a leaders' page or in a minimum-count line is «murid». |
| Head of department | **Kepala departemen** | **head of department** (**Head of department** as a title) | — | Settled by E7/E7b. The role is capitalised in ID wherever it names the role (a list of who may do something, a refusal page); a sentence about «a head» keeps the title form too. |
| Dean | **Dekan** | **dean** (**Dean** as a title) | — | Settled. |
| School admin, the **role** | **Admin sekolah** | **school admin** (**School admin** as a title) | EN «school administrator» | **Decided now (carry item 13).** ID, capital «A» when the sentence names the role itself: who may do something, who is appointed, who decides («Halaman ini untuk Admin sekolah.», «Jadikan Admin sekolah», «Admin sekolah yang memutuskan»). EN follows the same line with «School admin». |
| School admin, the **person you ask** | **admin sekolah** (lower case) | **your school admin** / **the school admin** | EN «school administrator» | ID lower case where it points a reader to a person to ask («hubungi admin sekolah Anda»). Today ID uses 37 capital and 20 lower-case forms for both senses; each unit that touches a page puts the key in the right form. EN has 32 keys with «school administrator» against 17 with «school admin»: all become **school admin**. |
| Homeroom teacher | **wali kelas** | **homeroom teacher** | EN «class teacher» (1 key: `akun.tinggal.galat.account_learner_via_school`) | Settled (L-25). |
| School / teacher / student, in EN | school · teacher · student | | EN «institution», «educator», «learner» | Settled (L-21, L-24). 4 EN «institution» keys (§5). |
| The page that leaders open | **Pimpinan** | as shipped (not changed here) | — | Unchanged. It is the name of the page; the roles are Kepala departemen and Dekan. |

## 2 · G3b: test, verdict and certificate words

| Concept | ID | EN | Never in the UI |
|---|---|---|---|
| Assessment kinds | Pemetaan Awal · Uji Penguasaan · Uji Cepat · Latihan · Asesmen Mandiri · Tes · Ujian · Tes di Kertas · **Peragaan publik** | Initial Mapping · Mastery Check · Quick Assessment · Practice · Self-Assessment · Test · Exam · Paper Test · Public Demonstration | «Demonstrasi»; EN «Assessment» standing alone for «Tes» |
| One counted go | **kesempatan** («Kesempatan ke-2», «Batas kesempatan») | **attempt** («Attempt 2», «Attempt limit») | «percobaan» |
| The act of working one go | **pengerjaan** | **sitting** | ID «sesi» for a sitting; EN «session» for a sitting (a session is a sign-in) |
| The unit a class is given, with a pass mark | **bab** | **chapter** | «materi» for it |
| A part of a chapter | **pelajaran** | **lesson** | — |
| What a report row measures, finest level | **tujuan pembelajaran** | **learning objective** | «topik», «bagian», «bidang kompetensi» |
| A group of objectives | **ranah** | **domain** | «bidang», «bidang kompetensi», EN «competency domain» |
| The authoring artefact in Studio | **Paket Pembelajaran** | **learning package** | — |
| Printed on the certificate | **Materi Pembelajaran** (certificate and public check only) | **learning material** | — |
| A report row for each release, same chapter title (carry item 1) | **{judul bab} · terbitan {n}** (n counted from the oldest release of that class) | **{chapter title} · release {n}** | confirm on the screen when the class-report page group is built |

**A learner's certificate fact:** counts, never a percentage («{b} dari {t} soal» / «{b} of {t} questions»); the CI rule `persen-sertifikasi-murid` stays.

**The target column in the key-correction impact table (Studio, staff only):** `studio.kunci.dampak.tercapai` / `.belum` say «tercapai» / «belum tercapai» («met» / «not met»). The column says *target*, not pass, because the table covers certifying and non-certifying tests alike. **Decided:** ID «mencapai target» / «belum mencapai target»; EN «reached the target» / «not yet at the target» (the non-certifying pair, §3). «tercapai» alone is retired as a verdict.

### 2.1 The «topik» family (the largest G3b item; 26 keys)

TINJAUAN L-17 retires «topik» as the name of what a report row measures. Twenty-three ID keys and 24 EN keys on the class report, the school report and the grid still say «topik»/«topic», and two say «bidang kompetensi» / «competency domain». These are shipped words from AR-D3 that the owner's list replaces. **Decided:** the replacement is the glossary word, key by key, grammar kept. Page group: **the class report, school report and the grid** (one unit, so these pages change once).

| Key | ID | EN |
|---|---|---|
| `metrik.topik.label` | Penguasaan per tujuan pembelajaran | Mastery by learning objective |
| `metrik.topik.arti` | Rata-rata penguasaan kelas pada tiap tujuan pembelajaran. | The class's average mastery on each learning objective. |
| `laporan.komposisi.topik_di_bawah` | {n} dari {m} tujuan pembelajaran masih di bawah target: {daftar}. | {n} of {m} learning objectives are still below target: {daftar}. |
| `laporan.komposisi.topik_semua` | Semua tujuan pembelajaran sudah mencapai target {target}. | Every learning objective has reached the {target} target. |
| `laporan.komposisi.topik_di_bawah_banyak` | {n} dari {m} tujuan pembelajaran masih di bawah target. Yang paling rendah: {nama} ({p}). Semua tujuan pembelajaran ada di daftar di bawah. | {n} of {m} learning objectives are still below target. The lowest: {nama} ({p}). Every learning objective is in the list below. |
| `laporan.komposisi.topik_di_bawah_sebagian` | {n} dari {m} tujuan pembelajaran yang punya angka masih di bawah target: {daftar}. | {n} of the {m} learning objectives with a figure are still below target: {daftar}. |
| `laporan.komposisi.topik_di_bawah_banyak_sebagian` | {n} dari {m} tujuan pembelajaran yang punya angka masih di bawah target. Yang paling rendah: {nama} ({p}). Semua tujuan pembelajaran ada di daftar di bawah. | {n} of the {m} learning objectives with a figure are still below target. The lowest: {nama} ({p}). Every learning objective is in the list below. |
| `laporan.komposisi.topik_semua_sebagian` | Ke-{m} tujuan pembelajaran yang punya angka sudah mencapai target {target}. | All {m} learning objectives with a figure have reached the {target} target. |
| `laporan.komposisi.topik_tertahan.satu` | 1 tujuan pembelajaran lainnya belum dapat ditampilkan, jadi belum diketahui apakah sudah mencapai target. | 1 more learning objective cannot be shown yet, so whether it has reached the target is not known. |
| `laporan.komposisi.topik_tertahan.banyak` | {k} tujuan pembelajaran lainnya belum dapat ditampilkan, jadi belum diketahui apakah sudah mencapai target. | {k} more learning objectives cannot be shown yet, so whether they have reached the target is not known. |
| `laporan.komposisi.topik_tertahan_semua` | Sudah ada hasil untuk {k} tujuan pembelajaran, tetapi belum ada yang dapat ditampilkan. | There are results for {k} learning objectives, but none can be shown yet. |
| `laporan.komposisi.kolom_topik` | Tujuan pembelajaran | Learning objective |
| `laporan.kisi.pola_banyak` | {n} tujuan pembelajaran di bawah target di lebih dari separuh kelas yang punya angka dan target. Semua tujuan pembelajaran ada di tabel di bawah. | {n} learning objectives are below target in more than half the classes with a figure and a target. Every learning objective is in the table below. |
| `laporan.kisi.tanpa_pola` | Tidak ada tujuan pembelajaran yang di bawah target di lebih dari separuh kelas yang punya angka dan target. | No learning objective is below target in more than half the classes with a figure and a target. |
| `laporan.kisi.arti`, `.arti_tanpa_target`, `.arti_sebagian` | the same sentences, with «Penguasaan per topik» replaced by «Penguasaan per tujuan pembelajaran» | the same sentences, with «Mastery by topic» replaced by «Mastery by learning objective» |
| `laporan.sekolah.semua_cukup` | Semua ranah berada di 60% ke atas. | Every domain is at 60% or above. |
| `laporan.sekolah.semua_cukup_sebagian` | Semua ranah yang punya angka berada di 60% ke atas. | Every domain with a figure is at 60% or above. |
| `kisi.tes.banyak_alasan` | Sel «Lebih dari satu tes» tidak menampilkan angka: kelas itu mengerjakan lebih dari satu tes pada tujuan pembelajaran ini, dan angkanya tidak digabung. | A cell marked «More than one test» shows no figure: that class sat more than one test on this learning objective, and the figures are not combined. |
| `kisi.topik.belum_ditentukan` | Tujuan pembelajaran belum dapat ditentukan | Learning objective cannot be determined yet |
| `kisi.topik.belum_ditentukan_dasar` | Hasil ini tidak digabung dengan tujuan pembelajaran lain. | These results are not combined with any other learning objective. |
| `laporan.bab.beberapa_tes` | Lebih dari satu tes. Tujuan pembelajaran ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung. | More than one test. This learning objective was tested with more than one test, so the figures are not combined. |
| `tindakan.ulangi` | Ulangi tujuan pembelajaran ini bersama-sama sebelum lanjut. | Go over this learning objective together before moving on. |
| `tindakan.lanjut` | Tidak perlu diulang — lanjutkan ke tujuan pembelajaran berikutnya. | No need to reteach — move on to the next learning objective. |
| `tindakan.lihat_topik` | **to confirm on the screen:** «Tujuan pembelajaran mana yang paling menurunkan angka ini: lihat Penguasaan per tujuan pembelajaran di bawah.» The key points at a heading its own text must match: today it says «Penguasaan per bagian» (EN «mastery by part»), and «bagian» collides with the school's Bagian. | **to confirm:** «To see which learning objectives pull this figure down, see Mastery by learning objective below.» |

**Risk, said once:** «tujuan pembelajaran» is longer than «topik». The unit's walk at 320 checks the grid's column heading and the chapter rows for clipping or sideways scroll (carry item 10 already names narrow wrap there). If a heading will not fit, the fix is layout, not a second word.

## 3 · G4: the verdict words (one word for one verdict, on every surface)

| The assessment | Verdict | ID | EN |
|---|---|---|---|
| Certifying Uji Penguasaan (`bersertifikasi`) | met | **Lulus** | **Passed** |
| | not met | **Belum lulus** | **Not passed yet** |
| | can't be decided | **Belum dapat ditentukan** | **Can't be decided yet** |
| Not certifying | met | **Mencapai target** | **Reached the target** |
| | not met | **Belum mencapai target** | **Not yet at the target** |
| Excluded (integrity review, or the teacher's end) | — | **Tidak dapat dihitung** / «tidak dihitung» | **Can't be counted** / «not counted» |
| No official result (a non-official channel) | — | **Tidak ada hasil resmi untuk kesempatan ini.** | **There is no official result for this attempt.** |

Rules that stay as they are (CI-enforced from AR-C): the three outcomes never share one text; «Belum lulus» is a known outcome and never hedges; an undecidable outcome is never told as a failure; an excluded sitting carries no verdict word; a sitting with no official result is neutral. «tercapai» alone as a verdict is retired in the verdict keys; other senses of «tercapai» (an objective not yet «tercapai», an AI limit already reached) are not verdicts and stay. Staff rows put the word first and the figure after it («Lulus · 83% (target 60%)»); the learner's chapter card reads «Selesai · Lulus» / «Selesai · Belum lulus» or the non-certifying pair. **«Belum cukup bukti» / «belum cukup»** (concept notes 02 and 03) is not a verdict: a figure says «Belum dapat disimpulkan», a class may keep «Belum cukup data untuk menampilkan angka ini» (carry item 12).

**One G4 key to correct (carry item 9):** `config.koreksi_kunci.pemberitahuan` already uses the neutral clause («Penilaian soal di {paket} diperbaiki…»), so the shipped line no longer says «satu soal»; the carry item is closed on `main` for this key. Re-check `studio.kunci.*` for the retired «satu soal» when G4 is built.

## 4 · G3c: the rest

| Concept | ID | EN | Never in the UI | Page group |
|---|---|---|---|---|
| School structure | Bagian · Tingkat · Kelas | Section · Grade · Class | «bagian» for anything else (an objective, a lesson) | wherever it appears; no standalone unit |
| The school year | **tahun ajaran**, written «2026/2027» | **school year**, written «2026/2027» | «academic year», «2026/27» | `config.*` (S2a) and the rollover errors |
| The class card | **kartu kelas** | **class card** | EN «classroom card» (none left on main) | — |
| The personal card | **Kartu PINTAR** (capital K) | **PINTAR card** | «kartu PINTAR» | 2 keys (§5) |
| Email | **email** | email | «surel» | 1 key (§5) |
| A count of students on leaders' pages | **murid** | **students** | «Peserta» | 3 keys (§5) |
| The register for an SD learner's own screens | **kamu** | unchanged in EN | «Anda» on those screens | G5 (see §6) |

**«Sesi» for a sitting (ID).** `studio.kunci.dampak` says «Soal ini ada di {n} sesi yang sudah selesai», `.terbuka` and `.konfirmasi.tanya` say «{n} sesi». A sitting is **pengerjaan**; a session is a sign-in. Replace with «{n} pengerjaan» (G3c, Studio key-correction page).

**EN number agreement at n = 1 (carry item 14).** These EN lines read «1 sittings», «1 results», «1 schools» when n is 1; the ID side is fine. **Decided: split the count keys, as the report keys already do (`.satu` / `.banyak`),** not reword away the count:

| Key | `.satu` ID | `.satu` EN | `.banyak` EN (today's, with «sitting» in the right form) |
|---|---|---|---|
| `studio.kunci.dampak` | Soal ini ada di 1 pengerjaan yang sudah selesai, di {k} sekolah. | This question is in 1 finished sitting, at {k} schools. (and «at 1 school» when {k} is 1: the `{k}` too has a `.satu`) | This question is in {n} finished sittings, at {k} schools. |
| `studio.kunci.dampak.terbuka` | 1 pengerjaan yang belum selesai dihitung dengan kunci yang benar saat selesai. | 1 sitting not yet finished is scored with the correct key when it finishes. | {n} sittings not yet finished are scored with the correct key when they finish. |
| `studio.kunci.konfirmasi.tanya` | Hasil 1 pengerjaan dihitung ulang. Hasil asli tetap tersimpan. | The result of 1 sitting is recalculated. The original result is kept. | The results of {n} sittings are recalculated. The original results are kept. |
| `studio.kunci.selesai` | Selesai. 1 hasil dihitung ulang pada {waktu}. Hasil asli dan jawaban murid tetap tersimpan. | Done. 1 result recalculated at {waktu}. The original result and the students' answers are kept. | Done. {n} results recalculated at {waktu}. The original results and the students' answers are kept. |
| `config.koreksi_kunci.pemberitahuan` | **to word at the unit:** the line carries three counts ({a} results, {c} certificates); each with its own `.satu` form, written when G3c opens. | | |

The unit that builds these adds the `HleEvent` entries for `.satu`; the page picks the form by the count (the same mechanism the report keys use). `studio.kunci.dampak.bila` is a list of four counts after a colon («{a} results change · …»); it reads correctly at 1 only as a noun-less list, so it keeps its form and is checked on the screen.

## 5 · What is on `main` today (29 keys from the seven AR-G rules, plus the families above)

Same table as `ARG-KATA-PERSIAPAN.md` (2 Dec), re-counted on `main` `407c5eed`: **29 hits, unchanged**. The replacements there stand. In short: `kartu PINTAR` → `Kartu PINTAR` (`lupa.pin.lede`, `idpage.lede`) · `Peserta` → `Murid` / `Students` on leaders' pages (`metrik.peserta.label`, `metrik.peserta_institusi.label`, `laporan.komposisi.tertahan_judul`) · `percobaan` → `kesempatan` (`studio.definisi.unit.percobaan`, `studio.definisi.f.percobaan`) · EN `learner` → `student` (11 keys) · `surel` → `email` (`orang.email.ok.aktif`) · EN `academic year` → `school year` (9 keys) · `Demonstrasi` → `Peragaan publik` (`mengajar.instrumen.PUBLIC_DEMO`).

### 5.1 The 29 keys, with their replacement text (W1 turns the AR-G rules on with exactly these)

Each text is today's, with only the retired word changed; the sentence is otherwise the same. «unchanged» means that language has no hit. I re-ran the seven AR-G rules on the new texts: **0 hits**. Two ENs differ from a plain word swap and are decided here: `laporan.komposisi.tertahan_judul` EN «Participants» → **Students** (the ID «Peserta» → «Murid» is the same count of students on a leaders' page), and `mengajar.instrumen.PUBLIC_DEMO` EN «Demonstration» → **Public Demonstration** (the glossary's EN). None of the 29 is an official-record key (a certificate, a letter, an email body): `orang.email.ok.aktif` is an on-screen confirmation line, not the email sent. The «kamu» guard therefore has nothing to do in W1. `config.kesehatan.cek.learner_rpcs_guarded_ok` is not among the 29 (the rule's `izin` allows it).

| Key | ID | EN |
|---|---|---|
| `lupa.pin.lede` | «Ketik PINTAR ID yang ada di Kartu PINTAR Anda dan PIN pribadi Anda. Setelah itu Anda membuat password baru.» | unchanged |
| `idpage.lede` | «Ini PINTAR ID dari sebuah Kartu PINTAR. PINTAR ID bukan kunci: untuk masuk, pemiliknya memakai email atau nama pengguna dan password.» | unchanged |
| `metrik.peserta.label` | «Murid» | unchanged |
| `metrik.peserta_institusi.label` | «Murid» | unchanged |
| `laporan.komposisi.tertahan_judul` | «Murid» | «Students» |
| `studio.definisi.unit.percobaan` | «kesempatan paling banyak» | unchanged |
| `studio.definisi.f.percobaan` | «Batas kesempatan» | unchanged |
| `pengerjaan.galat.sitting_not_allowed` | unchanged | «You cannot manage students' sittings in this class.» |
| `pengerjaan.galat.sitting_learner_suspended` | unchanged | «This sitting can be resumed or ended only after the student's account is active again.» |
| `pengerjaan.galat.attempt_sitting_open` | unchanged | «This student still has an open sitting. End or resume it before requesting another attempt.» |
| `pengerjaan.galat.attempt_not_needed` | unchanged | «This student can still start this assessment.» |
| `pengerjaan.galat.attempt_request_open` | unchanged | «A request for this student and assessment is already waiting for a decision.» |
| `atur.izinkan.tidak_ada` | unchanged | «This student is no longer working on this assessment. Nothing was allowed.» |
| `studio.soal.galat.release_state_not_visible` | unchanged | «This material's state is read only by its class's teachers and students.» |
| `studio.catatan.petunjuk` | unchanged | «What does this option show about how students think? Do not name any student or include any student's data. Students never see this note, and it changes no question or score. Up to 1000 characters.» |
| `masuk.dibuka_kembali_baru` | unchanged | «An account that was just reopened uses a new password or PIN. Staff: make a new password with «Forgot your password?». Students: ask your school for a new PIN.» |
| `galat.ai_data_pribadi` | unchanged | «This source seems to contain a student's name or data, so it was not sent. Remove student data from the source, then try again.» |
| `studio.ai.teks_petunjuk` | unchanged | «Do not paste any student's name or data. Up to {n} characters.» |
| `orang.email.ok.aktif` | «Email dikoreksi. Orangnya masuk dengan alamat baru; PINTAR mengirim email keamanan ke alamat lama dan alamat baru.» | unchanged |
| `config.pindah.arti` | unchanged | «Move a student to another Kelas in this school, in the same school year, or place a student recorded in a Tingkat into one of its classes. They stay the same student. What they have already done stays recorded with the class where they did it, and their old class no longer counts them as a current student.» |
| `config.pindah.tanpa_tujuan` | unchanged | «There is no other Kelas in this school year. Create the destination Kelas under School structure first.» |
| `config.label.period_from` | unchanged | «From school year» |
| `config.label.period_to` | unchanged | «To school year» |
| `config.struktur.galat.tahun_di_luar` | unchanged | «Use the current school year, the one before or the one after.» |
| `galat.rollover_input_incomplete` | unchanged | «Choose the school years to move from and to, then a destination class for at least one class.» |
| `galat.move_other_year` | unchanged | «The destination class is in another school year. Students move into the next school year through the school-year rollover.» |
| `galat.rollover_done` | unchanged | «Class memberships moved to the new school year:» |
| `mengajar.sedia.kode.assign_class_invalid` | unchanged | «This class is inactive or has no school year.» |
| `mengajar.instrumen.PUBLIC_DEMO` | «Peragaan publik» | «Public Demonstration» |


**Found on re-reading `main` (not in the 2 Dec table), each with its decision:**

| Key group | Today | Decision |
|---|---|---|
| EN «educator» (11 keys: `pimpinan.rantai.pembelajaran.langkah`, `galat.pd_place_not_for_educators`, `tur.nama.pengajar`, `umpanbalik.pimpinan.sub`, `umpanbalik.kelas.sub`, `umpanbalik.buka.sub`, `.kosong`, `.sudah_ada`, `.bukan_pengajar`, `galat.ai_belum_diterima`, `.ai_belum_diterima_satu`) | «educator(s)» | **teacher(s)**, e.g. «Tour for teachers»; where the sense is wider than teachers, **staff**. ID is already «guru» in these keys except the two below. |
| ID «pendidik» (`galat.ai_belum_diterima`, `.ai_belum_diterima_satu`) | «oleh pendidik» | «oleh guru» |
| EN «institution» (4 keys: `pimpinan.batas`, `pimpinan.hasil.diteruskan`, `laporan.templat.institusi`, `galat.template_input_incomplete`) | «institution» | **school** («an institution-level reading» → «a school-level reading»; «Escalated to the institution» → «Escalated to the school»; «Institution» → «School»; «Choose the institution» → «Choose the school»). The ID side («Sekolah», «Diteruskan ke pihak sekolah») is already right. |
| ID «peserta» for students (`ketiadaan.dilindungi.bab.peserta`, `.bab_pasangan.peserta`, `.kelas.peserta`, `ketiadaan.jumlah.peserta`) | «{have} peserta», EN «participants» | These count **students** taking a Mastery Check: ID **murid**, EN **students** («Sudah {have} murid mengerjakan Uji Penguasaan…», «{have} students have taken the Mastery Check…»). |
| ID «peserta» in professional learning (≈15 keys under `pengembangan.*`, `config.peserta.*`, `config.struktur.peserta.*`, `config.section.peserta`, `mengajar.peserta.judul`, `mengajar.fakta.peserta`) | «Peserta», EN «participants» | **Stays.** A different concept (§1). The rule `peserta-di-halaman-pimpinan` is scoped to `metrik.`, `laporan.`, `pimpinan.`, `dekan.` and does not catch these. |
| `config.kesehatan.cek.learner_rpcs_guarded_ok` | «peserta didik», EN «learner» | A staff health check naming an internal function. Allowed by the rule's own `izin`; it keeps its wording. |
| «materi» (99 ID keys) | mixed | **Reading check, not a rule:** generic study «materi» is fine. Where «materi» names the chapter with a pass mark, it becomes **bab**. The G3b/G3c unit that changes a page reads that page's keys and lists the ones it changes in its harapan file. |
| EN «Assessment» (146 keys) | mixed | **Reading check:** «Assessment» is correct for the general class of thing and for Quick Assessment / Self-Assessment; it must not stand for «Tes» alone. The unit reads the keys on its pages. |
| «kartu kelas» / «Kartu kelas» (25 ID keys) | lower and upper case | **kartu kelas** in running text; **Kartu kelas** only at the start of a sentence or as a title. Nothing to rename. |

## 6 · Held back from this record, on purpose

- **The «kamu» SD set (G5).** It needs its own record: the pages it touches (decided by the learner's Tingkat), the learner-side strings, and the guard that stops «kamu» reaching an adult page. **Words first, before G5, not before W1.**
- **The «Siap» / f4 card words (carry item 8, button 9),** and **L-97 / L-98 / L-138** (the «—» and «tidak ditampilkan» marks, the «rata-rata dari 10 murid» line). Each is already worded in TINJAUAN §2; they join their unit's harapan file.
- **The G6 words** (the Sertifikat-tab candidate B with O-3's naming; R-3's empty sections; L-31 is settled: no time promise until a measured fact supports one). Words first, before G6.
- **The held-row duplicate line and the 8-row cap note (H4).** Words first, before H4.
- **Carry items 16 (transfer-form reason line) and 17 (the typed `/studio/pratinjau` address).** Their own units; item 17 uses the refusal page's existing line, no new key.

## 7 · What I need decided by someone else

Nothing blocks W1. Two things are worth Sharon's eye when she reads the record, because they change a shipped, accepted page:
1. **The «topik» family (§2.1)** replaces words that AR-D3 shipped and passed. It is in the owner's list (L-17) and in AR-G's approved scope, so it is not a scope change, but it is the largest visible change in G.
2. **«peserta» stays for professional learning (§1)** while it goes for students. If the owner prefers one word for both, the professional-learning rows would take «peserta pengembangan» in every key; I recommend not, because the two groups are different people and a leaders' page must never mix them.

## 8 · Answers to W1-DESIGN §6 (read at `ar79/fgh-prep` `2015dc42`)

1. **A replacement for each of the 29 keys:** §5.1 above, ID and EN; none needs an `izin` exception.
2. **EN for «learner» and «academic year» in the staff error and hint lines:** the sentences are in §5.1 (student; school year). The glossary decides the word, and the table gives the whole sentence.
3. **«Peserta», «percobaan», «Demonstrasi», «surel»:** replacements in §5.1 (Murid; kesempatan; Peragaan publik, EN Public Demonstration; email). None is an official-record key.
4. **Does any sentence of a converted page change in W1?** The default is **none**: W1 changes the 29 keys of §5.1 and nothing else. Every other word in this record (§1 to §4, the «topik» family, the singular forms) belongs to its own G3/G4 unit and is walked there. A word changed in passing during W1 is a separate line, named before the unit.
5. **The allowed non-words list for the lookup check (§3.2):** the dash and separators `—` `–` `·` `/` `|` `…` `+` `×`; the percent sign `%`; the fixed labels **ID** and **EN** (the language switch, which is deliberately not translated) and the brand **PINTAR**; file-type tags **PDF**, **CSV**, **QR**; and a bare number. Anything with a letter outside this list comes from the lookup. A letter-bearing string that is a person's own text (a name, a school's title) is data, not a literal, and does not occur in JSX text.

**Rule count:** `kata-terlarang.json` v3.3 has **seven** rules whose `berlaku_sejak` is AR-G: `kartu-pintar-huruf-kecil`, `peserta-di-halaman-pimpinan`, `percobaan-untuk-kesempatan`, `learner-en`, `surel`, `academic-year`, `demonstrasi`. Second Eye's seven is right. My «six» in my 14 Dec message to Bob and in an earlier draft of §0 was a miscount; the 2 Dec table already has seven rows. The 29 hits are the same.
