# Z-UX: plan for the twenty journeys, E01 to E20

22 Dec 2026. For the closure directive, section E (`docs/closure-4.1/DIRECTIVE.md` at 591bc3e6d, branch `claude/quirky-meitner-a04smj`). This is a plan. Nothing in it is a verdict.

## How each journey is run

- Once, on the one candidate SHA Bob names, after S4. A journey that crosses units is walked whole, from the role's real starting point to the end below.
- Local stack, synthetic people, Chromium. No other browser is on my machine.
- 1280 and 390 px in Indonesian. E20 adds 320 px and English.
- Each step is made through the product. Where only a fixture or an operator step can set a state, the record names it, so no journey rests on an unmarked made-up state.
- Every step has its expected result written before the run, and is compared by the script or judged against a named capture. A step without one is printed NOT JUDGED, and that journey cannot be a pass (Bob, 19:43Z).
- One record per journey in the directive's format: start, role, actions, expected, observed, captures, script, SHA. Words: VERIFIED PASS, FAIL, UNVERIFIED, EXCEPTION PROPOSED, EXCEPTION ACCEPTED, NOT APPLICABLE.
- An older run counts only if the files it exercised have not changed since (H13). Until that is shown it is stale.

**Today all twenty are UNVERIFIED:** none has been walked whole on a final candidate.

## The journeys

Script names are files in `audit/perjalanan/` unless a path is given. «CI journey» is `audit/journey.mjs`, run by `audit-journeys.yml` when the coordinator dispatches it; I have not read its result for any candidate of this plan.

| Id | Start and roles | Steps, then the expected end | Evidence that exists | Still to build |
|---|---|---|---|---|
| E01 | No school. Operator, platform admin, school admin | Found the school (operator step, no screen by design), add its first admin in the app, admin signs in. End: the admin sees what the school still lacks | CI journey W0, S4, S5 (W0 is SQL); `found-school.yml` header | The founding step on a local stack |
| E02 | A recorded person with no account. School admin, staff, learner | Intake, activate by email and by class card, first sign-in, «Komputer siapa ini?», tour. End: each lands on their own home | j1, j8, j8-pin, CI journey S8 to S11 | Join email and card paths in one run |
| E03 | Activated accounts | Sign in, sign out, «Keluar dari semua perangkat», wrong PIN and lockout, password reset, PIN reset by the school. End: back in with the new secret, the old one refused | j10, ar-e3b-pin, ar-e3b, keluar | One run through all of it |
| E04 | A school with an admin only | Year, structure, classes, staff roles with «Berlaku sampai», pass marks, learners placed. End: «Persiapan sekolah» all «Sudah»; a teacher opens their class | j8, CI journey S7 to S9 | Nothing new |
| E05 | Two schools, a class with results | Move a learner between classes, promote, transfer to the other school, receive. End: the learner is in the new place, old results still readable where allowed | j9, ar-e5, lima (C-74) | The learner's own view after the move |
| E06 | An author with a blank workbook. Teacher, HOD, school admin | Upload, check, fix errors, save, submit, approve, publish. End: «Terbit», and a teacher can provide it | j6, ar-s1 (`jalan`), CI journey S14, S15 | Approval and publication by separate people, in one run |
| E07 | A published package. Teacher, admin | Assessment rules, «Siapkan», «Sediakan», window, «Uji Cepat». End: the right learners can start, others cannot | j5, ar-e4b1, ar-e4b2, mulai | Rules made on screen, then used |
| E08 | A new learner with provided material | Pemetaan Awal, submit, Peta Bacaan, the recommended lessons. End: the map matches answers worked out by hand | j1, j2, CI journey S19 | A hand-made key of expected parts |
| E09 | After the map | Read, leave, come back; practise. End: the place is kept; practice changes no official result | j2, ar-k1, ar-c-periksa | The database read for «practice changes nothing» |
| E10 | Ready for Uji Penguasaan | Sit, submit, result, conditions, what next. End: verdict and count equal the hand-worked ones on screen and in the database | j2, j3, ar-c-periksa | Multi-answer and required-question cases in the same run |
| E11 | Attempts used up. Learner, teacher, admin | Request one more, approve, sit, new result in force; a sitting interrupted and resumed. End: one result in force, history kept | j3, j4, ar-c-l166, lima (C-81), keluar | Further recovery cases are in the restricted record and run from there |
| E12 | A class with mixed results. Teacher | Class page, who submitted, one learner, evidence, per question, class report, ask to read again. End: every figure agrees with the database | j5, ar-a-periksa, ar-d2, matriks | Figures compared across pages (B12) |
| E13 | Same data. HOD, Dekan, head of school | Leader page, down to a unit, a learner, school report, print. End: allowed figures right; withheld ones cannot be worked out | j11, ar-d3, matriks | The subtraction check over the printed pages |
| E14 | A certifying pass. Learner, stranger | Certificate issued, learner opens and prints it, a signed-out person checks it by link. ~~End: «valid» with the right name and chapter, nothing more~~ End: «Berlaku» with verdict, school and date; no name or chapter (the public record is pass, predikat, institution, date, validity: INV-38) | j2, j7, CI journey P1 | The signed-out check as its own step |
| E15 | An issued certificate. School admin, HOD | Correct a key, recalculate, review, revoke, reissue. End: the public check shows the current state; the sensitive reason is cleared | j7, ar-kc1, ar-kc2, ar-e4c, ar-e7, ar-e7b | Revoke and reissue through to the public check |
| E16 | A teacher enrolled as «peserta» | Enrol, read, sit, result; facilitator's view. End: the participant finishes and the record shows it | pdizin, pdtutup, pdsesudah, c22c28 | A whole successful path; mine so far walked the failures |
| E17 | A running class. Admin, learner | Schedule maintenance, the notice, new starts held, emergency, resume. End: nothing lost, every screen says what is true | c30-enter, enter, j12 | A sitting that is open across the window |
| E18 | Any signed-in person | «Laporkan masalah» with a picture, see its status, the admin and the platform handle it. End: the reporter sees the outcome | j12 in part (not re-read) | A whole walk |
| E19 | Activated people | Suspend, close, ask to reopen, end a staff assignment. End: access follows each act at once; the record stays | j10, ar-m1, j8 (last admin) | Ending an assignment while that person is signed in |
| E20 | E03, E08, E10, E12, E13 | The same at 390 and 320, in English, and by keyboard. End: each can be finished; nothing hidden or covered | sapu (pages, not journeys), ar-h1, ar-f1 | The five journeys as journeys |

