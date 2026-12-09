# ARE4D-KATA: the empty chapter list when a distribution has been withdrawn (9 Dec 2026)

Sharon's note: «Bab muncul di sini setelah Anda menyediakannya untuk kelas ini di «Siapkan»» (`mengajar.cepat.bab.kosong.jalan`, E4b3) is not true for a withdrawal: the teacher did make the chapter available, and then the school's access to the content ended. The teacher cannot repair it in «Siapkan».

What the teacher needs: the cause (the content is no longer available to the school), the one who can act (the school admin), and nothing about who withdrew it or what the content was (Sharon's must-not: no owner school, course title or counts).

## A. One line, true in both cases (default: needs no change to E4d's read)

If E4d's read cannot tell «never made available» from «withdrawn» (it returns only the ACTIVE ones, as ruled), the line must be true for both. E4d rewords the existing key `mengajar.cepat.bab.kosong.jalan` (the line above it, `mengajar.cepat.bab.kosong`, «Belum ada bab yang disediakan untuk kelas ini…», is true for both and stays):

- ID: «Bab muncul di sini bila sudah disediakan untuk kelas ini di «Siapkan» dan isinya masih tersedia bagi sekolah Anda. Jika bab yang tadinya ada tidak muncul lagi, tanyakan kepada admin sekolah Anda.»
- EN: «A chapter appears here when it has been made available to this class in «Prepare» and its content is still available to your school. If a chapter that was here no longer appears, ask your school admin.»

## B. A second line, only if the read says «withdrawn» (a boolean on E4d's own narrow read)

New key `mengajar.cepat.bab.kosong.ditarik`, drawn in place of the first line's `.jalan` when the class has an assignment whose distribution is no longer active:

- ID: «Isi yang tadinya disediakan untuk kelas ini sudah tidak tersedia bagi sekolah Anda, jadi tidak ada bab yang dapat dipilih. Tanyakan kepada admin sekolah Anda.»
- EN: «The content that was available to this class is no longer available to your school, so there is no chapter to choose. Ask your school admin.»

Both lines name no school, title or count. A session already started is not mentioned: the empty list is about new Quick Assessments only. Recommendation: A now; B only if E4d's read already carries the boolean at no cost. Checked in `alat/are4d-harapan.json` (A), BELUM until built.
