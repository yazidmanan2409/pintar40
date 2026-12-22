# Seven looks for the owner's list, and the timed-out school sitting

Main `b6a7f2a90` (`src` unchanged at `35fac7b16`), 22 Dec, synthetic world, Indonesian. Scripts `audit/perjalanan/tujuh.mjs`, `tujuh2.mjs`, `tujuh3.mjs`. Seen or not reproduced; nothing is «fixed».

| Id | Result | What was seen | Capture |
|---|---|---|---|
| C-02 | **Seen in part** | `/pimpinan`, head of department early in the year: A and B are one line each. C has two paragraphs of method around a grid with no row, D a method paragraph over rows that are all withheld. The school summary (Dekan): empty sections are one line. The head of department is refused the school summary | `c02-*` |
| C-17 | **Seen** | The head of the class's own department and a Dekan open the record from `/pimpinan`: the participant's row «Sudah dikumpulkan», Hasil «—», Selesai «Ya». The sitting was scored (no official result: demo school). A head of another department is refused. The two readers are synthetic staff made for this look | `c17-*` |
| C-18 | **Seen; a fault, not an odd world** | «Baru 1 dari 0 murid …»: in the database the one learner who sat is no longer a member of 8R. A class that a learner leaves reads so | `c18-*` |
| C-19 | **Seen** | `/mengajar/[kelas]/bukti` opens with a paragraph explaining «Belum dapat disimpulkan» before the first fact | `c19-*` |
| H1-02 | **Not reproduced** | One announcement and one sentence on three refusals (enrol a participant with nothing chosen; end assignment; end sitting). The screen of the original two captures was not identified | `h102-*` |
| H1-03 tour notice, 1280 | **Seen** | After «Lewati tur», staff pages: the notice «Tur akan muncul lagi …» runs off the left edge (x −184 to 116); only «Mengerti» and the line ends show. Learner page and 320: inside the screen | `h103-pemberitahuan-tur-1280` |
| H1-03 tour, 320 | **Seen** | The tour sheet covers the lower half of the page, the class list included; it can be skipped | `h103-tur-320` |
| H1-03 held row | **Seen** (closed window) | One row says «1 menunggu keputusan Anda» and «Ditahan · menunggu keputusan Anda» | `h103-baris-ditahan` |
| H1-03 link landing, 321–389 | **Not reproduced** | The waiting row pressed at 321, 340, 360, 361, 375, 389: the heading lands below the header each time | `h103-mendarat-321` |
| C-22 switcher | **Seen in part** | The long school name is whole (it wraps) at 1280, 390, 320. The signed-in name is cut with «…» at 1280. The switcher shows the place, not a role title | `c22-*` |
| School class, ran out, never handed in | **Seen** | `/siapa` counts it under «Sudah mengumpulkan · 1»; the row itself says «Waktu habis» and «jawaban yang ada dinilai». The learner's record says «Sudah mengumpulkan» | `waktu-guru-*` |

In passing, `/mengajar` at 1280: the running rows are run together («8Adibuka», «20272/6 mengumpulkanLihat murid»), seen in `h103-baris-ditahan`.
