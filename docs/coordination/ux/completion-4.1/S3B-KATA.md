# S3b words (Daisy, 21 Dec 2026; spec `S3B-SPEC.md`, content final)

Machine-checkable: `alat/ars3b-harapan.json` (15 keys: standard rows; the professional-learning participant reads the same rows, see §4) and `alat/ars3b-sd-harapan.json` (4 SD rows, checked with `periksa-kata-sd.py`). Pre-check every candidate sha; red first on main.

## 1. Block 05, «Syarat lulus» (two conditions, a text status for each)
Each condition: its title, then its status in words (the same title met or not, the state first), then, only when unmet, one line of what is still to do. Read aloud as one sentence per condition: «Soal penting dijawab tepat. Belum terpenuhi. Masih ada soal penting yang belum Anda jawab dengan tepat.» The gate is a boolean: yes or no, never how many, never which.

| Key | ID (standard «Anda») | EN | ID, primary school («kamu») |
|---|---|---|---|
| `hasil.syarat.persen` (title) | Persentase penguasaan memenuhi target | Mastery percentage meets the target | same |
| `hasil.syarat.gerbang` (title) | Soal penting dijawab tepat | Important questions answered correctly | same |
| `hasil.syarat.terpenuhi` | Terpenuhi. | Met. | Sudah terpenuhi. |
| `hasil.syarat.belum` | Belum terpenuhi. | Not met yet. | same |
| `hasil.syarat.persen_belum_arti` (unmet only) | Persentase penguasaan Anda masih di bawah target. | Your mastery percentage is still below the target. | Persentase penguasaanmu masih di bawah target. |
| `hasil.syarat.gerbang_belum_arti` (unmet only) | Masih ada soal penting yang belum Anda jawab dengan tepat. | An important question has not been answered correctly yet. | Masih ada soal penting yang belum kamu jawab dengan tepat. |
| `hasil.syarat.satu_belum` (aggregate) | Satu dari dua syarat belum terpenuhi. | One of the two conditions is not met yet. | same |
| `hasil.syarat.dua_belum` (aggregate) | Dua syarat belum terpenuhi. | Neither condition is met yet. | same |

The result word stays the existing `hasil.lulus` «Lulus.» / «Passed.» and `hasil.belum_lulus` «Belum lulus.» / «Not passed yet.»: a condition is never «lulus» or «gagal». No colour or tick carries the state. The child's gloss («Apa artinya?») waits for Sharon's check: no key until then. A certifying (POST_TEST) sitting shows counts only (ruling 74, O-7): no per-question or per-objective line.

## 2. Block 02, the tally (the learner's own pages that show progress)
| Key | ID | EN | ID, primary school |
|---|---|---|---|
| `hasil.tepat_dari` | {n} dari {m} soal dijawab tepat. | Questions answered correctly: {n} of {m}. | same (no pronoun) |
| `hasil.tepat_dari.catatan` | Kesempatan ke-{n}. Ini jumlah keseluruhan, bukan hasil tiap soal. | Attempt {n}. This is the overall number, not the result of each question. | Kesempatan ke-{n}. Ini jumlah semuanya, bukan hasil tiap soal. |
The progress bar is decorative: `aria-hidden`, no role; the sentence is the one accessible name; counts only, never which question. Existing `hasil.dijawab_tepat` («dijawab tepat») and `hasil.percobaan_ke` («Kesempatan ke-{n}») stay for the teacher's pages that draw them; the builder decides per page whether the new sentence replaces them on a learner page, and any key that becomes unused on every page is retired and reported to me.

