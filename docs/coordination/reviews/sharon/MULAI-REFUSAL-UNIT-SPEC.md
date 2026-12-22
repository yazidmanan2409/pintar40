# Unit spec: a refused «Mulai» is said, never an error page

**The owner approves this fix before closure, with three conditions** (relayed by the Chief Architect, 21 Dec 23:02Z), verbatim:
> «Keep it separate from S3b. Test the actual refusal behaviour, rather than merely checking that an error-handling component exists. Do not turn it into another application-wide button audit before closure.»

So:
- **Its own unit, branch and PR.** Nothing of it goes on S3b's branch.
- **Scope is «Mulai» only.** No survey of other buttons; anything noticed elsewhere goes to the post-4.1 list in one line.
- **Each test makes the database refuse a real press, through the real route, and reads what the learner sees.** No source check counts as proof.
- **The intermittent A2B-SP2 failure stays a separate, unresolved item:** «Correctly handling the refusals does not establish what caused that particular failure». The unit's PR and the closure record never say this fixed it.

## Version 3 (22 Dec, the Chief Architect's direction). Governs where the text below differs.
1. **A reason is named only where the learner's own reads already show the assignment is theirs:** it is still in their list, or they hold a sitting of their own for it.
2. **Every other refused press gets one neutral answer**, same words and same status for another's, an unknown, a closed or a withdrawn id: it cannot be started now, with the way back to the learner's page. Never an error page (the stated limits apart).
   **How it is carried:** `mulaiAsesmen` adds the fixed `?mulai=ditolak` to `kembali`. It holds no reason and no id. A screen reads it only where it would otherwise show «not found» or the general account refusal (the standalone screen with nothing to show; Pemetaan and Uji Penguasaan with no current assignment). It never turns the neutral answer into a named one, so a forged flag tells nothing. A direct visit without it is unchanged.
   **A teacher ending the assignment while the learner stands on the screen** is one of the tested cases.
3. **A line no product route reaches is dropped** from the spec and the tests and listed here with why; no fixture forces one. So far: PRE_TEST_NOT_FINALIZED (the screen redirects first, and no product act un-finishes a Pemetaan Awal). The builder adds any other row it cannot reach. The replaced-function case stays: it proves that the never-named and unlisted rules can fail.
4. **No second line for a professional-learning participant** under these new lines (the «guru» sentence is not drawn for them; ~~Daisy is being asked~~).
5. **The neutral answer** (Daisy, agreed 22 Dec; `ARMULAI-KATA.md` §5 @ 94f43b104): `mulai.tolak.lain` reads «Tidak ada asesmen yang dapat dimulai di sini.» / «There is no assessment to start here.», the same for school and primary school; **no second line for anyone**; the way back is «Kembali ke Belajar» (`/belajar`) for everyone, so the page is identical whoever asks and whatever the id. On a **named** line the second line stays (~~the SD row for primary school~~ `tolak.arti` **as it is today**, no new row: the Chief Architect ruled this unit adds none; none for a participant). `HalamanPenolakan` takes an opt-out for the second line that defaults to today's behaviour; no other page changes.

~~**Cases that do not meet the plan's line («a refusal at press time is shown by name», AR-E)**, for the owner before the build:~~ (decided: see the accepted exception at the top)
- A. Standalone screen, no sitting of the learner's own (closed, window ended, withdrawn): the neutral line.
- B. An assignment ended or taken from the learner, either route: the neutral line.
- C. The three refusals `may_start_assessment` does not give: the error page, as today.
- D. Pemetaan / Uji Penguasaan where the screen redirects first (unfinished Pemetaan Awal, attempt already used): the learner lands on the product's own page, with no refusal line.
A suspended person is never named by ruling; that is not a shortfall.

