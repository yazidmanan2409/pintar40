# H · Glossary: the words PINTAR uses (ID and EN)

**Owner: Daisy.** This page puts the current words in one place. It is a **view**, not a new rule. Each row names its source, and **where this page and the source differ, the source wins**. To change a word, change the source first, then this page.

Sources: `docs/coordination/ux/roadmap/TINJAUAN-AR79-PLAN.md` §2 (the binding list) · `docs/coordination/ux/completion-4.1/KOSAKATA-RIWAYAT-DAN-PENOLAKAN.md` · `KEPUTUSAN-KAMU-SD.md` · `kata-terlarang.json` (what CI refuses) · the batch records `*-KATA.md`.

## 1 · Concepts: one name each (TINJAUAN §2)

| Concept | ID | EN | Never in the UI |
|---|---|---|---|
| What a report row measures | tujuan pembelajaran | learning objective | «topik», «bagian», «bidang kompetensi» |
| A group of objectives | ranah | domain | «bidang», «topik» |
| The unit a class is given, with a pass mark | bab | chapter | «materi» or «pelajaran» for it |
| A part of a chapter | pelajaran | lesson | — |
| Studio's authoring artefact | Paket Pembelajaran | learning package | — |
| Printed on the certificate | Materi Pembelajaran (certificate and public check only) | learning material | — |
| Assessment kinds | Pemetaan Awal · Uji Penguasaan · Uji Cepat · Latihan · Asesmen Mandiri · Tes · Ujian · Tes di Kertas · Peragaan publik | Initial Mapping · Mastery Check · Quick Assessment · Practice · Self-Assessment · Test · Exam · Paper Test · Public Demonstration | «Demonstrasi»; EN «Assessment» for «Tes» |
| School structure | Bagian · Tingkat · Kelas | Section · Grade · Class | — |
| The school year | tahun ajaran, written «2026/2027» | school year, «2026/2027» | «academic year», «2026/27» |
| The person learning | murid | student | EN «learner» (internal docs only) |
| One counted go at an assessment | kesempatan («Kesempatan ke-2») | attempt («Attempt 2») | **«percobaan»** |
| Working one go, open or finished | pengerjaan | sitting | EN «session» (a session is a sign-in) |
| Students counted on leaders' pages | murid | students | «Peserta» |
| School / teacher | sekolah / guru | school / teacher | EN «institution», «educator» |
| Cards | kartu kelas · **K**artu PINTAR · wali kelas | class card · PINTAR card · homeroom teacher | «classroom card», «kartu PINTAR», «class teacher» |
| Email | email | email | «surel» |

**Tujuan and Capaian** (owner, 22 Dec; UX-41). «Approved: “Learning Outcomes” is the appropriate English heading for “Capaian Pembelajaran”. The distinction remains: Learning Objectives — Tujuan Pembelajaran: what learners are expected to achieve. Learning Outcomes — Capaian Pembelajaran: what the learning evidence shows they have achieved.» Closed by the owner, 22 Dec: «Dr Gladys confirms that the heading remains “Capaian Pembelajaran”, with “Learning Outcomes” as its English equivalent. The underlying data continues to represent achievement against individual learning objectives. Do not imply formal phase-level CP attainment. This terminology decision is closed.» Why the care: in the national curriculum «Capaian Pembelajaran» also names the competence expected by the end of a phase; the question was asked with that meaning in view, and PINTAR's heading does not claim it. The handbook must keep the same care. The heading «Capaian Pembelajaran» / «Learning Outcomes» is approved, to be built in S4; it replaces «Penguasaan per bagian» / «Mastery by part».

## 2 · Verdicts: one word per verdict, on every surface (TINJAUAN §2)

