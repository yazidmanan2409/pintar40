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

## v3 (1 Dec): the three outcomes stay apart (the owner, via Bob 03:21Z)

**The rule.** PINTAR has three different outcomes, and one text names only one of them:

| Words | Meaning | Who may use it |
|---|---|---|
| «Belum lulus» / «Not passed yet» | A **known** outcome: the attempt was assessed and did not meet the bar. | Certifying verdicts only (`siklus.putusan.BELUM`, `hasil.belum_lulus`, `sertifikat.fakta.keputusan.BELUM`). It never hedges. |
| «Belum dapat ditentukan» / «Can't be decided yet» | **No** outcome yet: the data needed to decide is missing or unreadable. | The undetermined keys. It is never told as a failure. A reason may follow, for example `gerbang_tak_diketahui`. |
| «Tidak dapat dihitung» / «Can't be counted» | The result is **excluded**, for an integrity reason. | `mengajar.baris.tidak_dihitung`. It carries no verdict word. |

**Why.**
- A learner or parent who reads «Belum lulus» when the truth is «we could not decide» is told they failed when they did not. That is a fairness harm and a complaint waiting to happen.
- A teacher who reads «Belum dapat ditentukan» when the result was excluded may wait for a decision that will never come.
- A sentence that names two outcomes («belum lulus … belum dapat ditentukan») contradicts itself.

**The teacher's own end** («tidak dihitung, tidak memakai kesempatan»: `atur.*.tidak_dihitung`, `siklus.kartu.tidak_dihitung`, `sync.diakhiri_guru_tidak_dihitung`):
- This is **not** a fourth outcome. It is the excluded case, with a different cause (the teacher's choice, not integrity).
- It keeps its own words because the cause matters to the learner: it does not use up an attempt.
- It follows the same guard: no verdict word beside it.

**The mechanical guard: four rules, all with `"i"`.**
- **`tiga-hasil-satu-teks`** (every key): no text holds two of the three phrases, in either language.
- **`tak-tentu-bukan-gagal`** (the undetermined keys): no «belum lulus / not passed» and no «tidak dapat dihitung / can't be counted».
- **`tidak-dihitung-tanpa-putusan`** (the excluded keys, both causes): no «lulus», «passed», «mencapai target», «reached the target», «ditentukan» or «decided».
- **`belum-lulus-pasti`** (the not-passed keys): no «ditentukan», «decided», «dihitung» or «counted».

**Simulated on `ar79/ar-c` hle:** 0 hits on all four. The plant «Belum lulus · belum dapat ditentukan» trips `tiga-hasil-satu-teks`.

**What a script can't see**, which stays a review rule for every later batch:
- **A new key for one of the three outcomes must join the right scope.** Its author adds the key to `lingkup` in the same change; I check this at each word review.
- **Screens:** a page must not show two outcomes for the same attempt, even when each string is clean on its own. I judge this on captures.

## v3.1 (1 Dec 03:30Z): no official result is not an outcome

- **Sharon C-RW1:** «Tidak dapat dihitung» comes only from the L-134 signal.
- **A sitting on a non-official channel** (INV-20) reads `mengajar.baris.tanpa_hasil_resmi` «Tidak ada hasil resmi untuk kesempatan ini.»
- **Rule `tanpa-hasil-resmi-netral`** keeps every outcome or verdict word off that key.

## v3.2 (1 Dec 08:55Z)

- `tidak-dihitung-tanpa-putusan` now also covers `siklus.di.penguasaan_berakhir` and its `_arti`. An ended sitting that produces no result carries no verdict word.

## v3.3 (1 Dec 20:55Z)

- **The learner's result page** gets the two no-verdict states (row 5b, Sharon C-R5-1).
- **`hasil.tidak_dihitung*`** joins `tidak-dihitung-tanpa-putusan`.
- **`hasil.tanpa_hasil_resmi*`** joins `tanpa-hasil-resmi-netral`.
