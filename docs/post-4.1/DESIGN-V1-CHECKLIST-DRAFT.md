# Design Rules Version 1: the compliance checklist (step 1)

Pete, 22 Dec 2026. Draft, with Sharon's read (her record 6f51fd67c) and Daisy's read applied. Only what the owner approved on 17 Dec (**«applied within 4.1»**). A line judges what a person **sees or can do**, not which component drew it. Each page state is classed **COMPLIES** · **DOES NOT COMPLY, correct in 4.1** · **EXCEPTION PROPOSED, for the owner** · **NOT APPLICABLE** (with the reason). Judged at 1280, 390 and 320 px, in Indonesian and English. Where a later ruling changed a line, the later ruling is the line.

**A line is judged by what the person is told or can do against what the block says**, not by whether a component exists (Bob, 22 Dec).

**Where a line and a block page's «Never» list differ, the «Never» list governs.** A missing number, name, column or reason on a leader's page is not a fault until Sharon has read it: a figure the reader may not see is simply absent (blok/03, «Never» 3).

Sources: `blok/` = `docs/design/ux-elevate/blok/`; FR = `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md`.

**When classing:** the owner's accepted exceptions (L-97, L-138, L-05, L-73, L-95, L-137, L-139 among them) and professional-learning wording placed after 4.1 are not filed again. A wording that S4 or the ended-session unit already decides is marked so, not filed as new.

## A · Every page (twelve guarantees, `blok/README.md`)

| # | A person sees or can do | Fails when |
|---|---|---|
| A1 | Every sentence in their own language, one wording per meaning | a sentence stays in the other language, or one meaning has two wordings (a sentence that reads right in both languages complies; where it is written is a matter of code, not of this line) |
| A2 | The page fits 320, 390, 768 and 1280 | anything overflows or overlaps sideways |
| A3 | Every control is at least 44 × 44 px | a control is smaller |
| A4 | The keyboard focus ring is visible and whole | no ring, or a clipped one |
| A5 | A link to a section lands with its heading below the sticky header; the ring shows only for keyboard arrival | the heading is hidden, or a ring appears after a tap |
| A6 | Text is at least 12 px and at least 4.5 : 1 | smaller or fainter text |
| A7 | No meaning by colour, shape or outline alone: a sentence says it | a mark with no words |
| A8 | Visible in forced-colours and in print | a part disappears |
| A9 | The blocks record nothing of their own (judged once, from code, not per page) | a block sends tracking, or writes a record |
| A10 | Read aloud in the order a person reads: sentence first; figure, unit, label; no tooltip-only text | another order, or text only in a tooltip; a non-failure announced as an alert |
| A11 | Decorative marks are silent to a screen reader | a chevron, dot or bar is announced |
| A12 | Counts read right at 0, 1 and many in English. A number after its label, or a correct «1 student», both comply | «1 students» and the like |

## B · The blocks

