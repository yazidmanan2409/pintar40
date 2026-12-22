# S4 day-one leader-surface check, main 08f36e34 (Z-UX, 22 Dec)

Walked, ID and EN, 1280, main 08f36e34a3d07dee82b6e2b0bc89d90038c9a58e. Leaders: Dekan and Kepala departemen of the OFFICIAL school, and Dekan and Kepala departemen of SMP Sintetis Cendekia. Planted first: a teacher's problem report and profile photo. Evidence: `tangkapan/08f36e34/s4p-leader/`.

**Result: nothing found that a leader may not see.** No aggregate figure, no other person's name and nothing of the teacher's report on any of the five pages for any of the four.

| Page | Leader roles | What is shown | Allowed by |
|---|---|---|---|
| `/akun` | all four | own name, own PINTAR ID and card with its code, own role and school, «Buat PIN baru», own photo, «Komputer ini», leaving PINTAR, sign out everywhere. The only numbers are inside the reader's own PINTAR ID and «4 angka» | own record: the reader is the data subject (card and photo are read for the signed-in person only) |
| `/lapor` | all four | the report form; says the page, role and school go with the report | the reader's own context; shows no one else |
| `/lapor/saya` | all four | own reports only («Anda belum pernah mengirim laporan»). The teacher's report is not listed | own record (`reporter_person_id` = reader) |
| `/pemeliharaan` | all four outside a stop; both Dekan and a teacher in a planned and an emergency stop | «PINTAR dapat digunakan»; planned: start, expected end, the administrators' message and reason; emergency: fixed sentences | notice to everyone the window affects |
| `/evaluasi` | all four | «not available for this account» | refusal |
| another person's photo, `/api/assets/read-url` | all four | 403 (the owner reads it: 200, the control) | storage authorisation |
| what a leader can open from these pages | all four | own `/perangkat`, own `/pimpinan`, `/` (chooser), and from the header `/akun`, `/lapor`, `/lapor/saya` | `/pimpinan` is S2b's page and was checked there; not re-checked here |

Not walked: a CLASS stop as a leader. From `maintenance_affects`, a class stop reaches only people with a role or a seat on that class's own path, so a leader scoped above the class is not reached (code reading). `GET /api/akun/kartu` takes no parameter and answers the caller's own card (code reading).

## `/pemeliharaan`: lines a staff reader sees that are wrong for them

Walked in the emergency stop, Dekan (two schools) and teacher, ID and EN. The planned stop reads correctly for staff.

| Key | Line a staff reader sees | Why wrong |
|---|---|---|
| `pemeliharaan.darurat.aman` (second sentence) | «Jawaban yang belum tampil «Tersimpan» belum diterima PINTAR.» / «An answer that did not show «Saved» has not reached PINTAR.» | staff are answering nothing; their own unsaved work is not an «answer» |
| `pemeliharaan.darurat.asesmen` (all of it) | «Penghentian ini tidak mengumpulkan dan tidak menilai asesmen yang sedang dikerjakan. Asesmen itu ditahan … buka lagi asesmen tersebut; sisa waktunya sama …» | addressed to the person sitting it; a leader or teacher has none, and what a teacher would need (their learners' sittings are held) is not said as such |
| `pemeliharaan.darurat.kelas_lain` | «Karena Anda ada di kelas ini, PINTAR juga tidak dapat Anda pakai di kelas lain…» | CODE READING, not walked: shown when the reader has any role or seat outside the stopped classes, so a teacher of the class with another role would be told they are «in this class» |

The class stop, walked as the class's teacher, shows the first two lines and not the third.
