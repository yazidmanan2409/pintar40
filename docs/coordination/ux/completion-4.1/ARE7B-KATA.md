# E7b: words and interaction marks on E7B-DESIGN.md (Daisy, 13 Dec 2026)

Design read: `docs/coordination/handover/second-eye/E7B-DESIGN.md` (ar79/maps-e4d-e5-e7, 059c7c48). My lane: words, accessibility, interaction.

## The 15 new keys (the 13th, `pimpinan.soal.menampilkan`, added 13 Dec for the design's «showing 1 to N») (all `pimpinan.*`, staff-only prefix, no INTERNAL_WORDS entry; `alat/are7b-harapan.json`, BELUM 12 on main)
| Key | ID | EN |
|---|---|---|
| `pimpinan.soal.bagian` | Soal yang sudah dikerjakan | Questions students have answered |
| `pimpinan.soal.bagian.arti` | Lihat soal dan kuncinya. Bila kunci tampak keliru, Anda dapat melaporkannya. | See the questions and their keys. If a key looks wrong, you can report it. |
| `pimpinan.soal.buka` | Lihat soal | See the questions |
| `pimpinan.soal.judul` | Soal yang sudah dikerjakan | Questions students have answered |
| `pimpinan.soal.arti` | Soal dari asesmen yang sudah dikumpulkan di sini, dengan kunci yang berlaku sekarang. Halaman ini tidak menampilkan nama murid, jawaban murid, atau nilai. | Questions from assessments handed in here, with the key now in force. This page shows no student names, answers or scores. |
| `pimpinan.soal.kosong` | Belum ada soal dari asesmen yang sudah dikumpulkan di sini. | No questions from assessments handed in here yet. |
| `pimpinan.soal.nomor` | Soal {n} | Question {n} |
| `pimpinan.soal.dikerjakan.satu` | Muncul di {n} lembar jawaban yang sudah dikumpulkan | Appeared in {n} answer sheet handed in |
| `pimpinan.soal.dikerjakan.banyak` | Muncul di {n} lembar jawaban yang sudah dikumpulkan | Appeared in {n} answer sheets handed in |
| `pimpinan.soal.kunci_diperbaiki` | Kunci soal ini sudah diperbaiki. | This question's key was corrected. |
| `pimpinan.soal.berikutnya` | Soal berikutnya | Next questions |
| `pimpinan.soal.menampilkan` | Menampilkan soal {dari} sampai {sampai} | Showing questions {dari} to {sampai} |
| `pimpinan.soal.diputuskan.satu` | {n} laporan sekolah ini atas soal di sini sudah ada keputusannya. | {n} of this school's reports on questions here has a decision. |
| `pimpinan.soal.diputuskan.banyak` | {n} laporan sekolah ini atas soal di sini sudah ada keputusannya. | {n} of this school's reports on questions here have a decision. |
| `pimpinan.soal.kembali` | Kembali ke ringkasan | Back to the summary |

Everything else is E7's 36 keys, unchanged (reasons, note, submit, outcomes, cap line, errors). The question's right option is marked with the existing `mengajar.soal.kunci` («Kunci» / «Key») beside it, never by colour alone. The key-corrected line is NEW because the existing `mengajar.soal.kunci_diperbaiki` prints the ORIGINAL key ({asli}), which the design does not return and must not.

## Marks
1. **State words:** §1.5 and §1.6 of the design say «Proposed to the owner» / «Dismissed + reason». Those are not E7's words. Use E7's exactly: the label beside its line (D5B-1): «Belum diputuskan / Not decided yet», «Perbaikan diusulkan / Correction proposed», «Kunci tidak diubah / Key not changed» with the two outcome lines. No new state word.
2. **One name per button (accessibility):** up to 200 questions on a page means 200 buttons called «Laporkan kunci keliru». Each question is a region labelled by its own heading «Soal {n}» (`pimpinan.soal.nomor`), the form is a fieldset inside it, and the button carries `aria-describedby` = that heading's id. No new word needed.
3. **Where focus lands after a raise (interaction):** the action redirects and reloads. On a long page the HoD must come back to the SAME question: keep the keyset cursor in the address and anchor to the question's heading; the outcome line (`BarisHasil`, a live region) is read there. Otherwise a screen-reader user, and anyone on a phone, is thrown to the top of the page.
4. **Paging:** «Soal berikutnya» is a real link with the cursor; after it, focus moves to the first new question's heading. The page never cuts silently.
5. **`mengajar.kunci.lapor.arti` vs `.arti.diterima`:** the build picks by who owns the material, as in E7; for a HoD of a school holding received material it is `.diterima`.
6. **Not-authorised line:** `mengajar.kunci.lapor.galat.tidak_berwenang` says «Guru atau Kepala departemen yang memakai soal ini»; a HoD outside their appointment can only reach it by tampering, so I leave E7's line as it is.
7. **For Sharon, not words:** this page shows the question text, options and the key in force to a head of department, where E7's form for received material shows none; the design says it is the same card as the teacher's page without the learner part. Her call.
8. **Joined report:** a HoD joining a colleague's open report sees the existing waiting line; no word says who raised it (the design keeps colleagues' notes out).

## 13 Dec, design a162cb50: two visible lines the design names without a key
`pimpinan.soal.menampilkan` («showing 1 to N») and `pimpinan.soal.diputuskan.satu/.banyak` (the decided-count line on the node page, a link to the Questions page; drawn only when N > 0). «Decided» = proposed or dismissed, as in E7's states. 15 keys, `alat/are7b-harapan.json`.
