# S2b walk @ 531710a7f04b082c4ba68150668f9946cd418504 (PR #133): findings so far (s2bm checks still running; NOT the verdict)

Remote head ar79/s2b-blok = 531710a7 at start and end of the crawl (s2d-head-start/end). Crawl = walker part s2bl (six personas, 1280/390/320, ID and EN; every leader page reached from /pimpinan incl. class nodes, the school summary and the student lists); *.summary.json = per page: rows, withheld rows, block sentences, sections, lettered badges, print, and the class-state / participant-count lines found; page texts are not committed (size).

PASS so far: no cut (Dean 15 rows, Bootstrap Dean 31, class pages up to 15); withheld rows read «{name}. Belum dapat disimpulkan.», no digit beside a withheld row, no cause wording on any page, one plural block sentence per withheld block; section primitive on Pimpinan (5 sections), the school summary (5) and the branch pages (3-4), lettered badges aria-hidden with the «Bagian»/«Section» word in the section; school summary print: all 5 sections and headings visible, nothing clipped; no annotation markers; no horizontal overflow; Pendataan 2 sections.

NOT FIXED on this head:
- S2B-Q1: the topic grid on /pimpinan still prints a participant count per class («Sekarang 0 murid; perlu 5.» for 8A/8B/8C... as Dean; «Sekarang 0 / 0 / 1 / 1 / 3 murid; perlu 5.» and «5 dari 5 murid» for the Bootstrap Dean's classes), and «Per kelas» still tells «Belum ada angka» from «Sudah ada yang mengerjakan; angkanya belum dapat ditampilkan». (School-level lines «Sekarang 0 murid; perlu 1/5/10.» on the school summary are the school's own total and stay.)
- S2B-W1: 84 rows (ID, 1280) read «…variabel.. Belum dapat disimpulkan.» (two full stops).
