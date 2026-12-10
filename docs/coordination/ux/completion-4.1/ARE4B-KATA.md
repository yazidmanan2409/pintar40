# E4b1 and E4b4: the assign readiness lines (Daisy, 10 Dec 2026)

**For:** Second Eye (build), Bob copied. Status: words READY, before the build. Check: `alat/are4b-harapan.json` (2 keys): BEDA 1 (exposed, reworded) and BELUM 1 (line_held) on main.

## E4b1: the lines before the press
Every refusal code `assign_release` raises already has its own line (`mengajar.sedia.kode.assign_*`); the readiness read draws the SAME line beside the disabled button (`AlasanNonaktif`, `aria-describedby`), as E3a does, so one code is one line and the press still decides. Only ONE line shows at a time: the first code the reader can act on (the build orders them; I need only that no two lines show together and none is made up). `ASSIGN_EXPOSED_CONTENT` is the one line that needed words work for the assigner:

- It was «proposed words, awaiting Dr Gladys» and its EN kept «Pemetaan Awal» and «Cek penguasaan» (the sibling lines say «Initial Mapping» and «Mastery Check»). The ID now says «Uji Penguasaan» (the name the reader knows), and the next step works for BOTH the owner school and a school that received the content: «choose another release whose questions have been replaced; if there is none, ask your school admin». It names no school, title or count.

## E4b4: the one new refusal code (a class already holding another release of the same line)
`assign_exists` says «already available» about the SAME release and stays. The new code says that ANOTHER release of the same lesson is held, why this one cannot be added, and the only way on: move the existing assignment, which cannot be done once a student has started (the existing `RELEASE_MOVE_STARTED` line). The section is named by its own heading (`studio.paket.pindah.judul`), not by a tab name, so the line is true wherever the section is (the owner's package page or Pustaka).

| Key | ID | EN |
|---|---|---|
| `mengajar.sedia.kode.assign_exposed_content` | Soal Pemetaan Awal dan Uji Penguasaan pelajaran ini pernah terbuka untuk umum, jadi tidak dapat dipakai sebagai asesmen di sekolah. Pilih terbitan lain yang soalnya sudah diganti; jika tidak ada, tanyakan kepada admin sekolah Anda. | This lesson's Initial Mapping and Mastery Check questions were once made public, so they cannot be used as an assessment in a school. Choose another release whose questions have been replaced; if there is none, ask your school admin. |
| `mengajar.sedia.kode.assign_line_held` | Kelas ini sudah memakai terbitan lain dari pelajaran yang sama, jadi terbitan ini tidak dapat disediakan juga. Untuk berganti terbitan, pindahkan penugasan yang ada («Pindahkan penugasan ke terbitan lain»); kelas yang sudah dimulai murid tidak dapat dipindahkan. | This class already uses another release of the same lesson, so this release cannot be made available as well. To change release, move the existing assignment («Move an assignment to another release»); a class a student has started cannot be moved. |
