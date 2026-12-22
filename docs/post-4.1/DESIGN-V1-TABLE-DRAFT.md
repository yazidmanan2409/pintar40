# Design Rules Version 1 · the compliance table (step 3, first pass)

**Not the closure evidence yet.** This pass is a **code reading** of main `b6a7f2a90` (`src` unchanged at `35fac7b16`); no screen has been judged. Z-UX's screens confirm, change or remove each row, and only then can a page be called «Complies». **Nothing is built from it** before Bob has the whole table and the owner has seen it. Lines refer to `DESIGN-V1-CHECKLIST-DRAFT.md`; page numbers to `DESIGN-V1-INVENTORY-DRAFT.md`.

**How a line is judged (Bob, 22 Dec):** what the person is **told** today against what the block **says**, not whether a component exists. Two components that look and read alike, or one card not yet shared by three kinds, are uniformity and no finding. «After 4.1» is not a class. **Judged against the checklist at `755b91210`.**

**Correction ids, the same as in `docs/closure-4.1/MATRIX.md`:** T1 = C-03 · T2 = C-09 · T3 = C-04 · T4 = C-15 · T5 = C-19 · T6 = C-12 · T7 = C-18 · T8 = C-01.

**Owner, 22 Dec (as relayed by the Chief Architect), by correction id:** C-09 (T2) exception accepted; C-22 (R11) exception accepted provided people can tell their roles and schools apart; C-12 (T6) not accepted, to be corrected in 4.1; C-03 (T1), C-04 (T3), C-15 (T4), C-19 (T5, where the screen confirms it) and C-01 (T8) to be corrected in 4.1; C-18 (T7) first establish whether the calculation is wrong. Approval to correct is not a pass.

## A · Each rule of Version 1

| Rule | What it asks | What the person gets today (code reading) | Class | Correction |
|---|---|---|---|---|
| 01 «Menunggu Anda» | What waits, first, a count and a place | The block on Kelas, Pimpinan, Konfigurasi and Studio, before any suggestion | Complies | — |
| 01 the three names | Each card carries its meaning's name | «Menunggu Anda», «Layak dikerjakan lebih dulu», «Langkah berikutnya». One component for all three would be uniformity only | Complies | — |
| 02 learner's tally | How many, never which | `hasil.tepat_dari` and one bar | Complies | — |
| 02 participation | How many, drawn as one dot per learner at 1280 | «Belum mengumpulkan: {n} dari {m} murid.» or «Yang mengumpulkan: {n} dari {m} murid.» (`mengajar.kelas.kepala.*`) and one bar; the status rows say «x/y mengumpulkan» | Differs: exception proposed | T2 |
| 02 numbered square | Where one question is picked by number | I found no place in Studio where a question is picked by number | Not applicable (confirm on screen) | — |
| 03 the one phrase | «Belum dapat disimpulkan.», then the distance where allowed | Leaders: yes. Teacher: **no** on the older withheld card and on the held class report | Does not comply | T3 |
| 04 basis | What it rests on, how many, when counted | What it rests on and how many are mostly told. When counted is told on 26, 42 and 43 only | Does not comply in part | T1 |
| 05 pass conditions | The conditions, which are met, and the order of a result | Learner: the block; «Target tercapai» is gone. On a certifying result the counts come after what to read again and the retake (T6). Teacher: the verdict with the target, and «Soal penting belum tepat.» where that condition is unmet | Complies, except the order on a certifying result | T6 |
| R1 class headline | One sentence, one main action | Built | Complies (C4 on screen) | — |
| R2 withheld said once | One sentence for the block | Built on the leader pages | Complies (confirm on screen) | — |
| R4 sections | Look and nest the same | The shared section on main pages; older markup on some | To judge on screen: a finding only where a person sees a difference. Account is S4's | — |
| R5 row links | Chevron, whole row | Most pages; two Studio lists without the chevron | Does not comply | T4 |
| R6, R8, R9 | Neutral readiness; the admin's waiting rows in the card; lowest band outlined | Built | Complies | — |

## B · Findings (one per cause)

