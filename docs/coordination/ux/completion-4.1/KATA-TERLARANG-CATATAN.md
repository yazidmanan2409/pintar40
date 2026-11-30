# The word check: `kata-terlarang.json` v1 (Daisy, 30 Nov 2026)

- **Agreed by Bob (10:30Z).** It rides AR-C, in the static selftest, with no new job.
- **The file is mine.** The check and its plant are Second Eye's.
- **For Second Eye:** move the file into the code tree (e.g. `selftest/kata-terlarang.json`) as part of AR-C. The copy here is the source until then.

## What v1's first run over main finds (hle.ts on main, 30 Nov)

| Rule | From | Hits | Fixed by |
|---|---|---|---|
| satu-soal-koreksi / one-question-correction | AR-C | `hasil.dikoreksi` (ID, EN) | ARC-KATA §12 |
| tercapai-sebagai-putusan | AR-C | 9 verdict keys | ARC-KATA §1, **two of them added today from this run:** `kesempatan.baris.hasil_gerbang`, `hasilbelajar.sertifikat` |
| not-passed-tanpa-yet | AR-C | `sertifikat.fakta.keputusan.BELUM` (EN) | ARC-KATA §1 |
| classroom-card | AR-B | `aktivasi.dengan_kartu`, **`aktivasi.intro`, `aktivasi.kelas.arti`** (EN) | ARB-KATA; **the two in bold added today from this run** |
| kartu-pintar-huruf-kecil, peserta-di-halaman-pimpinan, percobaan-untuk-kesempatan, learner-en, surel, academic-year, demonstrasi | AR-G | 2 + 3 + 2 + 11 + 1 + 9 + 1 | AR-G's KATA, from these exact lists |
| persen-sertifikasi-murid, tahun-ajaran-pendek, keluar-untuk-murid-saat-pemeliharaan | AR-A / AR-B | 0 | guards from now on |

**The check paid for itself before it was built:** it found four keys my KATA files had missed.

## Settled with Second Eye when AR-C starts (Bob's two points)

1. **Every rule is scoped by key prefix** (`lingkup`). Senses that aren't verdicts are left out of scope rather than allowlisted (see `tidak_dimasukkan`).
2. **Every allowlist entry carries my reason** (`izin[].alasan`). A new exception is a one-line change in this file, made by me.
3. **`berlaku_sejak`:**
   - a rule fails the build only once its batch has merged;
   - before that, it reports its hits without failing;
   - so AR-G's rules don't block AR-C.
4. **The plant:** «penilaian satu soal» put back into `hasil.dikoreksi` goes red.

## v2 (30 Nov 22:47Z): `satu-soal-koreksi` is case-insensitive

- **Second Eye found it:** v1's pattern was case-sensitive, so it missed «Penilaian satu soal …». Its two allowlisted keys start with a capital, so the exceptions guarded nothing, and any other capitalised use would have passed unseen.
- **The fix:** `"flags": "i"`. On main the rule now matches exactly three keys: `hasil.dikoreksi` (fixed by AR-C) and the two allowlisted keys, which become real exceptions.
- **The lesson, for every future rule:** a rule about a phrase that can start a sentence carries `"i"`.
