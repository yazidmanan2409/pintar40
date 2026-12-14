# K1 whole-table baseline: `main` `5576e3e6c632e3fd23f20be4c26946196034fec6` (Daisy, 15 Dec 2026)

**Frozen before-state for K1's whole-table run.** The K1 run repeats the four checks below on K1's frozen sha and reports the difference against this page. Nothing was changed to take it; it is a reading of `src/lib/hle.ts` at this sha.

How each number was taken: `git show 5576e3e6:src/lib/hle.ts`; rows are the entries written `"key": { default: "…", en: "…" }` (the form `periksa-kata.py` reads); the banned-word rules are `selftest/kata-terlarang.json` at the same sha (version 3.3, 20 rules), each pattern applied to the language and key scope it names, minus its own `izin` list.

## 1 · The table

| | |
|---|---|
| rows read | **4,336** (both languages on every row) |
| SHA-256 of `hle.ts` | `88083e9840f564c8ed615ccc9856582b8ae8f3e9735490c40435e32b04e73665` |
| SHA-256 of the sorted rows (`key⇥id⇥en`, one per line, LF) | `79338830c5c290ccb171bdd2b95f60d76938fa911da7bcb723bed363657836a9` |
| keys whose ID text holds «Anda» | **439** |
| keys whose ID text holds «kamu» (or a «-mu» clitic) | **0** (K1 introduces all of them) |

## 2 · The banned-word scan (all 20 rules)

**0 hits on every rule**, including the seven AR-G rules W1 switched on: `kartu-pintar-huruf-kecil`, `peserta-di-halaman-pimpinan`, `percobaan-untuk-kesempatan`, `learner-en`, `surel`, `academic-year`, `demonstrasi`, and the thirteen earlier ones (`satu-soal-koreksi`, `one-question-correction`, `tercapai-sebagai-putusan`, `not-passed-tanpa-yet`, `persen-sertifikasi-murid`, `classroom-card`, `tahun-ajaran-pendek`, `keluar-untuk-murid-saat-pemeliharaan`, `tiga-hasil-satu-teks`, `tak-tentu-bukan-gagal`, `tidak-dihitung-tanpa-putusan`, `belum-lulus-pasti`, `tanpa-hasil-resmi-netral`). Total: **0**.

## 3 · `periksa-kata` over every harapan file (the batch records)

Run with `python3 -I alat/periksa-kata.py <hle.ts of 5576e3e6> alat/<file>`:

| File | SAMA | BEDA | BELUM |
|---|---|---|---|
| arc | 47 | 0 | 0 |
| ard | 13 | 0 | 0 |
| ard2 | 15 | 0 | 0 |
| ard3 | 4 | 0 | 0 |
| are | 5 | 0 | 0 |
| are2 | 9 | 0 | 1 |
| are3 | 0 | 0 | 4 |
| are3a | 16 | 0 | 1 |
| are4a | 3 | 0 | 0 |
| are4b | 2 | 0 | 0 |
| are4d | 1 | 0 | 0 |
| are5 | 1 | 0 | 0 |
| are7 | 36 | 0 | 0 |
| are7b | 15 | 0 | 0 |
| arf1 | 0 | 0 | 4 |
| arg-w1 | 32 | 0 | 0 |
| **total** | **199** | **0** | **10** |

**The 10 BELUM are known and expected, none is a regression:**
- `are2`: `studio.konten.kode.content_pending_draft` (a key written for a state the build left unused);
- `are3`: `kemampuan.alasan.label`, `kemampuan.memeriksa`, `kemampuan.gagal`, `kemampuan.berubah` (superseded by `are3a`; the harapan file is kept as history);
- `are3a`: `studio.paket.pindah.tujuan_tertutup` (a key the build did not need);
- `arf1`: `form.galat.kosong`, `form.galat.rentang`, `form.galat.ringkasan.satu`, `form.galat.ringkasan.banyak` (F1 shipped with the refusal sentences held equal by digest and added no new words).

The K1 run must show these ten unchanged. A BEDA anywhere is a regression to name; a BELUM that is not one of these ten is a key that disappeared.

## 4 · `INTERNAL_WORDS`

Keys outside the staff prefixes (`studio.`, `config.`, `pimpinan.`, `pendataan.`, `audit.`, `menunggu.`) holding any of the 18 listed words (case-sensitive): **0**.

## How K1 compares

1. Take the same four readings on K1's frozen sha.
2. Diff the sorted-row digest: if it differs, list the changed keys (a key-by-key diff of the rows), and show that every changed key is in K1's harapan file and nothing else is.
3. Banned-word scan: any hit, and `sd-*` / `anda-bukan-kamu` once the builder adds them (see `ARK1-KATA.md` §3).
4. `periksa-kata`: the sixteen files above, plus `ark1-harapan.json`.
