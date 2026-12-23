# PINTAR 4.1 · verification sheet for the final version

**Owner of this sheet:** Pete. **Directive:** `docs/closure-4.1/DIRECTIVE.md` (branch `claude/quirky-meitner-a04smj` at `591bc3e6d`). **Candidate sha:** not yet fixed. **Every row is UNVERIFIED** until the named reviewer gives a verdict on the final sha, except F15 and F18, which show the reviewer’s FAIL on `35fac7b16` until a new verdict. A reviewer writes the status in the row and the evidence in `RECORD.md`.

**Database changes:** the nine, and a tenth approved later the same day, are after L. Their rows are `DB-1-B` to `DB-10-C` in `MATRIX.md`.

## One exercise, seven runs, each once

| Run | What it is | Who | Order |
|---|---|---|---|
| R1 | CI on the candidate: every job of `ci.yml` and both `audit-journeys` parts | Second Eye | first; a red job stops the rest |
| R2 | One walk programme on one synthetic world: journeys, states, printed views, at 1280, 390, 320, Indonesian and English. One set of captures serves B, C, E and F | Z-UX | after R1 |
| R3 | One data comparison on the same world: database rows against expected values that the product’s code did not produce | Second Eye; values by Sharon | with R2 |
| R4 | One access pass: refusals and direct calls as each role | Sharon | on the same world |
| R5 | One session that breaks safeguards and sees the tests fail | Second Eye; list by Sharon | after R1 |
| R6 | One reading of the records | the section’s reviewer | after R2 to R5 |
| R7 | The fresh reader (`FRESH-READER.md`) | the fresh reader | last, once R6 has fixed the pages |

A correction made after a run renews only the rows whose files it touches; a change to a shared part renews every row that uses it.

## Evidence that can be reused

Little that has been observed can carry over: the corrections still to be built change screens. What carries is expectations, lists, maps and the pre-run faults.

| Id | What | Where | Holds while |
|---|---|---|---|
| E1 | Expected values K01 to K23, M01 to M05, A01 to A08, P01 to P08. Expectations, never results | `CLOSURE-B-KNOWN-ANSWER-SETS.md`, `CLOSURE-ENDINGS-AND-PL-CRITERIA.md`, branch `claude/gracious-lamport-0m1qjr` at `e08b79080` | no owner ruling changes a rule |
| E2 | The 74-page inventory, the Version 1 checklist and table drafts | branch `claude/design-v1-status` (checklist fixed at `755b91210`) | the set of `src/app/**/page.tsx` is unchanged |
| E3 | Pre-run check faults made for real | PR #155 text, made on `c332d8f8f` | `scripts/dev/periksa-awal.mjs` unchanged since `c332d8f8f`. `preflight.sh` and `selftest/run.ts` changed after; R1 runs their tests |
| E4 | Walks of 22 Dec: what was seen, mostly faults | branch `claude/audit-79-world`, up to `8e4a83d7b`, on main `b6a7f2a90` | the screen’s files and everything they share are unchanged; a corrected fault is seen again |
| E5 | Which test and walk cover each route the S4 specification lists | `audit/79/S4-PART-E-ROUTE-TABLE.md` at `32c0844ed` | used as a map only |
| E6 | Finding to holding test (65 findings) | `MATRIX.md`, «Held, with the holding test» | used as a map; R1 reruns, R5 decides whether a test can fail |
| E7 | The tests to break | `CLOSURE-G-CHALLENGE-LIST.md` at `b8bdb5549` | a plan |
| E8 | Reviewer’s code readings of S2b, S3a and AR-E | `CLOSURE-A-S2B-S3A-AND-AR-E.md` | readings, not observations |

**Checked 22 Dec on main `9f9431310`:** `src/` and `supabase/` are unchanged since `b6a7f2a90` (E4); `periksa-awal.mjs` is unchanged since `c332d8f8f` (E3); 74 page files (E2).

**Commands for the candidate** (no output means the evidence still holds):

```sh
git diff --stat c332d8f8f <candidate> -- scripts/dev/periksa-awal.mjs          # E3
git diff --stat b6a7f2a90 <candidate> -- src supabase                           # E4: each file listed renews the screens that use it
diff <(git ls-tree -r --name-only 9f9431310 src/app | grep 'page\.tsx$') <(git ls-tree -r --name-only <candidate> src/app | grep 'page\.tsx$')  # E2
```

