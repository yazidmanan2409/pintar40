# K1 words addendum: «kamu» for SD learners, its guard, and the «gurumu» register (Daisy, 15 Dec 2026)

**Status:** preparation, records only; no code, nothing merged. Read against `main` `5576e3e6c632e3fd23f20be4c26946196034fec6` (`src/lib/hle.ts`, 4,336 two-language rows; `src/app/**` and `src/components/**` at the same sha).
**Sources:** `KEPUTUSAN-KAMU-SD.md` (30 Nov, ruling 117; it governs where this page and it differ), `ARG-KATA.md` (the word list, §1 to §4), `TINJAUAN-AR79-PLAN.md` §2, L-158.
**One assumption to confirm:** I was not given K1's page list, so «K1's scope» below is the pages an SD learner reads on their own, taken from `src/app/belajar/**` and the shared learner components. If K1's step 0 draws the line elsewhere, the *rules* in §1 and §3 stand and only the table in §2 moves.
**Limit of the key list:** it is built from string literals in the learner pages and components. A key chosen at run time (e.g. `siklus.kartu.${state}`) is not seen by that method, so §2 also names families whole. The builder's own site list is the authority for the final key set; I check it against this page.

## 1 · The rules (from the decision, restated so K1 builds from one page)

1. **Who:** a learner whose Tingkat at the school is SD. Decided by the school's structure, never by age and never by the learner's choice.
2. **What changes:** the address and the sentence length only. Same facts, same verdict words (ARG-KATA §3), same next step. **EN is unchanged** (English has one «you»); the SD variant is an `id-SD` text only.
3. **What stays «Anda»:** every official record or communication (certificate and its print, the public check, every email, any printed document); every staff page; every page an SD learner shares with an adult (sign-in, the shared-computer lock, «Bukan akun Anda?», «Laporkan masalah»); SMP and above.
4. **One register per page.** «kamu» and «Anda» never share one learner page. Where a learner page must show a shared-page string (a refusal drawn from the shared set), that string is on the list in §2.3 and the page keeps «kamu» around it by never *mixing inside one sentence*; the walk checks the page as a whole (§4).
5. **How «kamu» is written:** «kamu» alone, or the clitic **-mu** attached to the noun it owns: *tugasmu, hasilmu, jawabanmu, kesempatanmu, peta bacaanmu*. **The teacher is «gurumu»** (§5). Never «guru kamu», never «anda» in lower case, never «Bapak/Ibu» in these lines.
6. **No childish tone:** no cheering, no exclamation marks, no emoji, no «hore», no praise word that is not a verdict word. Plain and kind, as a good class teacher speaks.
7. **Everyday words, short sentences:** one fact per sentence; a clause of more than about 20 words is split. «Sesi» for a sign-in stays; the thing the learner does is «pengerjaan» or «asesmen», not «sesi».
8. **A key with no variant falls back to the Indonesian text.** That fallback must be harmless: the page then shows «Anda» to an SD learner. §4 says how the scan makes that visible.

## 2 · The pages in scope, key by key

### 2.1 The Belajar pages an SD learner reads (current word → target word)

The 40-odd keys below carry «Anda» today and are read by a learner. The target is the `id-SD` text; EN stays as it is.

**Belajar home and the cycle cards (`siklus.*`, `cycle.*`)**

