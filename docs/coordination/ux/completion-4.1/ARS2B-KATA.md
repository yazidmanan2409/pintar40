# ARS2B-KATA · S2b-r1 (Pendataan, Pimpinan, Dekan, Aktivasi) words preparation

Daisy, 17 Dec 2026. Read from `main` (hle.ts as of the S1 merge) and the S2b rows of Z-UX's route list (13 pages, 4 handlers: `/pendataan`, `/pendataan/[pekerjaan]`, `/pimpinan` and its `[simpul]` pages (murid, murid/[orang], soal, umpan-balik, umpan-balik/[siklus], umpan-balik/kelas/[kelas]), `/dekan/ringkasan`, `/aktivasi`, `/aktivasi/orang`). Staff register («Anda»). Words only. Expected text: `alat/ars2b-harapan.json` (14 keys; red first on main: 14 BEDA, 0 SAMA; banned scan 0; INTERNAL_WORDS 0; the `pendataan.` and `pimpinan.` prefixes are exempt from it).

## 1 · The inventory
The pages draw 467 keys (383 named in the files, the rest by family: `pendataan.keadaan.*`, `pendataan.kolom.*`, `pendataan.medan.*`, `pimpinan.rincian.alasan.*`, `pimpinan.sumber.*`, `aktivasi.staf.gagal.*`, `aktivasi.ulang.gagal.*`, `orang.gagal.*`, `orang.email.gagal.*`, `aktifkan.kode.*`, `role.*`). 105 are refusals or failures; 16 carry a count token. Every key has an English text (0 missing).

## 2 · Singular and plural (agreement-free EN, as S2a; ID has no plural and stays)
| key | EN today | EN to |
|---|---|---|
| `laporan.sekolah.mapel_cukup` | {mapel}: {n} of {m} classes are enough to interpret. | {mapel}: classes with enough to interpret: {n} of {m}. |
| `aktivasi.kelas.banyak.akun` | {n} who already have an account | already with an account ({n}) |
| `aktivasi.kelas.banyak.staf` | {n} teachers or staff | teachers or staff ({n}) |
| `aktivasi.kelas.banyak.pendataan` | {n} students whose data still waits in Pendataan | students whose data still waits in Pendataan ({n}) |
| `aktivasi.kelas.banyak.terpilih` | Selected: {murid} students in {kelas} classes. | Selected: students {murid}, classes {kelas}. |
| `aktivasi.kelas.banyak.tombol` | Make cards for {murid} students | Make cards (students: {murid}) |
| `pendataan.peta.tanpa_kelas` | {n} rows have no class yet. A student without a class can sign in but receives no material. For a list of students, choose their class under Place («One choice for everyone»). | Rows with no class yet: {n}. A student without a class can sign in but receives no material. For a list of students, choose their class under Place («One choice for everyone»). |
| `pendataan.periksa_nama.sisa` | {n} flagged names still need a check. | Flagged names still to check: {n}. |
| `pendataan.mungkin_ganda.sisa` | {n} same-name pairs still need a choice. | Same-name pairs still needing a choice: {n}. |
| `pendataan.staf.selesai` | ✓ {n} teachers or staff recorded at this school. Next: give their role in Roles & access. | ✓ Teachers or staff recorded at this school: {n}. Next: give their role in Roles & access. |
| `aktivasi.tunggu.jumlah` | {n} people are waiting for an account. | People waiting for an account: {n}. |
| `aktivasi.tunggu.cocok` | {n} people waiting for an account match this search. | People waiting for an account who match this search: {n}. |
Right as they are: `pimpinan.soal.dikerjakan` and `.diputuskan` (they already have `.satu`/`.banyak`), `pimpinan.soal.nomor`, `pendataan.pratinjau.staf` (number last), `pendataan.mungkin_ganda.*` and `periksa_nama` (they name one row: «Row {a}»), `aktivasi.kelas.banyak.dikecualikan`. `pendataan.staf.selesai` keeps its ✓ because it is drawn in a plain paragraph (not `BarisHasil`, which would draw it itself). The `koleksi.*` lines on these pages follow S2a's rows (the shared Collection).

## 3 · Refusals
- **Named by their field already, keep:** `aktivasi.galat.nama`, `aktivasi.galat.surel`, `pendataan.peta.wajib`, `pendataan.kode.bentuk_salah`, `aktivasi.ulang.gagal.ALASAN_TIDAK_SAH`, `orang.email.gagal.EMAIL_TIDAK_SAH/EMAIL_SAMA/EMAIL_TERPAKAI/ALASAN_WAJIB`, `orang.gagal.NAME_INVALID/REASON_REQUIRED`, `aktivasi.staf.gagal.ALASAN_WAJIB/EMAIL_TIDAK_SAH`. Form-level (two fields in one sentence): `aktivasi.staf.gagal.PERMINTAAN_TIDAK_SAH`, `orang.email.gagal.PERMINTAAN_TIDAK_SAH`.
- **Two rewordings that name no cause** (in the harapan): `pendataan.kode.gagal` (the school code) and `aktivasi.galat.ditolak` (a refused creation): both list possible causes today; the new lines say what to do instead. Kept: «Muat ulang halaman ini untuk melihat daftar terbaru».
- **Range to measure, not worded:** the reason fields on `orang.email.gagal.ALASAN_WAJIB` / `orang.gagal.REASON_REQUIRED` («Tuliskan alasannya.») carry no range, while `aktivasi.staf.gagal.ALASAN_WAJIB` says 10 to 500. Second Eye to read what the database enforces for each; I add the range only where it is enforced (the S1 lesson).
- **For Sharon's ruling (by message):** a short list of refusal and state lines in `aktivasi.*`, `orang.*` that I have asked her to read for what they say about a withheld cause; no text changes there until she rules.
- **Not new in S2b:** the sign-in and activation codes (`aktifkan.kode.*`) are M1's and unchanged; the close-report generic line (carry 19) is the logging unit's.

## 4 · Before freeze
The S2a check applies: every count in §2 walked at 0 where it can show, at 1 and at many (one waiting person, one row without a class, one flagged name, a class with one student selected), ID and EN; Z-UX records the texts and I judge them. My `periksa-kata` pre-check runs on the candidate before CI.

## 5 · Ruled by Sharon (17 Dec, 02:52Z)
- **`aktivasi.galat.dipakai`, `aktivasi.staf.gagal.EMAIL_TERPAKAI`, `orang.email.gagal.EMAIL_TERPAKAI`:** one neutral sentence for all three, ID «Alamat ini tidak bisa dipakai. Pakai alamat lain.» / EN «This address can't be used. Use another address.» It differs from the outage lines («…Coba lagi sebentar lagi.») and from the shape line («Periksa alamat emailnya.»), as ruled. The harapan is 17 keys with them.
- Kept as they are: `orang.gagal.IDENTITY_NOT_FOUND`, `aktivasi.kartu_ulang.tidak_dapat_dipakai`. Approved as worded: `pendataan.kode.gagal`, `aktivasi.galat.ditolak`.
