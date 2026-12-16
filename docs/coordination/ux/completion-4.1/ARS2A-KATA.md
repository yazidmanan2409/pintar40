# ARS2A-KATA · S2a-r1 (Konfigurasi) words addendum

Daisy, 16 Dec 2026. From `main` e9df266c and Second Eye's step 0 (`ar79/s2a-records` 90cf0f9ef). Staff register («Anda»). Words only. Expected text: `alat/ars2a-harapan.json` (now 21 keys, see §4; red first: 21 BEDA). Banned-word scan 0 on it and on the proposal rows of §3.

## 1 · Findings that need no new words
- **L-88a (empty Bagian name):** `config.struktur.galat.nama_tidak_sah` («Isi nama, paling banyak 80 karakter.» / «Enter a name of at most 80 characters.») names the field and the limit. Drawn under the Nama field when the server refuses; no new key.
- **L-150 (pass mark 150):** `galat.pass_mark_input_incomplete` («Isi nilai bulat dari 1 sampai 100 dan alasannya.») names both fields, so it stays at form level as Bob's rule says. No new key.
- **L-130 (a role with no «Berlaku sampai»):** `galat.role_input_incomplete` («Pilih orang dan peran, lalu isi Berlaku sampai.») and `galat.role_scope_required` stay at form level (one code, several fields). No new key.
- **L-90 (old ✓ lines pile up):** no words. One status line per form, replaced by the next answer; the history is not a status. Confirm on the running page.
- **Transfers language (carry 18, L-135/136/140):** the keys all have English (0 of 4,070 lack `en`); the fault is the reader (`konfigurasi/page.tsx:88`, `:166`), not a word. After it is fixed the English reader sees every section in English, so every EN expectation on these sections changes; the sweep before freeze must read them.

## 2 · One key (carry 15)
`config.menunggu.judul`, the heading over the waiting list: today ID «Yang menunggu» / EN «Waiting». The learner-side and staff-side register for the same idea is `menunggu.judul` («Menunggu Anda» / «Waiting for you»). Make it the same: **ID «Menunggu Anda» / EN «Waiting for you».** (The key is under `config.`, so the `INTERNAL_WORDS` guard does not apply to it.)

## 3 · L-91 (Kelas are added one per submission): words, if the list form is built
Two ways, and a recommendation. **A. Keep one at a time** (no feature): keep the name field filled-and-focused after a success so the next name is typed at once, and say it in the step text: `config.struktur.langkah.kelas` stays («tambah Kelas satu per satu»). No new words. **B. Several in one field** (a feature; whether the structure call takes a list is unchecked). Words for B:

| key | ID | EN |
|---|---|---|
| `config.struktur.kelas.banyak_petunjuk` (under the Nama field, Kelas only) | Tulis satu nama, atau beberapa dipisahkan koma, misalnya 1A, 1B, 1C. | Write one name, or several separated by commas, for example 1A, 1B, 1C. |
| `config.struktur.ok.dibuat_banyak` (two or more) | {n} Kelas ditambahkan. | {n} Kelas added. |
| `config.struktur.galat.banyak_ditolak` (all or nothing; the first name refused) | Tidak ada Kelas yang ditambahkan. Periksa nama {nama}: {alasan} | No Kelas was added. Check the name {nama}: {alasan} |
| `config.struktur.langkah.kelas` (changed) | Di dalam Tingkat, tambah Kelas, misalnya 1A, 1B, 1C. | Inside the Tingkat, add the Kelas, for example 1A, 1B, 1C. |

`{nama}` is what the administrator typed; `{alasan}` is the existing sentence of the refusal's code (`nama_tidak_sah`, `nama_dipakai`). **All or nothing** is the only form that does not need a partly-saved line. **Recommendation: A for S2a** (it fixes the complaint without a feature and without a change to the structure call), B only if Sharon wants the feature; I have not put B's keys in the harapan.

## 4 · Singular and plural at real counts (Bob 16 Dec, the owner's S1 lesson)
I read every key that S2a's pages draw with a count token (29 direct, plus the `audit.kenaikan.n.*` family). **Indonesian has no plural: every ID row is correct at 0, 1 and many and stays byte for byte.** Correct as they are in EN too, because the number stands alone: `akuntabilitas.tidak_lengkap`, `config.tinjau_sertifikat.judul` («Under review ({n})»), `peran.berakhir.jumlah`, `config.persiapan.staf_tanpa_peran`, `kenaikan.langkah`, `audit.kenaikan.terkait`, `audit.kenaikan.n.keluar/lulus/naik`, the pagination keys `koleksi.posisi*`. **Wrong in EN at one** («1 students», «1 attempts used», «1 student(s)», «1 follow their transfer»): the 20 rows below. The fix is the S1 one, agreement-free: the number moves after its label or the noun is made a label, so the sentence is right at 0, 1 and many with **no** `.satu`/`.banyak` branch and no page change. In `alat/ars2a-harapan.json` (21 keys with `config.menunggu.judul`; red first on main 1dbd4144: 21 BEDA; banned scan 0).