## Two corrections while building (the Chief Architect, 22 Dec 04:51Z). Both only apply version 3; govern where the text differs.
1. **Case B** contradicted rule 1. A departed learner who holds their own sitting on a standalone quick assessment reads the named line (as built). The accepted exception gets narrower, not wider.
2. **Three sentences leave the closed list**, listed as not reached (rule 3). Read on main `49201880c`, not walked:
   - «this assessment assignment is CLOSED …» and «the learning assignment is …»: ending or withdrawing closes the assessments and moves the learning assignment in one transaction, under rows the start locks first, so `may_start_assessment` answers (`ASSIGNMENT_CLOSED`) before either sentence; no client can write either table.
   - «… cannot begin a new attempt»: `assign_release` takes only a published release; a published release can then only be superseded (still starts) or withdrawn (`may_start_assessment` answers `RELEASE_WITHDRAWN` first). I found **no product route**. One thing a reading cannot exclude: a row already in a database from before the publish rule. That is data, not a route.
   - If one ever arose, the start is still refused and the learner sees the error page. The unit's PR says so in these words.

## ACCEPTED EXCEPTION to the named-refusal requirement for 4.1 (`AUDIT-79-AR79-PLAN.md` line 143)
**Owner decision, 22 Dec** (relayed by the Chief Architect, 02:28Z), verbatim:
> «Option A approved. Record this as an explicitly accepted exception to the named-refusal requirement for 4.1. Carry the more precise explanation forward for consideration during rationalisation. No additional scope. Proceed as planned.»

Option A: no migration; the reason is named only where it is safe to name it; otherwise one neutral line with the way back, never an error page.

**The cases it covers** (a refused «Mulai» that does not name its reason):
- A. Standalone start screen, the learner holds no sitting of their own there (including closed, window ended, withdrawn): the neutral line.
- B. ~~The assignment has been ended or taken from the learner, either route: the neutral line.~~ Ended or taken from the learner, **and no sitting of their own there shows it**: the neutral line. (A departed learner who holds their own sitting on a standalone quick assessment reads the **named** line, as rule 1 says. See the corrections of 04:51Z.)
- D. Pemetaan Awal or Uji Penguasaan, where the screen already sends the learner on before any line could be drawn (unfinished Pemetaan Awal, attempt already used): the product's own page, no refusal line.

~~**Not covered by these words:** C, the three refusals `may_start_assessment` does not give. They keep the error page and remain the separate stated limit (LATER, post-4.1 list).~~
**C, added by the Chief Architect (22 Dec 02:39Z) as inside option A** («no error page for a refused start»): the neutral line, not named. See «C is in» below.
**Carried forward:** naming the reason in A and B, for consideration during rationalisation. Nothing is added to this unit.

