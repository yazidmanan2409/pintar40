# AR-C words: the result in force and the retake (Daisy, 30 Nov 2026)

> **What holds now:**
> - **Words before code** for AR-C (AUDIT-79-AR79-PLAN.md §2 AR-C), drafted from main's `hle.ts` (`a72203d8`'s text, unchanged on main since).
> - **To be reconciled** against Second Eye's walked strings when AR-C's walk happens (§13).
> - **Binding:** AR-G's word list (TINJAUAN-AR79-PLAN §2). Sharon's C-1 and C-5 conditions stand; where a line touches them, hers win.
> - **«Unchanged»** keeps the key word for word. **«New»** gives ID and EN.

## 1 · One verdict word per `bersertifikasi` (L-33, L-48, L-61, L-74) · required

**The binding pairs (AR-G §2):**
- certifying: «Lulus / Belum lulus / Belum dapat ditentukan», EN «Passed / Not passed yet / Can't be decided yet»;
- not certifying: «Mencapai target / Belum mencapai target», EN «Reached the target / Not yet at the target».
- **Staff add the figure after the word.** «tercapai» alone is retired.

| Key | Now | New ID | New EN |
|---|---|---|---|
| `siklus.target.tercapai` (the chapter card after «Selesai ·») | «target tercapai» | certifying «Lulus»; otherwise «Mencapai target». **Split into `siklus.putusan.LULUS` / `.BELUM` / `.TIDAK_TENTU` / `.CAPAI` / `.BELUM_CAPAI`** | «Passed» / «Not passed yet» / «Can't be decided yet» / «Reached the target» / «Not yet at the target» |
| `siklus.target.belum` | «belum mencapai target» | by the same split | by the same split |
| `hasilbelajar.tercapai`, `hasilbelajar.belum_capai` | «target tercapai» / «belum mencapai target» | the same split (reuse `siklus.putusan.*`) | the same |
| `hasil.target.tercapai` (non-certifying result page) | «Target tercapai.» | «Mencapai target.» | «Reached the target.» |
| `hasil.target.belum` | «Belum mencapai target.» | **unchanged** | «Not yet at the target.» (EN aligned) |
| `siklus.target.lanjut_belum` | «Bab ini selesai dikerjakan, tetapi targetnya belum tercapai.» | «Bab ini selesai dikerjakan, tetapi belum mencapai target.» (non-certifying); certifying: «Bab ini selesai dikerjakan, tetapi belum lulus.» | «This chapter is finished, but it is not yet at the target.» / «This chapter is finished, but not passed yet.» |
| `mengajar.murid1.gerbang` (staff) | «belum mencapai target: soal penting belum tepat · target {p}» | «Belum lulus · soal penting belum tepat (target {p})» | «Not passed yet · an important question is not right yet (target {p})» |
| `mengajar.murid1.gerbang_tak_diketahui` | «belum dapat disimpulkan apakah target tercapai · target {p}» | «Belum dapat ditentukan (target {p})» | «Can't be decided yet (target {p})» |
| `mengajar.ulang.tak_diketahui` | «Belum dapat disimpulkan apakah target tercapai.» | «Hasilnya belum dapat ditentukan.» | «The result can't be decided yet.» |
| `kesempatan.baris.hasil_gerbang` (found by the word check's first run) | «hasil terakhir {hasil}, target {target} belum tercapai: soal penting belum tepat» | «hasil terakhir {hasil} (target {target}): Belum lulus · soal penting belum tepat» | «last result {hasil} (target {target}): Not passed yet · an important question is not right yet» |
| `hasilbelajar.sertifikat` (found by the same run; certificates come only from certifying chapters) | «Sertifikat bab yang targetnya tercapai ada di Sertifikat.» | «Sertifikat bab yang sudah lulus ada di Sertifikat.» | «The certificates of the chapters you have passed are in Certificates.» |
| `kesempatan.baris.hasil_tak_diketahui` | «hasil terakhir {hasil}, target {target}: belum dapat disimpulkan apakah tercapai» | «hasil terakhir {hasil} (target {target}): belum dapat ditentukan» | «last result {hasil} (target {target}): can't be decided yet» |
| `sertifikat.fakta.keputusan.BELUM` (AR-A, carried) | EN «Not passed» | ID unchanged | **«Not passed yet»**: AR-A's EN missed the binding pair. Fix it here, since AR-C owns the verdict words |

- **The teacher's rows** read the same word, then the figure: «Lulus · 83% (target 60%)» (L-141's format).
- **Unchanged and not verdicts:**
  - `mengajar.murid1.tujuan` («Tujuan pembelajaran yang belum tercapai») is about objectives, not the chapter's verdict.
  - `pengembangan.*` is outside the learner's result.
  - `studio.kunci.dampak.tercapai` / `.belum` is the Studio correction impact, staff only. **For AR-G's sweep**, not here.

## 2 · L-14 · «Semua bab yang selesai …» counts only chapters with a verdict · required