| # | Pages · role and state | Class (proposed) | What is wrong | Line | Smallest correction | S4 or ended-session unit |
|---|---|---|---|---|---|---|
| T1 | Pages with a shown finding: see «T1, page by page» below | Does not comply, correct in 4.1 | The reader is not told **when** the figure was counted. | B13 | One covering line per section or page with the server’s time of reading; Daisy’s words. S | The missing noun on 44, 45: yes, S4 (L-98). The time: no |
| T2 | 31 `/mengajar/[kelas]` · Guru, an assessment open or closed | **Exception proposed** | A sentence and one bar stand where the block draws one dot per learner at 1280. My judgement: a teacher learns no less. The sentence gives both numbers (the «nobody» and «everybody» sentences leave the class size to the line below the headline), dots are never named, and the bar shows the share. | B4 | None if excepted; dots are M | No |
| T3 | 33, 34 (Guru, a figure with too little evidence); 42 (whole class withheld) | Does not comply, correct in 4.1. **42 confirmed on screen** (Z-UX, main b6a7f2a9, local world: two teachers, ID and EN); 33, 34 still from code | They say «Belum cukup data untuk menampilkan angka ini.» or «Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.», without «Belum dapat disimpulkan.» | B7, B8, A1 | The approved phrase first, in the two components, from the existing key. S | No |
| T7 | 42 `/edukator/ringkasan` · the class’s own teacher, whole class withheld | Does not comply, correct in 4.1 (**seen on screen**, Z-UX) | A sentence that cannot be true: «Baru 1 dari 0 murid mengerjakan Uji Penguasaan.» It prints those who have sat against those placed in the class today, two different groups, so it can happen in any class a learner has left, also as «7 dari 6» (`KomposisiKelas.tsx` 283–287). | A12; blok/03 | Words only, no figure changes: do not join the two counts with «dari»; say how many have sat and how many are needed. Daisy words it with T3 in one pass; Sharon reads it once, since it must not point at somebody who left. S | No |
| T4 | 52 `/studio`, 55 `/studio/tinjau` · filled | Does not comply, correct in 4.1 | Rows that lead somewhere have no chevron, unlike the same kind of row elsewhere. | C7 | Use the existing row link. S | No |
| T5 | 34 bukti · Guru | **To judge on screen** | A paragraph about what a withheld result means stands at the top of the page. | B14 | Move to the foot. S | No |
| T6 | 23 `/belajar/[tugas]/hasil` · Murid, a certifying result | **Exception proposed** | The block puts the count sentence before «what to do»; the page shows what to read again and the retake first, then the counts. The owner’s ruling 74b (23 Nov) makes counts secondary to that guidance; the block was approved later (17 Dec) and does not mention it. The learner is told everything the block asks. | B16 | None if excepted; moving the counts up is S | No |
| T8 | 23 `/belajar/[tugas]/hasil` · Murid, «Belum lulus» | Does not comply, correct in 4.1 | The result still stands in a warm-coloured box. The owner ruled on 17 Dec that it goes; the warm colour means only «di bawah target». (`HasilBersertifikasi.tsx` 78; `hasil/page.tsx` 266.) | C2; owner 17 Dec 07:20Z | A neutral box, the words kept. S | No |

## T1, page by page

**Read from the code; to confirm on screen.** Figures on these pages are computed when the page is read, so the server’s time of reading is a true «when» for them, as 26, 42 and 43 already say.

| Page | Instrument | How many | When | Missing | What the date needs |
|---|---|---|---|---|---|
| 23 learner’s result | told (the assessment’s own page) | told (`hasil.tepat_dari`) | not told | when | the sitting’s own finish time: an existing read more, no migration |
| 26 learner’s Hasil Belajar | confirm on screen | confirm on screen | told (`hasilbelajar.cakupan`) | nothing found | — |
| 29 professional-learning record | told (the package) | told (lessons done of all) | not told | when | server time |
| 33 teacher, one learner’s record | told (the assessment’s name) | one learner: not filed as missing | not told | when | the finish time is already read, only not shown |
| 34 teacher’s evidence | told | told on the standing figures; per-part bars: confirm | not told | when | server time |
| 35 per question | told | told | not told | when | server time |
| 40 quick-test result | told | told (`mengajar.cepat.hasil.dasar`) | only when the test opened (its heading) | when counted | server time |
| 41, 50 feedback results | told (the round) | told (total responses) | not told | when | the round’s closing time, an existing read |
| 42, 43 class and school summary | told | told | told (`laporan.cakupan.*`) | nothing | — |
| 44, 45 Pimpinan | told | the number, without its noun (S4) | not told | when | server time |
| 47 leader, one learner’s record | told (the kind of assessment) | one learner: not filed as missing | not told | when | a covering «as at» line: server time. A finish date **per result** would need a migration (the read returns none) |
| 61 question health | told | told | not told | when | a column of a table already read |

**No exception is proposed for a date:** no page lacks a server time, and the smallest correction needs no migration anywhere. My first pass said otherwise; that was wrong. Submission counts (31 and the status rows) are a state, not a finding, and are not listed. A basis stands under a shown figure only; nothing is added for a withheld one, and the leader pages go to Sharon’s read first.

## C · Placed later in the approved document (not findings)

| Item | Placed | Source (`04-FINAL-RECOMMENDATIONS.md`) |
|---|---|---|
| R10, one rhythm for the sign-in exceptions | «Later (M1 is merged; a spacing-only change, its own small unit)» | row R10 |
| R11, the context switcher shows the full role and school | ~~Later~~ ~~Placed in S3a by the Chief Architect (17 Dec) and not built: **exception proposed** (C-22)~~ The approval says «Later, with S3a’s chrome if it is cheap»; placed in S3a by the Chief Architect (17 Dec) and not built. ~~One plain line to the owner, not a missed approval~~ **Exception proposed**: a conditional promise nobody decided; one plain line to the owner (C-22) | row R11; plan of record, 17 Dec |
| R12, the suggestion with «Lewati» | «Later (4.5); owner to confirm placement» | row R12 |

## D · Not yet judged

Everything that needs a screen: A1–A8, A10–A12, B2, B9–B12, B16, C1–C6, D1–D5. All of parts B and C of the inventory. **A9 is judged from code, once: complies** (the block, figure and waiting components make no request and write nothing).

## Not counted as a finding

Older markup (`pin-sec`, `pin-row` on rows that lead nowhere) is not a fault by itself. It is one only where a person sees or can do something different.