## Settled after the builder's second read (22 Dec). Governs with version 3.
1. **Only after a press.** A reason or the neutral line is shown only with `?mulai=ditolak`, the learner's own sitting included. A direct visit is unchanged.
2. PRE_TEST_NOT_FINALIZED is out of the table and of «one press per named row». A reason with no line, on any screen after a press, gets `mulai.tolak.lain`.
3. **Second line:** none for anyone on the neutral line. On a named line, none for a staff reader (a participant is one), the same for any id. The test's participant is a staff member who does **not** teach.
4. A named standalone case is set up as it happens: draw «Mulai», sit or close in another tab, press.
5. The unknown-assignment case posts `kembali` as that same unknown id's address.
6. Pemetaan and Uji Penguasaan get the identical-answer case too (another's and an unknown id, with and without the flag).
7. **«Own sitting», and the existing `sesi` read on the standalone screen, filter on the reader's own person** (`current_person_id()`), never on what row security returns.
8. The builder checks whether a learner whose only enrolment has ended reaches the screen at all. If the layout sends them on first, case B has no line there: say so, for the Chief Architect.

## C is in (the Chief Architect, 22 Dec 02:39Z). **Final for building.** Governs where the text above or below differs. Nothing further is added.
1. **What counts as a refused start is one closed list.** In `pesanTertutup` (`src/lib/pemeliharaan-kontrak.ts`, the one place that reads the database's words) these sentence beginnings become one fixed token: «cannot start this assessment: », «this quick assessment is over material this school cannot use right now», ~~«this assignment is over material that cannot begin a new attempt», «the learning assignment is », «this assessment assignment is CLOSED»~~ (not reached: corrections of 04:51Z). `PASSED_IN_FORCE` keeps its own token, read first. ~~Plus one code with its detail: PR050 / `ASSIGN_EXPOSED_CONTENT`.~~ (Not reachable: see the rulings above.)
2. **`mulaiAsesmen`:** after the existing handling, the token ~~or that code~~ → `redirect(kembali + ?mulai=ditolak)`. **It no longer asks `mayStart`** (the screen does). Anything else still throws.
3. **After a refused press no screen draws «Mulai».** With the flag: the named line where `may_start_assessment` gives a named reason and the assignment is the learner's own (version 3); otherwise the neutral line, also where `may_start` answers OK. This widens version 3's «read only where there is nothing else to show». A forged flag only shows the neutral line.
4. **Not reached, listed, no fixture:** PR170 (a non-controlling session: no product route to it at a press); PR050 (exposed content): **«not reachable by any product route, left as it is»** (the Chief Architect, 22 Dec 04:04Z); the PR lists it in the same words. The one replaced function stays the only exception.
5. **Tests:** a real press per case a product route reaches (quick material withdrawn; quick material no longer usable~~; exposed content~~), else listed as not reached with why. **A real fault still reaches the error page:** in the last replaced-function case, `may_start_assessment` raises an unrelated error. Plants: drop the token branch (presses red); give every P0001 the token (the real-fault case red).

## Two rulings while building (22 Dec 03:58Z). Govern where the text below differs.
1. **Standalone «not open»:** no product function closes a quick assessment early, so one plain `UPDATE` of `closes_at` on the test's own assignment is allowed: no replica role, no trigger bypass. If a trigger refuses it, say so.
2. ~~**PR050** has no product route that creates its state, so it is **listed as not reached**, and its branch is still proven by a press: in the last case, replace **the function that raises it** (`refuse_exposed_session`, not `may_start_assessment`, so the screen still works) to raise PR050 / `ASSIGN_EXPOSED_CONTENT`; press; the screen shows the neutral line instead of the button. Same safeguards: last in the file, refuses to start on an altered function, reads it back.~~
   **Superseded (the Chief Architect, 22 Dec 04:01Z): PR050 leaves the closed list**, like PR170, and is **listed as not reachable**: no product function makes an already-assigned course exposed (the check runs when an assessment is assigned; authoring changes drafts only). No branch, no test. If the state ever arose, the database still refuses the start and the learner would see the error page.

21 Dec 2026 · for Second Eye (build) and Daisy (words) · asked for by the Chief Architect after `START-REFUSAL-500-VERDICT.md` · code read at main a10b84ae9, **not walked**
Build after S3b merges, before closure. Second Eye challenges this before building: I wrote it, so my later review of it is not independent of it.

**Criterion:** AR-E Authority (`AUDIT-79-AR79-PLAN.md`): «a refusal at press time is shown by name (DAISY-18)».

## What happens today
The learner's page was drawn, something changed, they press «Mulai». `start_learning_session` refuses with `may_start_assessment`'s reason; the app's error is closed («start_learning_session failed»), so `mulaiAsesmen` re-throws and the learner sees the error page. Only PASSED_IN_FORCE and the two maintenance codes are handled.

## Design: the screen asks the database why
The screens that draw «Mulai» already have nothing to draw when `may_start_assessment` says no. Let that screen ask it for the reason. Nothing is carried in the URL, no database text is read, and it is equally true on a reload.

1. **`mulaiAsesmen`** (`src/app/belajar/actions.ts`): after the existing handling, on code `P0001` only, ask `engine.mayStart`. If it answers `ok:false`, `redirect(kembali)`. Otherwise (ok, or the read fails) `throw e` as today.
2. **One mapping**, reason → message key, in one shared file. Anything not listed gives no name.
3. **`PermukaanAsesmen`**, where `!orientasi`: keep `tidakDihitung`'s message first; else the mapped key; else ~~the existing default~~ `mulai.tolak.lain` after a press.
4. ~~**Standalone start screen** (`belajar/asesmen/[penugasan]`), where it now calls `notFound()`: ask `mayStart`; if it is `ok` or `UNKNOWN_ASSIGNMENT`, `notFound()` as today; otherwise the same refusal screen. Without this the redirect lands on «not found».~~
4. **Standalone start screen** (amended 22 Dec after the builder's challenge; R-8, «not yours» reads as «does not exist»):
   - the learner has **a sitting of their own** on this assignment (checked by their own person, never by what row security shows a staff reader): name the reason as above;
   - otherwise **never a named reason**. After a refused press (`mulaiAsesmen` adds the fixed `?mulai=ditolak` to this screen's address; it carries nothing) show the default line, the same whatever the id is. A direct visit stays «not found», as today.

The refusal screen is the existing `HalamanPenolakan`: the line, «tolak.arti», the way back.

## The closed list
| Reason from `may_start_assessment` | What the learner is told |
|---|---|
| OUTSIDE_WINDOW, ASSIGNMENT_CLOSED, ~~ASSIGNMENT_DRAFT,~~ ASSIGNMENT_SCHEDULED | not open now (Daisy may split «closed» from «not open») |
| RELEASE_WITHDRAWN | the material was withdrawn |
| ATTEMPT_LIMIT_REACHED | no attempt left |
| ~~PRE_TEST_NOT_FINALIZED~~ | finish the Pemetaan Awal first |
| NO_ACTIVE_ENROLMENT, NO_ACTIVE_MEMBERSHIP | this is no longer assigned to you |
| PASSED_IN_FORCE | unchanged: the page it returns to (SudahLulus) |
| MAINTENANCE_PLACE, MAINTENANCE_NO_NEW_START | unchanged |
| **PERSON_SUSPENDED, NO_PERSON** | **never named** (rulings 17, 98): the default line |
| UNKNOWN_ASSIGNMENT, ASSIGNMENT_DRAFT, and any reason added later | the default line (standalone: not found, for UNKNOWN_ASSIGNMENT) |

~~The default line is the one that exists today (`auth.not_yet`).~~ The default line on this screen is Daisy's `mulai.tolak.lain` (~~«Asesmen ini tidak dapat dimulai sekarang.»~~ text as in version 3, point 5). New words only for the named rows: **Daisy**, ID and EN, every register that can see them.

Where a page's own wrapper draws or redirects before `PermukaanAsesmen` (for example Uji Penguasaan without a finished Pemetaan Awal goes to the lesson page; a learner with no current assignment gets the default refusal), that stands. The test records what is drawn; no wrapper is changed to force a line.

**Words agreed (21 Dec, with Daisy):** `docs/coordination/ux/completion-4.1/ARMULAI-KATA.md` @ 94441d335, with one change: `mulai.tolak.kesempatan_habis` for **every** assessment. The mode is not known where the refusal is said (the standalone screen passes `PENGUASAAN` for a quick assessment), and «belum dapat dikerjakan lagi» hints at a further attempt a participant is not promised.

## Stated limit (not in this unit)
**Added 22 Dec:** on the standalone screen, a learner with no sitting of their own gets the default line, **not the reason by name**. Naming it needs a database read that answers only for the learner's own assignments, which is a migration. **LATER**; owner: the Chief Architect to place. The PR and closure record say this too.

Some refusals are not `may_start_assessment`'s: a quick assessment whose material was withdrawn or is no longer shared, exposed content (PR050), a session that is not the controlling one (PR170). They stay on the error page with its reference code. The first is one the database offers and then refuses; closing it belongs in `may_start_assessment`, which is a migration and changes when «Mulai» is offered. **LATER**, size S, post-4.1 list, one line; owner: the Chief Architect to place.

**Placed by the Chief Architect (21 Dec 23:10Z): LATER, size S.** It stays part of the same criterion, so **the unit's PR and the closure record say plainly that the breach is closed for every reason `may_start_assessment` gives, and NOT for the three refusals it does not give** (withdrawn or unshared material in a quick assessment, exposed content, a non-controlling session). The intermittent A2B-SP2 failure is not explained or closed by this unit.

## Out
No migration. No other button. No change to when «Mulai» is offered. ~~No change to `pesanTertutup`.~~ (C is in: one token.)

## Tests, red first
**Amended 22 Dec (builder's challenge):**
- Every case **follows the redirect** and asserts on what the page says; a redirect alone proves nothing.
- A named line is asserted where the product can produce that refusal on that route. Where the route redirects or drops the assignment first (for example an unfinished Pemetaan Awal, a used attempt, a learner no longer assigned), the case asserts what the learner reads and the PR says which rows have no named line there.
- Standalone address, with and without the flag: an id of another school, one of the learner's school but not their class, and an id that does not exist **answer identically** (open and closed).
- One refused press **with JavaScript**, as a journeys step.
- ~~A participant reads `tolak.arti_peserta`~~ A participant reads **no second line** (version 3), ~~and a primary-school learner the SD row under the new line~~.
- The unknown-reason case pins the original function by the md5 of `pg_get_functiondef` from a freshly migrated database.
- «Other failures still throw»: the builder picks a real refusal outside `may_start_assessment` that a product route can produce, and names it (the bank case may have none). If it is one of the stated limits, the case says it records today's behaviour.
- The new branch goes after the `PESAN_LULUS` line.

Each case: draw the page, change the state, press the drawn form through the real route without script (as A2B-SP2 does), then assert: no 500, the expected line, **no new session row**.
- One press per named row: not open (both the Pemetaan route and the standalone screen), withdrawn, attempt limit, ~~Pemetaan Awal not finished,~~ no longer assigned.
- ~~PERSON_SUSPENDED: no 500, and nothing on the screen names suspension or closure (whatever the auth layer draws first).~~
- ~~PERSON_SUSPENDED: the test adds only the suspension row, so the drawn page's session is still live and the press reaches the refusal; the screen shows the default line and nothing names suspension or closure. If something intercepts first, the test records what the learner sees and the builder says so (a plant that cannot turn red is not one).~~
- PERSON_SUSPENDED: suspend through the product's own function, press the page drawn before, and read what the learner sees: no 500, nothing names suspension or closure. Its session ends with the suspension, so the press may never reach the refusal; this case proves what is seen, not the list.
- ~~The mapping alone: PERSON_SUSPENDED, NO_PERSON, UNKNOWN_ASSIGNMENT and an invented code all give the default.~~ (A function call is not the learner's screen.)
- ~~An unknown reason: for this one case the test database's `may_start_assessment` answers a reason that is not on the list (restored in `finally` from `pg_get_functiondef`); press, and read the default line. If the suite's shared database makes that unsafe, the builder says so before choosing another way.~~
- An unknown reason (**the only accepted exception to «fixtures only through product functions»**, the Chief Architect, 21 Dec 23:11Z: no product function can produce a reason that does not exist yet). The test database's `may_start_assessment` answers a reason off the list; press, read the default line. It shares the database with every other test, so:
  - **the same case also answers PERSON_SUSPENDED** and reads the default line: «a suspended person is never named» is a rule we rely on, so its check must be able to fail, and the product-function case cannot (the sign-in layer may answer first). Both cases are kept. Inside the one exception (the Chief Architect, 21 Dec 23:23Z);
  - this case runs **last** in its file;
  - it **refuses to start** if the function is already not the original (compared with the migrated definition the builder names, not with one read as the case starts);
  - after restoring, it **reads the definition back and fails** unless it is identical to the original.
- The other cases change state through product functions. Where a state has none (I have not checked each), the builder says so before using SQL.
- An unknown assignment: the drawn form posted with an id no assignment has; the default refusal or «not found», never a 500.
- Other failures still throw: a content fault `may_start_assessment` does not know (a bank with too few items) still reaches the error page.
- Plants: remove the P0001 branch (presses red); ~~name PERSON_SUSPENDED (red): no permitted press reaches it; that it is off the list is checked in review~~ name PERSON_SUSPENDED (the last case turns red); redirect on every P0001 without asking `mayStart` (the content-fault case red).

Manifest and floor updated. Full DB-up suite before freeze. Size S.

## Note for the diff review (06:15Z, before the candidate; read on main `49201880c`)
The Chief Architect asks whether moving `may_start_assessment` into `src/components/TolakMulai.tsx` weakens `UX1-S2-MELIHAT-01`. By reading main: the guard's «no second opinion» assertion scans one file, `PermukaanAsesmen.tsx`, and `may_start_assessment` is already asked outside it (`penguasaan/page.tsx`, `lib/pengerjaan.ts`), so its reach was always that file. To check on the candidate, with a plant: the component holds no `<form`, `<button` or `mulaiAsesmen`, and whether «Mulai» is drawn is decided by the orientation and the fixed flag only, never by a value from that file. ~~If so, the guard should name the component and assert exactly that, so it cannot later grow a button unseen.~~ Not required: see `MULAI-DIFF-READ-0e62d00b.md`.