| Key | Today (ID) | Target (id-SD) |
|---|---|---|
| `siklus.kartu.ditahan` | Asesmen ini ditahan. Guru Anda akan memutuskan kelanjutannya. | Asesmen ini ditahan. Gurumu yang memutuskan kelanjutannya. |
| `siklus.kartu.mulai_lagi` | Anda dapat memulai lagi selama jadwalnya masih terbuka. | Kamu bisa mulai lagi selama jadwalnya masih terbuka. |
| `siklus.kartu.tidak_dihitung` | Asesmen ini tidak dihitung dan tidak memakai kesempatan Anda. Jawaban yang sudah tersimpan tetap ada. | Asesmen ini tidak dihitung dan tidak memakai kesempatanmu. Jawaban yang sudah tersimpan tetap ada. |
| `siklus.di.penguasaan_sudah_lulus` | Anda sudah lulus Uji Penguasaan bab ini | Kamu sudah lulus Uji Penguasaan bab ini |
| `siklus.di.penguasaan_sudah_lulus_arti` | Uji Penguasaan yang sudah lulus tidak dikerjakan lagi. Pelajaran bab ini dan latihannya tetap terbuka untuk Anda. | Uji Penguasaan yang sudah lulus tidak dikerjakan lagi. Pelajaran dan latihan bab ini tetap terbuka untukmu. |
| `siklus.diminta.judul` | Diminta guru Anda | Diminta gurumu |
| `siklus.diminta.meminta` | meminta Anda membaca lagi: | memintamu membaca lagi: |
| `siklus.diminta.arti` | Guru Anda meminta Anda membaca lagi: | Gurumu memintamu membaca lagi: |
| `siklus.milik_anda` | Pembelajaran Anda | Pembelajaranmu |
| `siklus.di.penguasaan_dikumpulkan_arti` | Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun. | Hasilnya sedang disiapkan. Kamu tidak perlu melakukan apa pun. |
| `siklus.di.penguasaan_berakhir_arti` | Tanyakan langkah berikutnya kepada guru Anda. | Tanyakan langkah berikutnya kepada gurumu. |
| `siklus.sekarang` | Langkah Anda sekarang | Langkahmu sekarang |
| `siklus.peta_anda` | Peta bacaan Anda | Peta bacaanmu |
| `siklus.delta_arti` | Penguasaan Anda pada Pemetaan Awal dibandingkan dengan Uji Penguasaan. Perbandingan ini muncul hanya ketika keduanya sudah selesai. | Penguasaanmu di Pemetaan Awal dibandingkan dengan Uji Penguasaan. Perbandingan ini muncul hanya setelah keduanya selesai. |
| `siklus.catatan.isi` | Selama asesmen, aktivitas sesi tertentu dapat dicatat untuk menjaga integritas proses. Catatan ini merupakan observasi dan tidak menentukan hasil Anda secara otomatis. | Saat asesmen, aktivitas tertentu di layarmu dapat dicatat untuk menjaga kejujuran proses. Catatan ini hanya pengamatan dan tidak otomatis menentukan hasilmu. |
| `siklus.terbuka_kini` | Yang terbuka untuk Anda sekarang. | Yang terbuka untukmu sekarang. |
| `siklus.habis.isi` | Semua yang disediakan untuk Anda sudah selesai. Materi baru, jika ada, akan muncul di halaman Belajar. | Semua yang disediakan untukmu sudah selesai. Materi baru, kalau ada, muncul di halaman Belajar. |
| `siklus.habis.belum_isi` | Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan. | Tanyakan kepada gurumu apakah kesempatan tambahan bisa diajukan. |
| `siklus.habis.belum_beranda` | Hasil tiap bab tertulis di bawah. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan. | Hasil tiap bab ada di bawah. Tanyakan kepada gurumu apakah kesempatan tambahan bisa diajukan. |
| `cycle.title` | Perjalanan belajar Anda | Perjalanan belajarmu |
| `cycle.none` | Belum ada materi yang disediakan untuk Anda. | Belum ada materi yang disediakan untukmu. |
| `belajar.tanpa_kelas` | Anda belum masuk kelas mana pun, jadi belum ada materi untuk Anda. Admin sekolah Anda dapat memasukkan Anda ke kelas. | Kamu belum masuk kelas mana pun, jadi belum ada materi untukmu. Admin sekolahmu bisa memasukkanmu ke kelas. |

**Reading map, pre-assessment (`map.*`, `pretest.*`)**

| Key | Today (ID) | Target (id-SD) |
|---|---|---|
| `map.intro` | Mulailah dari kartu paling atas. Urutannya sudah disusun untuk Anda. | Mulailah dari kartu paling atas. Urutannya sudah disusun untukmu. |
| `map.kuat.arti` | Jawaban Anda di Pemetaan Awal untuk bagian ini sudah tepat. Anda boleh membacanya sekilas. | Jawabanmu di Pemetaan Awal untuk bagian ini sudah tepat. Kamu boleh membacanya sekilas. |
| `map.kunci_terkini` | Peta ini mengikuti jawaban benar yang sudah diperbaiki, jadi bisa berbeda dari hasil Pemetaan Awal Anda. | Peta ini mengikuti jawaban benar yang sudah diperbaiki, jadi bisa berbeda dari hasil Pemetaan Awalmu. |
| `pretest.intro` | Ini bukan ujian. Jawaban Anda dipakai untuk menyusun peta bacaan yang pas. | Ini bukan ujian. Jawabanmu dipakai untuk menyusun peta bacaan yang pas. |
| `pretest.done` | Pemetaan selesai. Peta bacaan Anda sudah siap. | Pemetaan selesai. Peta bacaanmu sudah siap. |

