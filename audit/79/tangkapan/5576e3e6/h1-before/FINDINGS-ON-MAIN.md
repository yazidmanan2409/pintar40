# H1-0: the findings measured on main 5576e3e6 (Z-UX, 15 Dec) — «reproduces / not reproduced at 5576e3e6, <capture>»

ID and EN at 1280/390/320 (the measure pass: `measure/ar-h1-ukur-h1u2-*`, re-measures `h1u3-*`; j2 screens and trees: `j2/`). A measure that could not be made says so; none is guessed. A first measure pass (h1u) had invalid measures (hidden bar items read at 320/390, wrong pages); it is replaced by h1u2/h1u3 and is not evidence.

| Finding | Verdict on main | Evidence |
|---|---|---|
| L-01 links never underlined | REPRODUCES (all widths, ID+EN): running-text links in result lines and prose compute `text-decoration-line: none` | measure h1u2 `H1-L-01`; also visible on the result page's «Lihat sertifikat» |
| L-02 h1 at body size on the signed-out pages | NOT reproduced: h1 30px (1280) / 26px (320) against 16px body on /masuk, /masuk/buka-kembali, /masuk/lupa, /pemeliharaan, /verifikasi/<token> | `H1-L-02*` |
| L-03 titles break badly at 320 | NOT reproduced on the same five pages (no word split across lines) | `H1-L-03*`. Not measured: titles of staff pages at 320 |
| L-04 lone lowercase «target» | REPRODUCES: «target 70%» is a lone lowercase leaf line on /mengajar/<kelas>/ulang (all widths, ID+EN) | `H1-L-04`, capture `h1-L-04-ulang` |
| L-05 breadcrumb begins a line with «/» | NOT reproduced on /mengajar/<kelas>/ulang at 320/390 (2 separators, none at a line start). Other breadcrumb pages not measured | `H1-L-05` |
| L-06 refusal announced twice | NOT MEASURED: sending a bad workbook produced no live-region text in the walk (the refusal did not appear), so there is nothing to count. Second Eye's other candidates (PanelStruktur, FormAktivasi, Konfigurasi) are not yet tried | `H1-L-06` (reproduksi false, regio empty = inconclusive, NOT «not reproduced») |
| L-07 «Laporkan masalah» wraps at 320 | NOT reproduced: one line at 1280/390/320, ID and EN (link 134 to 166 px wide) | h1u3 `H1-L-07` |
| L-39/K-1 chevron | NOT reproduced where measured: `.pin-chevron` elements sit at the row's right edge (class page, Konfigurasi); the class page shows none at 320/390 (null) | `H1-L-39*` |
| L-40/K-2 «Masuk sebagai» crowds the name | NOT reproduced: label and name on one row with an 8px gap at 320/390; at 1280 the label sits above the name | `H1-L-40` |
| L-41/L-53 «Keluar» boundary | REPRODUCES at 320/390 by the recorded colour: the border is rgba(31,42,51,0.24), about 1.6:1 against white (the measure's 14:1 ignored the alpha and is wrong). At 1280 the control the measure found is another one (221px, no border, text 7.49:1): the bar's «Keluar» at 1280 is NOT measured | `H1-L-41` (border_warna); needs a 1280 re-measure |
| L-42/K-4 ID / EN | NOT reproduced as a size: both buttons 44px high, 44 and 49px wide, aria-pressed set. The «ID · EN» look is a words question, not measured | `H1-L-42` |
| L-110 sidebar popover off-screen | NOT reproduced: the account menu stays inside the viewport at 1280 and 320 | `H1-L-110` |
| L-111 «Bagian C» headings run together | NOT reproduced visually (headings 116px apart at 1280); but the heading's accessible name is «Bagian A Murid» as one heading with the letter in a block of its own (7 headings on the class report): the screen-reader reading is as the tree shows | `H1-L-111`, tree `H1-mengajar-edukator*.aria.yml` |
| L-153 role card overlaps at 1280 | NOT reproduced on /akun and /konfigurasi/staf (no overlapping siblings in 8 cards). The page J8 meant may be another | `H1-L-153`, `H1-L-153b` |
| L-159 tour card clipped at 320 | NOT reproduced by the capture: the card is a bottom sheet, edge to edge, all its text visible at 320 (my «clipped child» count is a heuristic and not evidence) | capture `24-h1-L-159-tur.png` at 320 |
| L-50 result's last three lines run together at 390 | REPRODUCES (visual): «Lihat sertifikat», «6 dari 6 soal dijawab tepat · Kesempatan ke-1» and the note below sit in one tight block with no spacing | `j2/j2-h1j2-id/.../13-hasil.png` |
| L-51 two page numbers on a lesson screen | REPRODUCES (visual): «Pelajaran 1 dari 3» at the top and «Halaman 1/2» with dots below | `j2/.../07-pelajaran.png` |
| L-52 five-step dots have no labels | REPRODUCES by the tree: the dots are not in the accessibility tree at all; the only text is «Langkah berikutnya» | `j2/j2-h1j2sr-id/.../*.aria.yml` |
| L-87 «Soal 1/3» as img | REPRODUCES: `img "Soal 1/3"` and `img "Soal 3/3"` (EN `img "Question 1/3"`) in the tree | `j2/j2-h1j2sr-*/` |
| L-139 empty list, inconsistent regions | NOT reproduced in the trees saved by the baseline: 126 trees, 0 empty lists, 0 unnamed regions. The finding is from J11 (the Dekan's pages), so the Dekan's own pages are in the count, but «inconsistent regions» (names, nesting) is not measured | `BASELINE-SUMMARY.md` |

Baseline (`baseline/`, `BASELINE-SUMMARY.md`): 6 surfaces × ID/EN × 3 widths, 24 pages, all drew; 0 horizontal scroll; every pill drawn carries text (60 pills, classes `pin-pill` and `pin-pill pin-pill-ikon`); 0 colour-only candidates.
