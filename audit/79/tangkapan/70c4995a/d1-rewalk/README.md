# D1 re-walk @ 70c4995ad1e1823e30216a540487d43df91da6d1 (PR #116)

Remote head ar79/d1-fondasi: 70c4995a at the start (d1y-head-start.txt) and at the end (d1y-head-end.txt) of the final run set; same in the earlier d1x set. Built fresh from the sha; world reset per run.

- **D1-K1 fixed:** on the real Konfigurasi menu index the chevron is 12 px from the row's right edge on EVERY row (spread 0 px), four personas (school admin, platform admin, Studio admin, Flamboyan admin), ID and EN, 1280/390/320. Screenshots in shots/.
- Every run of the final set (d1y_*, six runs) ended ACCEPTED by the gate. The earlier set (d1x_*) was FAILED only on my own assertion, which counted two inline links that are not menu rows («Jalankan pemeriksaan» 24 px, «Beri peran Guru…» 20 px; identical on the base): the assertion now counts only the rows that have a chevron (288 rows, all at least 44 px).
- blok.mjs from this build: 28 checks, 0 red; plants mode 6 of 6 red as expected (D1-B07 plant message: «the chevron of «satu-0» is 86.1 px from the row's inner right edge at 320, needs it at the edge»).
- Same rows, labels, destinations and page text as the base (05773d26) in every capture (24 comparisons); chevron aria-hidden; 0 annotation markers; no horizontal scroll; focus ring inside the row (2 px solid, offset -2 px).
- Whole-row click: a click at the far right edge of a row and one at its middle both reach the row's page (rows 1 and 2), ID and EN.
- Forced colours: every row's chevron is still drawn (stroke set).
- OBSERVATIONS, not D1 changes (identical on the base): (a) in print emulation the menu rows are not shown at all for the school admin (0 rows; 1 for the platform admin): the menu is not printed; please confirm that is intended. (b) Two inline links on the Konfigurasi page are under 44 px (24 and 20): they are not rows and D1 does not touch them (S2a/S4 territory).
- Not walked here: D1's section primitive and the five unrelated pages (B8), which need the freeze head; gallery checks A4 (anchor landing) are blok.mjs D1-B04 (green).
