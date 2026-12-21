# Unit spec: a refused «Mulai» is said, never an error page

22 Dec 2026 · for Second Eye (build) and Daisy (words) · asked for by the Chief Architect after `START-REFUSAL-500-VERDICT.md` · code read at main a10b84ae9, **not walked**
Build after S3b merges, before closure. Second Eye challenges this before building: I wrote it, so my later review of it is not independent of it.

**Criterion:** AR-E Authority (`AUDIT-79-AR79-PLAN.md`): «a refusal at press time is shown by name (DAISY-18)».

## What happens today
The learner's page was drawn, something changed, they press «Mulai». `start_learning_session` refuses with `may_start_assessment`'s reason; the app's error is closed («start_learning_session failed»), so `mulaiAsesmen` re-throws and the learner sees the error page. Only PASSED_IN_FORCE and the two maintenance codes are handled.

## Design: the screen asks the database why
The screens that draw «Mulai» already have nothing to draw when `may_start_assessment` says no. Let that screen ask it for the reason. Nothing is carried in the URL, no database text is read, and it is equally true on a reload.

1. **`mulaiAsesmen`** (`src/app/belajar/actions.ts`): after the existing handling, on code `P0001` only, ask `engine.mayStart`. If it answers `ok:false`, `redirect(kembali)`. Otherwise (ok, or the read fails) `throw e` as today.
2. **One mapping**, reason → message key, in one shared file. Anything not listed gives no name.
3. **`PermukaanAsesmen`**, where `!orientasi`: keep `tidakDihitung`'s message first; else the mapped key; else the existing default.
4. **Standalone start screen** (`belajar/asesmen/[penugasan]`), where it now calls `notFound()`: ask `mayStart`; if it is `ok` or `UNKNOWN_ASSIGNMENT`, `notFound()` as today; otherwise the same refusal screen. Without this the redirect lands on «not found».

The refusal screen is the existing `HalamanPenolakan`: the line, «tolak.arti», the way back.

## The closed list
| Reason from `may_start_assessment` | What the learner is told |
|---|---|
| OUTSIDE_WINDOW, ASSIGNMENT_CLOSED, ASSIGNMENT_DRAFT, ASSIGNMENT_SCHEDULED | not open now (Daisy may split «closed» from «not open») |
| RELEASE_WITHDRAWN | the material was withdrawn |
| ATTEMPT_LIMIT_REACHED | no attempt left |
| PRE_TEST_NOT_FINALIZED | finish the Pemetaan Awal first |
| NO_ACTIVE_ENROLMENT, NO_ACTIVE_MEMBERSHIP | this is no longer assigned to you |
| PASSED_IN_FORCE | unchanged: the page it returns to (SudahLulus) |
| MAINTENANCE_PLACE, MAINTENANCE_NO_NEW_START | unchanged |
| **PERSON_SUSPENDED, NO_PERSON** | **never named** (rulings 17, 98): the default line |
| UNKNOWN_ASSIGNMENT, and any reason added later | the default line (standalone: not found, for UNKNOWN_ASSIGNMENT) |

The default line is the one that exists today (`auth.not_yet`). New words only for the named rows: **Daisy**, ID and EN, every register that can see them.

Where a page's own wrapper draws or redirects before `PermukaanAsesmen` (for example Uji Penguasaan without a finished Pemetaan Awal goes to the lesson page; a learner with no current assignment gets the default refusal), that stands. The test records what is drawn; no wrapper is changed to force a line.

## Stated limit (not in this unit)
Some refusals are not `may_start_assessment`'s: a quick assessment whose material was withdrawn or is no longer shared, exposed content (PR050), a session that is not the controlling one (PR170). They stay on the error page with its reference code. The first is one the database offers and then refuses; closing it belongs in `may_start_assessment`, which is a migration and changes when «Mulai» is offered. **LATER**, size S, owner: the Chief Architect to place.

## Out
No migration. No other button. No change to when «Mulai» is offered. No change to `pesanTertutup`.

## Tests, red first
Each case: draw the page, change the state, press the drawn form through the real route without script (as A2B-SP2 does), then assert: no 500, the expected line, **no new session row**.
- One press per named row: not open (both the Pemetaan route and the standalone screen), withdrawn, attempt limit, Pemetaan Awal not finished, no longer assigned.
- PERSON_SUSPENDED: no 500, and nothing on the screen names suspension or closure (whatever the auth layer draws first).
- The mapping alone: PERSON_SUSPENDED, NO_PERSON, UNKNOWN_ASSIGNMENT and an invented code all give the default.
- Other failures still throw: a content fault `may_start_assessment` does not know (a bank with too few items) still reaches the error page.
- Plants: remove the P0001 branch (presses red); name PERSON_SUSPENDED (red); redirect on every P0001 without asking `mayStart` (the content-fault case red).

Manifest and floor updated. Full DB-up suite before freeze. Size S.
