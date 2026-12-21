# S3a words (Daisy, 18 Dec 2026, from main c55a937a8, spec `S3A-SPEC.md` at 4119ab36f)

Machine-checkable: `alat/ars3a-harapan.json` (11 keys). Check: `periksa-kata` on every candidate sha. Red first on main: all BELUM except the two changed keys.

## 1. The class page's headline sentence (R1), one per state

One plain paragraph directly under the title; no role, no live region; the bar of block 02 stays `aria-hidden`. Read aloud as written: numbers before their noun in ID, after their label in EN (so right at 1, 5 and 25, no singular/plural branch).

| State (the reading) | Key | ID | EN |
|---|---|---|---|
| none assigned | `mengajar.kelas.kepala.tanpa_penugasan` | Belum ada asesmen di kelas ini. | This class has no assessment yet. |
| assigned, not yet open | `...dijadwalkan` ({tanggal}) | Asesmen sudah dijadwalkan; dibuka {tanggal}. | An assessment is scheduled; it opens {tanggal}. |
| open, nobody submitted (submitted = 0, students > 0) | `...dibuka.tak_seorang` | Asesmen sedang dibuka; belum ada murid yang mengumpulkan. | An assessment is open; no student has submitted yet. |
| open, some (0 < submitted < students) | `...dibuka.sebagian` ({n} not submitted = `f1.belum`, {m} students) | Asesmen sedang dibuka. Belum mengumpulkan: {n} dari {m} murid. | An assessment is open. Students who have not submitted: {n} of {m}. |
| open, all (submitted ≥ students > 0) | `...dibuka.semua` | Asesmen sedang dibuka; semua murid sudah mengumpulkan. | An assessment is open; every student has submitted. |
| closed | `...ditutup` ({n} submitted, {m} students) | Asesmen sudah ditutup. Yang mengumpulkan: {n} dari {m} murid. | The assessment is closed. Students who submitted: {n} of {m}. |
| no students in the class (any state above) | `...tanpa_murid` replaces the open/closed sentences | Kelas ini belum punya murid. | This class has no students yet. |

Extras, drawn only when true:
- `...tutup` ({tanggal}), a second short sentence after an OPEN sentence when a closing date is scheduled: «Ditutup {tanggal}.» | «Closes {tanggal}.» (no sentence at all when there is no scheduled close).
- `...lainnya` ({k}), when more than one assessment is open: the sentence above describes the one the reading names (the first with someone outstanding, else the first open); then «Asesmen lain yang sedang dibuka: {k}.» | «Other open assessments: {k}.» ({k} = the others).

**A professional-learning class (`jenis PARTICIPANT`) draws no headline sentence at all** (my call): it has no submission to describe, and one neutral line would only repeat the record link and `mengajar.bukti.pd.arti`. Never a «mengumpulkan» claim.

Guard: the open/closed sentences need students > 0; with 0 students the «all submitted» sentence would be false, so `tanpa_murid` is drawn instead. Dates through `format.date` in the page's locale; numbers through `format.number`.

## 2. Primary action and quiet links (words only; the rule is Pete's)

No new word. The primary «Bukti» is the existing `mengajar.aksi.bukti` («Lihat bukti» | «See evidence»); the other primary is `mengajar.aksi.siapkan` («Siapkan» | «Prepare»). The quiet links keep today's label keys unchanged (`mengajar.aksi.uji_cepat` «Uji Cepat» | «Quick Assessment», `mengajar.aksi.langkah` «Langkah berikutnya» | «What next», Ringkasan Kelas, Umpan balik, the professional-learning record): a link that is not primary shows with its own key, and the primary never repeats as a quiet link. «Langkah berikutnya» is fine as a quiet-link label.

## 3. The two teacher-side texts (row 7)

| Key | ID | EN |
|---|---|---|
| `mengajar.bukti.intro` (changed) | Belum dapat disimpulkan bukan hasil yang buruk. Artinya PINTAR belum boleh menyimpulkan apa pun. Untuk kelas Anda, PINTAR menunjukkan berapa murid yang sudah ada dan berapa yang diperlukan. | Not enough evidence to say yet is not a poor result. It means PINTAR may not conclude anything yet. For your class, PINTAR shows how many students there are so far and how many are needed. |
| `tur.pg.6.isi` (changed; educator tour only) | PINTAR baru menyimpulkan bila buktinya cukup. «Belum dapat disimpulkan» adalah keadaan biasa — artinya belum, bukan buruk. Di kelas Anda, PINTAR juga menunjukkan berapa murid yang sudah ada dan berapa yang diperlukan. | PINTAR only draws a conclusion when there is enough evidence. «Not enough evidence to say yet» is a normal state — it means not yet, not bad. In your class, PINTAR also shows how many students there are so far and how many are needed. |

True because the own-class progress line (`ketiadaan.jumlah.murid`: «Sekarang {have} murid; perlu {needed}.» | «Students so far: {have}; needed: {needed}.») appears for the educator's own class while learners < needed. These two texts name no cause and no count.

## 4. Block 02 (tally) and the attempt line
The tally `hasil.tepat_dari` and attempt line `hasil.tepat_dari.catatan` are the learner's (S3b), not the teacher's page; S3a block 02 on the teacher's page uses the headline sentence above plus at most one decorative bar. No further key.

## 5. Freeze
Pre-check on each candidate sha (SAMA/BEDA against `alat/ars3a-harapan.json`); final pin after Z-UX's walk: every state in ID and EN at counts 1, 5 and 25, the PD class with no headline, a class with 0 students, a class with two open assessments, a leader reader of the same class report seeing none of it.

## 6. Professional-learning class: «peserta» (RB1-C2, 21 Dec)
A professional-learning class (`jenis PARTICIPANT`) says «peserta», never «murid». The nine headline keys are never drawn for it (the code returns no headline for `pd`), so they need no variant. `mengajar.bukti.intro` is drawn on its bukti page too, so it gets a variant: `mengajar.bukti.intro_peserta` (ID: …berapa peserta yang sudah ada dan berapa yang diperlukan.; EN: …how many participants there are so far and how many are needed.), drawn when `jenis === PARTICIPANT`. `tur.pg.6.isi` is the educator tour, not a class page, and stays «murid». The progress line for such a class is the existing `ketiadaan.jumlah.peserta`.

## 7. Professional-learning participants on learner pages (PD-1, 21 Dec; post-4.1 or S3b by Pete's spec)
Measured by the builder on main d608b567: a participant (a teacher enrolled in a PD class) is sent to «guru», who is no one. Participant forms say «fasilitator» (existing product term). 8 keys in `alat/arpd1-harapan.json`, drawn only when the reader is a participant; the existing keys stay for everyone else. Related older strings still saying «murid» on a PD class (teacher pages): `mengajar.kelas.intro` and the waiting act «Lihat murid yang belum mengumpulkan»: words to follow when queued.