**The sitting and its recovery (`pengerjaan.*`, `sync.*`), learner side only**

| Key | Today (ID) | Target (id-SD) |
|---|---|---|
| `pengerjaan.galat.recovery_not_authorised` | Asesmen ini perlu diizinkan guru Anda untuk dilanjutkan. | Asesmen ini perlu diizinkan gurumu supaya bisa dilanjutkan. |
| `pengerjaan.galat.recovery_authorisation_expired` | Izin dari guru Anda sudah lewat waktunya. Minta guru mengizinkan sekali lagi, lalu pilih Coba lagi. | Izin dari gurumu sudah lewat waktunya. Minta gurumu mengizinkan sekali lagi, lalu pilih Coba lagi. |
| `pengerjaan.galat.recovery_authorisation_used` | Izin dari guru Anda sudah dipakai sekali untuk asesmen ini. Untuk melanjutkan lagi di sini, minta guru mengizinkan sekali lagi, lalu pilih Coba lagi. | Izin dari gurumu sudah dipakai sekali untuk asesmen ini. Supaya bisa lanjut lagi di sini, minta gurumu mengizinkan sekali lagi, lalu pilih Coba lagi. |
| `pengerjaan.pulih.tanya_isi` | Anda masuk lagi, jadi asesmen ini dilanjutkan di sesi baru. Jawaban yang sudah tersimpan tetap ada. | Kamu masuk lagi, jadi asesmen ini dilanjutkan di layar yang baru. Jawaban yang sudah tersimpan tetap ada. |
| `pengerjaan.pulih.sendiri` | Anda melanjutkan di sini. Jawaban yang tersimpan sebelumnya ada di sini. | Kamu melanjutkan di sini. Jawaban yang tersimpan sebelumnya ada di sini. |
| `pengerjaan.pulih.guru` | Anda melanjutkan di sini. Jangan keluar dari akun sampai asesmen ini selesai: untuk melanjutkan lagi, guru perlu mengizinkan sekali lagi. | Kamu melanjutkan di sini. Jangan keluar dari akunmu sampai asesmen ini selesai: kalau mau lanjut lagi, gurumu perlu mengizinkan sekali lagi. |
| `pengerjaan.pulih.perlu_izin_isi` | Karena Anda masuk lagi atau berganti perangkat, Uji Penguasaan ini hanya dapat dilanjutkan bila guru Anda mengizinkannya. Permintaan Anda tampil di daftar kelas guru Anda. Beri tahu guru Anda juga: {judul}. Setelah guru mengizinkan, pilih Coba lagi. | Karena kamu masuk lagi atau berganti perangkat, Uji Penguasaan ini hanya bisa dilanjutkan kalau gurumu mengizinkannya. Permintaanmu tampil di daftar kelas gurumu. Beri tahu gurumu juga: {judul}. Setelah gurumu mengizinkan, pilih Coba lagi. |
| `pengerjaan.waktu_habis_kirim` | Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka. | Waktu sudah habis. Jawabanmu sedang dikirim. Biarkan halaman ini terbuka. |
| `pengerjaan.dilepas_henti` | Asesmen ini ditahan selama penghentian. Sisa waktu Anda: {durasi}. | Asesmen ini ditahan selama penghentian. Sisa waktumu: {durasi}. |
| `sync.diakhiri_guru_dinilai` | Guru Anda mengakhiri asesmen ini. Jawaban yang sudah tersimpan dinilai. | Gurumu mengakhiri asesmen ini. Jawaban yang sudah tersimpan dinilai. |
| `sync.diakhiri_guru_tidak_dihitung` | Guru Anda mengakhiri asesmen ini. Asesmen ini tidak dihitung dan tidak memakai kesempatan Anda. Jawaban yang sudah tersimpan tetap ada. | Gurumu mengakhiri asesmen ini. Asesmen ini tidak dihitung dan tidak memakai kesempatanmu. Jawaban yang sudah tersimpan tetap ada. |
| `sync.waktu_ditambah` | Waktu Anda ditambah {n} menit. | Waktumu ditambah {n} menit. |
| `sync.offline` | Sedang luring. Jawaban Anda disimpan dan dikirim saat tersambung lagi. | Kamu sedang luring. Jawabanmu disimpan dan dikirim saat tersambung lagi. |
| `sync.belum_terkirim` | Belum tersambung. Jawaban Anda tetap tersimpan di perangkat ini; coba lagi saat tersambung. | Belum tersambung. Jawabanmu tetap tersimpan di perangkat ini; coba lagi saat tersambung. |
| `sync.diakhiri_sekolah` | Asesmen ini sudah ditutup dan tidak dinilai. Jawaban yang sudah tersimpan tetap ada. Bila ada pertanyaan, tanyakan kepada guru Anda. | Asesmen ini sudah ditutup dan tidak dinilai. Jawaban yang sudah tersimpan tetap ada. Kalau ada pertanyaan, tanyakan kepada gurumu. |

