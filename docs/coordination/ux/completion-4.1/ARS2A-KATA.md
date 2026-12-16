# ARS2A-KATA · S2a-r1 (Konfigurasi) words addendum

Daisy, 16 Dec 2026. From `main` e9df266c and Second Eye's step 0 (`ar79/s2a-records` 90cf0f9ef). Staff register («Anda»). Words only. Expected text: `alat/ars2a-harapan.json` (1 key; red first: 1 BEDA). Banned-word scan 0 on it and on the proposal rows of §3.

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
