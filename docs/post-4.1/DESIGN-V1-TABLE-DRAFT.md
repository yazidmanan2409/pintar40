# Design Rules Version 1 · the compliance table (step 3, first pass)

**Not the closure evidence yet.** This pass is a **code reading** of main `b6a7f2a90`; no screen has been judged. Z-UX's screens confirm, change or remove each row, and only then can a page be called «Complies». **Nothing is built from it** before Bob has the whole table and the owner has seen it. Lines refer to `DESIGN-V1-CHECKLIST-DRAFT.md`; page numbers to `DESIGN-V1-INVENTORY-DRAFT.md`.

## Findings so far (one per cause)

| # | Pages · role and state | Class (proposed) | What is wrong | Line | Size | S4 or ended-session unit |
|---|---|---|---|---|---|---|
| T1 | Evidence pages (30–35, 40, 42–47) · staff, filled | Instrument and count: does not comply, correct in 4.1. Date where no server time is read: exception proposed | No shown figure has a «Dasar:» line under it: what it rests on, how many, when counted. The block said at approval it was not built (F5); it was placed in S2b and S3a, and neither built it. | B13 | M: one shared line, Daisy's words | No |
| T2 | 31 `/mengajar/[kelas]` · Guru, assessment open or closed | **Exception proposed** | Participation is a sentence and one bar; the block draws one dot per learner at 1280. The S3a spec chose the bar; I found no owner approval of that in the repository. | B4 | none as an exception; M to draw dots | No |
| T3 | 42 `/edukator/ringkasan` · any reader, whole class withheld | Does not comply, correct in 4.1 | The page says «Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.» and not «Belum dapat disimpulkan.» | B7, B8, A1 | S: one component, Daisy's words | No |
| T4 | 52 `/studio`, 55 `/studio/tinjau` · Studio, filled | Does not comply, correct in 4.1 | Rows that lead somewhere are whole-row links with no chevron, unlike the same kind of row elsewhere. | C7 | S: use the existing row link | No |
| T5 | 34 `/mengajar/[kelas]/bukti` · Guru, any | **To judge on screen** | A paragraph about what a withheld result means stands at the top of the page. S3a kept it and changed its words. | B14 | S if moved to the foot | No |

**On T1:** the line stands under a shown figure only; a withheld one gets no count and no basis. On leader pages nothing is added before Sharon has read what it shows. «When counted» has no source on the leader's pages today (the S2b spec records it as after 4.1), and a device time is forbidden. So a full basis line needs a new read. My recommendation: add instrument and count in 4.1 where the page already holds them, and ask the owner to except the date where no server time is read.

**On T2:** my recommendation is the exception. The sentence already carries the count, the bar reads at every width, and dots for a small class sit closer to identifying a learner.

## Met by the code reading, still to be seen on screen

B1 (`/mengajar`, `/pimpinan`: «Menunggu Anda» comes before any suggestion) · B3 (no «Giliran Anda») · B17 (no «Target tercapai» in the dictionary) · C8 (neutral «Kesiapan bukti») · C9 (no «Yang menunggu»; Konfigurasi draws «Menunggu Anda») · C10 (the lowest band's outline, with a test).

## Not yet judged

Everything that needs a screen: A1–A8, A10–A12, B2, B5, B6, B9–B12, B15, B16, C1–C6, D1–D5. A9 is judged from code and is still to do. All of parts B and C of the inventory.

## Not counted as a finding

Older markup (`pin-sec`, `pin-row` on rows that lead nowhere) is not a fault by itself. It is one only where a person sees or can do something different.