| key | EN today | EN to |
|---|---|---|
| `staf.ubah.antrean_arti` | At {tempat} no one will be left to decide. {n} waiting decision(s) keep waiting and are not passed on; name a new holder so someone decides them. | At {tempat} no one will be left to decide. Waiting decisions: {n}. They keep waiting and are not passed on; name a new holder so someone decides them. |
| `config.koreksi_kunci.pemberitahuan` | The marking in {paket} was corrected on {tanggal}. {a} results at this school were recalculated; {c} certificates are under review. | The marking in {paket} was corrected on {tanggal}. Results at this school recalculated: {a}; certificates under review: {c}. |
| `kesempatan.baris.dipakai` | {n} attempts used | Attempts used: {n} |
| `koleksi.cari.cocok` | {n} {benda} match «{q}» | In the list of {benda}, matches for «{q}»: {n} |
| `koleksi.menampilkan` | Showing {dari}–{sampai} of {total} {benda} | Showing {dari}–{sampai} of {total} in the list of {benda} |
| `koleksi.menampilkan_tanpa_total` | Showing {dari}–{sampai} {benda} | Showing {dari}–{sampai} in the list of {benda} |
| `kenaikan.murid.intro` | {n} students. Each student needs one decision before the outcome can be reviewed. | Students: {n}. Each student needs one decision before the outcome can be reviewed. |
| `kenaikan.selesai.ok` | Done. {n} students processed at {waktu}. This is the outcome for each student. | Done. Students processed at {waktu}: {n}. This is the outcome for each student. |
| `kenaikan.selesai.tidak_sesuai` | {n} student(s) do not match: | Students who do not match ({n}): |
| `kenaikan.semua.diterapkan` | Applied to {n} students; {sisa} left as they were because already chosen, in the Tingkat, or transferring. | Applied to: {n}. Left as they were because already chosen, in the Tingkat, or transferring: {sisa}. |
| `kenaikan.semua.diterapkan_semua` | Applied to {n} students. | Students applied to: {n}. |
| `kenaikan.tinjau.kalimat` | {n} students will be processed: {ringkas}. Everything is applied together or not at all. | Students to be processed: {n} ({ringkas}). Everything is applied together or not at all. |
| `kenaikan.hasil.asesmen` | {n} open assessment(s) ended; the answers are kept | Open assessments ended: {n}; the answers are kept |
| `kenaikan.selesai.guru_kosong` | {n} class(es) of {tahun} have no teacher yet: {daftar}. Give the role in Roles & access. | Classes of {tahun} with no teacher yet ({n}): {daftar}. Give the role in Roles & access. |
| `audit.kenaikan.ringkas` | {n} students: {rincian} | Students: {n} ({rincian}) |
| `audit.kenaikan.n.pindah` | {n} follow their transfer | {n} following their transfer |
| `audit.kenaikan.n.tinggal` | {n} repeat the year | {n} repeating the year |
| `config.persiapan.murid.tanpa_kelas` | {n} students have no class yet: place them in Move | Students with no class yet: {n}. Place them in Move. |
| `config.pemeliharaan.darurat.dampak` | You will stop at once: {kelas} · {sekolah}. Right now {n} students are signed in and {m} assessments are in progress. | You will stop at once: {kelas} · {sekolah}. Right now, students signed in: {n}; assessments in progress: {m}. |
| `config.pemeliharaan.darurat.akhiri_tanya` | End the stop for class {kelas}? The class's students and teachers can use PINTAR again. {m} held assessments can be reopened with the time they had left. | End the stop for class {kelas}? The class's students and teachers can use PINTAR again. Held assessments can be reopened with the time they had left: {m}. |

- **`koleksi.*` is shared** (the Collection component draws it on every list page: Konfigurasi, Aktivasi, Mengajar, certificates, audit trail): changing these EN rows changes every collection line in English at once, which is wanted (one pattern), but the impact table and the pre-freeze sweep must read `selftest/koleksi.test.ts` and every EN reader of «Showing» and «match». The nouns `koleksi.benda.*` stay plural: «in the list of reports» is right at any count.
- **The check before freeze:** every count above walked at 0 where the line can show at 0, at 1 and at many (e.g. a class with one student; one open assessment; a school with one waiting decision), ID and EN; Z-UX records the texts and I judge them.
- `laporan.*` count keys belong to the report pages (G3), not S2a; `config.koreksi_kunci.pemberitahuan` is drawn on a Konfigurasi page and is in the table.
