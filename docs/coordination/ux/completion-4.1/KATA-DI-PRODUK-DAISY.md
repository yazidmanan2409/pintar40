# Approved words against the product (Daisy, 22 Dec 2026)

Product read: `origin/main` @ `7ced3343c`, `src/lib/hle.ts` and the code under `src/` and `supabase/migrations/`. Reading and script comparison only; nothing was run or rendered, and nothing is corrected here.

**No list is missing as a whole.** Below are only: (b) different words with no later approval found, (c) a key or sentence that is absent, (d) a key that exists and nothing draws.

## (b) Different words, no later approval found

Approved 17 Dec in `alat/blok-harapan.json` (`lane-daisy`), for the leader's grid. All three legends are drawn at `src/components/laporan/KisiTopik.tsx:105` with the older ending.

| Key | Source line | Approved ending (ID / EN) | On main |
|---|---|---|---|
| `laporan.kisi.kunci` | blok-harapan.json:68 | «Tanda — berarti belum dapat disimpulkan.» / "A dash means not enough evidence to say yet." | «… berarti data belum cukup.» |
| `laporan.kisi.tanpa_target` | blok-harapan.json:72 | «Tanda — berarti belum dapat disimpulkan.» / "A — means not enough evidence to say yet." | «… berarti data belum cukup.» |
| `laporan.kisi.kunci_sebagian` | blok-harapan.json:76 | the same ending | «… berarti data belum cukup.» |

Corrected the same day: `mengajar.murid1.di_bawah_target` was listed here as a retirement not carried out, in error. `ARC-KATA.md:246-249` withdraws the retirement at `:242` for the two grids (`KisiTopik.tsx`, `KomposisiKelas.tsx`), where the words stay; only the reread list lost them, and it has. I read each other source named in this file to its end and found no later change to the lines listed.

## (c) Absent

No key and no later decision found, unless the note says otherwise.

| Key | Source | Approved ID / EN | Note |
|---|---|---|---|
| `form.galat.kosong` | ARF1-KATA.md:7 (`lane-daisy`) | «{medan} masih kosong.» / "{field} is still empty." | |
| `form.galat.rentang` | ARF1-KATA.md:8 | «{medan} harus antara {min} dan {maks}.» / "{field} must be between {min} and {max}." | |
| `form.galat.ringkasan.satu` | ARF1-KATA.md:9 | «1 isian perlu diperbaiki. Yang sudah Anda isi tetap ada.» / "1 field needs attention. What you entered is still there." | |
| `form.galat.ringkasan.banyak` | ARF1-KATA.md:10 | «{n} isian perlu diperbaiki. Yang sudah Anda isi tetap ada.» / "{n} fields need attention. What you entered is still there." | |
| `kemampuan.alasan.label` | ARE3-KATA.md:11 (`lane-daisy`) | «Mengapa belum bisa» / "Why not yet" | |
| `kemampuan.memeriksa` | ARE3-KATA.md:12 | «Memeriksa apakah ini bisa dilakukan…» / "Checking whether this can be done…" | |
| `kemampuan.gagal` | ARE3-KATA.md:13 | «PINTAR belum bisa memeriksa apakah ini dapat dilakukan. Muat ulang halaman, lalu coba lagi.» / "PINTAR could not check whether this can be done. Reload the page and try again." | |
| `kemampuan.berubah` | ARE3-KATA.md:14 | «Keadaan berubah sejak halaman ini dimuat, jadi tindakan ini ditolak. Tidak ada yang berubah.» / "Things changed since this page loaded, so this action was refused. Nothing was changed." | |
| `laporan.metrik.belum_ada_bukti.sekolah` | ARDS1-KATA.md:9 (`lane-daisy-k1-prep`) | «Belum ada bukti di sekolah ini yang memenuhi syarat untuk angka ini.» / "No qualifying evidence at this school for this figure yet." | I had listed it for after 4.1; no owner ruling found |
| `ketiadaan.jumlah.murid.sekolah` | ARDS1-KATA.md:10 | «Sekarang {have} murid di sekolah ini; perlu {needed}.» / "Students at this school so far: {have}; needed: {needed}." | the same |
| `tolak.arti_peserta` | alat/arpd1-harapan.json:12 (`lane-daisy-k1-prep`) | «Jika ini keliru, tanyakan kepada fasilitator Anda.» / "If you think this is a mistake, ask your facilitator." | listed for after 4.1; on a refused start a participant now gets no second line |
| `menunggu.admin.perpindahan` | alat/blok-harapan.json:56 (`lane-daisy`) | «{n} permintaan perpindahan menunggu keputusan Anda» / "Transfer requests waiting for your decision: {n}" | approved only if Sharon rules the row in; I found no such ruling |

Sentences from my design-block columns (`BLOK-DAISY.md`, on main), with no key anywhere. They may belong to a block not yet built.

| Source line | Words |
|---|---|
| :36 | «ada catatan Anda», «Soal 3, ada catatan Anda» |

Corrected the same day: «diuji dengan versi lain: tidak dibandingkan» was listed here in error, since `BLOK-DAISY.md:50` itself retires it; the basis line (`:124`) is `laporan.kisi.dasar`, in S4. The Studio has no numbered square: each question is an article named by its own text, with «Soal {i} dari {n}» above it.

## (d) The key exists and nothing draws it