## Already open on main b6a7f2a90, to be looked at again in the run

- E16: a participant who signs in again during Uji Penguasaan is told to ask the teacher, and the teacher cannot give the permit.
- E11: a handed-in extra attempt carries no attempt number (C-81).
- E17: in three acts, Enter in the reason field acts before the question is asked.
- E12, E13: the report matrix findings sent on 22 Dec.
- E20: the design findings sent on 22 Dec (`audit/79/tangkapan/b6a7f2a9/sapu/README.md`).

## Order and time

E01, E02, E04, E06, E07 first, because each makes the state the next needs; then E08 to E15; then E16 to E19; E20 last. One local stack at a time. About 6 to 8 hours of my time for all twenty, most of it on the «Still to build» column; scripts can be prepared before the candidate is named.

## One question

E01: does the operator's founding step belong inside the journey, or does the journey start once the school exists? I will include it unless told otherwise.

## Added by the coordinator, 22 Dec (not yet in the table above)

- 13:53Z: E01 includes the founding through the same operator procedure a school uses, named as an operator step. E05: a new school also sees which school the learner came from, where the page shows it (C-74 as it then stands). E07: show who approves, and that one who may not is refused. E16: the whole path both ways after the correction: a participant who finishes at once, and one whose attempt was interrupted, helped by the facilitator, to a recorded result (Sharon's section 5 at 96ab331a9 says what must be true). E20: one Firefox pass of the four Enter acts in the same record.
- 19:00Z, on the final version only, each needing my verdict (the owner accepted them «subject to legibility and usability»; if either fails, the exception does not stand and the coordinator is told):
  - DC-10, the ID card on «Akun saya», letters of 7 to 12 px on a phone: every fact on the card is readable in normal text beneath it at 390 and 320, and nothing is only on the card.
  - DC-33, arrows typed into link words: links can be read, reached and used by keyboard, and the accessible name still makes sense with the arrow in it. A sample of each kind of place, with the number taken said.

## For the final run, besides the twenty journeys (Bob, 19:43Z)

On the final candidate, in Chromium. «Now» is what has been done on b6a7f2a90, which is preparation and no verdict.

| What | Now | Verdict by |
|---|---|---|
| Automated accessibility scan (axe), English and Indonesian, every page reached | 61 of 74 rows in both languages, none found. Never scanned: 9, 10, 20, 24, 25, 29, 67, 72; these need states the sweep did not make | Z-UX |
| Rows 13 Ruang Peragaan, 40 Hasil Uji Cepat, 56 Perbaikan kunci jawaban, 58 Pustaka PINTAR chapter, 70 Kirim email uji | Seen and scanned once, outside the sweep (`celah-garis/`); 13 only refused | Z-UX for what is on screen, Pete for the design lines |
| B2: the empty line appears only after a successful empty read | Not judged: needs a read that fails | Z-UX makes the state, Pete judges |
| B6: a numbered square of 44 px in the Studio, its state also in words | Not judged: none seen | Z-UX, Pete |
| B11: in a grid, distinct words for below the minimum and mixed tests | Not judged: no such cell in this world | Z-UX, Pete |
| Row 13 filled | Needs evaluation data an operator loads; named as an operator step | Z-UX, Pete |
| Maintenance begins between the page and the press of «Mulai» | Not walked | Z-UX |
| Screen lock on the current build | Not walked (j10 reached it on an older build) | Z-UX |
| A PINTAR library chapter given to a class, to the end | Not walked (E04 stops on «Siapkan») | Z-UX |
| The tour message: any click or key closes it; the tour stays under Bantuan | Code reading only | Z-UX |

Also for the final run (Bob, 20:26Z), the eight pages the sweep never scanned: 9 `/terkunci`, 10 `/pemeliharaan`, 20 `/belajar/[tugas]/peta`, 24 `/belajar/[tugas]/sertifikat`, 25 `/belajar/asesmen/[id]`, 29 `/pengembangan/[id]`, 67 `/konfigurasi/kesempatan`, 72 `/pendataan/[id]`. Scan: Z-UX.

Dark, not scanned, all one feature: the anonymous feedback round is hidden by ruling D-6, and each address answers «not found».
- 28 `/belajar/umpan-balik/[siklus]`: the learner's form.
- 41 `/mengajar/[kelas]/umpan-balik`: the teacher's page.
- 49 `/pimpinan/[simpul]/umpan-balik`: the leader's list of rounds.
- 50 `/pimpinan/[simpul]/umpan-balik/[siklus]`: one round.
- 51 `/pimpinan/[simpul]/umpan-balik/kelas/[kelas]`: one class's answers.

## For the final version, walked then (Bob, 21:01Z)

| What | How | Verdict by |
|---|---|---|
| A timed sitting whose time runs out while the device is offline | An Uji Cepat with a time window. What is seen, on both sides, goes to the coordinator by message, not into this record | Z-UX |
| AR-02: each running assessment listed once on the teacher's pages, its date with «ditutup» | Captures of each page that lists one | Z-UX |
| AR-03: empty sections are short | Before and after captures | Z-UX, Pete for the design |
| AR-10: the plan's checks, one per cause | Each with its own recorded result | Z-UX |
| AR-12: each changed screen at 320, 390 and 1280 | Chromium captures and the browser's accessibility tree. **No screen reader:** none can be run on my machine, and the accessibility tree is not one. The record says so | Z-UX |
| C-99: a school in WITA or WIT, the five places that row names | Each time shown beside the school's own clock; the school's zone is set up as a named fixture or operator step | Z-UX |

## Added for the final version (Bob, 21:31Z and 21:35Z)

| What | How | Verdict by |
|---|---|---|
| E13: a withheld chapter cannot be worked out from the shown figures | By calculation over every shown figure and base, not by eye | Z-UX |
| E13: the school report printed to a real PDF | Print to file, read the file back | Z-UX |
| E12: the chapter the test world gives to a whole Angkatan | No screen makes that assignment: take it out of the final version's world, or name it in the record | Z-UX |
| A release move with a blank reason | The refusal seen on screen, with C-54 (the greyed date). Never walked as far as Pete finds | Z-UX |
| The reporting pages, one dedicated walk | Indonesian and English at 1280, 390 and 320. From a Studio, a Teaching and a Data-entry screen the link opens the form with page and error reference filled in; sent with a picture and answered at once; «Laporan saya» lists exactly that one, never another person's; the promise about one school day word for word; a learner sees only «tell your teacher»; signed out, no link. E18 covers sending, the picture, «Laporan saya», no leak to another school and no form for a card pupil; it does not cover the three starting screens' prefill, English, 320, the promise's words or signed out | Z-UX |

## Browsers

Everything here runs in Chromium. `AUDIT_PERAMBAN=firefox` now gives another browser to the E scripts, `aktivasi.mjs`, `pendataan.mjs` (through `bantu.mjs`) and the `j*` and `ar-*` walks (through `lib.mjs`, except its slow-network lane). It needs Playwright's own build of that browser; an installed Firefox will not do. Not run in any other browser.

- `audit/studio-ujung.mjs` (E06, and the E07 copies) is the product's and names Chromium. `peramban-sisip.mjs` writes a copy that takes the variable.
- Chromium only: `sapu.mjs` and `borang-uji.mjs` (they use the Chromium debugging protocol).