## A. Requirements reconciliation

**Verdict:** Bob and Sharon (lead: Pete, who does not pass their own rows).

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| A01 | Inventory of approved requirements | read the matrix against each original approval | R6 | E6, E8 | UNVERIFIED |
| A02 | The 19 original units against their approved scope | matrix, unit by unit | R6 | E8 | UNVERIFIED |
| A03 | Later approved corrections and supplementary work | matrix corrections table against the rulings | R6 | — | UNVERIFIED |
| A04 | Applicable owner rulings | rulings 1 to 117 and later answers, each with a disposition | R6 | — | UNVERIFIED |
| A05 | Applicable Audit 79 findings | the findings ledger against the matrix | R6 | E6 | UNVERIFIED |
| A06 | Design Version 1 against the original document | each rule read in its source | R6 | E2 | UNVERIFIED |
| A07 | Omitted, narrowed, misread or deferred requirements | the matrix’s omission rows re-read | R6 | E8 | UNVERIFIED |
| A08 | Every exception has an owner decision | each EXCEPTION row quotes its decision | R6 | — | UNVERIFIED |
| A09 | Nothing marked complete only because its unit merged | no row passes on a merge; each names evidence | R6 | E6 | UNVERIFIED |
| A10 | Contradicted, obsolete or superseded requirements | struck text names the replacement | R6 | — | UNVERIFIED |
| A11 | 4.5 and 5.0 not shown as delivered | deferred list against screens and documents | R6, R2 | — | UNVERIFIED |

## B. Educational correctness

**Verdict:** Sharon; verification by Second Eye and Z-UX.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| B01 | Single-answer scoring | database and screen against expected values K01 to K04 | R3, R1 | E1 | UNVERIFIED |
| B02 | Multi-answer scoring | K05 to K07 | R3, R1 | E1 | UNVERIFIED |
| B03 | Required questions and pass thresholds | K02, K03, K08 to K10, K17, K23 | R3, R2 | E1 | UNVERIFIED |
| B04 | Results, mastery words and certificates agree | K01, K08, K20, K21 on every surface | R3, R2 | E1 | UNVERIFIED |
| B05 | Certifying against practice | K22 | R3, R2 | E1 | UNVERIFIED |
| B06 | Initial mapping and what it recommends | M01 to M05 | R3, R2 | E1 | UNVERIFIED |
| B07 | Key correction and recalculation | K19, K20 | R3, R1 | E1 | UNVERIFIED |
| B08 | Historical evidence kept after a correction | rows before and after K19, K20 | R3 | E1 | UNVERIFIED |
| B09 | Exhausted and authorised extra attempts | K18, A01 to A08 | R3, R2 | E1 | UNVERIFIED |
| B10 | Professional-learning participants | P01 to P08 | R3, R2 | E1 | UNVERIFIED |
| B11 | Late, rejected and non-qualifying responses | K14 to K16, K21 | R3, R1 | E1 | UNVERIFIED |
| B12 | One figure across learner, teacher, leader and admin | the same seeded world read on each view | R2, R3 | E1 | UNVERIFIED |
| B13 | Insufficient, missing and withheld evidence | each state seen with its words | R2 | E1 | UNVERIFIED |
| B14 | No conclusion from unavailable evidence | failed and empty reads seen (C-89) | R2, R1 | — | UNVERIFIED |
| B15 | Response and interaction evidence captured | rows read after scripted sittings | R3 | — | UNVERIFIED |
| B16 | No answers, keys or solutions in certifying assessments | screens, printed pages and direct reads | R2, R4 | — | UNVERIFIED |

## C. Assessment continuity and answer integrity

