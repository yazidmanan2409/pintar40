# K1 change-impact table: every reader of the 58 SD rows' current text (Daisy, 15 Dec 2026)

**Read-only. Read against `main` `f0831aa1f1357e71b73bee8d120f378d4a96bf9a`** (`src/`, `selftest/`, `audit/` including `perjalanan/` and `staging/`, `scripts/`), K1-r5, the 59 rows of `alat/ark1-harapan.json` (`845010fe`) **less one: `tur.tip.lagi`**, see finding 1. Method: a grep for the key as a literal and as a dynamic prefix, and for each key's current text (fragments of 14+ characters) outside `hle.ts`; then every line with «Anda» in `audit/` and `scripts/`, and the phrases whose neighbouring words the SD text changes; persona read from the call or the file. Not a proof of absence: a key built at run time is caught only by its prefix.

## Findings first (the five things the table turns up)

1. **`tur.tip.lagi` is not an SD row.** `src/lib/tur.ts:436` already returns `tur.tip.lagi.sd` for an SD learner («Tur bisa dibuka lagi dari sini.», no «Anda»). My earlier row was wrong and is **removed from the harapan** (now 58 rows). `tur.sd.7.isi` stays.
2. **Journey world (corrected 15 Dec on Bob's finding):** the journey's learners are expected to read «kamu». «SD Zayd Pintar Selalu» (`audit/journey.mjs:336`, institution evidence «SD») gets its tree from **S7, which passes on the Struktur sekolah screen** and builds COHORT **«Kelas 1»** with CLASS «Kelas 1A» under it (`journey.mjs:503-506`); the COHORT «Angkatan 2026» at `journey.mjs:584-585` is W1's operator SQL, which runs only when S7 did not build the tree (it logs «skipped» in every recent run). The module reads the COHORT (Second Eye: a CLASS membership reads its parent COHORT in the same institution and period), «Kelas 1» parses to 1, so Ani, Budi, Citra, Dodi and Eka read «kamu», **provided the screen-built cohort carries the class's academic period and the learner can read it** (Second Eye is checking). My first version of this finding assumed the fallback tree; that was wrong for the runs that matter.
3. **Two assertions in `audit/journey.mjs` read SD-affected text** and need an `(Anda|gurumu)` form, **now that the journey's learners are expected to read «kamu» (finding 2):** line 3969 (`diakhiri oleh guru Anda pada …`, key `hasil.diakhiri_guru`) and the comment at 2571 (`Diminta guru Anda`, `siklus.diminta.judul`; it names the text but only 2571's comment, no assertion on the text, was found in the S22b step). The other «Anda» lines Bob listed are not SD keys and **do not change**: 1358, `e1-navigasi.mjs:305`, `e7-laporan.mjs:130` («belum tersedia untuk akun Anda», the refusal page), 2237 (`sertifikat.*`, official record), 2889 (staff), 3192-3210 (`lapor.*`, shared page).
3b. **journey.mjs, swept once (Sharon's ruling, 21:20Z): exactly two assertions change, each restated to the exact SD form.** Method: for every one of the 58 keys, every 2-word and 3-word fragment that is in today's text and **not** in the SD text, searched in every line of `audit/journey.mjs` (case-insensitive), then each hit read in context; plus the earlier sweep of every «Anda» line. Result: **(i) `journey.mjs:1926`** (step S21f, Budi, the learner's home after every chapter is finished; key `siklus.habis.isi`): `/akan muncul di halaman Belajar/` fails against the SD text, which drops «akan» («Materi baru, kalau ada, muncul di halaman Belajar.»). Restated for the SD learner: `/Materi baru, kalau ada, muncul di halaman Belajar\./` (the neighbouring `/Tidak ada lagi yang menunggu/i` is `siklus.habis.judul`, not an SD key, unchanged). **(ii) `journey.mjs:3969`** (key `hasil.diakhiri_guru`): `/diakhiri oleh gurumu pada .+(WIB|WITA|WIT)\./`, the exact SD form, not an alternation. The rest of the hits were other keys or coincidence and do not change: 1842, 1860, 1862 («Kesempatan ke-2 dari 2 dapat dikerjakan.», not an SD key), 2063 and 2130 («Lembar ini bukan sertifikat.», the print sheet), 1656, 4366, 4407, 4498, 4835 («Pemetaan Awal» as a button or a label), 3695 (a teacher's text), comments (225-268, 434-438, 1848, 2571, 4261-4413, 5188-5219). **The two restated lines are the only journey assertions K1 changes; a plant for each is the learner text going back to «Anda» (3969) and back to «akan muncul» (1926).**

4. **A governed test fails on «kamu» by design.** `selftest/experience.test.ts:2455` (`UX1-S0-SAPAAN-01`, «no learner is addressed informally», ruled 16 Sep: «use Anda, not kamu») reads every stage telling through `renderAll()`. K1 contradicts that rule on purpose (my ruling 117, 30 Nov). Second Eye's candidate restates the test to skip stage-SD tellings; Sharon has it. It is the one reader that is a **yes** for every SD row.
5. **Sweeps over `renderAll()` read all 58 SD texts** (`experience.test.ts:1146, 2455, 8322, 9619, 12149, 12341`, `static.test.ts:427`, `arc-kata.test.ts:54`). I ran the regexes of the promise, lock, quiz and sapaan sweeps and the 20 banned-word rules over the 58 SD texts: **0 hits** (SAPAAN excepted, finding 4).

**Neutral-text tests are unaffected:** the many `selftest/*.test.ts` lines below call `t(key, "learner", {locale})` with no `stage`, so they read the neutral text, which K1 does not change. A test that renders a whole learner page through a fixture is unaffected unless its fixture is an SD school with a readable Tingkat; Second Eye's candidate shows which.

## The table

Columns: reader `file:line` · persona · does its text change under K1 **in the journey world** (NO today means with the world as built; the YES-if form says what flips it). «test» is a selftest that calls the key as the learner persona with no stage.


### `siklus.kartu.ditahan`
Today: «Asesmen ini ditahan. Guru Anda akan memutuskan kelanjutannya.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:288` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/_components/ItemPlayer.tsx:713` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/_components/PermukaanAsesmen.tsx:91` | learner | YES once K1 passes the stage on this page |
| `selftest/a1-layar.test.ts:501` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c4.test.ts:396` | test | NO (neutral text: no stage is passed) |
| `selftest/a1-layar.test.ts:1024` | test | NO (neutral text: no stage is passed) |
| `selftest/a1-layar.test.ts:1027` | test | NO (neutral text: no stage is passed) |
| `selftest/a1-layar.test.ts:1068` | test | NO (neutral text: no stage is passed) |
| `selftest/manifest.json:6411` | none (data) | NO (a list of keys, not a reader) |

### `siklus.kartu.mulai_lagi`
Today: «Anda dapat memulai lagi selama jadwalnya masih terbuka.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/OrientasiAsesmen.tsx:102` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c4.test.ts:265` | test | NO (neutral text: no stage is passed) |

### `siklus.kartu.tidak_dihitung`
Today: «Asesmen ini tidak dihitung dan tidak memakai kesempatan Anda. Jawaban yang sudah tersimpan tetap ada.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:289` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/_components/PermukaanAsesmen.tsx:142` | learner | YES once K1 passes the stage on this page |
| `selftest/a1-layar.test.ts:503` | test | NO (neutral text: no stage is passed) |
| `selftest/kata-terlarang.json:268` | none (data) | NO (a list of keys, not a reader) |
| `selftest/a1-layar.test.ts:497` | test | NO (neutral text: no stage is passed) |
| `selftest/a1-layar.test.ts:1063` | test | NO (neutral text: no stage is passed) |
| `selftest/a1-layar.test.ts:1132` | test | NO (neutral text: no stage is passed) |

### `siklus.di.penguasaan_sudah_lulus`
Today: «Anda sudah lulus Uji Penguasaan bab ini»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/SudahLulus.tsx:23` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-l166-kata.test.ts:74` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-l166-kata.test.ts:180` | test | NO (neutral text: no stage is passed) |

### `siklus.di.penguasaan_sudah_lulus_arti`
Today: «Uji Penguasaan yang sudah lulus tidak dikerjakan lagi. Pelajaran bab ini dan latihannya tetap terbuka untuk Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/SudahLulus.tsx:24` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-l166-kata.test.ts:75` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-l166-kata.test.ts:180` | test | NO (neutral text: no stage is passed) |

### `siklus.diminta.judul`
Today: «Diminta guru Anda»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:361` | learner | YES once K1 passes the stage on this page |
| `audit/journey.mjs:2571` | journey (learner browser) | NO (a comment) |

### `siklus.diminta.meminta`
Today: «meminta Anda membaca lagi:»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:367` | learner | YES once K1 passes the stage on this page |

### `siklus.diminta.arti`
Today: «Guru Anda meminta Anda membaca lagi:»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:367` | learner | YES once K1 passes the stage on this page |

### `siklus.milik_anda`
Today: «Pembelajaran Anda»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:409` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c3.test.ts:25` | test | NO (a comment) |

### `siklus.di.penguasaan_dikumpulkan_arti`
Today: «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/siklus.ts:333` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c3.test.ts:203` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c3.test.ts:216` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c3.test.ts:219` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c3.test.ts:399` | test | NO (neutral text: no stage is passed) |

### `siklus.di.penguasaan_berakhir_arti`
Today: «Tanyakan langkah berikutnya kepada guru Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/siklus.ts:334` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c3.test.ts:205` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c3.test.ts:217` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5b.test.ts:189` | test | NO (neutral text: no stage is passed) |

### `siklus.sekarang`
Today: «Langkah Anda sekarang»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/page.tsx:122` | learner | YES once K1 passes the stage on this page |

### `siklus.peta_anda`
Today: «Peta bacaan Anda»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/page.tsx:157` | learner | YES once K1 passes the stage on this page |

### `siklus.delta_arti`
Today: «Penguasaan Anda pada Pemetaan Awal dibandingkan dengan Uji Penguasaan. Perbandingan ini muncul hanya ketika keduanya sudah selesai.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/laporan/KomposisiMurid.tsx:148` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/hasil/page.tsx:329` | learner | YES once K1 passes the stage on this page |
| `selftest/c1w-layar.test.ts:674` | test | NO (neutral text: no stage is passed) |
| `selftest/d2r.test.ts:563` | test | NO (neutral text: no stage is passed) |

### `siklus.catatan.isi`
Today: «Selama asesmen, aktivitas sesi tertentu dapat dicatat untuk menjaga integritas proses. Catatan ini merupakan observasi dan tidak menentukan hasil Anda secara otomatis.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/OrientasiAsesmen.tsx:141` | learner | YES once K1 passes the stage on this page |
| `selftest/experience.test.ts:2979` | test | NO (neutral text: no stage is passed) |
| `selftest/experience.test.ts:2981` | test | NO (neutral text: no stage is passed) |
| `selftest/experience.test.ts:2985` | test | NO (neutral text: no stage is passed) |

### `siklus.terbuka_kini`
Today: «Yang terbuka untuk Anda sekarang.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/lanjut/page.tsx:99` | learner | YES once K1 passes the stage on this page |

### `siklus.habis.isi`
Today: «Semua yang disediakan untuk Anda sudah selesai. Materi baru, jika ada, akan muncul di halaman Belajar.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/siklus.ts:546` | learner | YES once K1 passes the stage on this page |
| `src/lib/siklus.ts:551` | learner | YES once K1 passes the stage on this page |
| `selftest/experience.test.ts:12152` | test | NO (neutral text: no stage is passed) |
| `selftest/experience.test.ts:12155` | test | NO (neutral text: no stage is passed) |
| `selftest/are1-app.test.ts:85` | test | NO (neutral text: no stage is passed) |

### `siklus.habis.belum_isi`
Today: «Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/siklus.ts:546` | learner | YES once K1 passes the stage on this page |
| `selftest/are1-app.test.ts:65` | test | NO (neutral text: no stage is passed) |
| `selftest/are1-app.test.ts:62` | test | NO (neutral text: no stage is passed) |
| `selftest/are1-app.test.ts:64` | test | NO (neutral text: no stage is passed) |
| `selftest/d2r.test.ts:118` | test | NO (neutral text: no stage is passed) |

### `siklus.habis.belum_beranda`
Today: «Hasil tiap bab tertulis di bawah. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/siklus.ts:550` | learner | YES once K1 passes the stage on this page |
| `selftest/are1-app.test.ts:64` | test | NO (neutral text: no stage is passed) |
| `selftest/are1-app.test.ts:85` | test | NO (neutral text: no stage is passed) |

### `cycle.title`
Today: «Perjalanan belajar Anda»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/SudahLulus.tsx:20` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/peta/page.tsx:62` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/pemetaan/page.tsx:47` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/pemetaan/page.tsx:62` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/hasil/page.tsx:80` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/hasil/page.tsx:158` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/penguasaan/page.tsx:49` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/penguasaan/page.tsx:77` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx:76` | learner | YES once K1 passes the stage on this page |
| `selftest/experience.test.ts:1191` | test | NO (neutral text: no stage is passed) |

### `cycle.none`
Today: «Belum ada materi yang disediakan untuk Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:424` | learner | YES once K1 passes the stage on this page |

### `belajar.tanpa_kelas`
Today: «Anda belum masuk kelas mana pun, jadi belum ada materi untuk Anda. Admin sekolah Anda dapat memasukkan Anda ke kelas.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:425` | learner | YES once K1 passes the stage on this page |

### `map.intro`
Today: «Mulailah dari kartu paling atas. Urutannya sudah disusun untuk Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/peta/page.tsx:69` | learner | YES once K1 passes the stage on this page |
| `src/lib/siklus.ts:468` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c3.test.ts:187` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c3.test.ts:330` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5.test.ts:253` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5.test.ts:275` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5.test.ts:287` | test | NO (neutral text: no stage is passed) |

### `map.kuat.arti`
Today: «Jawaban Anda di Pemetaan Awal untuk bagian ini sudah tepat. Anda boleh membacanya sekilas.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/PetaBacaan.tsx:24` | learner | NO (a comment) |
| `src/components/siklus/PetaBacaan.tsx:46` | learner | YES once K1 passes the stage on this page |
| `selftest/z-ux.test.ts:9` | test | NO (a comment) |
| `selftest/z-ux.test.ts:64` | test | NO (neutral text: no stage is passed) |
| `selftest/z-ux.test.ts:133` | test | NO (neutral text: no stage is passed) |

### `map.kunci_terkini`
Today: «Peta ini mengikuti jawaban benar yang sudah diperbaiki, jadi bisa berbeda dari hasil Pemetaan Awal Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/peta/page.tsx:75` | learner | YES once K1 passes the stage on this page |
| `selftest/c1w-layar.test.ts:291` | test | NO (neutral text: no stage is passed) |
| `selftest/d78.test.ts:381` | test | NO (neutral text: no stage is passed) |

### `pretest.intro`
Today: «Ini bukan ujian. Jawaban Anda dipakai untuk menyusun peta bacaan yang pas.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/OrientasiAsesmen.tsx:53` | learner | NO (a comment) |
| `src/components/siklus/OrientasiAsesmen.tsx:88` | learner | YES once K1 passes the stage on this page |
| `selftest/experience.test.ts:12077` | test | NO (a comment) |
| `selftest/experience.test.ts:12078` | test | NO (a comment) |
| `selftest/experience.test.ts:12085` | test | NO (neutral text: no stage is passed) |
| `selftest/experience.test.ts:12093` | test | NO (neutral text: no stage is passed) |
| `selftest/experience.test.ts:12094` | test | NO (neutral text: no stage is passed) |

### `pretest.done`
Today: «Pemetaan selesai. Peta bacaan Anda sudah siap.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/peta/page.tsx:67` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c5.test.ts:275` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5.test.ts:285` | test | NO (neutral text: no stage is passed) |

### `pengerjaan.galat.recovery_not_authorised`
Today: «Asesmen ini perlu diizinkan guru Anda untuk dilanjutkan.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/LanjutkanDiSini.tsx:109` | learner | YES once K1 passes the stage on this page |
| `src/lib/pengerjaan-kontrak.ts:47` | educator or learner (dynamic key) | YES for the learner path (LanjutkanDiSini); NO for the teacher paths (AturPengerjaan, DaftarAntrean read it as educator, which never takes a stage) |

### `pengerjaan.galat.recovery_authorisation_expired`
Today: «Izin dari guru Anda sudah lewat waktunya. Minta guru mengizinkan sekali lagi, lalu pilih Coba lagi.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/pengerjaan-kontrak.ts:47` | educator or learner (dynamic key) | YES for the learner path (LanjutkanDiSini); NO for the teacher paths (AturPengerjaan, DaftarAntrean read it as educator, which never takes a stage) |

### `pengerjaan.galat.recovery_authorisation_used`
Today: «Izin dari guru Anda sudah dipakai sekali untuk asesmen ini. Untuk melanjutkan lagi di sini, minta guru mengizinkan sekali lagi, lalu pilih Coba lagi.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/pengerjaan-kontrak.ts:47` | educator or learner (dynamic key) | YES for the learner path (LanjutkanDiSini); NO for the teacher paths (AturPengerjaan, DaftarAntrean read it as educator, which never takes a stage) |

### `pengerjaan.pulih.tanya_isi`
Today: «Anda masuk lagi, jadi asesmen ini dilanjutkan di sesi baru. Jawaban yang sudah tersimpan tetap ada.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/LanjutkanDiSini.tsx:89` | learner | YES once K1 passes the stage on this page |
| `selftest/a3-layar.test.ts:81` | test | NO (neutral text: no stage is passed) |

### `pengerjaan.pulih.sendiri`
Today: «Anda melanjutkan di sini. Jawaban yang tersimpan sebelumnya ada di sini.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/BarisLanjut.tsx:24` | learner | YES once K1 passes the stage on this page |

### `pengerjaan.pulih.guru`
Today: «Anda melanjutkan di sini. Jangan keluar dari akun sampai asesmen ini selesai: untuk melanjutkan lagi, guru perlu mengizinkan sekali lagi.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/BarisLanjut.tsx:24` | learner | YES once K1 passes the stage on this page |

### `pengerjaan.pulih.perlu_izin_isi`
Today: «Karena Anda masuk lagi atau berganti perangkat, Uji Penguasaan ini hanya dapat dilanjutkan bila guru Anda mengizinkannya. Permintaan Anda tampil di daftar kelas guru Anda. Beri tahu guru Anda juga: {judul}. Setelah guru mengizinkan, pilih Coba lagi.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/LanjutkanDiSini.tsx:110` | learner | YES once K1 passes the stage on this page |
| `selftest/z-ux.test.ts:706` | test | NO (neutral text: no stage is passed) |
| `selftest/z-ux.test.ts:707` | test | NO (neutral text: no stage is passed) |

### `pengerjaan.waktu_habis_kirim`
Today: «Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/ItemPlayer.tsx:719` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c3.test.ts:415` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c3.test.ts:416` | test | NO (neutral text: no stage is passed) |

### `pengerjaan.dilepas_henti`
Today: «Asesmen ini ditahan selama penghentian. Sisa waktu Anda: {durasi}.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/PermukaanAsesmen.tsx:225` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c4.test.ts:132` | test | NO (neutral text: no stage is passed) |

### `sync.diakhiri_guru_dinilai`
Today: «Guru Anda mengakhiri asesmen ini. Jawaban yang sudah tersimpan dinilai.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/pengerjaan-kontrak.ts:213` | learner | YES once K1 passes the stage on this page |
| `selftest/a1-layar.test.ts:496` | test | NO (neutral text: no stage is passed) |

### `sync.diakhiri_guru_tidak_dihitung`
Today: «Guru Anda mengakhiri asesmen ini. Asesmen ini tidak dihitung dan tidak memakai kesempatan Anda. Jawaban yang sudah tersimpan tetap ada.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/OrientasiAsesmen.tsx:101` | learner | YES once K1 passes the stage on this page |
| `src/lib/pengerjaan-kontrak.ts:214` | learner | YES once K1 passes the stage on this page |
| `selftest/a1-layar.test.ts:497` | test | NO (neutral text: no stage is passed) |
| `selftest/kata-terlarang.json:269` | none (data) | NO (a list of keys, not a reader) |

### `sync.waktu_ditambah`
Today: «Waktu Anda ditambah {n} menit.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/ItemPlayer.tsx:887` | learner | YES once K1 passes the stage on this page |
| `selftest/a1-layar.test.ts:499` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c4.test.ts:135` | test | NO (neutral text: no stage is passed) |

### `sync.offline`
Today: «Sedang luring. Jawaban Anda disimpan dan dikirim saat tersambung lagi.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/ItemPlayer.tsx:748` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c3.test.ts:488` | test | NO (neutral text: no stage is passed) |

### `sync.belum_terkirim`
Today: «Belum tersambung. Jawaban Anda tetap tersimpan di perangkat ini; coba lagi saat tersambung.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/ItemPlayer.tsx:420` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/_components/ItemPlayer.tsx:431` | learner | YES once K1 passes the stage on this page |

### `sync.diakhiri_sekolah`
Today: «Asesmen ini sudah ditutup dan tidak dinilai. Jawaban yang sudah tersimpan tetap ada. Bila ada pertanyaan, tanyakan kepada guru Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/_components/ItemPlayer.tsx:437` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/_components/ItemPlayer.tsx:892` | learner | YES once K1 passes the stage on this page |
| `src/lib/pengerjaan-kontrak.ts:215` | learner | YES once K1 passes the stage on this page |

### `hasil.baca_lagi_arti`
Today: «Bagian ini disarankan untuk dibaca lagi. Saran ini bukan penilaian atas penguasaan Anda pada bagian ini.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/HasilBersertifikasi.tsx:92` | learner | YES once K1 passes the stage on this page |
| `src/components/siklus/BlokSaran.tsx:52` | learner | YES once K1 passes the stage on this page |
| `selftest/d2r.test.ts:115` | test | NO (neutral text: no stage is passed) |
| `selftest/d2r.test.ts:338` | test | NO (neutral text: no stage is passed) |

### `hasil.ulang_boleh`
Today: «Uji Penguasaan ini belum dapat dikerjakan lagi. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/HasilBersertifikasi.tsx:109` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c2.test.ts:134` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c2.test.ts:150` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c2.test.ts:306` | test | NO (neutral text: no stage is passed) |
| `selftest/are1-app.test.ts:62` | test | NO (neutral text: no stage is passed) |
| `selftest/d2r.test.ts:118` | test | NO (neutral text: no stage is passed) |
| `selftest/d2r.test.ts:232` | test | NO (neutral text: no stage is passed) |

### `hasil.answer_yours`
Today: «Jawaban Anda»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/[tugas]/hasil/page.tsx:299` | learner | YES once K1 passes the stage on this page |

### `hasil.diakhiri_guru`
Today: «{instrumen} ini diakhiri oleh guru Anda pada {waktu}. Jawaban yang sudah tersimpan dinilai.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/pengerjaan-kontrak.ts:276` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c4.test.ts:170` | test | NO (neutral text: no stage is passed) |
| `src/lib/pengerjaan-kontrak.ts:266` | learner | NO (a comment) |
| `selftest/a1-layar.test.ts:496` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c4.test.ts:171` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c4.test.ts:178` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c4.test.ts:180` | test | NO (neutral text: no stage is passed) |
| `audit/journey.mjs:3969` | journey (learner browser) | YES, expected: S7 builds COHORT «Kelas 1» (15 Dec correction; W1's «Angkatan 2026» is the skipped fallback): asserts `/diakhiri oleh guru Anda pada …/` on the learner's `[data-diakhiri-guru]` line (missed by the fragment search, found by the «Anda» sweep) |

### `hasil.tidak_dihitung_arti`
Today: «Kesempatan ini tidak dihitung sebagai hasil. Tanyakan langkah berikutnya kepada guru Anda.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/HasilTanpaPutusan.tsx:14` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/lanjut/page.tsx:136` | learner | YES once K1 passes the stage on this page |
| `src/lib/siklus.ts:556` | learner | YES once K1 passes the stage on this page |
| `selftest/arc-c5b.test.ts:189` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5b.test.ts:270` | test | NO (neutral text: no stage is passed) |
| `selftest/arc-c5-app.test.ts:130` | test | NO (neutral text: no stage is passed) |

### `hasil.target.belum_gerbang`
Today: «Persentase penguasaan bab ini sudah memenuhi target, tetapi ada soal penting yang belum dijawab dengan tepat. Karena itu Uji Penguasaan ini belum lulus. Tanyakan kepada guru Anda langkah berikutnya.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/siklus/HasilBersertifikasi.tsx:74` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/[tugas]/hasil/page.tsx:229` | learner | YES once K1 passes the stage on this page |
| `selftest/z-k01-layar.test.ts:44` | test | NO (neutral text: no stage is passed) |
| `selftest/d2r.test.ts:112` | test | NO (neutral text: no stage is passed) |
| `selftest/z-k01-layar.test.ts:45` | test | NO (neutral text: no stage is passed) |

### `hasilbelajar.cakupan`
Today: «Semua bab yang sudah Anda kerjakan, sampai {waktu}. Hanya hasil Anda sendiri.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/hasil/page.tsx:49` | learner | YES once K1 passes the stage on this page |

### `hasilbelajar.kosong`
Today: «Belum ada bab yang Anda kerjakan. Mulai dari Belajar.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/hasil/page.tsx:55` | learner | YES once K1 passes the stage on this page |

### `hasilbelajar.buka_arti`
Today: «Semua bab yang sudah Anda kerjakan dalam satu halaman, dengan bagian yang perlu dipelajari lagi.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:509` | learner | YES once K1 passes the stage on this page |

### `hasilbelajar.ditarik`
Today: «Guru Anda menarik penugasan ini. Hasil Anda tetap tersimpan di sini.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/laporan/KomposisiMurid.tsx:88` | learner | YES once K1 passes the stage on this page |
| `src/components/laporan/KomposisiMurid.tsx:132` | learner | YES once K1 passes the stage on this page |

### `umpanbalik.murid.ajakan`
Today: «Kelas Anda sedang dimintai pendapat tentang pengajarannya.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:451` | learner | YES once K1 passes the stage on this page |

### `umpanbalik.murid.sudah`
Today: «Sudah Anda kirim.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/page.tsx:460` | learner | YES once K1 passes the stage on this page |
| `selftest/app.test.ts:1623` | test | NO (neutral text: no stage is passed) |

### `umpanbalik.kirim.sudah`
Today: «Jawaban Anda untuk kelas ini sudah tercatat sebelumnya.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/umpan-balik/[siklus]/page.tsx:89` | learner | YES once K1 passes the stage on this page |
| `src/lib/umpanbalik-kontrak.ts:313` | learner | YES once K1 passes the stage on this page |

### `umpanbalik.kirim.bukan_milik`
Today: «Tidak ada umpan balik yang bisa Anda isi di sini.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/app/belajar/umpan-balik/[siklus]/page.tsx:58` | learner | YES once K1 passes the stage on this page |
| `src/lib/umpanbalik-kontrak.ts:315` | learner | YES once K1 passes the stage on this page |

### `umpanbalik.selesai.arti`
Today: «Jawaban Anda bergabung dengan jawaban teman sekelas Anda menjadi satu ringkasan.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/components/umpanbalik/LembarUmpanBalik.tsx:93` | learner | YES once K1 passes the stage on this page |
| `src/app/belajar/umpan-balik/[siklus]/page.tsx:90` | learner | YES once K1 passes the stage on this page |

### `tur.sd.7.isi`
Today: «Tur ini bisa dibuka lagi dari sini. Kalau masih bingung, tanyakan kepada guru.»

| Reader | Persona | Changes under K1 in the journey world |
|---|---|---|
| `src/lib/tur.ts:104` | learner | YES once K1 passes the stage on this page |

## What I ask of the candidate

1. Every `src/` reader marked **YES once K1 passes the stage** is a page K1 must wire (the `s()` of the page passes `{ stage }`); the page list above is the wiring list. `src/lib/siklus.ts` and `src/lib/pengerjaan-kontrak.ts` only choose a key; the page that draws it passes the stage.
2. The three recovery keys (`pengerjaan.galat.recovery_*`) are reached through `kunciKodePengerjaan()` (`pengerjaan-kontrak.ts:47`), which `AturPengerjaan.tsx:64` and `DaftarAntrean.tsx:49,73` (teacher) and `LanjutkanDiSini.tsx:113` (learner) all call: the SD text must apply on the learner path only; a teacher reading the same key stays «Anda» (educator never takes a stage).
3. `audit/journey.mjs:3969`: make the pattern `/diakhiri oleh (guru Anda|gurumu) pada .+(WIB|WITA|WIT)\./` in the same change that makes the world SD-readable; leave 1358, 2237, 2889, 3192-3210 as they are.
4. `selftest/experience.test.ts:2455`: restated as in Second Eye's candidate (skip stage-SD tellings), with a plant that «Anda» on an SD row is still red (my `periksa-kata-sd.py` plus a test of rule `sd-tanpa-anda`).
