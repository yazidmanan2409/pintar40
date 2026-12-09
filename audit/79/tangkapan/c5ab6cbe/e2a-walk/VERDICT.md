# E2a walk — frozen c5ab6cbed5dfc35c5499c5e1267dd18a9447da4a (ar79/e2a, PR #67), ID and EN at 1280/390/320: ACCEPTED on own assertions

Remote head SAME and «siap: digests ok» in both packages.

## 1. The database probe (audit/79/e2a-sonde, SQL, no screen): 9 of 9 green; main 6671ab42 had 5 red
E2A-1 mark with no check run, E2A-2 mark with an open ERROR, E2A-3 data API status change, E2A-4 mark after clearing, E2A-5 approve with an open ERROR
(the HIGH test): all REFUSED in the database's own words (CONTENT_CHECK_NOT_RUN, CONTENT_CHECK_ERRORS, «run again at approval»). E2A-6, E2A-7: the author
cannot acknowledge or downgrade an ERROR (0 rows). E2A-8: freeze with an open ERROR is not accepted (RELEASE_NOT_READY, status unchanged).
THE PROBE WAS CHANGED, and the change is the finding's price: (a) the world builder (dunia.bab, audit/dunia/02-bab.sql) approved a package the author had
never checked, which the database now refuses, so the builder runs the author's check first (the same two functions the screen runs); (b) probe block B6
reached APPROVED with an open ERROR, which is no longer possible, so it now makes the package clean, approves, releases, then puts the ERROR back
before the seal. E2A-8's refusal is by the EXISTING readiness check (READINESS_TEXT_ERROR), NOT by E2a's new CONTENT_SEAL_CHECK_ERRORS; E2A-9 is
re-stated as «content edit after the seal REFUSED (INV-04)»: publication can no longer face an ERROR. So the new SEAL and PUBLISH codes are not shown
refusing by any probe line; the new APPROVE code is (E2A-5).

## 2. The real pages (ar-e2a.mjs): 21 of 21 green in ID and 21 of 21 in EN (author w18.guru, reviewer w18.kaprodi through the purpose chooser)
P1 the mark step carries «Belum diperiksa pada isi paket yang sekarang.»; P2 «Tandai lolos pemeriksaan» with the ERROR open: the page says the check
found things to fix, status stays STRUCTURED; P3 the ERROR repaired: marked, VALIDATED, the line reads «Lolos pemeriksaan…»; P4 the content edited
after the mark: the line reads «Tanda lolos tidak berlaku lagi…» and «Ajukan untuk ditinjau» is refused by the DATABASE with CONTENT_MARK_STALE's words,
status stays VALIDATED; P5 the check run again where the page says («Periksa isi sekarang»), sent for review, and the reviewer's page carries «PINTAR
menjalankan pemeriksaan isi sekali lagi…» with the FRESH line; P6 the reviewer approves: APPROVED. No sideways scroll at 1280/390/320.
Plant «hapus» (the three-state lines emptied, 1280 ID): E2A-P1, P3, P4 and P5 turn red; P2 and P6 have no plant (they read other text).

## 3. For Daisy (words, not defects)
While the mark is stale (VALIDATED, changed content) the page offers «Periksa isi sekarang» and «Ajukan…» but NO «Tandai lolos pemeriksaan» button, although the line
says «Periksa dan tandai lagi» / «Check it and mark it again». Running the check makes the line fresh again (P5). The wording promises a button that is not there.

## 4. Stated limits
CONTENT_APPROVE_CHECK_ERRORS, …SEAL…, …PUBLISH… cannot be reached on a page: an ERROR cannot exist with an unchanged hash, so the mark goes stale first.
The author's edits between page steps are the world owner's content edits (not a guard bypass).