**Verdict:** Second Eye; Sharon reviews; Z-UX observes.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| C01 | Accepted answers survive reload | reload mid-sitting; rows compared | R2, R3 | — | UNVERIFIED |
| C02 | Accepted answers survive a permitted device change | two browsers; rows compared | R2, R3 | — | UNVERIFIED |
| C03 | Lost connection told truthfully | connection cut mid-sitting | R2 | — | UNVERIFIED |
| C04 | Unsent answers recovered on the same device | cut, answer, restore; rows compared | R2, R3 | — | UNVERIFIED |
| C05 | Ended sign-in session detected and said | session ended elsewhere mid-sitting | R2 | — | UNVERIFIED |
| C06 | Answering stops when required | further answers tried after the end; rows read | R2, R3 | — | UNVERIFIED |
| C07 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C08 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C09 | Repeated sends do not corrupt results | the same request repeated; rows read | R1, R3 | E1 | UNVERIFIED |
| C10 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C11 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C12 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C13 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C14 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| C15 | Held and resumed under maintenance | hold, resume; journey E17 | R2 | — | UNVERIFIED |
| C16 | Emergency stop and interrupted submissions | stop during a submission | R2, R3 | — | UNVERIFIED |
| C17 | Refused starts: accurate, safe, actionable | each refusal cause produced | R2, R1 | — | UNVERIFIED |
| C18 | The intermittent «Mulai» failure stays classified | records read; a passing run resolves nothing | R6 | — | UNVERIFIED |
| C19 | The cases above across the four instruments | one table of case by instrument, filled by R2 | R2 | — | UNVERIFIED |
| C20 | Accepted limits documented without overstating | limits text against what was seen | R6 | — | UNVERIFIED |

## D. Security, privacy and authorisation

**Verdict:** Sharon.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| D01 | Institution isolation | two-school world; direct calls across schools | R4, R1 | — | UNVERIFIED |
| D02 | Role permissions match approved authority | each role calls what it may not | R4, R1 | — | UNVERIFIED |
| D03 | Refused by server or database | unauthorised calls, not only hidden buttons | R4, R1 | — | UNVERIFIED |
| D04 | Direct navigation does not bypass | typed addresses per role | R4, R2 | E5 | UNVERIFIED |
| D05 | Suspension, ending and role change take effect | change, then retry with the open session | R4, R2 | — | UNVERIFIED |
| D06 | (held in the restricted record) | (held in the restricted record) | — | — | UNVERIFIED |
| D07 | No protected learner information in reports | reports read as each reader | R2, R4 | — | UNVERIFIED |
| D08 | Withheld figures not reconstructable | arithmetic over every displayed total | R3, R4 | — | UNVERIFIED |
| D09 | Print and export follow screen rules | print captures per printed view | R2 | — | UNVERIFIED |
| D10 | Answers and keys only to authorised users | direct reads as learner and others | R4, R1 | — | UNVERIFIED |
| D11 | Certificate acts respect authority | issue, verify, revoke, reissue as each role | R4, R2 | — | UNVERIFIED |
| D12 | Sensitive correction reasons cleared | rows read after the act | R3 | — | UNVERIFIED |
| D13 | Refusals disclose nothing confidential | each refusal read as the refused person | R2, R4 | — | UNVERIFIED |
| D14 | Accountability and audit records | audit rows after each act in R2 | R3 | — | UNVERIFIED |
| D15 | No secrets or real data in public places | guard scan on the sha; records read | R1, R6 | — | UNVERIFIED |
| D16 | Accepted limits kept apart from guarantees | records read | R6 | — | UNVERIFIED |

## E. Human journeys

**Verdict:** Z-UX; Daisy and Second Eye support.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| E01 | New institution setup | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E02 | Account creation and activation | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E03 | Sign-in, sign-out, PIN recovery | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E04 | Institution, staff, class, learner configuration | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E05 | Enrolment and transfers | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E06 | Lesson creation, approval, publication | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E07 | Assessment creation, approval, availability | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E08 | Initial mapping and recommended learning | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E09 | Reading and practice | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E10 | Formal assessment and results | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E11 | Extra attempt and recovery | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E12 | Teacher reads learner and class evidence. **Named step:** the recurring-misunderstandings list, on a class whose data makes at least one row appear (no journey has walked its rows) | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E13 | Leader reads institutional evidence | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E14 | Certificate issue and outside verification | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E15 | Certificate correction, revocation, reissue | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E16 | Teachers as learners | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E17 | Maintenance, interruption, resumption | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E18 | Problem report and review | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E19 | Account lifecycle | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |
| E20 | The above on phone and desktop | walked from the true starting point; state, role, acts, expected, seen | R2 | E4, E5 | UNVERIFIED |