| Key | hle.ts line | Source |
|---|---|---|
| `laporan.murid_seluruh_sekolah` («Murid (jumlah seluruh sekolah)») | 3974 | S2B-KATA-TABEL.md:38 (`lane-daisy-k1-prep`), approved as the school's own total |
| `config.label.period_from` | 5494 | alat/arg-w1-harapan.json:88 (`lane-daisy-fgh-prep`) |
| `config.label.period_to` | 5495 | alat/arg-w1-harapan.json:92 |

Marked S4, also undrawn today: `mengajar.langkah.f3w`, `pimpinan.lingkup.kosong`, `sertifikat.belum_ada`, `tindakan.lanjut`, `tindakan.ulangi`.

## Set aside, not for sorting

- **S4 still to build** (307 rows of the S4 lists, including the participant forms `cycle.*.belum_ada_peserta` and `hasilbelajar.berikutnya_*_peserta`, and `laporan.kisi.dasar`).
- **One unit not yet on main**: left out.
- **Explained by a later decision**: retired or replaced by a later list or unit; optional lines never required; a line a later spec dropped as unreachable; the fuller history vocabulary (4.5, not built by design).
- **Banned-word notes and review reports**: not word lists.
- This corrects my earlier «10 not traced»: `content_pending_draft` (unused by a recorded ruling) and `tujuan_tertutup` (optional) are explained; the other 8 are in (c).

## Rows compared, per list

A row is one approved key or sentence with its words. «By script» means the words were matched or found different by machine, then the differences read by eye. The second column is what the script could not decide: rows naming keys without words, wildcard rows, and tables without ID and EN columns. Where such a row stated words, I read it by eye; the rest had no words to compare.

The lists you named:

| List | By script | Not by script |
|---|---|---|
| A2-KATA-DESAIN | 31 | 4 |
| A2B-C2W | 3 | 6 |
| A2B-PERPANJANG | 21 | 0 |
| A2B-PILIH-KELAS | 0 | 7 |
| ARA | 33 | 19 |
| ARB | 63 | 37 |
| ARC | 104 | 36 |
| ARD | 25 | 11 |
| ARD2 | 30 | 8 |
| ARE | 11 | 14 |
| C2W-CATATAN | 18 | 4 |
| CI1B | 10 | 8 |
| D2R | 37 | 14 |
| KATA-L1-F4 | 1 | 8 |
| KOSAKATA-RIWAYAT-DAN-PENOLAKAN | 17 | 1 |
| SAPU-KATA-RULING-78 | 15 | 16 |
| Z-V2 | 0 | 1 |

My other lists (from `lane-daisy`, `lane-daisy-k1-prep`, `lane-daisy-fgh-prep`, and the design blocks):

| List | By script | Not by script |
|---|---|---|
| A2B-DAFTAR-Q12-PUTUSAN | 0 | 1 |
| A2B-RA-KALIMAT | 8 | 2 |
| A2B-SLICE2-PUTUSAN | 5 | 2 |
| A3-KODE-PEMULIHAN | 4 | 9 |
| ARD3 | 8 | 9 |
| ARDS1 | 3 | 0 |
| ARE2 | 17 | 7 |
| ARE3 | 10 | 0 |
| ARE3A | 25 | 8 |
| ARE4A | 3 | 3 |
| ARE4B | 3 | 1 |
| ARE4D | 3 | 1 |
| ARE5 | 2 | 0 |
| ARE7 | 49 | 4 |
| ARE7B | 19 | 1 |
| ARF1 | 9 | 0 |
| BLOK | 45 | 24 |
| C3W-1-WORDS | 33 | 7 |
| C3W-1-WORDS-TAMBAHAN | 11 | 0 |
| H1 | 5 | 0 |
| K1 | 64 | 77 |
| KEPUTUSAN-KAMU-SD | 0 | 1 |
| M1 | 3 | 8 |
| MULAI | 10 | 7 |
| PD1 | 9 | 0 |
| S1 | 21 | 2 |
| S2A | 53 | 2 |
| S2B | 43 | 9 |
| S3A | 23 | 1 |
| S3B | 25 | 1 |
| W1 (ARG) | 32 | 0 |

## Limits

- A sentence written in prose with no key on its line was swept only where the line marks it «ID» or «EN». Other unkeyed prose was not compared.
- On main the list files carry merge dates, not approval dates, so «later» was judged by the order of the units and the commit that changed the words.
- (d) searches the code for the key's name. 130 approved keys are reached only through a built name (a prefix plus a value); I did not check those one by one.
- Primary-school forms were checked against the dictionary's primary-school table for the K1 and S3b lists (all match).

## Built key names: where a state has no words

Added after sorting. A name that is not in the dictionary is drawn as «—» (`t()` in `src/lib/hle.ts`). Each place in `src/` that builds a name was read with its value list (the code's own lists and unions, database enums and seeds) or its fallback.

| Place | State | What shows | Correction |
|---|---|---|---|
| Studio, new-question form, «Kegunaan» (`components/studio/SoalKerja.tsx:199`, `mode.${g}`) | the package already has Pemetaan Awal or Uji Penguasaan questions | the two options read «—» and cannot be told apart | use `jenis.mode.*`, which has the words; no new words |

No other place found where a listed value lacks words: the rest have a word for every value, or a guard that draws other words.
