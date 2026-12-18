# S2b words table (Daisy, 18 Dec 2026, from main 298e23c0)

Source of record: `alat/ars2b-harapan.json` (17 keys, section A) and `alat/blok-harapan.json` on `lane-daisy` (design-block keys, section B). Check: `periksa-kata` against the frozen sha. Placeholders are `{n}`, `{m}` etc. as in the key today. English counts are agreement-free (the number follows its label, right at 0, 1 and many); Indonesian has no plural.

## A. The 17 keys of ARS2B (all changed; ID byte-identical to main except where marked ID)

| Key | ID | EN |
|---|---|---|
| laporan.sekolah.mapel_cukup | {mapel}: {n} dari {m} kelas cukup untuk ditafsirkan. | {mapel}: classes with enough to interpret: {n} of {m}. |
| aktivasi.kelas.banyak.akun | {n} yang sudah punya akun | already with an account ({n}) |
| aktivasi.kelas.banyak.staf | {n} guru atau staf | teachers or staff ({n}) |
| aktivasi.kelas.banyak.pendataan | {n} murid yang datanya masih menunggu di Pendataan | students whose data still waits in Pendataan ({n}) |
| aktivasi.kelas.banyak.terpilih | Dipilih: {murid} murid di {kelas} kelas. | Selected: students {murid}, classes {kelas}. |
| aktivasi.kelas.banyak.tombol | Buat kartu untuk {murid} murid | Make cards (students: {murid}) |
| pendataan.peta.tanpa_kelas | {n} baris belum punya kelas. Murid tanpa kelas bisa masuk, tetapi tidak menerima materi apa pun. Untuk daftar murid, pilih kelasnya pada Tempat («Satu pilihan untuk semua»). | Rows with no class yet: {n}. A student without a class can sign in but receives no material. For a list of students, choose their class under Place («One choice for everyone»). |
| pendataan.periksa_nama.sisa | {n} nama yang ditandai belum diperiksa. | Flagged names still to check: {n}. |
| pendataan.mungkin_ganda.sisa | {n} pasangan nama sama belum dipilih. | Same-name pairs still needing a choice: {n}. |
| pendataan.staf.selesai | ✓ {n} guru atau staf tercatat di sekolah ini. Langkah berikutnya: berikan perannya di Peran & akses. | ✓ Teachers or staff recorded at this school: {n}. Next: give their role in Roles & access. |
| aktivasi.tunggu.jumlah | {n} orang menunggu akun. | People waiting for an account: {n}. |
| aktivasi.tunggu.cocok | {n} orang yang menunggu akun cocok dengan pencarian ini. | People waiting for an account who match this search: {n}. |
| pendataan.kode.gagal (ID and EN reworded: names no cause) | Kode itu tidak bisa dipakai. Pilih tiga huruf atau angka yang lain. | That code can't be used. Choose another three letters or digits. |
| aktivasi.galat.ditolak (ID and EN reworded: names no cause) | PINTAR menolak, dan tidak ada yang dibuat. Periksa data orang ini, atau minta Admin PINTAR. Muat ulang halaman ini untuk melihat daftar terbaru. | PINTAR refused, and nothing was made. Check this person's details, or ask an Admin PINTAR. Reload this page to see the current list. |
| aktivasi.galat.dipakai (ID and EN: one neutral sentence) | Alamat ini tidak bisa dipakai. Pakai alamat lain. | This address can't be used. Use another address. |
| aktivasi.staf.gagal.EMAIL_TERPAKAI (same) | Alamat ini tidak bisa dipakai. Pakai alamat lain. | This address can't be used. Use another address. |
| orang.email.gagal.EMAIL_TERPAKAI (same) | Alamat ini tidak bisa dipakai. Pakai alamat lain. | This address can't be used. Use another address. |

Kept unchanged on purpose: `orang.gagal.IDENTITY_NOT_FOUND`, `aktivasi.kartu_ulang.tidak_dapat_dipakai`.

