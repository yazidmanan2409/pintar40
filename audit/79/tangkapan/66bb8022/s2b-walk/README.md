# S2b-r1 @ 66bb8022165200e7580e379a49c5a609100547b0 (PR #133, final head): PASS

Remote head ar79/s2b-blok = 66bb8022 at the start and the end (BACA.txt of each run; s2h-head-start.txt; s2i-head-start/end.txt for the 320 rerun after a docker outage, whose first attempt ended INFRA rc=3 and is not counted). Build stamped 66bb8022. Walker parts s2bl (crawl: six personas, every leader page incl. class nodes, school summary, students, Pendataan) and s2bm (class views, wrong id, screen reader, readiness, rings, reduced motion); 1280/390/320, ID and EN.

Runs: s2bl all ACCEPTED (1280, 390, 320 x ID/EN; 78 pages per language at 320). s2bm: ACCEPTED except the ID runs of smp.kepala's class-view assertion, which is my regex flagging the SCHOOL-wide absent Murid card (see NOTE); the same assertion is green in EN only because my English regex does not match «Students so far: 0; needed: 1.».

Against the owner's rule and the spec (rows 1 to 7, 9):
- Row 1 no cut: Dean 15 rows, Bootstrap Dean 31, class pages up to 15.
- Row 2 withheld rows «{name}. Belum dapat disimpulkan.»: no digit beside any, no double full stop (0 in 78 pages x 2 languages x 3 widths).
- Row 3 one plural block sentence per withheld block, no cause wording on any page.
- Row 4 class views: Bootstrap Dean and kaprodi: 5B (nobody), 8K (one learner), 8P, 8Q, 8R, 9A draw the same Murid card text, the school-wide «Murid 14 … di sekolah ini» only (one distinct card across 7 class pages, all widths, both languages); «Per kelas» and the topic grid show the phrase alone; the enrolment line «Murid di kelas ini sekarang · N» is on no leader page.
- Row 5 sections on the primitive: Pimpinan, Dekan summary and branch pages; lettered badges aria-hidden and the accessibility tree reads region / «Bagian A» / heading («Section A»); school summary print shows all sections.
- Row 7 «Kesiapan bukti» neutral (white, not the blue), its sentence once.
- Row 9 wrong class id: another school's node, an out-of-scope node and a nonexistent id give ONE identical response (status, heading, text), all widths, both languages.
- Also: row-link chevrons equal and 44 px; no annotation markers; no horizontal overflow at 320/390/1280; sidebar account-menu ring whole at 1280; no animation under reduced motion.

NOTE (not a defect; LATER): smp.kepala's school has no sitting, so on its pages the school-wide Murid card reads in its absent state «Murid. Belum ada bukti yang memenuhi syarat untuk angka ini. Sekarang 0 murid; perlu 1.» (EN «Students so far: 0; needed: 1.»). I first read it on 8A/8B/8C as a class count; Second Eye showed by code that the class figure is removed at one authority and this is the school's own total. Evidence: the card is word for word identical on the school home, the school node, the Dean's school summary, 8A, 8B, 8C and the department pages («Kelas 8 — 2026/27», «Matematika»), and on the Bootstrap classes the same card shows «Murid 14 … di sekolah ini» for every class. Because all smp classes have zero sittings I cannot separate the two by a difference between classes. Suggest the absent-state card name the school («di sekolah ini») so a class page cannot be read as a class count.
Not walked in S2b: the educator's own class report (keeps her figure by ruling), the learner result (moved to S3b), the feedback rounds (dark by ruling D-6, absent), print of every page (print walked for the school summary).