## 3. The professional-learning «fasilitator» keys ruled into S3b (5)
Drawn only for a participant (jenis PARTICIPANT), same route as `kataAnggota`; every other reader keeps the existing key. Texts: the four of PD-1 (`hasil.target.belum_arti_peserta`, `hasil.ulang_boleh_peserta`, `hasilbelajar.berikutnya_baca_lagi_peserta`, `hasilbelajar.berikutnya_ulang_peserta`, in `alat/arpd1-harapan.json`) and ONE MORE found in the same read, in the same result block: `hasil.target.belum_gerbang_peserta` (existing `hasil.target.belum_gerbang` ends «Tanyakan kepada guru Anda langkah berikutnya.»): ID «Persentase penguasaan bab ini sudah memenuhi target, tetapi ada soal penting yang belum dijawab dengan tepat. Karena itu Uji Penguasaan ini belum lulus. Tanyakan kepada fasilitator Anda langkah berikutnya.» | EN «Your mastery percentage for this chapter meets the target, but an important question was not answered correctly. So this Mastery Check is not passed yet. Ask your facilitator about the next step.»

## 4. Audiences (three, per the spec)
Standard rows are the adult/secondary register «Anda» and hold no «murid», «kelas» or «kamu», so a professional-learning participant reads the same rows: no separate participant form is needed for the new block-05 and tally keys (S3B-U12 asserts it). The primary-school learner reads the SD rows above (K1 rules: «kamu»/-mu, no cheering). The certificate list and card stay «Anda» for everyone (no SD rows on `sertifikat.*`; `ars3b-sd-harapan.json` lists four of them as `tanpa_baris_sd`).

## 5. O-3 (the unlabelled number)
By my read of main, `/belajar/sertifikat` draws the dated meta line (`pin-num` holds «Diterbitkan · {tanggal}» / «Selesai · {tanggal}» with their labels), so I find no bare number to label. The builder reports what number it is, if any; I word the label in one line when it does (a label before the number, «{label}: {n}», agreement-free, «Anda» register, no new SD row). O-2 is LATER.

## 6. Freeze
Pre-check on each candidate sha (SAMA/BEDA against both files); final pin after Z-UX's walk of that sha: every state of block 05 in ID, EN and the primary-school variant, the tally at 1, 5, 25, a PD participant with no «murid»/«kamu», the certificate list in «Anda».

## 7. Hold on the extra-attempt promise for a participant (21 Dec, Second Eye's reading of the database)
The sittings code refuses every manage-a-sitting act on a professional-learning sitting and no extra-attempt approval path was found for it, so «Tanyakan kepada fasilitator Anda apakah kesempatan tambahan dapat diajukan» may promise something absent. Until the path is walked (S3B-U12 fixture), `hasil.ulang_boleh_peserta` says only what is true: ID «Uji Penguasaan ini belum dapat dikerjakan lagi.» | EN «This Mastery Check can't be taken again yet.» (no second sentence). `siklus.habis.belum_isi_peserta` is WITHDRAWN (post-4.1 unit): a participant draws no line there until the path is proved. If the walk proves a path, the full sentence comes back.

## 8. Owner decision 21 Dec 11:56Z: the extra-attempt instruction is corrected IN S3b (home and next-step page)
Two more participant keys, drawn only for a participant, no mention of asking anyone, true whether or not participants are ever made eligible: `siklus.habis.belum_isi_peserta` (the next-step page body under «Uji Penguasaan ini belum dapat dikerjakan lagi») ID «Belum ada kesempatan tambahan untuk Uji Penguasaan ini.» | EN «There is no extra attempt for this Mastery Check yet.»; `siklus.habis.belum_beranda_peserta` (the home) ID «Hasil tiap bab tertulis di bawah. Belum ada kesempatan tambahan untuk Uji Penguasaan.» | EN «Each chapter's result is shown below. There is no extra attempt for the Mastery Check yet.» `hasil.ulang_boleh_peserta` stays as in §7. `ars3b-harapan.json` is now 17 keys.

## 9. Two participant keys back to post-4.1 (21 Dec, builder's fact)
`hasilbelajar.berikutnya_baca_lagi_peserta` and `hasilbelajar.berikutnya_ulang_peserta` (`KomposisiMurid` on `/belajar/hasil`) are not drawn by anything S3b changes: they return to the post-4.1 «PD participant wording» unit (builder's PR #148 records them). `ars3b-harapan.json` is now 15 keys; the extra-attempt wording is confirmed true by the builder's journey (no facilitator or admin path to an extra attempt for a participant).