**Results (`hasil.*`, `hasilbelajar.*`) and feedback (`umpanbalik.*`)**

| Key | Today (ID) | Target (id-SD) |
|---|---|---|
| `hasil.baca_lagi_arti` | Bagian ini disarankan untuk dibaca lagi. Saran ini bukan penilaian atas penguasaan Anda pada bagian ini. | Bagian ini sebaiknya dibaca lagi. Ini saran, bukan nilai atas penguasaanmu di bagian ini. |
| `hasil.ulang_boleh` | Uji Penguasaan ini belum dapat dikerjakan lagi. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan. | Uji Penguasaan ini belum bisa dikerjakan lagi. Tanyakan kepada gurumu apakah kesempatan tambahan bisa diajukan. |
| `hasil.answer_yours` | Jawaban Anda | Jawabanmu |
| `hasil.diakhiri_guru` | {instrumen} ini diakhiri oleh guru Anda pada {waktu}. Jawaban yang sudah tersimpan dinilai. | {instrumen} ini diakhiri oleh gurumu pada {waktu}. Jawaban yang sudah tersimpan dinilai. |
| `hasil.tidak_dihitung_arti` | Kesempatan ini tidak dihitung sebagai hasil. Tanyakan langkah berikutnya kepada guru Anda. | Kesempatan ini tidak dihitung sebagai hasil. Tanyakan langkah berikutnya kepada gurumu. |
| `hasil.target.belum_gerbang` | Persentase penguasaan bab ini sudah memenuhi target, tetapi ada soal penting yang belum dijawab dengan tepat. Karena itu Uji Penguasaan ini belum lulus. Tanyakan kepada guru Anda langkah berikutnya. | Persentase penguasaan bab ini sudah memenuhi target, tetapi ada soal penting yang belum dijawab dengan tepat. Karena itu Uji Penguasaan ini belum lulus. Tanyakan kepada gurumu langkah berikutnya. *(a verdict line: only «guru Anda» changes, every other character is held)* |
| `hasilbelajar.cakupan` | Semua bab yang sudah Anda kerjakan, sampai {waktu}. Hanya hasil Anda sendiri. | Semua bab yang sudah kamu kerjakan, sampai {waktu}. Hanya hasilmu sendiri. |
| `hasilbelajar.kosong` | Belum ada bab yang Anda kerjakan. Mulai dari Belajar. | Belum ada bab yang kamu kerjakan. Mulai dari Belajar. |
| `hasilbelajar.buka_arti` | Semua bab yang sudah Anda kerjakan dalam satu halaman, dengan bagian yang perlu dipelajari lagi. | Semua bab yang sudah kamu kerjakan dalam satu halaman, dengan bagian yang perlu dipelajari lagi. |
| `hasilbelajar.ditarik` | Guru Anda menarik penugasan ini. Hasil Anda tetap tersimpan di sini. | Gurumu menarik tugas ini. Hasilmu tetap tersimpan di sini. |
| `umpanbalik.murid.ajakan` | Kelas Anda sedang dimintai pendapat tentang pengajarannya. | Kelasmu sedang dimintai pendapat tentang cara mengajar gurunya. |
| `umpanbalik.murid.sudah` | Sudah Anda kirim. | Sudah kamu kirim. |
| `umpanbalik.kirim.sudah` | Jawaban Anda untuk kelas ini sudah tercatat sebelumnya. | Jawabanmu untuk kelas ini sudah tercatat sebelumnya. |
| `umpanbalik.kirim.bukan_milik` | Tidak ada umpan balik yang bisa Anda isi di sini. | Tidak ada umpan balik yang bisa kamu isi di sini. |
| `umpanbalik.selesai.arti` | Jawaban Anda bergabung dengan jawaban teman sekelas Anda menjadi satu ringkasan. | Jawabanmu digabung dengan jawaban teman sekelasmu menjadi satu ringkasan. |