| # | A person sees or can do | Fails when | Source |
|---|---|---|---|
| B1 | What waits for them is in «Menunggu Anda», first, above any suggestion: a white card, one whole-row link per item, a count and a place only | a suggestion comes first; a row names a person, reason or id; a row with no page is styled as a link | blok/01 |
| B2 | The one empty line appears only after a successful empty read | it shows after a failed read | blok/01 |
| B3 | Each card carries its meaning's name: «Menunggu Anda», «Layak dikerjakan lebih dulu», «Langkah berikutnya» | another name (e.g. «Giliran Anda»), or one of these used for something else | blok/00, 01 |
| B4 | A count of questions or learners drawn as marks always has its sentence. Participation on a teacher's page: the sentence, with one dot per learner at 1280 and a bar above 12 on a phone | marks without the sentence; dots on a leader's page; a dot below the class minimum; a dot that carries a name, tooltip or data attribute, or can be tied to a name or a list order. A sentence with a bar at 1280 in place of dots is entered as a difference, judged on whether a teacher learns less from it; it is never passed silently | blok/02; FR R1 |
| B5 | A learner's result shows «{n} dari {m} soal dijawab tepat.» and at most one bar | a row of boxes; anything showing which question | blok/02; README (owner, 17 Dec) |
| B6 | Where one question is picked by number (Studio): a 44 px numbered square, its state also in words | a smaller target, or state by colour only | blok/02 |
| B7 | A withheld figure says «Belum dapat disimpulkan.» / «Not enough evidence to say yet.», never a zero, dash, percent or estimate. The one allowed case of a dash is in a grid, as B11 defines it. The verdict «Belum dapat ditentukan» is not a withheld figure | other words; a value or a zero in its place | blok/03 |
| B8 | Where the reader may see how far it is: the phrase, then «Sekarang N murid; perlu M.»; the educator's own class reads the phrase, then its sentence. On a leader's page the distance is allowed only for the whole of the reader's scope, beside a school-level figure, where the page already shows N to that reader; never a class or a part of the school. A professional-learning class reads «peserta»; a leader sees a count only as blok/03 «Never» 2 allows | the phrase missing or second; no distance where allowed; a distance for a class or a part on a leader's page (B9 governs) | blok/03 (17 Dec) |
| B9 | On a leader's page a withheld row is the phrase alone, with one neutral sentence for the whole block that names no learner, class or objective; no class headcount anywhere on a leader's class view (the sample size of a shown result stays); zero and below-threshold look the same | a count, a cause, a named part; the sentence once per row | README rulings; blok/03 |
| B10 | Several withheld figures are one box, not one per figure (dashed outline, the meter where a number is allowed) | the same box or sentence repeated | blok/03; FR R2 as narrowed by the 17 Dec privacy rulings |
| B11 | In a grid: a dash only for below the minimum, «Lebih dari satu tes» for mixed tests, and only at or above the minimum; distinct words | one mark for two reasons | blok/03 |
| B12 | «Nobody has sat» appears only at whole-school level and in the educator's own class report | it appears anywhere else | README rulings |
| B13 | For each shown figure the reader is told, close to it: the instrument, how many, and when it was counted, in any approved wording. One line that truthfully covers a section counts for the figures in it. A withheld figure gets no count and no basis | one of the three is not told (name which); a bare date; a device time; a basis or count under a withheld figure; a basis that says why anything was left out. The label «Dasar:» and its look are not the test | blok/04; FR §4.3 (S2b, S3a) |
| B14 | What the page cannot say is said once, at the foot, never a paragraph at the top; a list of names says «bukan peringkat»; a leader's footer is the same for every reader | limits repeated per figure or on top; a ranked look; a footer that changes with what is withheld | blok/04 |
| B15 | Each pass condition is a row with its title, «Terpenuhi.» or «Belum terpenuhi.», and, if unmet, its reason already open; the mark is neutral when unmet. A primary-school learner reads «Sudah terpenuhi.»; a condition is never «lulus» or «gagal» | colour or icon alone; a warning sign; the reason folded; a pass or fail shown to a reader who may not see that learner's result; a reason for a set-aside or corrected result | blok/05 |
| B16 | Order on a result: verdict → how many conditions are unmet → the conditions → the count sentence → what to do. The «how many unmet» line exists only when something is unmet. On a certifying result the later order (this line) and ruling 74b («counts secondary») differ: entered once in the table, for the owner | another order, or a part missing (verdict shown only to a reader allowed it, never a reason for a set-aside or corrected result) | blok/05 |
| B17 | The required-question condition is yes or no; «Lulus / Belum lulus» only for a certifying sitting; «Target tercapai» is gone. «Mencapai target / Belum mencapai target» is right on a non-certifying sitting; only «Target tercapai» is gone | how many or which; a pass word on a non-certifying sitting | blok/05 |

## C · Words, colour and the recommendations placed in 4.1

| # | A person sees or can do | Fails when | Source |
|---|---|---|---|
| C1 | The register's words mean what the register says (dasar, bukan peringkat, di bawah target, selesai, Saran dari Uji Penguasaan …) | a word used for another meaning, or another word for this one. Ordinary «selesai» (finished) is not a breach; the register word is the basis date | blok/00 |
| C2 | The one warm colour means only «di bawah target», with those words; blue means only a reviewer's note; no new colour | either colour used otherwise | FR §1.2; blok/README |
| C3 | A link inside running text is underlined | told by colour only | FR §1.2 |
| C4 | A teacher's class page opens with one sentence on the state, then one primary action and quiet links; setup facts below; no button called «Langkah berikutnya» | several equal buttons; facts first | FR R1 |
| C5 | A primary-school learner (the school or Tingkat name holds an SD word) is addressed «kamu» on their own screens, and a teacher is «gurumu». «Anda» stays on the certificate and its print, the public check, e-mails and printed documents, staff pages, sign-in, the shared-computer lock, «Bukan akun Anda?» and «Laporkan masalah» | «Anda» on a primary-school learner's own screen, or «kamu» in a place that keeps «Anda» | FR R3 (K1); `docs/coordination/ux/completion-4.1/KEPUTUSAN-KAMU-SD.md` |
| C6 | Sections look and nest the same on every page: label, optional letter, heading level by position | one section styled or levelled differently from its neighbours | FR R4 |
| C7 | A row that leads somewhere: chevron at the right edge, whole row the target, ring inset; plain text when there is no route | ragged chevrons, a text-only target, a dead link | FR R5 |
| C8 | «Kesiapan bukti» is neutral | a blue fill | FR R6 |
| C9 | The admin's waiting items are «Menunggu Anda» rows | a separate «Yang menunggu» list | FR R8 |
| C10 | Marks reach 3 : 1 against their ground (the lowest band has ring or hatch) | a mark told only by a faint fill | FR R9 |

## D · The owner's five conditions (every line above is also read under these)

D1 no unnecessary repetition · D2 no design-review note on screen («CATATAN», «BARU») · D3 what people could do before, they still can · D4 no explanation of a withheld result compromises a learner · D5 checked on desktop, phone, accessibility, both languages.

**Left out on purpose:** R7 (a test harness: nothing a person sees), R10, R12, the concept boards, and R11 (the recommendations place it «Later»). One card component for all three kinds is «later» under R8, so only its names and the «Menunggu Anda» card are lines here.
