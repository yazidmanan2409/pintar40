# S4 wording lines (owner of each: Daisy)

## S4-K1 · «kamu» and «Anda» on one refusal page (found 22 Dec by reading; CONFIRMED by Z-UX's walk)
K1 rule 1 is broken on the shared refusal page for a primary-school learner: the heading has an SD form, its second line `tolak.arti` has none. Seen case: a held sitting (`PermukaanAsesmen`, `keadaan.ditahan`, on `/belajar/[tugas]/pemetaan`, `/penguasaan` and `/belajar/asesmen/[penugasan]`): «Asesmen ini ditahan. Gurumu yang memutuskan kelanjutannya.» above «Jika ini keliru, tanyakan kepada guru Anda.» Proposed fix: an SD row on `tolak.arti`, «Jika ini keliru, tanyakan kepada gurumu.» (EN unchanged), then a sweep of every SD-learner page that draws the shared refusal, since a row there changes all of them.

**Walked (Z-UX, 22 Dec, main a10b84ae9, ID and EN, 1280/320; record `claude/audit-79-world` a9c098c48, `audit/79/tangkapan/a10b84ae/s4k1-held/`):** a primary-school learner's held Pemetaan Awal on `/belajar/[tugas]/pemetaan` and `/belajar/asesmen/[penugasan]` shows both registers. The header's «Bukan akun Anda?» is deliberate (K1 keeps it «Anda») and is not part of this fix. The learner reads «kamu» only where a school or level name says SD. A held Uji Penguasaan was not walked. Seen on the same walk, not a wording line and reported by Z-UX to the coordinator: the chapter page shows no hold and offers «Lanjutkan Pemetaan Awal», which opens the held page.

## S4-K1 · the fix proposed (22 Dec; replaces the SD row proposed above)
Change the learner text of `tolak.arti` to «Jika ini keliru, tanyakan kepada guru.» (EN unchanged; the staff and educator variants unchanged). It addresses nobody, so it sits correctly under a «kamu» heading and under an «Anda» heading, needs no SD row, and mends every primary-school refusal page at once. An SD row «…gurumu» would not: any heading with no SD row that says «Anda» would then mix the other way, among them the page's default «Halaman ini belum tersedia untuk akun Anda.» (`auth.not_yet`). Bare «guru» is already learner copy («Tanyakan kepada guru.», `cycle.pemetaan.belum_ada`).

## S4-DAMPAK · the key-correction impact table (`DaftarDampak`, and the summary `studio.kunci.dampak.bila`)
The column's value is the whole pass rule (the mark AND the required questions), for any Uji Penguasaan with a pass mark, certifying or not. The words name the two conditions, so «belum terpenuhi» above the mark explains itself, and claim no pass and no certificate, so they are true for both kinds.

| Key | ID | EN |
|---|---|---|
| `studio.kunci.dampak.kolom.target` | Target dan soal penting | Target and important questions |
| `studio.kunci.dampak.tercapai` | terpenuhi | met |
| `studio.kunci.dampak.belum` | belum terpenuhi | not met |
| `studio.kunci.dampak.bila` | … · {b} keputusan «target dan soal penting» berubah · … | … · decisions on target and important questions that change: {b} · … |

Not `siklus.putusan.LULUS` / `BELUM`: «Lulus» is the word of a certifying sitting only (a non-certifying one «mencapai target», AR-C), and the row carries no flag that says which it is. A row that is not an Uji Penguasaan, or has no pass mark, keeps «—». Check: `alat/ars4-harapan.json`.