**The verdict words do not move.** Every «Lulus» / «Belum lulus» / «Mencapai target» / «Belum mencapai target» / «Belum dapat ditentukan» stays as the key has it today; `hasil.target.belum_gerbang` is the one learner line that mixes a verdict word with «Anda», so it is the K1 key I read first on the screen.

**«Penugasan» in `hasilbelajar.ditarik`:** the shipped word is «penugasan» (assignment); the target says «tugas», the word `siklus` keys use for what the learner is given. If the builder prefers to keep «penugasan» in this one line, only the address changes. My call: «tugas», for one word for one thing on a learner page.

### 2.2 The tour (settled from the code, 15 Dec: Second Eye's K1-STEP0-MAP §10)

Today every learner is shown the neutral tour `tur.nt.*`; `tur.sm.*` is the «menengah» variant; an SD learner, once the stage is passed, is shown **`tur.sd.*`** (7 steps, title and text, and a «kosong» line on step 1). K1 therefore touches neither `tur.nt.*` nor `tur.sm.*`.

**`tur.sd.*` already holds no «Anda» and no cheering:** it speaks in short imperatives («Pilih satu jawaban. Lalu tekan tombol di bawahnya.»), which is a valid SD register and one register for the whole tour. **Ruling: it stays as shipped, every word, except one line,** `tur.sd.7.isi`: «…tanyakan kepada guru.» becomes «…tanyakan kepada **gurumu**.», so the teacher is named the same way on every SD page (§5). Rewriting a shipped, accepted tour to add «kamu» would change messages, not only the address, and the decision says the register is not a different message.

One more key an SD learner reads from the tour: `tur.tip.lagi` («Tur akan muncul lagi saat Anda masuk berikutnya…»), shown to all learners, so it needs an SD row: «Tur muncul lagi waktu kamu masuk berikutnya. Kamu juga bisa membukanya dari Bantuan kapan saja.»

### 2.3 What stays «Anda» even on a Belajar-adjacent page

| Family | Why it stays |
|---|---|
| `masuk.*`, `lupa.*`, `buka_kembali.*`, `aktifkan.*`, `aktivasi.*`, `kunci.*` (the shared-computer lock), `perangkat.*`, `akun.*` (including `akun.tinggal.*`), `sesi.bukan_anda` | Pages an SD learner shares with an adult (the decision, rule 3) |
| `lapor.*` («Laporkan masalah») | Written for the school's admin and the PINTAR team to read; shared |
| `sertifikat.*`, `verifikasi.*`, `email.*`, `cetak.*`, `idpage.*`, and the Kartu PINTAR print keys (named by the builder) | Official records and communications; the guard (§3) |
| every `studio.*`, `config.*`, `pimpinan.*`, `pendataan.*`, `mengajar.*`, `tur.pg.*` | Staff pages |
| `pengerjaan.galat.sitting_*`, `attempt_*`, `window_*` | A teacher's refusals about a learner's sitting; staff-read |

## 3 · The guard, and what the scan will and will not catch

**The guard (as decided):** no `id-SD` text on an official-record key. Prefixes: `sertifikat.`, `verifikasi.`, `email.`, `cetak.`; I add `idpage.` (the PINTAR ID page, 5 keys) and ask the builder to name, from the code, the keys of the printed Kartu PINTAR (there is no `kartu.` prefix in the table) and add them to the list.