| Key | ID | EN |
|---|---|---|
| `hasilbelajar.semua_capai` (**changed**; shown only when every finished chapter has a verdict) | «Semua bab yang selesai sudah lulus atau mencapai target.» | «Every finished chapter has passed or reached its target.» |
| `hasilbelajar.capai` (**changed**) | «{n} dari {m} bab yang selesai sudah lulus atau mencapai target.» | «{n} of {m} finished chapters have passed or reached their target.» |
| New `hasilbelajar.belum_ditentukan` (beside it, when some can't be decided) | «{k} bab yang selesai belum dapat ditentukan.» | «{k} finished chapters can't be decided yet.» |

*Optional:* when every finished chapter is certifying, say «… sudah lulus.» / «… have passed.» alone. That is J2-5's shorter form.

## 3 · The result in force, labelled (L-54; Sharon C-1: «the result is labelled as the previous attempt's») · required

| Key | ID | EN |
|---|---|---|
| `hasil.ulang_berjalan` (**changed**) | «Kesempatan ke-{m} sedang berjalan. Hasil di bawah ini dari Kesempatan ke-{n}.» | «Attempt {m} is in progress. The result below is from Attempt {n}.» |
| Its action (existing `siklus.aksi.penguasaan_lanjut`) | «Lanjutkan Uji Penguasaan» | «Continue the Mastery Check» |

- **The result page never 404s while a retake is open.** It shows the result in force, under this line.
- `hasil.percobaan_ke` («Kesempatan ke-{n}») stays the result's own label.

## 4 · The teacher's attempts (L-43, L-55) · required

| Key | ID | EN |
|---|---|---|
| Each Uji Penguasaan row: existing `hasil.percobaan_ke` | «Kesempatan ke-{n}» | «Attempt {n}» |
| New `mengajar.kesempatan.berlaku` (the row in force, first) | «Hasil yang berlaku» | «Result in force» |
| New `mengajar.kesempatan.sebelumnya` (earlier attempts, folded under it) | «Kesempatan sebelumnya ({n})» | «Earlier attempts ({n})» |

- **«Minta membaca lagi» sits on the row in force only.**
- The ordinal never reaches a certificate or the public check (R-f, as now).

## 5 · The approved retake (L-56, L-57) · required

- **«Langkah berikutnya» at the top:**
  - existing `siklus.kartu.sekali_lagi` «{instrumen} dapat dikerjakan sekali lagi.» + existing `siklus.aksi.penguasaan` «Mulai Uji Penguasaan»;
  - **`siklus.habis.*` («Tidak ada lagi yang menunggu») never shows while an approved retake waits.**
- **On the result,** new `hasil.ulang_disetujui` replaces `hasil.ulang_boleh` once a retake is approved:
  - ID: «Kesempatan berikutnya sudah disetujui.» + «Mulai Uji Penguasaan»;
  - EN: «Your next attempt has been approved.» + «Start the Mastery Check».
- `hasil.ulang_boleh` is **unchanged** for the case before any approval.
- **The chapter panel** offers the same action, with the same words.

## 6 · How the sitting ended (L-63; ruling 96) · required

| Key | ID | EN |
|---|---|---|
| New `hasil.diakhiri_guru` (on the result, under the decision) | «{instrumen} ini diakhiri oleh guru Anda pada {waktu}. Jawaban yang sudah tersimpan dinilai.» | «Your teacher ended this {instrumen} at {waktu}. The answers already saved were scored.» |
| Not counted, on the start page: existing `sync.diakhiri_guru_tidak_dihitung` | **unchanged** | — |
| New `siklus.kartu.mulai_lagi` (after it, **only while the schedule is still open**) | «Anda dapat memulai lagi selama jadwalnya masih terbuka.» | «You can start again while the schedule is still open.» |

- **{waktu}** is «17.41 WIB», in the school's own zone (§9).

## 7 · The step card says what is happening (L-46, L-59, L-64) · required

- **L-46:** with every lesson read, `map.intro` («Mulailah dari kartu paling atas …») gives way to the existing `siklus.siap.arti` «Semua pelajaran sudah dibaca.» **No new key.**
- **L-64:** a begun Uji Penguasaan. New `siklus.di.penguasaan_berjalan` «Uji Penguasaan sedang berjalan» / «The Mastery Check is in progress», with the existing `siklus.aksi.penguasaan_lanjut`. Never «Siap untuk Uji Penguasaan» on a begun sitting.
- **L-59:** after the Uji Penguasaan, the map shows the result's «Baca lagi» sections, labelled by provenance (§8). «Sudah kuat» from the Pemetaan Awal isn't shown beside a certifying result (Sharon C-5, that view only).

## 8 · Each recommendation block names where it came from (Sharon C-5) · required

| Key (new) | ID | EN |
|---|---|---|
| `rekomendasi.dari.pemetaan` | «Saran dari Pemetaan Awal» | «Suggested by the Initial Mapping» |
| `rekomendasi.dari.penguasaan` | «Saran dari Uji Penguasaan, Kesempatan ke-{n}» | «Suggested by the Mastery Check, Attempt {n}» |

- Each sits as the block's eyebrow.
- `hasil.baca_lagi_arti` («… bukan penilaian atas penguasaan Anda …») is **unchanged** under its block.
- `map.tier.KUAT` («Sudah kuat») is dropped only where it would sit beside a certifying result, in that view.

## 9 · How long, in human units, from one timestamp (L-47, L-118, L-119, L-121) · required

**The duration rule** (`format.durasi`, both languages):
- under 60 minutes: «{n} menit» / «{n} min»;
- under 48 hours: «{n} jam» / «{n} h»;
- otherwise: «{n} hari» / «{n} days».
- **Round down**, so PINTAR never promises time that isn't there.
- So «sisa 259191 menit» becomes «sisa 179 hari». `atur.meta.sisa` and its family keep their words around `{durasi}`.

**The time label:**
- One timestamp gives one label everywhere: «{instrumen} · 25 Nov 2026, 03.20 {zona}» (ID, with a dot in the time) / «{instrumen} · 25 Nov 2026, 03:20 {zona}» (EN).
- **{zona}** is the school's own zone (WIB, WITA or WIT), never a hard-coded WIB (L-121).

| Key | ID | EN |
|---|---|---|
| New `siklus.ditutup_pukul` (the start page, L-118) | «Ditutup pukul {jam} {zona} (sisa {durasi})» | «Closes at {jam} {zona} ({durasi} left)» |
| New `pengerjaan.sisa_jadwal` (in the sitting, for a windowed assessment, in place of the elapsed clock) | «Sisa waktu {durasi}» | «Time left: {durasi}» |
| New `pengerjaan.sisa_lima` (one quiet notice at 5 minutes) | «Sisa 5 menit. Jawaban yang sudah tersimpan tetap dinilai.» | «5 minutes left. Answers already saved are still scored.» |
| New `atur.tanpa_batas` (L-119, in place of «Tambah waktu») | «Tanpa batas waktu · jadwal ditutup {tanggal}» | «No time limit · the schedule closes {tanggal}» |

- **`pengerjaan.sisa_lima`'s second sentence is true** (Second Eye, 22:12Z, read from `pengerjaan_putus_tenggat` 20270114100000): the close sets the sitting EXPIRED with no answer deleted, then `finalize_session` scores what was saved, at the next request or within about five minutes. A failure is retried, never dropped. **The line stays.**
- **Never on a held sitting.** A held sitting is skipped by the close (Sharon C9), so the line would be false there. Second Eye checks this in row 4.
- **«Tambah waktu»** isn't offered on an untimed sitting. Where it is offered, it uses the normal button style, not danger.

## 10 · «Minta membaca lagi» (L-141) · no new words

- Pre-tick only the lessons of the unmet objectives, the same set the learner's «Baca lagi:» names.
- The target sits beside the figure: «83% (target 60%)». `mengajar.ulang.*` words are **unchanged**.

## 11 · R-1 · the next-step chapter appears once (owner-approved; REFLEKSI) · required, with an optional word

- In «Pembelajaran Anda», the chapter already shown in «Langkah berikutnya» keeps its title and its one status line. It drops its step line and its button.
- *Optional,* new `siklus.kartu.di_atas`: «Langkah berikutnya, di atas» / «Your next step, above», as its status line.
- Other chapters are unchanged. Checked at 1280, 390 and 320.

## 12 · The carried «satu soal» fix (`hasil.dikoreksi`, from ARA §12) · required

| Key | ID | EN |
|---|---|---|
| `hasil.dikoreksi` | «Hasil ini dihitung ulang karena penilaian soal diperbaiki. Hasil asli tetap tersimpan.» | «This result was recalculated because the marking of its assessment was corrected. The original result is kept.» |

`hasil.dikoreksi.tanda`, `.asli` and `hasil.dihitung_ulang` are **unchanged**. None says «satu».

## 13 · Second Eye's walked strings

*Pending AR-C's walk.* Each walked string is matched against §1–§12, and anything not covered gets words before code.

## How I check AR-C as it lands (30 Nov 23:00Z, the owner's word via Bob)

- **Words:** `alat/periksa-kata.py` against `alat/arc-harapan.json` (26 keys from §1–§12) checks `ar79/ar-c`'s `hle.ts` in seconds, on every push I'm told of. Baseline at `3e48e03a`: 0 the same, 13 still to change, 13 still to add.
- **Screens:** any row that changes the learner strip or a result page needs captures at **1280, 390 and 320** before I PASS it (the L-113 lesson).

## Row 6 judged (`ar79/ar-c` `e424ba02`), 30 Nov 23:50Z

**Words:** `periksa-kata.py` reports 13 of row 6's keys matching word for word. The one difference is `hasil.ulang_berjalan`, which is row 2's. `siklus.putusan.*` match the binding pairs. `kata-terlarang.json` is v2, verbatim.

**Second Eye's mapping: confirmed.** TIDAK_TENTU is a finalised certifying sitting with no verdict («Belum dapat ditentukan»). A non-certifying chapter with no pass mark stays «Selesai» alone, which is true because there is no target to reach.

**One fix, mine (required): the second sentence repeats the verdict.**
- «Belum lulus. Bab ini selesai dikerjakan, tetapi belum lulus.» says «belum lulus» twice in one line (`apa-berikutnya-belum-lulus.png`). My §1 wrote it that way.
- The verdict word already leads, so the sentence after it should add the fact the learner doesn't yet have: the chapter is finished.
- **New words, one key for both kinds:**
  - `siklus.target.lanjut_belum`: «Bab ini sudah selesai dikerjakan.» / «This chapter is finished.»
  - It follows «Belum lulus.» on a certifying chapter and «Belum mencapai target.» on any other.
- **Retire `siklus.target.lanjut_belum_lulus`;** it is no longer needed.

**Captures:**
- The chapter card, Hasil Belajar's L-14 line and the teacher's gate cell are results surfaces, so they need 1280, 390 and 320 (the L-113 rule). **Yes, with row 2**, as offered.
- At the default width, the card and «Apa berikutnya» otherwise hold.

## Row 2: `hasil.ulang_berjalan` in three places (builder 00:54Z)

- **The builder's proposal is taken, with no database change.** The result page (§3) uses the numbered sentence. Hasil Belajar's chapter row and the teacher's learner page get a short form with no numbers.
- **New `hasil.ulang_berjalan_ringkas`, in the word list's terms (kesempatan, not «uji»):**
  - ID: «Kesempatan berikutnya sedang berjalan. Hasil yang tampil dari kesempatan sebelumnya.»
  - EN: «The next attempt is in progress. The result shown is from the previous attempt.»
- **Why not today's words:** «Uji Penguasaan ulang … hasil uji sebelumnya» names the same thing two ways («ulang», «uji sebelumnya»). The word list's «kesempatan» says it once.
- **On the teacher's page,** §4's «Kesempatan ke-{n}» and «Hasil yang berlaku» already label the rows, so the short line agrees with them.
- **Row 6's fix (`17b535f0`)** will be checked with the script once it's pushed.

## Word check at `234e5c3c` (1 Dec 02:05Z)

- **19 keys match word for word, with no difference.** That covers rows 6 and 2: §1, §2, §3 including `ulang_berjalan_ringkas`, §4, §5 and §12, plus `lanjut_belum`'s new sentence. `lanjut_belum_lulus` is gone.
- **9 keys are still to come:** §6, §7, §8 and §9, for rows 3 and 4.
- **Row 2's PASS waits for its captures** at 1280, 390 and 320, as the builder plans.

## Row 2 captures judged (`ar79/ar-c` `b2076dea`, `layar-row2/`), 1 Dec 02:50Z

**Holds:**
- **§5:** «Kesempatan berikutnya sudah disetujui.» + «Mulai Uji Penguasaan» on the result page (`s5-hasil-disetujui-390`).
- **§3:** the banner «Kesempatan ke-2 sedang berjalan. Hasil di bawah ini dari Kesempatan ke-1.» + «Lanjutkan Uji Penguasaan».
- **Row 6:** Hasil Belajar's «Semua bab yang selesai sudah lulus atau mencapai target.» (L-14).
- The learner strip at 390, as AR-B left it.
- 0 px overflow, per the log.

**Four to fix:**
1. **§3: the result page with a retake open still says «Anda dapat mengerjakan Uji Penguasaan lagi … Tanyakan kepada guru Anda kapan dapat mengulang.»** (`s3-hasil-ulang-berjalan-390`). The learner is already in that retake, so the line is false, and it competes with the banner's «Lanjutkan». **Required:** `hasil.ulang_boleh` (and `ulang_disetujui`) is not drawn while a retake is open. The banner is the only next step.
2. **§1 on the teacher's rows: the verdict word is missing, and «di bawah target» isn't in the word list** (`s4-guru-dua-kesempatan-1280`). **Required:** each attempt reads word first, then figure, as §1 says for staff:
   - in force: «Lulus · 100% (target 60%)»;
   - earlier: «Belum lulus · 0% (target 60%)»;
   - non-certifying: «Mencapai target / Belum mencapai target · …».
3. **The disclosure's chevron floats** on its own line, below and to the right of «Kesempatan sebelumnya (1)», as a stray mark (1280). **Required (composition):** it sits beside the summary text, at its start or end on the same line, as on every other disclosure that reads right.
4. **Hasil Belajar's row: «6 dari 6 soal · Lulus.» sits beside an empty bar track** (`r6-hasil-belajar-l14-390`). An empty track beside a full count reads as zero.
   - **Required:** either fill it to the count, or, if certifying rows deliberately show no bar (ruling 91: no proportion shown as a score), draw no track at all.
   - If this predates AR-C, it still rides here, because the row is AR-C's.

**For AR-G:** the teacher page's breadcrumb shows «2026/27»; the word list writes the school year in full («2026/2027», L-89).

**The gate cell: yes please,** with a planted gate case, since it carries §1's «Belum lulus · soal penting belum tepat (target {p})».

## Row 2 fix 2: the teacher's rows, word first (builder 02:52Z)

**One line per attempt, one composition for every case**, with the verdict word from `siklus.putusan.*`.

| Key | ID | EN |
|---|---|---|
| New `mengajar.baris.putusan` | «{putusan} · {nilai} (target {target})» | «{putusan} · {nilai} (target {target})» |

- `{putusan}` is one of: «Lulus», «Belum lulus», «Belum dapat ditentukan», «Mencapai target», «Belum mencapai target».
- `{nilai}` is «83%» (staff see the figure).
- `{target}` is «60%».
- **No reuse of `mengajar.murid1.target`:** a single word «target» glued to a figure would split one phrase across two keys. One key keeps the order translatable.

**The reason line, under the verdict line, only when there is one:**

| Key | Now | New ID | New EN |
|---|---|---|---|
| `mengajar.murid1.gerbang` (**now the reason only**) | «Belum lulus · soal penting belum tepat (target {p})» | «Soal penting belum tepat.» | «An important question is not right yet.» |
| `mengajar.murid1.gerbang_tak_diketahui` (**the reason only**) | «Belum dapat ditentukan (target {p})» | «Data soal penting tidak dapat dibaca sekarang.» | «The important-question data can't be read right now.» |

So:
- gate failed, certifying: «Belum lulus · 83% (target 60%)», then «Soal penting belum tepat.»;
- gate unknown: «Belum dapat ditentukan · 83% (target 60%)», then the reason. The existing `gerbang_tak_diketahui_arti` («… Muat ulang halaman ini nanti.») stays beneath it as the next step; the reason line repeats its first clause, so **drop the new reason line where `_arti` is shown**, and keep it only where `_arti` isn't drawn;
- non-certifying gate failed: «Belum mencapai target · 83% (target 60%)», then «Soal penting belum tepat.».

**Retire `mengajar.murid1.di_bawah_target`** («di bawah target»): it isn't in the word list, and every row now carries its verdict word.

## Row 2 fix 2: Second Eye's three questions (03:09Z, local `c9f75774`)

1. **`mengajar.murid1.di_bawah_target`: I retired it too broadly. Correcting myself.**
   - **Keep it** in `KisiTopik.tsx` and `KomposisiKelas.tsx`. There it is screen-reader text for an *objective* cell in a grid, not a chapter's verdict. «di bawah target» is the true description of one objective's figure, and the word list's verdict pairs are about the chapter.
   - **Replace it** in `mengajar/[kelas]/ulang/page.tsx` («di bawah target · 45%» in the «Minta membaca lagi» list). That is a learner's chapter result, a verdict, so it uses `mengajar.baris.putusan`: «Belum lulus · 45% (target 60%)», or «Belum mencapai target · …» by `bersertifikasi`.
   - So the key stays, for objective cells only.
2. **When the family is unknown, no verdict word at all.**
   - Choosing the non-certifying family by default could print «Mencapai target» on a certifying sitting that failed its gate, which would be false.
   - **Where the kind is known by type** (a Pemetaan Awal is never certifying), the non-certifying family is right.
   - **Where it is unknown** (the read failed, or a sitting from another class isn't grouped), show the figure only. New `mengajar.baris.angka`: «{nilai} (target {target})», the same in ID and EN.
3. **Yes.** «Belum dapat ditentukan · 83% (target 60%)» + `_arti` on a non-certifying sitting is right. It is true for either kind, and it says why: the gate data can't be read.

The rest of fix 2 as built matches my words, including «Tidak dapat dihitung» with no verdict word on an overridden sitting.

## Three outcomes, kept apart (the owner via Bob, 03:21Z, 1 Dec)

- **Belum lulus:** known, not met. **Belum dapat ditentukan:** not decidable yet. **Tidak dapat dihitung:** excluded. One outcome per text.
- **The teacher's own end** («tidak dihitung») is the excluded case with another cause, not a fourth outcome. It has its own words and no verdict.
- **The guard:** kata-terlarang v3 adds four rules, simulated at 0 hits on `9ec74b7c`. The reasons and the parts that stay a review rule are in `KATA-TERLARANG-CATATAN.md` §v3.
- **Sent to Second Eye** for row 6, to be copied to `selftest/kata-terlarang.json` like ARC-K01.

## Row 2 recapture judged (`9ec74b7c`, code `9c28b0d6`, `layar-row2/`, 30 PNGs), 1 Dec 03:25Z

**Verdict: not yet a PASS.** Two findings block it; a third should ride the same push.

**Confirmed right:**
- **Fix 1:** s3-hasil-ulang-berjalan. The banner and «Lanjutkan Uji Penguasaan» are the only next step, with no ulang_boleh or ulang_disetujui.
- **Fix 2:** word first, at all three widths (s4-guru-dua-kesempatan, s4-guru-tidak-dihitung). The in-force «Tidak dapat dihitung» carries no verdict.
- **The gate cell:** r6-guru-gerbang. «Belum lulus · 100% (target 60%)», then «Soal penting belum tepat.», then «Minta membaca lagi».
- **ARC-C209:** an in-force sitting that was overridden draws «Tidak dapat dihitung» rather than the no-evidence card.
- Every screen has 0px overflow.

**R2-A, blocking (layout): the history disclosure.**
- The chevron for «Kesempatan sebelumnya (1)» points left while the section is open, at 1280 and 320. At 390 it is a broken corner glyph, probably caught mid-rotation.
- At 1280 the chevron drops to its own line under the text.
- The history block sits in a narrow column at 1280: «Belum lulus · 0% (target 60%)» and «Sudah mengumpulkan · Tidak dapat dihitung» wrap on a 1900px page.
- **The fix:**
  - the summary is one row, with the label left and the chevron at the end;
  - the chevron points down when closed and up when open, with no transition in captures (`prefers-reduced-motion`);
  - remove the narrow max-width, so verdict lines stay on one line at 1280.

**R2-B, blocking (meaning, the three-outcome rule): the objectives come from an excluded sitting.**
- On s4-guru-tidak-dihitung, «Tujuan pembelajaran yang belum tercapai» says «Dari Uji Penguasaan terakhir …» and lists objectives.
- `tujuan_belum_tercapai` (migration 20270123130000) picks the latest sitting by `finalized_at`, whether or not that sitting counts.
- So the list is drawn from Kesempatan ke-2, which the same page calls «Tidak dapat dihitung». An excluded result must not feed what to study next.
- **The fix:** the list comes from the latest sitting that counts, and the lead names it. If no sitting counts, show no list.
- **Words** (new keys, educator):
  - `mengajar.murid1.tujuan_arti_dari`, shown only when the latest sitting doesn't count but an earlier one does:
    - ID: «Dari Kesempatan ke-{n}, Uji Penguasaan terakhir yang dihitung: tujuan yang belum tercapai, termasuk tujuan dari soal penting yang belum tepat. Ini yang perlu dipelajari lagi, bukan penilaian atas muridnya.»
    - EN: «From attempt {n}, the latest Mastery Check that counts: the objectives not reached yet, including those from important questions not right yet. This is what to study again, not a judgement of the learner.»
  - `mengajar.murid1.tujuan_tidak_dihitung`, shown when no sitting counts:
    - ID: «Belum ada Uji Penguasaan yang dihitung di kelas ini, jadi belum ada tujuan yang dapat ditunjukkan.»
    - EN: «No Mastery Check in this class counts yet, so there are no objectives to show.»
  - The existing `tidak_dihitung.lanjut` stays beneath.
- These words pass all 19 kata-terlarang v3 rules.
- The data side is Sharon's: whether an overridden sitting may feed any derived view. I'm asking via Bob.

**R2-C, same push (learner Hasil belajar, r6-hasil-belajar-l14):**
- With the empty track gone, the verdict «Lulus.» is now the smallest, greyest thing in the row, under «6 dari 6 soal».
- On a certifying row the word is the point. Put it first, at the count's weight: «Lulus · 6 dari 6 soal».

**Not mine for row 2, carried:** the staff header wraps to two rows at 320 (AR-H), and the «2026/27» crumb (AR-G).

## A sitting with no official result (Sharon C-RW1; Second Eye 03:24Z), 1 Dec 03:30Z

- **A new row key, educator:** `mengajar.baris.tanpa_hasil_resmi`
  - ID: «Tidak ada hasil resmi untuk kesempatan ini.»
  - EN: «There is no official result for this attempt.»
- **Where:** in the verdict line's place, under «Hasil yang berlaku · Kesempatan ke-n», with no figure and no verdict word. The same words go on an earlier attempt that has no row and no L-134 signal.
- **Why not the candidates:**
  - `mengajar.murid1.hasil_kosong` speaks for the whole learner, so it is false on a single row.
  - `laporan.metrik.belum_ada_bukti` speaks of «angka ini», a figure the row doesn't show.
- **It names no cause.** A preview or demo channel is not the teacher's business on this row, and naming it would hint at why.
- **It is not one of the three outcomes:** no verdict, not excluded, not undecided.
  - kata-terlarang v3.1 adds `tanpa-hasil-resmi-netral`: no «dihitung / counted / lulus / passed / ditentukan / decided / target» on this key.
  - «Tidak dapat dihitung» stays reserved for the L-134 signal (`dihitung = false`), as Sharon ruled.

## R2-B settled (Sharon 03:33Z via Second Eye 03:37Z), 1 Dec 03:42Z

- **My correction:** R2-B's premise was wrong. `tujuan_belum_tercapai` reads only `scoped_official_*` (OFFICIAL evidence), so an overridden sitting never feeds the list. Per objective, the list already comes from the latest sitting that counts. I read the `finalized_at` ordering without the view it runs over.
- **What remains true:** when the latest sitting doesn't count, the lead «Dari Uji Penguasaan terakhir …» points the teacher at the wrong sitting.
- **My choice: (b), a lead without an ordinal.** No change to the database's shape.
  - The list can draw on more than one sitting, so naming one «Kesempatan ke-{n}» would be untrue as well as costly.
- **`mengajar.murid1.tujuan_arti_dari` is retired before it was built.**
- **New key `mengajar.murid1.tujuan_arti_dihitung`,** shown only when the latest sitting doesn't count (the L-134 signal or no official result) and an earlier one does:
  - ID: «Dari Uji Penguasaan murid ini di kelas ini yang dihitung: tujuan yang belum tercapai, termasuk tujuan dari soal penting yang belum tepat. Ini yang perlu dipelajari lagi, bukan penilaian atas muridnya.»
  - EN: «From this learner's Mastery Checks in this class that count: the objectives not reached yet, including those from important questions not right yet. This is what to study again, not a judgement of the learner.»
- **Otherwise:** `tujuan_arti` stays as it is. `tujuan_tidak_dihitung` is unchanged.
- **Word check:** v3.1 gives 0 hits on these words.

## Row 2 recapture 2 judged (`36b1935d`, code `dae070be`, 33 PNGs, reduced motion), 1 Dec 04:02Z

**Met:**
- **R2-A:** the summary is one row, with the chevron at its end, at all three widths. It points down when closed (`-tutup-`) and up when open. Nothing wraps at 1280.
- **R2-B:** `tujuan_arti_dihitung` shows on s4-guru-tidak-dihitung. Where the latest sitting counts, `tujuan_arti` stays (s4-guru-dua-kesempatan).
- **C-RW1:** met. The «Minta membaca lagi» list puts the word first. Fix 1, the gate cell and ARC-C209 are unchanged.

**One line left, R2-C at 390 and 320:**
- On r6-hasil-belajar-l14, «Lulus · 6 dari / 6 soal» breaks inside the count.
- **The fix:** the count is one unit (`white-space: nowrap` on «6 dari 6 soal»). The line may break only after «·», and at 320 it fits whole anyway.

**Verdict:** row 2 PASSES as soon as r6-hasil-belajar-l14 at 390 and 320 shows the count whole. Nothing else needs recapturing.

## §9 settled for row 4 (Second Eye 04:28Z), 1 Dec 04:36Z

**1. Two helpers, one per intent.** Second Eye's proposal is right.
- **`format.durasi` stays** for waits (DAISY-13): rounded up and spelled out, so a wait is never shown shorter than it is.
- **New `format.sisa`** for time left. It is what §9's «duration rule» means, and it rounds down, so it never promises time that isn't there:
  - under 1 minute: «kurang dari 1 menit» / «less than 1 min» (never «0 menit»);
  - under 60 minutes: «{n} menit» / «{n} min»;
  - under 48 hours: «{n} jam» / «{n} h»;
  - otherwise: «{n} hari» / «{n} days». n is always 2 or more here, so no singular is needed.
- **Placeholder name:** the `{durasi}` in §9's keys is filled by `format.sisa`.

**2. The time-left family, confirmed in these words.** Each key moves from «{n} menit» to `{durasi}` = `format.sisa`:

| Key | ID | EN |
|---|---|---|
| `atur.meta.sisa` | «sisa {durasi}» | «{durasi} left» |
| `atur.meta.ditahan` | «Ditahan · sisa {durasi}» | «On hold · {durasi} left» |
| `sync.lanjut_sisa` | «Lanjutkan · sisa {durasi}» | «Continue · {durasi} left» |
| `pengerjaan.dilepas_henti` | «Asesmen ini ditahan selama penghentian. Sisa waktu Anda: {durasi}.» | «This assessment was held during the stop. Your time left: {durasi}.» |
| `atur.lanjut.arti` | «Murid melanjutkan dengan sisa waktu yang tersimpan, {durasi}. Waktu tidak ditambah.» | «The student continues with the preserved time, {durasi}. No time is added.» |

- **These stay in minutes**, because they are an amount added, not time left: `atur.waktu.menit`, `atur.waktu.tanya`, `atur.waktu.ok`, `sync.waktu_ditambah`.
- **Suggested plants:**
  - 259191 minutes gives «sisa 179 hari»;
  - 59 seconds gives «kurang dari 1 menit»;
  - 1 day 23 hours 59 minutes gives «47 jam»;
  - 24 hours gives «24 jam» / «24 h»;
  - 48 hours gives «2 hari» / «2 days».

## Row 2 PASS (`74cf1858`, code `d0c927c1`), 1 Dec 04:38Z

- **The fix holds:** r6-hasil-belajar-l14 at 390 and 320 keeps «6 dari 6 soal» whole, breaking only after «Lulus ·». At 1280 the line is whole. Overflow is 0px.
- **Row 2 words and screens: PASS.** The rest of the set is recaptured unchanged on the same head, as judged at `36b1935d`.
- **Polish for AR-H, not blocking:** at 390 the right-aligned figure column is narrower than its card allows, so the line still breaks. A `min-width: max-content` on the figure column, or stacking it under the chapter name below 480px, would keep «Lulus · 6 dari 6 soal» on one line.

## Row 4 words judged (`b5b1c773`), 1 Dec 05:22Z

**Word check:** 27 SAMA, 0 BEDA, 3 BELUM. The three BELUM are `siklus.di.penguasaan_berjalan` and `rekomendasi.dari.*`, which belong to rows 3 and 7. kata-terlarang v3.1 gives 0 hits on the AR-C rules. The 30 hits on AR-G rules are reported only.

**Placement as Second Eye describes it:** right. `sisa_lima` appears once, never on a held sitting, never once the time is past. «Tambah waktu» uses the primary style.

**One fix, mine: `pengerjaan.sisa_lima` makes a false promise.**
- It shows at «5 minutes or less», and a learner who opens or reloads with 3 minutes left would read «Sisa 5 menit». Beside the clock's «Sisa waktu 3 menit», it contradicts itself.
- New words:
  - ID: «Waktu tinggal kurang dari 5 menit. Jawaban yang sudah tersimpan tetap dinilai.»
  - EN: «Less than 5 minutes left. Answers already saved are still scored.»
- `arc-harapan.json` is updated to match.

**Second Eye's four questions:**
1. **{waktu} in `hasil.diakhiri_guru`:** keep the full label («25 Nov 2026, 18.41 WITA»). A result is read on later days. In EN, use «on {waktu}» rather than «at {waktu}», since the value starts with a date: «Your teacher ended this {instrumen} on 25 Nov 2026, 18.41 WITA. …». The ID wording stays as built.
2. **The EN separator:** not in row 4. It becomes its own item, because the helper is global and has many pins. Until then EN keeps the helper's «03.20». §9's «03:20» is deferred, not dropped. It's carried to AR-H.
3. **`sisa_jadwal` on a windowed sitting:** confirmed. Replace the elapsed clock whenever a deadline exists, and keep the Pemetaan Awal as it is (dots, no clock). One condition: when a sitting has both a timer and a schedule close, show the **earlier** of the two. On a held sitting, show the held state, not a running count.
4. **{tanggal} in `atur.tanpa_batas`:** OK, with the zone kept on the time-only form too: «jadwal ditutup 17.41 WIB», never a bare «17.41».

## Row 4 words re-checked (`3f61af1e`), 1 Dec 05:30Z

- **Word check:** 27 SAMA, 0 BEDA, 3 BELUM (rows 3 and 7), after updating `arc-harapan.json` to the EN «on {waktu}».
- **`sisa_lima`, `diakhiri_guru` EN, the held clock slot and the zone on the time-only form:** all built as asked.
- **«The earlier of the two» holds by construction.** The schedule's close is copied into the sitting's deadline at the start, and only «Tambah waktu» moves it later, for real. So the player shows the server's deadline exactly. Accepted.
- **Where «Tanpa batas waktu» appears** is with Sharon. Its words are unchanged either way.
- **Row 4 words: PASS.** The screens wait for captures at 1280, 390 and 320, including a sitting resumed with under 5 minutes left and a held sitting's clock slot.

## Row 4 screens judged (`afc67d03`, code `aeba1e2a`, 23 PNGs), 1 Dec 06:40Z

I read each screen twice: against the word list, then as someone seeing it for the first time.

**Right:**
- **`hasil.diakhiri_guru`:** directly under the decision, quiet, with the full date.
- **The not-counted banner:** the notice, then «Anda dapat memulai lagi selama jadwalnya masih terbuka.», in one calm info block.
- **«Sisa waktu 40 menit»** replaces the elapsed clock.
- **The Atur panel:** «Tambah waktu» in the primary style; «Tanpa batas waktu · jadwal ditutup 15.30 WIB» with the zone and no «Tambah waktu».
- **The held clock slot does not crowd the bar at 320.** It wraps to two lines above the buttons, as you said.
- Overflow is 0px everywhere.

**R4-A, blocking: the 5-minute notice is where nobody will see it.**
- It sits below the answer buttons and runs straight on from the answer hint «Pilih satu jawaban dulu.», in the same grey paragraph. A learner reads it as part of the hint, if at all.
- **The fix:** put it directly under the clock line «Sisa waktu 4 menit», on its own line, as `role="status"`. Keep it quiet, not in danger red. The clock and the notice belong together.

**R4-B, blocking (a fact I need): the held player still invites answering.**
- In r4-pemain-ditahan, the slot says «Asesmen ini ditahan. Guru Anda akan memutuskan kelanjutannya.» But the options, «Simpan jawaban ini», «Tandai soal ini» and a live «Berikutnya» all look active.
- A learner will keep answering. The question is whether a held sitting accepts saves.
  - **If not:** the player must not look answerable. Show the held state as the page: the message, with the options and controls disabled, and «Simpan & Jeda» left as the way out.
  - **If yes:** the message must say so. Proposed words: «Asesmen ini ditahan. Jawaban Anda tetap tersimpan; guru Anda akan memutuskan kelanjutannya.» / «This assessment is on hold. Your answers are still saved; your teacher will decide what happens next.»
- The fact is Sharon's, or the server's. I'm asking Second Eye.

**R4-C, same push (a removal): the start page says «Ditutup» twice.**
- The facts card has «DITUTUP Selasa, 1 Des 2026», and right under it, «Ditutup pukul 15.30 WIB (sisa 2 jam)».
- **The fix:** one fact. The card's value becomes «Selasa, 1 Des 2026, 15.30 WIB», with a second quiet line below it: new key `siklus.ditutup_sisa` «sisa {durasi}» / «{durasi} left» (`format.sisa`).
- `siklus.ditutup_pukul` is **retired**, together with its separate line.

**R4-D, same push: the result page's order.**
- «Anda dapat mengerjakan Uji Penguasaan lagi sesuai aturan sekolah. …» is wedged, in larger dark type, between the reading list's grey note and the count line.
- **The fix:** move it to directly above «Apa berikutnya». It is the next step, so it goes beside the next-step button, at body size.
- New order: decision → teacher-ended line → Baca lagi (list and note) → count line and its note → retake line → button.

**R4-E, for Bob's ledger (a question, not mine to fix):** Second Eye's A1 finding may be wider than one learner.
- On r4-atur-*, all nine learners read «Belum mengerjakan» («Sudah mengumpulkan · 0»), including those named Dinilai, Serah, Tahan and Tenggat.
- If those fixtures have Uji Penguasaan sittings in this class, the teacher's list is wrong for more than the approved-attempt chain. If their states belong to another assessment, it's only fixture naming.

**Noted for AR-H, not row 4:** the Atur panel stacks three full forms at once (Tambah waktu, Akhiri sesi, Izinkan lanjut). «Akhiri sesi» shows no button of its own until a choice is made, so it reads as part of the form below it. On first sight, that's heavy.

**Verdict:** row 4 screens are not yet a PASS. R4-A and R4-B block; R4-C and R4-D should ride the same push.

## Row 4 answers (the build session 06:45Z, `0ced9add`), 1 Dec 06:52Z

**R4-B, the fact:** a held sitting refuses saves, hand-ins, and the learner's own pause and resume (PR170 SITTING_FROZEN). So the player is fully locked. Right.
- **One change to the words:** the slot must not say only «Ditahan». A learner seeing a locked screen with one word doesn't know why or what happens next.
- **The fix:** show the full `siklus.kartu.ditahan`, «Asesmen ini ditahan. Guru Anda akan memutuskan kelanjutannya.», then the «Kembali ke Belajar» link.

**R4-C, the words:** confirmed, with one change. The line stands on its own beneath the date, so it starts with a capital.
- `siklus.ditutup_sisa`: «Sisa {durasi}» / «{durasi} left».

**R4-D, my ruling: (b). The §3 order stands, and the reorder is withdrawn.**
- The order (decision, revisit, retake, counts, not shown) is deliberate. The retake is the step after revisiting. The counts and «not shown» are the fine print. Re-pinning D2R-H08 to fix something on the screen would undo an order chosen for meaning.
- **What I saw is a spacing fault, not an order fault.** The retake line is glued to the revisit list's grey note and the counts' grey note, so it reads as wedged between them.
- **The fix:** give the retake line block spacing before and after it, the same gap as between the result's blocks. Keep its body size. D2R-H08 is unchanged.

**R4-E:** understood. It's how the capture world is built; only «Masuk» has sittings here. The ledger finding is just that learner's chain: an approved retake surviving a not-counted ending reads «Belum mengerjakan» while a sitting is open.

## Row 4 recapture judged (`72402feb`, code `76ddcb50`, `layar-row4c/`, 24 PNGs), 1 Dec 08:35Z

**Met:**
- **R4-A:** the notice is on its own line directly under «Sisa waktu 3 menit».
- **R4-B:** the held player says the full sentence, then «Kembali ke Belajar», and every control is disabled.
- **R4-C:** one «DITUTUP», showing «Selasa, 1 Des 2026, 16.57 WIB», then «Sisa 2 jam».
- **R4-D (b):** the retake line is its own block, with the result's gap before and after it. The §3 order is unchanged.
- **L-163:** «Murid A1 Masuk» now sits under «Sudah mulai, belum mengumpulkan · 1».
- Overflow is 0px.

**Two lines to fix before PASS:**
- **R4-F, the locked player:** the held player still shows the answer hint «Pilih satu jawaban dulu.» under its disabled buttons. It tells the learner to do something the screen won't let them do. Hide the hint whenever the player is locked (held or ended).
- **R4-G, L-163's row:** before the fix, Masuk's row said «kesempatan tambahan»; now the meta reads only «Mulai 14.47 WIB · sisa 40 menit». The teacher loses which attempt is open.
  - **The fix:** prefix the existing `hasil.percobaan_ke`, giving «Kesempatan ke-2 · Mulai 14.47 WIB · sisa 40 menit». No new key is needed.

**The L-163 word question:** «Sudah mulai, belum mengumpulkan» is right. The Badge describes the sitting now open, and a teacher needs to know the learner is mid-sitting. With R4-G's «Kesempatan ke-2» in front of it, the earlier hand-in is implied without a second Badge.

**Verdict:** row 4 screens PASS once R4-F and R4-G show at 390 and 320 (r4-pemain-ditahan, r4-atur-berbatas). Nothing else needs recapturing.

## Row 3 questions (the build session 08:41Z), 1 Dec 08:50Z

**1. A Pemetaan Awal approval uses the full action words too.**
- The card: `siklus.kartu.sekali_lagi` «Pemetaan Awal dapat dikerjakan sekali lagi.», with the existing `siklus.aksi.pemetaan` «Mulai Pemetaan Awal» / «Start the Initial Mapping».
- **Why:** a bare «Mulai» on the home card doesn't say what starts. The two instruments should follow one pattern, the card sentence plus the named action. That's one product, not two rules.
- **A1-A03 is re-pinned** to «Mulai Pemetaan Awal», with this ruling cited. `siklus.habis` never shows while either kind of approval waits.

**2. §11 R-1: keep the ordinary status line, and retire the optional `siklus.kartu.di_atas`.**
- «di atas» is a direction on the page, not a state. It means nothing to a screen reader, and it becomes false if the layout ever moves the card.
- The ordinary status line already tells the learner where they are, and the card above is the prominent part. Fewer new words.

**3. L-59 goes to row 5 with C-5: no objection.**
- It's better to build it whole than half here. It needs §8's eyebrows and C-5's KUAT rule to be true.
- **Condition:** Bob's row 5 entry names L-59 explicitly, so it can't drop out of AR-C. I check it with C-5.

**L-46 and L-64** are built as written; I'll check their words when they land.

## Row 3: two more step states (Sharon 08:44Z, via the build session), 1 Dec 08:55Z

The `siklus.di.*` lines are headings (h2, the card's status line, the top card's heading), and their siblings are short: «Siap untuk Uji Penguasaan», «Selesai». So each state gets a short heading, plus one `_arti` line beneath it for the explanation.

**A. Handed in, result not ready yet** (SUBMITTED, not FINALIZED); no button:
- `siklus.di.penguasaan_dikumpulkan`: «Uji Penguasaan sudah dikumpulkan» / «The Mastery Check is handed in».
- `siklus.di.penguasaan_dikumpulkan_arti`: «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.» / «Its result is being prepared. You don't need to do anything.»
- **Why:** with no button, a learner's first question is «did I do something wrong, should I do something?». The second sentence answers it, and it's true: no action is possible.

**B. Ended without counting, no longer on offer;** no «Mulai»:
- `siklus.di.penguasaan_berakhir`: «Uji Penguasaan sudah berakhir» / «The Mastery Check has ended».
- `siklus.di.penguasaan_berakhir_arti`: «Tanyakan langkah berikutnya kepada guru Anda.» / «Ask your teacher what comes next.»
- **No verdict word,** under the three-outcome rule. I'm adding both B keys to the scope of v3.1's `tidak-dihitung-tanpa-putusan`.

**A question before B is built: «expired».**
- §9's `sisa_lima` rests on the fact that an expired sitting is scored: `finalize_session` scores what was saved.
- So an expired sitting normally becomes a result. It is not «ended without counting».
- If B includes every EXPIRED sitting, a learner whose time ran out would read «sudah berakhir, tanyakan guru» while their result is being prepared, which contradicts `sisa_lima`.
- **My rule:**
  - an expired sitting waiting to be scored reads as **A**, with its own heading `siklus.di.penguasaan_waktu_habis`, «Waktu Uji Penguasaan sudah habis» / «The Mastery Check's time is up», and A's `_arti`;
  - B is only for a sitting that will produce no result: one ended as not counted, or one Sharon names.
- Please confirm which expired cases produce no result.

## Row 4 PASS (`021eaad0`, code `4ccffe51`, `layar-row4d/`), 1 Dec 09:00Z

- **R4-F:** the held player at 390 and 320 shows the full sentence and «Kembali ke Belajar», with every control disabled and no answer hint.
- **R4-G:** Masuk reads «Kesempatan ke-2 · Mulai 15.41 WIB · sisa 40 menit» under «Sudah mulai, belum mengumpulkan». A first attempt carries no ordinal.
- **Row 4 words and screens: PASS.** The rest of the set stands as judged at `72402feb`. Overflow is 0px.
- **Carried to AR-H:** the Atur panel's three stacked forms.

## Row 3 words checked (`55c26aa0`), 1 Dec 09:05Z

- **Word check:** 32 SAMA, 0 BEDA, 2 BELUM. The two BELUM are `rekomendasi.dari.*`, for row 5.
- **`arc-harapan.json` updated:** it now covers A and B, drops the retired `siklus.ditutup_pukul`, and adds `siklus.ditutup_sisa`.
- **L-59 is named in row 5** (Bob, 89d556a9), so my condition is met.
- **Waiting on:** Sharon's answer on «expired» (`penguasaan_waktu_habis`), then the row 3 captures.

## Row 3 «expired» settled (Sharon 08:59Z; `4737f225`), 1 Dec 09:15Z

- **Built as I asked.** Every EXPIRED sitting is scored in time, so it reads `siklus.di.penguasaan_waktu_habis` with the shared `_arti` «Hasilnya sedang disiapkan. …» and no start. «berakhir» is only for a sitting with no result that's no longer on offer.
- **Word check at `539791f2`:** 33 SAMA, 0 BEDA, 2 BELUM. The two BELUM are `rekomendasi.dari.*`, for row 5.
- **One edge to see in the captures:** Sharon's rule says «a sitting past its deadline not yet closed stays berjalan», so for up to about five minutes the home shows «Lanjutkan Uji Penguasaan» for time already spent.
  - **What I need to see:** the player opened in that window does not invite answering. The clock reads «kurang dari 1 menit», never a negative or «0 menit». A save is refused with the ordinary time-up message, not an error.
  - **If it isn't so:** in that window, the step line should read `waktu_habis`.

## Row 3 captures judged (`4f7fd946`, code `0bbf936a`, `layar-row3/`, 42 PNGs), 1 Dec 10:50Z

A sub-agent read every 390 and 320 capture as a second reader. I checked its findings against the images myself; this verdict is mine.

**Right:**
- **Home, sekali lagi:** «Uji Penguasaan dapat dikerjakan sekali lagi.» with «Mulai». No `habis`.
- **Home, berjalan:** one «Lanjutkan», and the lower card shows its status line only (R-1).
- **Home, dikumpulkan:** the heading and `_arti`, with no button.
- **Panel, semua dibaca (L-46):** right.
- **Panel, berakhir:** right.
- Overflow is 0px.

**Two captures are missing:**
- `r3-panel-siap-lagi-*` is byte-identical to `r3-panel-semua-dibaca-*`, so the «ready again after a not-counted ending» state was never captured.
- The 320 `lewat-tenggat` world was still IN_PROGRESS (LOG.txt); only the 390 shots are past the deadline.

**R3-A, blocking: the step card contradicts itself.**
- In the panel's dikumpulkan and waktu-habis states, «Anda tidak perlu melakukan apa pun.» is followed by the map's «Mulailah dari kartu paling atas. Urutannya sudah disusun untuk Anda.».
- In berjalan and sekali-lagi, the same map line competes with the step's own button.
- **The rule:** the map's intro belongs to the reading steps only. On every Uji Penguasaan step state, the step card shows its heading, its own line, and its own button (if it has one), and nothing else.
- **Also:** on the panel, sekali-lagi shows `siklus.kartu.sekali_lagi` as its line, like the home. It doesn't currently say «dapat dikerjakan sekali lagi».

**R3-B, blocking: «Apa berikutnya» with an approved retake** (r3-lanjut-sekali-lagi).
- «Kesempatan berikutnya sudah disetujui.» and «Mulai Uji Penguasaan» sit directly on top of the amber «Belum lulus. Bab ini sudah selesai dikerjakan.».
- «sudah selesai» is false once a retake is approved, and the button reads as part of the warning.
- **The fix:** while a retake is approved, this page doesn't show the verdict card. The verdict stays on the result page, which is one tap back («← Hasil»). The page shows:
  - the approval line;
  - «Mulai Uji Penguasaan»;
  - beneath, as a secondary link, the existing «Lihat bagian yang perlu dipelajari lagi».

**R3-C, same push (a removal): home, berakhir.**
- The card adds the unchanged teacher-ended notice «Asesmen ini tidak dihitung dan tidak memakai kesempatan Anda. Jawaban yang sudah tersimpan tetap ada.».
- Under «sudah berakhir · tanyakan guru», «tetap ada» suggests something can be resumed, and the panel doesn't show the notice.
- **The fix:** in the berakhir state, show the heading and its `_arti` only, as the panel does. The notice stays where a restart is possible (r4-mulai-tidak-dihitung).

**R3-D, blocking: between the deadline and the close.** The build session's finding is confirmed at 390. Thirty seconds past the deadline, the player says «Sisa waktu kurang dari 1 menit», invites answering, and a save reports «Tersimpan». It never says the time is up.
- **The player, once the deadline has passed** (by the server's deadline, not when the close job runs):
  - it locks exactly as a held sitting does (every control disabled, no answer hint);
  - its clock slot shows new `pengerjaan.waktu_habis`: «Waktu sudah habis. Jawaban yang sudah tersimpan akan dinilai.» / «Time is up. Answers already saved will be scored.», then «Kembali ke Belajar».
  - These words are true whatever Sharon rules about live answers inside the grace period: they speak only of saved answers.
- **The home in that window:**
  - it shows `siklus.di.penguasaan_waktu_habis` with its `_arti`, and no «Lanjutkan»;
  - this is a display rule only; the state stays `berjalan` in the database, as Sharon ruled;
  - it needs her agreement, so I'm asking through Bob.
- **Recapture:** the 320 world must actually be past the deadline.

**Not row 3, for Bob's ledger:**
- On a «Pilih semua …» (choose all) question, the player's hint says «Pilih satu jawaban dulu.» (choose one). The hint should follow the item type. Proposed new key `pengerjaan.pilih_dulu_banyak`: «Pilih paling sedikit satu jawaban dulu.» / «Choose at least one answer first.»
- «SUDAH KUAT» next to «bukan pernyataan penguasaan» is C-5's to settle in row 5.
- At 320 the header takes about 245px before the first card. This is carried to AR-H with the learner bar.

**Verdict:** row 3 is not yet a PASS. R3-A, R3-B and R3-D block, R3-C rides the same push, and the two missing captures are needed.

## The player between deadline and close (Sharon C-R3-G1, 10:46Z), 1 Dec 11:00Z

This replaces my R3-D player wording, which assumed nothing was still sending. Each state is one status line, in the clock's place, with `role="status"`.

**1. Two states:**
- **While answers made before the deadline are still sending:** `pengerjaan.waktu_habis_kirim`
  - ID: «Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka.»
  - EN: «Time is up. Your answers are being sent. Keep this page open.»
  - No link in this state; leaving could stop the send.
  - If a send fails and retries, the line stays as it is. It never says «gagal» while a retry is pending.
- **Once nothing is left to send:** `pengerjaan.waktu_habis`
  - ID: «Waktu sudah habis. Jawaban yang sudah tersimpan akan dinilai.»
  - EN: «Time is up. Answers already saved will be scored.»
  - Then «Kembali ke Belajar».

**2. What the learner can do:**
- The same lock as a held sitting. The current question stays visible but disabled, and nothing is answerable. There's no answer hint, and no «Simpan & Jeda», «Daftar soal», «Tandai», «Kumpulkan», «Kembali» or «Berikutnya».
- The only action is «Kembali ke Belajar», and only once sending is finished.
- There's no read-only browsing of the other questions. Moving through them invites changing them, and Sharon's rule is «no answerable item».

**3. When the closer ends the sitting,** the ordinary deadline-ending notice takes over, as today. Its words must agree that saved answers are scored. I'll check that in the recapture.

**The home in that window:** this is still my proposal, `siklus.di.penguasaan_waktu_habis` with no «Lanjutkan». It's with Sharon via Bob.

## Row 3 fixes, as reported (build session 11:03Z; local, not yet pushed), 1 Dec 11:10Z

- **R3-A, R3-B, R3-C and the R3-D lock** are built as asked. I'll judge them on the recapture.
- **The «missing» siap-lagi capture: accepted, and I withdraw that point.** «Ready again after a not-counted ending» is the same state, siap, as «every lesson read». The start page already explains the ending in its banner (r4-mulai-tidak-dihitung). A second explanation on the panel would only add words, so no new line.
- **The «missing» 320 past-deadline capture: withdrawn.** IN_PROGRESS 30s after the deadline is exactly the window. My second reader read the status logged after the save as the state of the capture, and I passed that on without checking the log's timing. Logging the deadline, `now()` and the status at each capture settles it.
- **Still owed in R3-D:** the «still sending» state, `pengerjaan.waktu_habis_kirim` (my 10:58Z words), shown before `pengerjaan.waktu_habis` while answers made before the deadline are still queued. The report shows only the second state.

## Row 3 recapture judged (`5d6639aa`; `layar-row3/`, `layar-row3-g/hijau-45aaa17e/`), 1 Dec 11:48Z

**Met:**
- **R3-A:** the four panel step states show their heading, their own line and their button. No map intro on them; sekali-lagi carries `siklus.kartu.sekali_lagi`.
- **R3-B:** «Apa berikutnya» with an approved retake shows the approval line, then «Mulai Uji Penguasaan», then «Lihat bagian yang perlu dipelajari lagi», with no verdict card.
- **R3-C:** the berakhir card shows its heading and `_arti` only.
- **siap-lagi:** logged as TERMINATED / TEACHER_NOT_COUNTED. It's identical to semua-dibaca by design, as agreed.
- **R3-D and C-R3-G1:**
  - the home in the window reads «Waktu Uji Penguasaan sudah habis» with no «Lanjutkan»;
  - the player locks;
  - «… sedang dikirim. Biarkan halaman ini terbuka.» shows with no link while an answer is queued;
  - then «… akan dinilai.» and «Kembali ke Belajar»;
  - the answer arrived as LATE_SYNC and was scored;
  - the device clock 3 minutes fast or slow is judged on the server's clock (HASIL.txt all PASS).
- Overflow is 0px.

**One line left, R3-E (g1-antre-kirim, 390 and 320):**
- While offline, the player bar's note «Sedang luring. Jawaban Anda disimpan dan dikirim saat tersambung lagi.» is squeezed beside the disabled «Simpan & Jeda» and «Daftar soal». At 320 it falls to one word per line.
- That's the most anxious moment a learner can have in a sitting.
- **The fix:** the offline note takes its own full-width row under the status line, at every width. It never shares a row with buttons.
- **The words are fine together:** «sedang dikirim» says what is happening, and «luring … saat tersambung lagi» says why it's waiting.

**Verdict:** row 3 PASSES as soon as g1-antre-kirim at 390 and 320 shows R3-E, with r17 green. Nothing else needs recapturing.

## Row 3 PASS (`2764702c`, code `060d2bba`), 1 Dec 12:25Z

- **R3-E:** g1-antre-kirim at 390 and 320 puts the offline note on its own full-width row under the status line, in three lines at 320. The disabled buttons sit on the row below. HASIL.txt is all PASS.
- **Row 3 words and screens: PASS.** It closes with r18 green.

## Row 5 pre-review: two answers (the build session 12:16Z)

**1. The eyebrows are §8's «Saran dari …», not «Dari …».**
- «Saran» tells the learner it's a suggestion and not a judgement. That's the point of C-5 for a learner who just read «Belum lulus».
- The record can say «Dari»; the screen says «Saran dari Pemetaan Awal» / «Saran dari Uji Penguasaan, Kesempatan ke-{n}».

**2. KUAT on /peta, and `map.tingkat.arti`:**
- **/peta counts as «beside a certifying result»** once the chapter has a certifying Uji Penguasaan result in force. From then on, the Pemetaan Awal block shows no «Sudah kuat». The cards keep their reading order.
  - A learner told «Belum lulus» and then «Sudah kuat» for the same objective hears two contradictory things.
  - Before any certifying result, KUAT stays as it is.
- **`map.tingkat.arti` follows what's on the screen:**
  - it stays while any tier mark (any `map.tier.*`) is still shown in that block;
  - it goes when no tier mark is shown, since there's nothing left to explain;
  - it never sits under a block with no tier marks.

## Row 5 design pre-review (ARC-BUILD «Row 5 (C-5 + L-59): DESIGN», `2764702c`), 1 Dec 12:30Z

**The design is agreed from the human-experience side.** Two separate blocks, each with its own eyebrow, and neither computed from the other. That is what a learner needs: two sources, each named.

**A correction to my 12:22Z answer on KUAT.**
- The design drops the KUAT **cards**, not only their label, and that's better: a card saying «Anda boleh membacanya sekilas» beside a certifying «Baca lagi» is the contradiction itself.
- So beside a certifying result, the KUAT cards go and the other cards keep their order.
- **If every card was KUAT,** the Pemetaan Awal block isn't drawn at all, eyebrow included. An eyebrow over an empty block says nothing. The Uji Penguasaan block then guides alone.
- **`map.tingkat.arti`** follows the same rule: it shows only while a tier mark is shown in that block.

**The open-retake question, mine with Sharon:**
- The eyebrow «Saran dari Uji Penguasaan, Kesempatan ke-{n}» already names which attempt.
- The step card above says «Uji Penguasaan sedang berjalan». A further «Hasil percobaan sebelumnya» would say the same thing a third time.
- **«percobaan» is never shown on a learner's screen;** the word is «kesempatan» (kata-terlarang `percobaan-untuk-kesempatan`).
- So no extra line; the eyebrow is enough.

**The non-certifying post result** is Sharon's call. On the words, the post block reads «Baca lagi» from `bagianUlang` as the result page does, and it never shows KUAT in a post block.

**L-165:** agreed as scoped. `pengerjaan.pilih_dulu_banyak` for MCQ_MULTI.

**Captures I'll want (1280/390/320):**
- the chapter page and /peta: after a certifying not-yet-passed result; after a pass; with a retake open;
- one view where every Pemetaan Awal card was KUAT.

## End of day (`ar79/ar-c` `8f063ff9`), 1 Dec 14:25Z

- **Word check:** 36 SAMA, 0 BEDA, 2 BELUM. The two BELUM are `rekomendasi.dari.*`, for row 5. That covers `pengerjaan.pilih_dulu_banyak` (L-165), `waktu_habis` and `waktu_habis_kirim`.
- **Full runs:** r18 green (row 3 closed) and r19 green (L-165 in), as ARC-BUILD records them. They're local runs; the `[skip ci]` record commits carry no GitHub checks.
- **My verdicts:**
  - rows 2, 3 and 4: PASS (words and screens);
  - row 6: words PASS;
  - row 5: design agreed, code tomorrow;
  - then the AR-C FINAL PASS on the frozen sha, with green runs.
- **Carried to AR-H:**
  - the figure column at 390 («Lulus ·»);
  - the Atur panel's three stacked forms;
  - the 320 header height;
  - the EN time separator.

## Row 5 words (`6dc6e8f2`, code `79eaad1e`, r21 green), 1 Dec 20:20Z

- **Word check:** 38 SAMA, 0 BEDA, 0 BELUM. Every AR-C key is now built in my words. kata-terlarang's AR-C rules give 0 hits.
- **No eyebrow when there's no ordinal,** never a raw «{n}». Right.
- **Order: the Uji Penguasaan block first, then the Pemetaan Awal. Keep it.** The latest result's «Baca lagi» is the learner's next step; the Pemetaan Awal is the earlier picture. Read top-down, the page says first what to do now.
- **The h2 «Peta bacaan Anda» stays** over both blocks. Both blocks are reading guidance, and the name matches the cycle's step «Peta Bacaan Personal». A new word would add churn without adding meaning; the eyebrows already say where each block came from.
- **Row 5 words: PASS.** The screens wait for the captures.

## Row 5b: the learner's result with no verdict (Sharon C-R5-1; Second Eye 20:45Z), 1 Dec 20:55Z

On the learner's result page, each state below replaces the verdict banner, the count line and «Baca lagi». The headings are the same words the teacher and Hasil Belajar already use, so every surface says one thing.

**1. Set aside by an integrity review (L-134):**
- `hasil.tidak_dihitung`, heading:
  - ID: «Tidak dapat dihitung»
  - EN: «Can't be counted»
- `hasil.tidak_dihitung_arti`, meaning:
  - ID: «Kesempatan ini tidak dihitung sebagai hasil. Tanyakan langkah berikutnya kepada guru Anda.»
  - EN: «This attempt isn't counted as a result. Ask your teacher what comes next.»
- **Why these words:**
  - it never says why, as for the teacher;
  - it does name the next step, because a learner with no verdict and no next step is stranded;
  - it says nothing about whether an attempt was used, because that isn't the learner's to infer here.
- **Not to be confused with `siklus.kartu.tidak_dihitung`**, which is the teacher-ended case, a different cause with its own words.

**2. Non-official channel (no official result):**
- `hasil.tanpa_hasil_resmi`, heading:
  - ID: «Tidak ada hasil resmi»
  - EN: «No official result»
- `hasil.tanpa_hasil_resmi_arti`, meaning:
  - ID: «Kesempatan ini bukan pengerjaan resmi, jadi tidak ada hasil yang dicatat untuk bab ini.»
  - EN: «This was not an official sitting, so no result is recorded for this chapter.»

**3. The home card and Hasil Belajar reuse the heading as their short word:** «Tidak dapat dihitung» / «Tidak ada hasil resmi». No third word.

**4. «Kesempatan ke-{n}» is kept, alone** (`hasil.percobaan_ke`), under the heading.
- The count «{b} dari {t} soal dijawab tepat» goes, since it is a score line.
- The retake line («Anda dapat mengerjakan … lagi …») goes too; the `_arti` already gives the next step.

**On the chapter page and /peta:** the Uji Penguasaan block isn't drawn, as you said, and the Pemetaan Awal block draws as if no certifying result were beside it (KUAT kept). An excluded or non-official result isn't a certifying result in force.

**kata-terlarang v3.3** adds both families to their rules. These words give 0 hits.

## Row 5 captures judged (`ee6c07b4`, code `3b8d047e`, r22 green, `layar-row5/`), 1 Dec 21:43Z

**Right:**
- **The eyebrows** «Saran dari Uji Penguasaan, Kesempatan ke-1» and «Saran dari Pemetaan Awal» are on the chapter page, on /peta and on the result page. With a retake open, the eyebrow still says Kesempatan ke-1, the attempt shown.
- **The KUAT cards are dropped** beside a certifying result. An all-KUAT block isn't drawn. The tier note shows only under shown marks.
- **The order** is the Uji Penguasaan block first.
- **Hana (Lulus):** with nothing to read, no «Peta bacaan Anda» is drawn at all. Calm and right.
- **The result page** (Sinta): the eyebrow, Baca lagi, the retake line as its own block, and the counts.

**R5-A, blocking: «Mulailah dari kartu paling atas» on «Selesai»** (dimas-campur, 01-bab).
- After a pass, the step card says «Selesai», then «Mulailah dari kartu paling atas. Urutannya sudah disusun untuk Anda.», then «Lihat hasil».
- That's R3-A's rule again: the map's intro belongs to the reading steps only. «Selesai» isn't a reading step, and «Mulailah» tells a learner who has finished to start.
- **The fix:** on «Selesai», the step card shows its heading and its button only, as Hana's does. ARC-C507's «while the block draws cards» stays for the reading steps.

**R5-B, blocking: /peta speaks of cards it doesn't draw** (sinta-ulang and sinta-belum, 02-peta).
- The header reads «PEMETAAN SELESAI. PETA BACAAN ANDA SUDAH SIAP.» and «Mulailah dari kartu paling atas…».
- But the page shows no Pemetaan Awal card, only the Uji Penguasaan's «Baca lagi». With a retake open, «Pemetaan selesai…» is also stale news.
- **The fix:** on /peta, the eyebrow and the intro line belong to the Pemetaan Awal block. They show only while that block draws cards. The h1 «Peta Bacaan Personal» stays.

**R5-C, a question for Sharon (C-5 is hers), with my recommendation: «Perlu dibaca» beside «Lulus»** (dimas-campur).
- After a certifying pass, the Pemetaan Awal's «Perlu dibaca» cards still show.
- The eyebrow «Saran dari Pemetaan Awal» and the note «bukan pernyataan penguasaan» soften it. But a learner who has just read «Lulus» and then «Perlu dibaca» hears the mirror image of the contradiction C-5 removed for KUAT.
- **My recommendation:** beside a certifying «Lulus» in force, the Pemetaan Awal block isn't drawn. The map has done its job, and the pass is the latest truth. Beside «Belum lulus», the non-KUAT cards stay, since they help with the retake.
- If Sharon prefers to keep the cards, they stay as built, and I accept that.

**Verdict:** row 5 screens are not yet a PASS. R5-A and R5-B block. R5-C waits on Sharon.
- **Recapture:** dimas-campur 01-bab, and 02-peta for sinta-belum and sinta-ulang, at 390 and 320.

## Row 5b, Hasil Belajar (Second Eye 21:36Z)

- **Confirmed:** a chapter that isn't counted shows only its word, with no bar or count. It's left out of the summary sentence's counts.
- The summary speaks of chapters with a verdict («Semua bab yang selesai …», §2 L-14). A chapter with no verdict counted as «belum dapat ditentukan» would break the three-outcome rule.

## R5-C ruled (Sharon 21:53Z: my rule), and an empty /peta needs one line, 1 Dec 22:05Z

- **Sharon ruled for my recommendation.** Beside a certifying «Lulus» in force, no Pemetaan Awal block is drawn. Beside «Belum lulus», the non-KUAT cards stay. A sitting that isn't counted, or has no official result, counts as no certifying result. R5-A and R5-B are built (ARC-C508, ARC-C509).
- **A consequence to word:** /peta can now have nothing to draw: Dimas after his pass, or anyone with nothing left to read. A page with an h1 and nothing under it reads as broken.
- **New key `map.kosong`**, shown on /peta only when neither block draws:
  - ID: «Tidak ada bagian yang disarankan untuk dibaca sekarang. Semua pelajaran tetap bisa dibuka kapan saja.»
  - EN: «Nothing is suggested for reading right now. Every lesson can still be opened at any time.»
- It's true, it's calm, and it doesn't call a passed learner «done with learning». The lessons stay open.
- The chapter page needs nothing new: «Peta bacaan Anda» simply isn't drawn there, as for Hana.
- **Word check:** kata-terlarang v3.3 gives 0 hits.

## Atur: an untimed sitting with no scheduled close (the audit builder via Bob, 01:22Z), 2 Dec 01:28Z

- **Silence isn't acceptable.** A teacher who opens «Atur» to add time and finds nothing about time doesn't know whether the sitting has no limit or the page is missing something.
- **The fix:** say what is true.
- **New key `atur.tanpa_batas_polos`**, in the same place, drawn when the sitting is untimed and has no close:
  - ID: «Tanpa batas waktu»
  - EN: «No time limit»
- `atur.tanpa_batas` («… · jadwal ditutup {tanggal}») stays for the case with a close. Neither shows «Tambah waktu».
- **Word check:** kata-terlarang v3.3 gives 0 hits.

## Rows 5, 5b, 5c recapture judged (Z-UX; `claude/audit-79-world` `acbcf76d`, code `ar79/ar-c` `0be7d015`), 2 Dec 03:42Z

**Row 5: PASS.**
- **R5-A:** Dimas's «Selesai» shows its heading and «Lihat hasil» only.
- **R5-B:** Sinta's /peta shows no Pemetaan Awal intro, only «Saran dari Uji Penguasaan, Kesempatan ke-1» and Baca lagi.
- **R5-C:** beside «Lulus», no Pemetaan Awal block. Dimas's /peta shows `map.kosong` with «Buka pelajarannya».

**Row 5c: PASS.** «Atur» reads «Tanpa batas waktu · jadwal ditutup 31 Mei 2027, 10.35 WIB» (W2) and «Tanpa batas waktu» (W3), with no «Tambah waktu». At 320 the panel's top sits under the sticky header in the full-page capture, so I read the W3 line from langkah.json.

**Row 5b: NOT YET.** The result page is right for both states (the heading, its `_arti`, «Kesempatan ke-1», no counts). Two other surfaces contradict it:

**R5-D, blocking: «Tidak ada lagi yang menunggu» beside a 5b state** (home 02, and «Apa berikutnya» 03, for both learners).
- «Apa berikutnya» says «Tidak dapat dihitung … Tanyakan langkah berikutnya kepada guru Anda.», then «Tidak ada lagi yang menunggu. Semua yang disediakan untuk Anda sudah selesai.».
- The home says the same closure above a chapter card reading «Selesai · Tidak dapat dihitung».
- «Ask your teacher what's next» and «everything is finished» can't both be true. For a non-official sitting, «sudah selesai» is also false, since nothing official was done.
- **The fix:** while a chapter's latest sitting is in a 5b state, `siklus.habis.*` doesn't show. This is the same rule as an approved retake (§5).
  - **The home's top card** is that chapter, with heading `hasil.tidak_dihitung` or `hasil.tanpa_hasil_resmi`, its `_arti`, and «Lihat semua langkah». It's the same shape as the berakhir card.
  - **«Apa berikutnya»** shows the 5b notice only.

**R5-E, blocking: Hasil Belajar says the chapter is «sedang dikerjakan»** (04, both learners).
- It reads «Belum ada bab yang selesai. Bab yang sedang dikerjakan ada di bawah.», while the home calls the same chapter «Selesai» and it isn't under way.
- **New key `hasilbelajar.belum_berlaku`**, used when no chapter has a verdict and at least one is in a 5b state:
  - ID: «Belum ada bab dengan hasil yang berlaku. Keterangan tiap bab ada di bawah.»
  - EN: «No chapter has a result in force yet. Each chapter's state is below.»
- `hasilbelajar.belum_ada` stays for chapters that really are under way.

**Capture note:** the home captures carry the first-visit tour over the page. Please dismiss it in the recapture.

**Recapture at 390 and 320**, for both 5b learners: the home (02), «Apa berikutnya» (03) and Hasil Belajar (04).

## Row 5b fixes, the builder's two readings (`6fa3a9d5`), 2 Dec 04:02Z

Both readings are confirmed:
1. **Real work leads the home.** A lesson under way or a test to take still leads (W18). The 5b chapter stays in the list with its word, and `siklus.habis` isn't shown. The 5b card leads only when nothing else does.
2. **«Ini yang sedang berjalan hari ini.» is withheld** when the 5b chapter leads, because nothing is under way. «Halo, {nama}» followed by the 5b card is honest.

The recapture goes to the audit builder via Bob. I'll judge it when it lands.

## Row 5b PASS (Z-UX recapture `02b12b0a`, code `7fc63af7`), 2 Dec 04:28Z

- **R5-D:**
  - The home's «Langkah berikutnya» is the 5b chapter: «Tidak dapat dihitung» or «Tidak ada hasil resmi», its `_arti`, and «Lihat semua langkah». The card reads «Selesai · …».
  - «Apa berikutnya» shows the 5b notice only. There's no «Tidak ada lagi yang menunggu» anywhere.
- **R5-E:** Hasil Belajar reads «Belum ada bab dengan hasil yang berlaku. Keterangan tiap bab ada di bawah.», with the chapter's 5b word.
- **Rows 5, 5b and 5c, words and screens: PASS.**
- **Carried to AR-H, not blocking:** «Ini yang sedang berjalan hari ini.» still shows above the 5b card. Agreed reading 2 isn't built.
  - The same line also sat above the «sudah berakhir» card in row 3, which I passed.
  - So the right fix is one rule for every home state with nothing under way (5b, berakhir, dikumpulkan, waktu habis), made once in AR-H, rather than one state now.

## A correction to my own R2-B wording (found by kata-terlarang's AR-G rule), 2 Dec 06:40Z

- **The EN of `mengajar.murid1.tujuan_arti_dihitung`** says «From this learner's Mastery Checks …». The glossary's EN word is **«student»** (TINJAUAN §2 L-21; rule `learner-en`). My error.
- **Corrected EN:** «From this student's Mastery Checks in this class that count: the objectives not reached yet, including those from important questions not right yet. This is what to study again, not a judgement of the student.»
- The ID is unchanged. `arc-harapan.json` gains the key.

## Prepared, not sent: the possible dead end at 1 of 2 attempts (Bob 07:33Z, facts pending), 2 Dec 07:40Z

**The question:** a not-passed learner with 1 of 2 attempts used may have no way to the next one. My answer depends on which fact Second Eye finds.

**(a) If an attempt within the limit is the learner's to start** (no approval needed):
- The same surfaces as an approved retake (§5) offer it: the home's top card, the chapter panel, «Apa berikutnya» and the result page.
- **Words:**
  - card line: `siklus.kartu.sekali_lagi` «Uji Penguasaan dapat dikerjakan sekali lagi.», which already exists and is true for the last allowed attempt. Where more than one remains, a new `siklus.kartu.kesempatan_tersedia`: «Kesempatan ke-{n} dari {batas} dapat dikerjakan.» / «Attempt {n} of {batas} can be taken.»
  - the action: `siklus.aksi.penguasaan` «Mulai Uji Penguasaan».
  - on the result page, in place of `hasil.ulang_boleh`, which tells the learner to ask the teacher and would then be false: `hasil.ulang_tersedia` «Kesempatan berikutnya sudah tersedia.» / «Your next attempt is available.», with «Mulai Uji Penguasaan».
  - `siklus.habis` never shows while an attempt is available.

**(b) If the school's rule means the teacher opens each retake:**
- Then the dead end is the teacher's side. The teacher must be able to open the next attempt while one remains within the limit.
- The learner's `hasil.ulang_boleh` («… Tanyakan kepada guru Anda kapan dapat mengulang.») is then true and stays.
- The teacher's row shows the act in «Atur». The words follow when the act exists.

**Either way:** a learner is never left with a result page that names a next step nobody can take.

## The 1-of-2 dead end: my read on intent, and the words for (A) (Second Eye 07:37Z), 2 Dec 07:45Z

**The fact** (pre-existing, on main too): with attempts left under the school's limit, nothing lets the learner start the next one. Yet the result page tells her to «Tanyakan kepada guru Anda kapan dapat mengulang», and the teacher has no act to take.

**My read: (A) is what the product intends.** Bob and Sharon rule.
- **«Batas kesempatan» is the learner's allowance,** set by the school. The teacher's controls are the schedule (when it opens and closes), holding a sitting, and ending one. Beyond the limit sits the request-and-approve path (§5).
- **A gate inside the limit is what that path exists to remove.** Nothing in the word list or the cycle asks a learner to get permission for an attempt the school already allows.
- **Pedagogy is kept by order, not by a gate.** «Baca lagi» comes before the retake line on the result page (§3), so revisiting comes first.
- **`hasil.ulang_boleh`'s «sesuai aturan sekolah»** is the school's limit. «Tanyakan kepada guru» was written when the learner could do nothing; it's the part that's false.

**The words for (A)**, used on every surface while an attempt within the limit remains:

| Key | ID | EN |
|---|---|---|
| New `siklus.kartu.kesempatan_tersedia` | «Kesempatan ke-{n} dari {batas} dapat dikerjakan.» | «Attempt {n} of {batas} can be taken.» |

- **{n}** is the next attempt's number and **{batas}** is the school's limit. When n = {batas} the learner can see it is the last, with no pressure wording.
- **The home and the chapter page:**
  - the step is «Siap untuk Uji Penguasaan» (`siklus.di.penguasaan`), never «Selesai»;
  - the line is `siklus.kartu.kesempatan_tersedia`;
  - the action is «Mulai Uji Penguasaan» (`siklus.aksi.penguasaan`);
  - `siklus.habis` never shows.
- **The result page:** `hasil.ulang_boleh` is replaced in this state by `siklus.kartu.kesempatan_tersedia` and «Mulai Uji Penguasaan». It keeps its §3 place after «Baca lagi», as its own block.
- **«Apa berikutnya»:** the same shape as an approved retake (R3-B):
  - the line `siklus.kartu.kesempatan_tersedia`;
  - «Mulai Uji Penguasaan»;
  - «Lihat bagian yang perlu dipelajari lagi» as a secondary link;
  - no «Bab ini sudah selesai dikerjakan» card.
- **`hasil.ulang_boleh` stays** only where a further attempt needs the request path (the limit is used up): there «Tanyakan kepada guru Anda» is true.
- **Word check:** kata-terlarang v3.3 gives 0 hits.

**If (B) is ruled instead:** `hasil.ulang_boleh` stays as it is, and the teacher's new act needs its words when it's designed. Until then, the learner page is honest only if the teacher can act, so (B) can't ship without that act.

## L-166 (Sharon ruled (A), 07:38Z): the surface-by-surface map (Second Eye 07:43Z), 2 Dec 07:48Z

**One new key, everything else reused.** The new key is `siklus.kartu.kesempatan_tersedia`: «Kesempatan ke-{n} dari {batas} dapat dikerjakan.» / «Attempt {n} of {batas} can be taken.» ({n} is the attempt she would start, as the database counts it).

| Surface | Heading | Line | Button |
|---|---|---|---|
| 1. Result page (certifying, in the `[data-ulang]` block after «Baca lagi») | none | `siklus.kartu.kesempatan_tersedia`, in place of `hasil.ulang_boleh` | `siklus.aksi.penguasaan` «Mulai Uji Penguasaan» |
| 2. Home, «Langkah berikutnya» | `siklus.di.penguasaan` «Siap untuk Uji Penguasaan» (reused, with no new «lagi» heading) | `siklus.kartu.kesempatan_tersedia`, **not** `siklus.siap.arti` («Semua pelajaran sudah dibaca» can be false here) | «Mulai Uji Penguasaan» |
| 3. Chapter page | same as the home | same | same |
| 4. «Apa berikutnya» | none | `siklus.kartu.kesempatan_tersedia` | «Mulai Uji Penguasaan», then «Lihat bagian yang perlu dipelajari lagi» as a secondary link, with no verdict card (R3-B shape) |
| 5. TANPA_HASIL_RESMI (`HasilTanpaPutusan`) | its heading and `_arti`, unchanged | then `siklus.kartu.kesempatan_tersedia` | «Mulai Uji Penguasaan» |

**The «no result yet» state** uses rows 2–4 unchanged.

**Notes:**
- **After the last allowed attempt** (attempts used up), `hasil.ulang_boleh` stays and is true there; «minta» stays the teacher's path.
- **TIDAK_DIHITUNG:** no offer, as Sharon ruled. `hasil.tidak_dihitung_arti` («Tanyakan langkah berikutnya kepada guru Anda.») stays true, since the teacher resolves it.
- **On TANPA_HASIL_RESMI,** the offer sits under «… tidak ada hasil yang dicatat untuk bab ini.». The two read as cause, then next step, with no contradiction: nothing official was recorded, so an official attempt is open.
- **Word check:** kata-terlarang v3.3 gives 0 hits.

## L-166 after a pass: no voluntary retake (the owner's decision, via Bob 07:43Z), 2 Dec 07:48Z

**The rule:** within the limit, retakes need no approval until the learner passes (070120b4 stands). After a pass, that certifying Uji Penguasaan isn't taken again. The lessons and their practice stay open.

### (a) A passed learner reaches `/belajar/[tugas]/penguasaan` (direct link, bookmark, back button)

Not a redirect. The page renders its own short state, with the chapter's heading as usual:

| Key | ID | EN |
|---|---|---|
| New `siklus.di.penguasaan_sudah_lulus` (h1/h2 of the state) | «Anda sudah lulus Uji Penguasaan bab ini» | «You have passed this chapter's Mastery Check» |
| New `siklus.di.penguasaan_sudah_lulus_arti` | «Uji Penguasaan yang sudah lulus tidak dikerjakan lagi. Pelajaran bab ini dan latihannya tetap terbuka untuk Anda.» | «A Mastery Check you have passed isn't taken again. This chapter's lessons and their practice stay open to you.» |
| New `siklus.aksi.pelajaran_buka` (primary, to the chapter page's lessons) | «Buka pelajaran bab ini» | «Open this chapter's lessons» |
| Existing `siklus.aksi.hasil` (secondary, to `/hasil`) | «Lihat hasil» | «See the result» |

- **Why these words:**
  - The heading is the learner's own fact, in the binding verdict word «lulus». It's the first thing they need, and it's true.
  - «tidak dikerjakan lagi» states the rule plainly, without «tidak boleh» or «ditolak». Nobody did anything wrong by opening a bookmark.
  - It names what is still open. There's no «kapan saja», because a class or a school year can close the chapter, and PINTAR never promises what isn't true.
  - «Buka», not «Lanjutkan»: nothing is unfinished.
- **The database's named refusal code** (a start after a pass) maps to this same state, never to a generic error and never to a recovery code. If the start is refused from a page that showed «Mulai» (a stale tab), the page moves focus to this heading.
- **No start control is rendered** in this state: no disabled «Mulai Uji Penguasaan» and no answer hint (H-PERIKSA §4, «a locked state»).
- **The «kamu» form** (AR-G): «Kamu sudah lulus Uji Penguasaan bab ini» / «Uji Penguasaan yang sudah lulus tidak dikerjakan lagi. Pelajaran bab ini dan latihannya tetap terbuka untukmu.»

### (b) The result page and the chapter page for a passed learner: no retake, nothing implying one

**What shows:**
- **Result page:** «Lulus.» + `hasil.lulus_arti`, the figure, and «Saran dari …» if any.
- **Chapter page:** the step «Selesai» (`siklus.di.hasil`) with «Lihat hasil» (`siklus.aksi.hasil`). The lessons stay reachable.

**What must not show,** anywhere a passed learner looks (result page, chapter page, home card, «Apa berikutnya»):
- `siklus.kartu.kesempatan_tersedia` («Kesempatan ke-{n} dari {batas} dapat dikerjakan.»);
- `hasil.ulang_boleh`, `hasil.ulang_disetujui` and `siklus.kartu.sekali_lagi`;
- `siklus.aksi.penguasaan` («Mulai Uji Penguasaan») and `siklus.di.penguasaan` («Siap untuk Uji Penguasaan»);
- any «sisa kesempatan» count.

**Nothing is added to the result page.** «Lulus.» with its meaning is complete. A line saying «you can't retake» would put a refusal on a pass the learner didn't ask about (H-PRINSIP §7). The rule is said only where someone actually reaches for a retake, which is (a).

**The staff side, to anticipate:**
- The teacher's «minta kesempatan tambahan» control is not offered for a passed learner.
- No retake row ever counts a passed learner (ARD-KATA §2 and §3).
- If an approved-but-unstarted extra attempt exists when the learner passes, it lapses silently for the learner. That case can't arise if a pass ends the cycle; Second Eye to confirm.

### Checks I'll want (captures at 1280, 390 and 320)

1. **The passed learner opens `/penguasaan` by URL:** the state in (a), with focus on its heading, both links, no start control and 0px overflow.
2. **The passed learner's `/hasil` and chapter page:** none of the must-not keys above, as a must-not seen red by a plant.
3. **A start forced after a pass** (the refusal code): the same state as (a), not an error.

**Word check:** kata-terlarang v3.3 gives 0 hits in scope. «lulus» matches only the scoped rules `tidak-dihitung-tanpa-putusan` and `tanpa-hasil-resmi-netral`, whose scopes don't include these keys, and rightly so: this is a real pass.

### Answers to Second Eye 08:08Z (it crossed my 07:58Z message), 2 Dec 08:10Z

1. **PASSED_IN_FORCE** maps to the state in (a) above: `siklus.di.penguasaan_sudah_lulus` with its `_arti`, the primary «Buka pelajaran bab ini» and the secondary «Lihat hasil». It isn't a redirect, and there's no start control.
2. **The result page after a certifying pass: nothing is right.** «Lulus.» + `hasil.lulus_arti` is complete, and nothing about retakes is added. The must-not list is in (b).
3. **No limit set (`attempt_limit` null):**

| Key | ID | EN |
|---|---|---|
| New `siklus.kartu.kesempatan_tersedia_tanpa_batas` | «Kesempatan ke-{n} dapat dikerjakan.» | «Attempt {n} can be taken.» |

- The ordinal stays: it tells the learner which attempt this is, and it's the same fact the result page names.
- **«tanpa batas» isn't said to the learner.** Saying it adds nothing they need, and it would invite treating the Mastery Check as something to repeat until it passes. Staff see the setting on Atur (`atur.tanpa_batas_polos` is a different fact).
- It's used in the same places as `kesempatan_tersedia`. It never appears after a pass.

**PERSON_SUSPENDED:** agreed, no learner words, provided suspending a learner also ends their live sessions. If a signed-in learner could still reach a start after being suspended, it should end the session and land on the sign-in page's existing line. It shouldn't name the suspension mid-assessment. That's Sharon's to confirm, since it touches what the learner is told about their own status.

### A pass while holding an approved, unused extra attempt (Second Eye 08:12Z), 2 Dec 08:13Z

**When it happens:** only one path is realistic. The last attempt is handed in and its result isn't out yet (for example, essays being marked). The teacher asks for an extra attempt, expecting a «Belum lulus», and the approver agrees. Then the result comes back «Lulus». The grant was made for a failure that didn't happen.

**My recommendation from the experience side: (ii).** A pass lapses an unused grant, with a reason, and the approver is told. Sharon and Bob rule.
- **The ten-year-old:** «Lulus.» followed by «Kesempatan berikutnya sudah disetujui.» reads as «you have to do it again». One screen would say two contrary things (H-PRINSIP §4).
- **The owner's rule:** a retake after a pass would be voluntary, which is exactly what the 07:43Z decision ends.
- **Sharon's condition is still met:** the approver's decision isn't *silently* cancelled. It lapses visibly, with a reason, and the approver is told.

**Words for (ii):**

| Key | ID | EN | Where |
|---|---|---|---|
| New `kesempatan.gugur_lulus` | «Tidak lagi diperlukan: murid sudah lulus sebelum memakai kesempatan tambahan ini.» | «No longer needed: the student passed before using this extra attempt.» | The grant's row on the approver's and the teacher's pages, in place of «disetujui» |

- **The learner sees nothing about it.** Their screens are exactly the passed state, (a) and (b).
- **The approver is told on the row itself.** «Menunggu Anda» doesn't count it, because nothing waits.
- **Sharon to confirm** that the row discloses nothing beyond what the approver already holds. It names no result figure, only that the learner passed, which the approver can already see.

**If (i) is ruled instead** (the exception stays): I can't write the learner's line until one fact is fixed. If the learner takes that attempt and it comes back «Belum lulus», which result stands? Any line has to say it truthfully, and without that fact any line risks a broken promise. Until then, the interim build of (i) shows the learner only `hasil.ulang_disetujui`, never the (a) state, exactly as Second Eye proposes. I'll judge that as provisional, not PASS.

**The stale tab:** no line before it. A refused start shows the same (a) state, and focus moves to its heading. A line like «Halaman ini sudah berubah» would explain the machinery, not the learner's situation, and the heading already does that.

### Settled by Sharon's ruling at 08:02Z (via Second Eye 08:13Z and Bob 08:17Z, who accepts the words), 2 Dec 08:15Z

- **A pass lapses any grant decided before it.** `minta_percobaan` refuses after a pass. **(b) holds with no exception.** My (i) note above is moot.
- **`kesempatan.gugur_lulus` still applies:** a lapsed grant's row on the teacher's and approver's pages reads it in place of «disetujui», so the lapse is never silent to staff.
- **A grant decided after a correction turns a pass into a not-pass** still works. That learner has no pass in force, so the ordinary «Belum lulus» path and `kesempatan_tersedia` apply.

### A request still PENDING when the learner passes (Second Eye 08:26Z), 2 Dec 08:28Z

**My recommendation: the request lapses at the pass, the same way a grant does.** It leaves the approver's queue. Sharon rules.
- **Nothing is left to decide.** Asking the approver to approve or decline a moot request is a decision that isn't one. It would also sit in «Menunggu Anda» as something waiting when nothing is (ARD-KATA's reason for being).
- **Offering only «Tolak» is worse.** A decline reads as a judgement on the teacher's request, which was reasonable when it was made. A prefilled reason makes the approver sign a decision they didn't take.
- **The record stays honest.** The request shows as lapsed, with its reason, on the teacher's row, so nobody is left wondering.

| Key | ID | EN | Where |
|---|---|---|---|
| New `kesempatan.gugur_lulus_diminta` | «Tidak lagi diperlukan: murid sudah lulus sebelum permintaan ini diputuskan.» | «No longer needed: the student passed before this request was decided.» | The teacher's class row, in place of `atur.meta.diminta` |
| New `kesempatan.sudah_tidak_menunggu` | «Permintaan ini tidak lagi menunggu keputusan: murid sudah lulus.» | «This request is no longer waiting for a decision: the student has passed.» | The approver's refusal when «Setujui» or «Tolak» is pressed on a stale page. `role="alert"`; the row then leaves the queue, and focus goes to the queue heading |

- **The approver's count** (`menunggu.pimpinan.ulang` and the Bagian A count line) drops the lapsed request at the same moment.
- **If Sharon keeps the request decidable** (approve refused, decline possible): the queue row shows «Murid ini sudah lulus.» above its actions, offers «Tolak» alone with no prefilled reason, and a stale «Setujui» gets `kesempatan.sudah_tidak_menunggu`. I'd judge that as workable but weaker, because the approver is still asked to act on a moot request.

### Sharon's ruling at 08:27Z on PENDING requests (via Second Eye 08:47Z), 2 Dec 08:49Z

**The rule:** after a pass, approving is refused and declining stays possible. The refusal is named PASSED_IN_FORCE only to a reader with CAN_VIEW_LEARNER_RESULT; anyone else gets SITTING_NOT_ALLOWED. It supersedes my lapse recommendation (08:28Z). `kesempatan.gugur_lulus_diminta` and `kesempatan.sudah_tidak_menunggu` are **withdrawn**.

| Key | ID | EN | Where |
|---|---|---|---|
| `pengerjaan.galat.passed_in_force` (replaces the provisional text) | «Murid ini sudah lulus Uji Penguasaan ini, jadi kesempatan tambahan tidak lagi dapat diminta atau disetujui.» | «This student has passed this Mastery Check, so an extra attempt can no longer be requested or approved.» | The refusal banner for a stale «minta» (teacher) or «Setujui» (approver) |
| New `kesempatan.antrean.sudah_lulus` | «Murid ini sudah lulus Uji Penguasaan ini, jadi kesempatan tambahan tidak lagi diperlukan.» | «This student has passed this Mastery Check, so an extra attempt is no longer needed.» | The approver's queue row, above its actions, when `lulus_berlaku` is true |

**Why these words:**
- **«Uji Penguasaan ini», not «asesmen ini».** The rule is about the certifying Mastery Check. «asesmen» would suggest every assessment.
- **«tidak lagi»** says it changed after the request was made. Nobody did anything wrong.
- **«diminta atau disetujui»** covers both refusals in one sentence, and «disetujui» matches the verb of the act.

**The queue row:**
- Under that line, **«Setujui» isn't offered.** A button that can only fail is a dead end (H-PRINSIP §3). «Tolak» stays, with **no prefilled reason**, so the approver writes their own or leaves it blank, as the act allows.
- **Corrected by Sharon's D-3 ruling at 08:33Z (via Bob 08:51Z): it does not count in «Menunggu Anda».** No decision the approver could take would change an outcome, so counting it would be a false «waiting».
  - The row stays visible in the queue list, below the «Menunggu Anda» block, so the approver can tidy it with «Tolak» if they want.
  - It doesn't stop `menunggu.kosong` from showing. The empty line and the row don't contradict each other, because the row itself says nothing is needed.
  - If the pass is later invalidated, the request counts again on its own (derived).
- Where `lulus_berlaku` is null (no CAN_VIEW_LEARNER_RESULT), the row is unchanged. A stale «Setujui» there gets the generic SITTING_NOT_ALLOWED words, as ruled.

kata-terlarang v3.3: 0 hits in scope.

### Sharon's round 3 at 08:39Z: (b), the lapse (via Second Eye 08:57Z), 2 Dec 08:58Z

**Two accounts conflict.** Second Eye reports that Sharon's round 3 (ARC-BUILD.md, 08:39Z) ruled (b), superseding her 08:27Z (a). That's built and green: red 2b8801da, green 618489b1. Bob's 08:51Z message describes (a) with the D-3 count exclusion. **Bob decides which stands.** My words for each case:

**Under (b), as built:**
- A PENDING request leaves the approver's queue when the pass lands. `putuskan_percobaan` refuses both approve and decline.
- **`kesempatan.gugur_lulus_diminta` stands (my 08:49Z withdrawal is reversed):** «Tidak lagi diperlukan: murid sudah lulus sebelum permintaan ini diputuskan.» / «No longer needed: the student passed before this request was decided.» It goes on the teacher's class row in place of `atur.meta.diminta`, for an examiner. A null reader sees the neutral «diminta».
- **A stale «Setujui» or «Tolak»** gets `pengerjaan.galat.passed_in_force`, which is true for both buttons. `kesempatan.sudah_tidak_menunggu` stays withdrawn, because one sentence is enough.
- **`kesempatan.antrean.sudah_lulus` isn't built,** because there's no row for it. It's kept here only for the case where Bob settles on (a).
- In ARD-KATA, kind C follows the queue: nothing is counted and nothing is shown.

**Under (a) with D-3 (Bob 08:51Z):** the 08:54Z note above applies. The row stays in the queue with `kesempatan.antrean.sudah_lulus` and «Tolak» only, uncounted.

**My preference is still (b).** It leaves no moot row for the approver to tidy, and the teacher's row carries the record.

### Settled: (b), as built (Bob 08:58Z, Sharon round 3 at 08:39Z), 2 Dec 09:01Z

- **A PENDING request lapses at the pass.** It leaves the approver's queue, and it's neither listed nor counted. Both decide actions are refused. It reverses itself if the pass is invalidated.
- **`kesempatan.gugur_lulus_diminta` is restored** on the teacher's class row, gated by D322-1: «Tidak lagi diperlukan: murid sudah lulus sebelum permintaan ini diputuskan.»
- **`kesempatan.antrean.sudah_lulus` is retired,** and so is `kesempatan.sudah_tidak_menunggu`.
- **A stale «Setujui» or «Tolak»** gets `pengerjaan.galat.passed_in_force` for an examiner, and SITTING_NOT_ALLOWED otherwise.
- **The 08:49Z queue-row section and its 08:54Z D-3 note are superseded.** The two preceding sections stay only as the history of the decision.
