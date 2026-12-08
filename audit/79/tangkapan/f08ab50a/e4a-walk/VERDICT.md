# E4a walk — frozen f08ab50a5d7cc1c51bd72de469a4efb6b7db5bfd (ar79/e4a, PR #69), ID at 1280/390/320: FINDING, not accepted

ar-e3b.mjs (two-school world; PRE-E3b green: both 8A STARTED on R1, both 8B on R2), Remote head SAME, «siap: digests ok». 12 MERAH, the same 4 per width:
E3B-{a,b}-bagian-{asal,koreksi}: neither school's admin gets a move form for its own started 8A (form_sendiri_8A ada=false), on either course of the line.
Green: E3B-{a,b}-tidak-lain-* (no form or name of the other school); the head of department of A (ds.a.kaprodi, via the purpose chooser, PAGE REACHED:
url_akhir /studio/paket/<course>) and the learner of B see no move form (4 of 4 per width).

Cause read on this build (not guessed): as the school admin (ds.a.admin) the page is «Halaman ini belum tersedia untuk akun Anda»: the package page of a
distributed canonical course is not available to a school admin at all. As that admin, learning_assignments are readable (their own 8A and 8B),
but plp_releases and courses of the canonical line return ZERO rows: plp_releases_select = can_in_institution('CAN_DRAFT', institution_id), the OWNER's
tenant only. E4a moves the gate to the assignment's school (page and action) but the section is behind a page the school cannot open, and the
release list (published) it needs is not readable by the school; so the section is still drawn for nobody (same 4 red as on main 6671ab42).
E4a's own test (selftest/e4a-app.test.ts) checks the source text of the gate only.
EN not run: the result is the same code path and the ID red is identical at all three widths. Evidence: id/ar-e3b/*/ (words_halaman, form counts, screenshots).