| Regression | Caught by the scan (key-level)? | How |
|---|---|---|
| an `id-SD` text on a guarded prefix | **Yes** | one rule over the variant table: no key under the guarded prefixes may have a variant |
| «Anda» (or «anda») inside an `id-SD` text | **Yes** | rule `sd-tanpa-anda`: pattern `\b[Aa]nda\b`, applied to every `id-SD` text, no exception except a named one with a reason |
| the clitic written apart (`guru kamu`, `tugas kamu`) in an `id-SD` text | **Yes** | rule `sd-klitik`: pattern `\b(guru|tugas|hasil|jawaban|kesempatan|peta|akun|kelas|waktu|penguasaan)\s+kamu\b` |
| «kamu» or a «-mu» clitic in the **base** ID text (the adult text) of any key | **Yes, with a named list** | rule `anda-bukan-kamu`: pattern `\bkamu\b` and the clitic list above with `mu\b`, scope `*`, outside the variant table; an exception list stays empty |
| an `id-SD` text that changes a verdict word or a number | **Partly** | rule `sd-putusan-sama`: the verdict words and `{token}`s in the variant must equal the base text's, key by key (a comparison, not a pattern) |
| an exclamation mark, emoji or cheer word in an `id-SD` text | **Yes** | pattern `[!]|[\u{1F300}-\u{1FAFF}]|\b(hore|hebat|yeay)\b` over variants |
| **a page that mixes a «kamu» key and an «Anda» key** (rule 4: one register per page) | **No, not by a key scan** | a key can be right and the page still mix. The walk catches it: Z-UX's `words_*` record for each SD learner page asserts the page's visible text has no `\bAnda\b` outside the §2.3 shared strings, ID at 1280/390/320, with a Tingkat-SD learner and again with an SMP learner (who must show **no** «kamu» anywhere) |
| a learner whose Tingkat is not SD getting the SD text, or the reverse | **No, not by the table** | the walk with two learners (SD, SMP) on the same page; the selector is the school's Tingkat, so the proof is two worlds, not a string check |

**I run the key rules myself** on the K1 frozen sha with `periksa-kata` (the harapan file below) and the banned-word scan; **Z-UX's walk** carries the two rows the scan cannot.

## 4 · The K1 harapan (written: `alat/ark1-harapan.json`, and its checker)

`alat/ark1-harapan.json` holds the **59 SD rows** K1 must have: the 57 keys of §2.1 plus `tur.sd.7.isi` and `tur.tip.lagi` (§2.2), each with its exact id-SD text and the neutral EN unchanged; and one key that must have **no** SD row (`sertifikat.sedang_disiapkan`, ruling 1). **`alat/periksa-kata-sd.py <hle.ts> alat/ark1-harapan.json`** reads the `stageTable` block of `hle.ts` and prints SAMA / BEDA / BELUM per key, plus `SD_TERLARANG` for a guarded key that has an SD row. **Red on `main` `5576e3e6`: 0 SAMA, 3 BEDA (the three existing SD rows that still say «Anda»: `cycle.title`, `cycle.none`, `pretest.intro`), 56 BELUM, 1 SD_TERLARANG.** K1 is green when all 59 are SAMA and SD_TERLARANG is 0. The existing `posttest.intro` SD row is not in the harapan and is kept as shipped (it holds no «Anda»); the checker notes any other SD row that says «Anda».

## 5 · «gurumu» (the register of the teacher's name)

- **In an `id-SD` text:** the teacher is **gurumu** (with «-mu»), the homeroom teacher **wali kelasmu**, the school admin **admin sekolahmu** (§2.1 `belajar.tanpa_kelas`); a teacher named in a refusal is still **gurumu**, not the teacher's name.
- **In the adult text, and on every shared page:** **guru Anda**, **wali kelas atau guru Anda** (as `akun.tinggal.*` already says). The two texts are never mixed (rule 4).
- **Never:** «guru kamu», «Bapak/Ibu guru», «pak guru», a first name.
- **EN:** unchanged («your teacher»).
- Carry item 2 (`DAFTAR-BAWA-GH.md`): closed by this section; there is no «gurumu» in the table today, so K1 introduces all of them.

## 6 · The baseline (frozen before-state, `5576e3e6`)

Recorded in `ARK1-BASELINE-5576e3e6.md` beside this page: the 20 banned-word rules, `periksa-kata` over every `alat/*-harapan.json`, the `INTERNAL_WORDS` guard, and a digest of the whole copy table. The K1 run repeats exactly that and reports the difference.