## B. Design-block keys that land in S2b (Pimpinan, Dekan, the school report)

| Key | Status | ID | EN |
|---|---|---|---|
| laporan.belum_dapat_disimpulkan | new (the one phrase) | Belum dapat disimpulkan. | Not enough evidence to say yet. |
| laporan.belum_dapat_disimpulkan.blok | new (one neutral sentence per withheld block; plural, true on any report) | Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya. | Figures are not shown here so that the result of a smaller part cannot be worked out from them. |
| pimpinan.kesiapan.catatan | changed | Belum dapat disimpulkan bukan hasil yang buruk. Artinya PINTAR belum boleh menyimpulkan apa pun, dan angkanya muncul sendiri ketika buktinya memenuhi syarat. | Not enough evidence to say yet is not a poor result. It means PINTAR may not conclude anything yet, and the figure appears on its own once the evidence qualifies. |
| laporan.bab.belum | changed | Belum dapat disimpulkan. Sekarang {n} murid; perlu {m}. | Not enough evidence to say yet. Students so far: {n}; needed: {m}. |
| ketiadaan.jumlah.murid | EN changed (the educator's own class only; shown only while learners < needed) | Sekarang {have} murid; perlu {needed}. | Students so far: {have}; needed: {needed}. |
| laporan.murid_seluruh_sekolah | new (the school's own total, the only withheld-adjacent count that may show) | Murid (jumlah seluruh sekolah) | Students (whole school total) |

Page rules: a withheld objective row reads «{tujuan}. Belum dapat disimpulkan.» alone (no progress line, no count, no reason line, never a name of a person, class or objective in the block sentence). The block sentence appears once per withheld block. On a leader's class view, the Dekan's included, no class count appears.

## C. Retired in S2b (no replacement unless stated)

- `laporan.sekolah.ranah_tertahan.murid.satu`, `.murid.banyak`, `.kelas.satu`, `.kelas.banyak`, `.pindah.satu`, `.pindah.banyak`, and the `ranah_tertahan_semua` variants of those three (`.murid.*`, `.kelas.*`, `.pindah.*`): the block sentence above replaces them.
- `laporan.sekolah.angkatan_belum.murid`, `.pindah`, `.kelas` (the Dekan's cohort rows; also remove from the HleEvent union): a withheld cohort row reads «{nama}. Belum dapat disimpulkan.» | «{nama}. Not enough evidence to say yet.» from `laporan.belum_dapat_disimpulkan` for every cause (18 Dec, confirmed). Also retired (unused after the withheld rows read the phrase alone): `laporan.sekolah.mapel_belum_ada`, `laporan.sekolah.mapel_belum_cukup`, `laporan.kisi.belum`, `pimpinan.kelas.bukti_saja`, `pimpinan.kelas.belum`. S2b retires 20 keys in all (12 ranah_tertahan, 3 angkatan_belum, 5 above).
- Join rule for every withheld row built from a name: `sambungFrasa(name, phrase)`: trim, one space if the name ends in . ! ? or …, otherwise «. ».
- `laporan.sekolah.ranah_tertahan_semua` (changed, count-free): ID «Sudah ada hasil untuk tujuan pembelajaran, tetapi belum ada yang dapat ditampilkan.» | EN «There are results for learning objectives, but none can be shown yet.»
- Stay unchanged: `laporan.sekolah.ranah_tertahan.uji.satu/.banyak` and `ranah_tertahan_semua.uji.satu/.banyak` (a different state: more than one test).

## D. Not in S2b
Grid keys (`laporan.kisi.belum` and the three legends) go to D2's grid unit; `mengajar.bukti.intro` and `tur.pg.6.isi` go to S3a; `laporan.komposisi.tertahan` stays unchanged; `menunggu.admin.perpindahan` is built only if the row is ruled in.

## E. Freeze
Pre-check first on every candidate sha (SAMA/BEDA against sections A to C); final pin after Z-UX's walk of that exact sha at counts 0, 1 and many in ID and EN.