**Preparation runs, not verdicts** (`claude/audit-79-world` `0ee7eb2d0`, `audit/79/tangkapan/b6a7f2a9/e/`; `b6a7f2a90`, Chromium, Indonesian, 1280 and 390). Both are owed again on the final version.
- E10: every compared step matched; none left unjudged.
- E11: no compared step differed; one step not judged (the teacher's view of an official result, which needs a school whose results count).

## F. Design Grammar Version 1

**Verdict:** Z-UX for what is seen; Pete and Daisy lead.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| F01 | Each rule against its source | source read | R6 | E2 | UNVERIFIED |
| F02 | 74 pages, inventory complete | page files counted and matched | R6 | E2 | UNVERIFIED |
| F03 | Desktop and mobile | captures at 1280, 390, 320 | R2 | E4 | UNVERIFIED |
| F04 | Indonesian and English | both languages captured | R2 | E4 | UNVERIFIED |
| F05 | Role differences | each page as each of its roles | R2 | E4 | UNVERIFIED |
| F06 | Sign-in, activation, loading, empty, error, refusal | each state produced | R2 | E4 | UNVERIFIED |
| F07 | Printed views | print captures | R2 | — | UNVERIFIED |
| F08 | Headings, hierarchy, primary action | captures judged | R2 | E4 | UNVERIFIED |
| F09 | Navigation and row links | captures judged, keyboard pressed | R2 | E4 | UNVERIFIED |
| F10 | Decision card | captures judged | R2 | E4 | UNVERIFIED |
| F11 | Basis of evidence shown | assessment, population and time on each figure | R2 | E4 | UNVERIFIED |
| F12 | Participation presentation | captures judged | R2 | E4 | UNVERIFIED |
| F13 | Pass conditions and results | captures judged against K-sets | R2, R3 | E1 | UNVERIFIED |
| F14 | Sufficient, insufficient, withheld | each state judged | R2 | E4 | UNVERIFIED |
| F15 | Approved terminology | dictionary check on the sha, then captures | R1, R6 | — | FAIL |
| F16 | Nothing hidden or overlapping | overlap measured and captures judged | R2 | E4 | UNVERIFIED |
| F17 | Keyboard, labels, screen reader | keyboard path and accessibility tree per page | R2 | — | UNVERIFIED |
| F18 | No promise PINTAR cannot keep | every instruction read against what it does | R6, R2 | — | FAIL |
| F19 | Every design exception accounted | exception rows with owner decisions | R6 | E2 | UNVERIFIED |
| F20 | Final screens against Version 1 | the design table filled from R2 | R6 | E2 | UNVERIFIED |

## G. Test integrity

**Verdict:** Second Eye; Sharon challenges.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| G01 | Each regression test exercises its condition | break the safeguard, see it fail | R5 | E7 | UNVERIFIED |
| G02 | No pass on mere presence | the challenged tests | R5 | E7 | UNVERIFIED |
| G03 | Read after the state resolved | the challenged tests | R5 | E7 | UNVERIFIED |
| G04 | Security tests really attempt | refusal tests read | R4, R1 | — | UNVERIFIED |
| G05 | Educational tests compare with independent values | R3’s expectations, not the product’s code | R3 | E1 | UNVERIFIED |
| G06 | Found defects have a lasting test | finding to test map; gaps listed | R6 | E6 | UNVERIFIED |
| G07 | Critical safeguards fail when broken | plants and red cases, plus the list | R1, R5 | E7 | UNVERIFIED |
| G08 | Skips and exclusions disclosed | the run’s own log | R1 | — | UNVERIFIED |
| G09 | Data represents the case claimed | test worlds read | R5 | E7 | UNVERIFIED |
| G10 | No impossible states without saying so | test set-up read | R5 | E7 | UNVERIFIED |
| G11 | Original assertions kept when changed | diff of assertions since the last reviewed sha | R6 | — | UNVERIFIED |
| G12 | Old assertion or product fault | each changed test says which | R6 | — | UNVERIFIED |
| G13 | Intermittent failures not closed by a pass | records read | R6 | — | UNVERIFIED |
| G14 | Infrastructure told apart from product | the logs behind each such claim | R1, R6 | E3 | UNVERIFIED |
| G15 | Coverage not passed off as requirements | matrix and test lists read | R6 | — | UNVERIFIED |
| G16 | Earlier verification exceptions still apply | each re-read against the sha | R6 | — | UNVERIFIED |

## H. Verification infrastructure

**Verdict:** Second Eye; Bob and Sharon review.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| H01 | Pre-run checks operate | faults made for real | R6 | E3 | UNVERIFIED |
| H02 | Database availability tested | stopped database refused | R6 | E3 | UNVERIFIED |
| H03 | Reset and cleanliness enforced | dirty world refused | R6 | E3 | UNVERIFIED |
| H04 | Missing settings found early | unset variable refused | R6 | E3 | UNVERIFIED |
| H05 | Port checks | occupied ports refused | R6 | E3 | UNVERIFIED |
| H06 | Processes cannot contaminate each other | second run refused | R6 | E3 | UNVERIFIED |
| H07 | Invalid run splits refused | split refused | R6 | E3 | UNVERIFIED |
| H08 | Targeted run not full verification | its own line in the output | R1 | E3 | UNVERIFIED |
| H09 | Exact diagnostics kept | failure logs attached | R1 | E3 | UNVERIFIED |
| H10 | Checks cannot report success falsely | refused, then the same command green | R6 | E3 | UNVERIFIED |
| H11 | Evidence traceable to the version | every record names the sha | R1, R2, R6 | — | UNVERIFIED |
| H12 | Checks and journeys pass on the candidate | conclusions read from the API with the time | R1 | — | UNVERIFIED |
| H13 | Later changes weighed against evidence | the commands below, per evidence id | R6 | E2, E3, E4 | UNVERIFIED |
| H14 | Candidate named by sha | written once, at the top of this record | R6 | — | UNVERIFIED |

## I. Environment and release state

**Verdict:** Bob; Sharon reviews.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| I01 | Candidate commit | sha written | R6 | — | UNVERIFIED |
| I02 | Last verified staging deployment | deployment records | R6 | — | UNVERIFIED |
| I03 | Last verified production deployment | deployment records | R6 | — | UNVERIFIED |
| I04 | Migration state of each environment | records; a live read only in an authorised step | R6 | — | UNVERIFIED |
| I05 | Repository against deployed | the two shas compared | R6 | — | UNVERIFIED |
| I06 | Unmerged and undeployed changes | branches and records listed | R6 | — | UNVERIFIED |
| I07 | No real-school activation without approval | owner records | R6 | — | UNVERIFIED |
| I08 | Branch heads and open work | listed from the API | R6 | — | UNVERIFIED |
| I09 | Scheduled actions and automation | listed and read | R6 | — | UNVERIFIED |
| I10 | Handover branches kept, handbook drafts included | branches present | R6 | — | UNVERIFIED |
| I11 | Closure apart from deployment and readiness | the closure text | R6 | — | UNVERIFIED |

## J. Knowledge base

**Verdict:** the fresh reader; Sharon for J13 and J14 (lead: Pete).

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| J01 | Knowledge base matches the candidate | pages read against the sha | R6, R7 | — | UNVERIFIED |
| J02 | Owner decisions and amendments traceable | each decision to its source | R6, R7 | — | UNVERIFIED |
| J03 | Superseded text marked | struck text and pointers | R6 | — | UNVERIFIED |
| J04 | Known limits described | against the accepted exceptions | R6 | — | UNVERIFIED |
| J05 | Authorities and responsibilities findable | fresh reader locates them | R7 | — | UNVERIFIED |
| J06 | Setup instructions work | followed on a clean checkout | R7 | — | UNVERIFIED |
| J07 | Test instructions match reality | followed against R1 | R7 | — | UNVERIFIED |
| J08 | Deploy, migrate, recover: prerequisites and authority | read; nothing run | R6, R7 | — | UNVERIFIED |
| J09 | Requirements found without a briefing | fresh reader | R7 | — | UNVERIFIED |
| J10 | Requirement to code to proof | fresh reader traces chosen rows | R7 | — | UNVERIFIED |
| J11 | Open work prioritised, owned | closing list | R6 | — | UNVERIFIED |
| J12 | Handbook drafts kept | branch present | R6 | — | UNVERIFIED |
| J13 | Restricted material in private records | reviewer’s confirmation | R6 | — | UNVERIFIED |
| J14 | No secret in public handover | guard scan and reading | R1, R6 | — | UNVERIFIED |

## K. Retrospective

**Verdict:** Bob and Sharon (lead: Pete).

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| K01 | Whole history covered | retrospective against commit and record history | R6 | — | UNVERIFIED |
| K02 | Discoveries apart from avoidable mistakes | retrospective read | R6 | — | UNVERIFIED |
| K03 | Repeats despite earlier lessons | retrospective read | R6 | — | UNVERIFIED |
| K04 | False passes listed | retrospective read | R6 | — | UNVERIFIED |
| K05 | Traceability failures | retrospective read | R6 | — | UNVERIFIED |
| K06 | Reruns and infrastructure waste | only where a record shows it | R6 | — | UNVERIFIED |
| K07 | Shared wrong assumptions | retrospective read | R6 | — | UNVERIFIED |
| K08 | Cause apart from symptom | retrospective read | R6 | — | UNVERIFIED |
| K09 | Impacts counted only with evidence | each number has a source | R6 | — | UNVERIFIED |
| K10 | A safeguard per material lesson | retrospective read | R6 | — | UNVERIFIED |
| K11 | Implemented, verified or outstanding | each claimed safeguard exercised | R5, R1 | E7 | UNVERIFIED |
| K12 | Why an earlier safeguard failed | retrospective read | R6 | — | UNVERIFIED |
| K13 | Owner per outstanding measure | retrospective read | R6 | — | UNVERIFIED |

## L. Acceptance and handover

**Verdict:** Sharon, Daisy and Z-UX; lead: Bob.

| Id | Checked | Method | Run | Reuse | Status |
|---|---|---|---|---|---|
| L01 | 19 units accounted for | matrix totals | R6 | — | UNVERIFIED |
| L02 | Supplementary corrections accounted for | matrix totals | R6 | — | UNVERIFIED |
| L03 | No unapproved material defect open | the FAIL and UNVERIFIED rows listed | R6 | — | UNVERIFIED |
| L04 | Exceptions traceable to rulings | each row’s quote | R6 | — | UNVERIFIED |
| L05 | Evidence applies to the candidate | each record’s sha | R6 | — | UNVERIFIED |
| L06 | After-4.1 work separated | the after-4.1 list | R6 | — | UNVERIFIED |
| L07 | Production prerequisites apart | readiness register | R6 | — | UNVERIFIED |
| L08 | Verdicts unaltered | word for word against the reviewers’ records | R6 | — | UNVERIFIED |
| L09 | Closure record, retrospective, reader report delivered | the three files | R6 | — | UNVERIFIED |
| L10 | Branches, schedules, duties accounted | lists from I | R6 | — | UNVERIFIED |
| L11 | Nothing unsaved or unreported | each member’s last report | R6 | — | UNVERIFIED |
| L12 | Formal acceptance pending until granted | the owner’s word | R6 | — | UNVERIFIED |
| L13 | Audit 79’s one consolidated closure report (ruling 99, seven sections; a page that points to the records and repeats no table). **Owner: the Chief Architect. Not done:** its last state can only be written on the final version | the page, read against ruling 99 | R6 | — | UNVERIFIED |

## Database changes (approved for building and testing only)

**Verdict:** Sharon. No run touches staging or production. «R1 upgrade path» is the CI job that applies the new migrations over the previous schema with synthetic data. The undo is rehearsed on the local world after R2 to R4 have finished with it.

| Id | Item | Evidence needed | Run | Status |
|---|---|---|---|---|
| DB-1-B | held item, assessment continuity | behaviour | R2, R3 | ~~UNVERIFIED~~ FAIL |
| DB-1-M | held item, assessment continuity | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-1-U | held item, assessment continuity | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-1-C | held item, assessment continuity | both held conditions demonstrated | R3 | ~~UNVERIFIED~~ FAIL |
| DB-2-B | C-57 with PL-01 | behaviour | R2, R3 | UNVERIFIED |
| DB-2-M | C-57 with PL-01 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-2-U | C-57 with PL-01 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-3-B | C-38 | behaviour | R2, R3 | UNVERIFIED |
| DB-3-M | C-38 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-3-U | C-38 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-4-B | C-28 | behaviour | R2, R3 | UNVERIFIED |
| DB-4-M | C-28 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-4-U | C-28 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-5-B | C-16 | behaviour | R2, R3 | UNVERIFIED |
| DB-5-M | C-16 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-5-U | C-16 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-6-B | C-23 | behaviour | R2, R3 | UNVERIFIED |
| DB-6-M | C-23 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-6-U | C-23 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-7-B | D-04, D-11 to D-15 | behaviour | R2, R3 | UNVERIFIED |
| DB-7-M | D-04, D-11 to D-15 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-7-U | D-04, D-11 to D-15 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-8-B | C-26 | behaviour | R2, R3 | UNVERIFIED |
| DB-8-M | C-26 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-8-U | C-26 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-9-B | T-01 | behaviour: publishing (held with the reviewer) | R2, R3 | UNVERIFIED |
| DB-9-M | T-01 | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-9-U | T-01 | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-10-B | C-74, the remainder | behaviour | R2, R3 | UNVERIFIED |
| DB-10-M | C-74, the remainder | the migration on existing records | R1 upgrade path, R3 | UNVERIFIED |
| DB-10-U | C-74, the remainder | the undo with records made after the migration present | end of R3 | UNVERIFIED |
| DB-10-C | C-74, the remainder | the privacy conditions C1 to C8 demonstrated; the acceptance test is C8 | R4 | UNVERIFIED |

## Conditions on accepted exceptions

| Id | Item | Evidence needed | Run | Status |
|---|---|---|---|---|
| C87-1 | C-87, the thirty forms | each form’s action refuses a bad value by itself (Second Eye) | R1 | UNVERIFIED |
| C87-2 | C-87, the thirty forms | the browser’s message is reachable by keyboard and read aloud (Z-UX). As found on `b6a7f2a90` (MATRIX, «C87-2»): 23 pass, 3 cannot be sent wrong, 4 not marked invalid; no screen reader run | R2 | UNVERIFIED |
| DC10-1 | DC-10, the card’s letters (in S4) | every fact on the ID card read in normal text beneath it, on a phone (Z-UX, final version) | R2 | UNVERIFIED |
| DC33-1 | DC-33, typed arrows, 4.1 only (in S4) | the links read, reached and used with the keyboard and by accessible name (Z-UX, final version) | R2 | UNVERIFIED |

## Looks for the final captures (PoR-23)

One look each by Z-UX on the final version; no work before (the Chief Architect, 22 Dec).

| Id | Item | Evidence needed | Run | Status |
|---|---|---|---|---|
| ZL-1 | The learner’s bar takes three rows at 320 px (see also AR-04) | seen at 320 (Z-UX) | R2 | UNVERIFIED |
| ZL-2 | The import preview’s «Peran» block | seen in the import preview (Z-UX) | R2 | UNVERIFIED |
| ZL-3 | A doubled search line | seen on the search line (Z-UX) | R2 | UNVERIFIED |
| ZL-4 | The readiness row’s «tempatkan di Pindah» shortens the section’s name | the words read on the row (Z-UX) | R2 | UNVERIFIED |

## Behaviour the reconciliation could not establish

Product behaviour, each with a named leader (the Chief Architect, 22 Dec).

| Id | Item | Evidence needed | Run | Status |
|---|---|---|---|---|
| OD-05 | question identity stays stable across revisions | observed on the final version (Second Eye) | R1 | UNVERIFIED |
| OD-11 | every affected school is told of a platform content correction | observed on the final version (Second Eye) | R3 | UNVERIFIED |
| OD-13 | nothing new obstructs one person holding roles at two schools | observed on the final version (Second Eye) | R3 | UNVERIFIED |
| OD-18 | pauses and extensions are respected when an abandoned sitting ends | observed on the final version (Second Eye) | R1 | UNVERIFIED |
| OD-20 | a learner whose sitting closed with the assessment’s window is told why | observed on the final version (Z-UX) | R2 | UNVERIFIED |
| OD-23 | two corrections confirmed at once cannot leave two current results | observed on the final version (Second Eye) | R5 | UNVERIFIED |
| OD-26 | what each printed report itself carries to identify it | observed on the final version (Z-UX) | R2 | UNVERIFIED |
