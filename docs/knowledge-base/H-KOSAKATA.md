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
| Not enough to conclude, **always followed by why and by what would make it possible** | «Belum dapat disimpulkan» | «Not enough to conclude yet» |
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
