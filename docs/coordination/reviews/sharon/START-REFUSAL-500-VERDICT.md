# «Mulai» and the error page · verdict against the approved 4.1 criteria (21 Dec) · BREACH

By reading only, main a10b84ae9; no runs. Completes START-REFUSAL-500-READING.md, and corrects it.

## Verdict: BREACH (severity Low)

**The text** (`docs/post-4.1/AUDIT-79-AR79-PLAN.md`, AR-E, Authority): «The database still decides at the moment of action (Sol's qualification), and a refusal at press time is shown by name (DAISY-18).»
**Its recorded origin** (`AUDIT-79-COMMON-CAUSES.md` §3b, relayed by the owner 24 Nov): «circumstances can change between drawing a button and pressing it. So the «may do / why not» read never replaces the action's own refusal; it uses the same codes, and a refusal at press time is still shown as a named refusal».

**Why «Mulai» falls under it.** Whether «Mulai» is offered comes from the database's may-start read (`assessment_orientation`, gated by `may_start_assessment`). A stale or raced press is refused at press time and, for every reason except maintenance and a pass in force, shows the general error page («Maaf, halaman ini tidak bisa ditampilkan», with a reference), which names nothing.

**The one limit.** AR-E's fix list and journey assertion cover nine buttons that lacked such a read; «Mulai» already had one and is not among them. The verdict takes the sentence as written. If the owner reads it as binding those nine only, no other text I found requires this.

## Two things kept apart
1. **The stale-press error page:** established by reading. The verdict above is about this only.
2. **The intermittent A2B-SP2 failure:** cause unknown; not evidence for the verdict. Carried forward with: failed on 7f40583e4 (19:36–19:49Z) and on 381459fb6 (20:29–20:43Z, P0001, text not captured); passed on 381459fb6 (21:12–21:25Z) with only the designed PR040/PR110 logged. Precedent (plan of record, 11 Dec 02:52Z): the same test answered 500 when a leftover class led to an unmapped NO_ACTIVE_MEMBERSHIP; the fixture now takes a pre-test from the learner's own class, so that cause alone does not explain 21 Dec.

## Texts checked
| Text | Result |
|---|---|
| AR-E Authority; COMMON-CAUSES §3b | **breached** (above) |
| ACTIVE-GOVERNANCE §5, L-166 (no retake after a pass, at database and application) | met: a stale press after a pass returns to the page |
| ACTIVE-GOVERNANCE §4 and rulings 2, 3 (STANDING-PRINCIPLE §4a; SYSTEM-INTEGRITY §1, §3: next state, failures, retries) | ask for the analysis; «creates no gate»; not relied on |
| A2b ruling and A2B-SP2; THE-PLAN's maintenance refusal words | maintenance only; met |
| RELEASE-CHECKLIST (4.0) U-ERR, U-LOC | met: PINTAR's own error page, a reference, no database words |
| Z-READINESS R-8 (a wrong id must not give the error page) | a different case |
| AR-F; ledger L-32; register PR-12 | not about a start refusal |

Found by searching terms across `docs/completion-4.1`, `docs/post-4.1`, the release checklist and the decisions file; not every document was read end to end.

## Corrections to my reading
- The start screen does **not** show «Mulai» disabled in these states: `orientation` returns nothing, so the button is not offered (only maintenance shows it disabled with its sentence).
- So my fix shape (redirect alone) was wrong: the destination would not name the refusal.
- «I can quote no approved text» was wrong: I had not read AR-E.

## Under the owner's rule: fix before closure (not S3b's)
No migration needed. On a refused start (P0001), `mulaiAsesmen` asks the same authority why (`engine.mayStart`, which returns the reason), and returns the learner to a screen that says it, from a closed list of codes with Daisy's words. A suspended or closed state is **never** named (rulings 17, 96, 98): neutral line; so is an unknown reason. Every other failure still throws. Tests red first: a stale press for a non-maintenance reason lands on a named refusal, not the error page; a plant removes the handler.