| The assessment | Verdict | ID | EN |
|---|---|---|---|
| Certifying Uji Penguasaan | met | Lulus | Passed |
| | not met | Belum lulus | Not passed yet |
| | can't be decided | Belum dapat ditentukan | Can't be decided yet |
| Not certifying | met | Mencapai target | Reached the target |
| | not met | Belum mencapai target | Not yet at the target |
| **Excluded** (integrity review, or the teacher's end) | — | Tidak dapat dihitung / «tidak dihitung» | Can't be counted / «not counted» |
| **No official result** (a non-official channel) | — | Tidak ada hasil resmi untuk kesempatan ini. | There is no official result for this attempt. |

- **Staff see the word first, then the figure:** «Lulus · 83% (target 60%)». Never a figure alone.
- **«tercapai» alone is retired.**
- **The three outcomes never mix.** See [H-PRINSIP](H-PRINSIP.md) §1.

## 3 · Shared phrases (KOSAKATA-RIWAYAT-DAN-PENOLAKAN)

| Meaning | ID | EN |
|---|---|---|
| As of a moment | «Keadaan per {tanggal}, {jam} {zona}» | «As of …» |
| As issued | «Seperti saat diterbitkan, {tanggal}.» | «As issued on {tanggal}.» |
| Corrected (corrections only; «diubah» is an ordinary edit) | «Diperbaiki pada {tanggal}» | «Corrected on {tanggal}» |
| Not enough to conclude, **on the teacher’s own class, always followed by why and by what would make it possible**. On a leader’s page (owner, 17 Dec; since S2b) a withheld row is the phrase alone, with one neutral sentence for the block: no reason per row, no count and no way to the figure. | «Belum dapat disimpulkan» | «Not enough to conclude yet» |
| A refusal that discloses nothing (an unknown target and a forbidden one get the same answer) | «{Benda} ini tidak dapat dibuka. …» | — |
| Not the reader's to do | «Langkah ini bukan wewenang Anda.» | — |

## 4 · Time (ARC-KATA §9)

- **Time left rounds down,** so PINTAR never promises time that isn't there:
  - under 1 minute: «kurang dari 1 menit»;
  - under 60 minutes: «{n} menit»;
  - under 48 hours: «{n} jam»;
  - otherwise: «{n} hari».
- **A wait rounds up** (`format.durasi`), so a wait is never shown shorter than it is.
- **One timestamp gives one label:** «25 Nov 2026, 03.20 WIB». The zone is the school's own (WIB, WITA or WIT), never a hard-coded WIB.

## 5 · Register (KEPUTUSAN-KAMU-SD)

- **«kamu»** is used on an SD learner's own screens, decided by the learner's Tingkat.
- **«Anda»** is used:
  - in official records and every email;
  - on staff pages;
  - on any page shared with an adult;
  - for SMP and above.
- **One register per page.** No cheering, exclamation marks or emoji. EN is unchanged.
- *Decided; not yet built* (it goes in AR-G).

## 6 · «Menunggu Anda»: what waits for this person (ARD-KATA; AR-D)

**APPROVED (Daisy, ARD-KATA, 2 Dec; built and accepted on `ee51e051`, 7 Dec 06:55Z; merged `49399e9d`, 7 Dec 08:18Z).**

**The rule:**
- A person sees one «Menunggu Anda» that counts every kind of decision they own.
- The empty line appears only when every kind is 0.
- A waiting decision comes before any suggestion.

| Kind | Key | ID | EN |
|---|---|---|---|
| Block heading | `menunggu.judul` | Menunggu Anda | Waiting for you |
| Empty, only when every kind is 0 | `menunggu.kosong` | Tidak ada yang menunggu keputusan Anda. | Nothing is waiting on your decision. |
| Teacher: held sittings | `menunggu.guru.lepas` | {n} pengerjaan ditahan, menunggu keputusan Anda | {n} held sittings waiting for your decision |
| Teacher: requests to continue | `menunggu.guru.lanjut` | {n} murid meminta izin melanjutkan | {n} students asking to continue |
| Approver: management decisions | `menunggu.pimpinan.keputusan` | {n} keputusan pimpinan menunggu Anda | {n} management decisions waiting for you |
| Approver: retake requests | `menunggu.pimpinan.ulang` | {n} permintaan kesempatan tambahan menunggu persetujuan Anda | {n} requests for an extra attempt waiting for your approval |
| Second person: key corrections | `menunggu.koreksi` | {n} perbaikan kunci menunggu konfirmasi Anda | {n} key corrections waiting for your confirmation |
| Integrity notes | `menunggu.integritas` | {n} catatan integritas menunggu tinjauan Anda | {n} integrity notes waiting for your review |
| A «Sedang berjalan» row's marker | `mengajar.berjalan.menunggu` | {n} menunggu keputusan Anda | {n} waiting for your decision |
| A running row's dates | `mengajar.berjalan.dibuka` / `.ditutup` / `.tanpa_tutup` | dibuka {tanggal} · jadwal ditutup {tanggal} · tanpa jadwal tutup | opened … · the schedule closes … · no scheduled close |
| A running row's learner link (M4) | `mengajar.langkah.f1` + count | Lihat murid yang belum mengumpulkan — {n} murid | See the students who have not submitted — {n} students |

- **A kind with 0 is not drawn.** There is no «0 …» row.
- **Never counted for the proposer:** a correction never waits «for» the person who proposed it.
- **A request whose learner has a pass in force lapses.** It is not counted, and the class row reads `kesempatan.gugur_lulus_diminta`.
- **«hari ini» is dropped:** a request does not stop waiting at midnight.
- **«PINTAR mengusulkan, manusia memutuskan.»** (`pimpinan.memutuskan`) is drawn only under real decision cards; see H-PRINSIP §9, M2.

## 7 · The result in force and the retake (ARC-KATA; AR-C)

**APPROVED (Daisy, ARC-KATA, 30 Nov–2 Dec; L-166 ruled (A) by Sharon, 2 Dec 07:38Z; AR-C closed on staging 7 Dec 02:19Z).**

| Meaning | Key | ID | EN |
|---|---|---|---|
| The result's own label | `hasil.percobaan_ke` | Kesempatan ke-{n} | Attempt {n} |
| A retake open; the result shown is the earlier one | `hasil.ulang_berjalan` | Kesempatan ke-{m} sedang berjalan. Hasil di bawah ini dari Kesempatan ke-{n}. | Attempt {m} is in progress. The result below is from Attempt {n}. |
| Teacher: the row in force, first | `mengajar.kesempatan.berlaku` | Hasil yang berlaku | Result in force |
| Teacher: earlier attempts, folded | `mengajar.kesempatan.sebelumnya` | Kesempatan sebelumnya ({n}) | Earlier attempts ({n}) |
| A retake approved | `hasil.ulang_disetujui` + «Mulai Uji Penguasaan» | Kesempatan berikutnya sudah disetujui. | Your next attempt has been approved. |
| An attempt left within the limit (L-166) | `siklus.kartu.kesempatan_tersedia` | Kesempatan ke-{n} dari {batas} dapat dikerjakan. | Attempt {n} of {batas} can be taken. |
| No limit set | `siklus.kartu.kesempatan_tersedia_tanpa_batas` | Kesempatan ke-{n} dapat dikerjakan. | Attempt {n} can be taken. |
| A retake request no longer needed | `kesempatan.gugur_lulus_diminta` | Tidak lagi diperlukan: murid sudah lulus sebelum permintaan ini diputuskan. | No longer needed: the student passed before this request was decided. |
| A sitting with no official result | `hasil.tanpa_hasil_resmi` + `_arti` | Tidak ada hasil resmi · Kesempatan ini bukan pengerjaan resmi, jadi tidak ada hasil yang dicatat untuk bab ini. | No official result · This was not an official sitting, so no result is recorded for this chapter. |

- **The result page never 404s while a retake is open.** It shows the result in force, under `hasil.ulang_berjalan`.
- **No retake line while a retake is open:** neither `hasil.ulang_boleh` nor `hasil.ulang_disetujui` is drawn then.
- **`siklus.habis.*`** («Tidak ada lagi yang menunggu») never shows beside an approved retake or an offer within the limit.
- **The ordinal never reaches a certificate** or the public check.
- **PROPOSAL (ARE-K01 and K01b; AR-E, not built):** when no attempt is on offer and the chapter is not passed:
  - `hasil.ulang_boleh` becomes «Uji Penguasaan ini belum dapat dikerjakan lagi. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.»;
  - `/lanjut` and the home's honest end change with it.
  - See `ARE-KATA.md`. Until AR-E merges, today's words stand.
