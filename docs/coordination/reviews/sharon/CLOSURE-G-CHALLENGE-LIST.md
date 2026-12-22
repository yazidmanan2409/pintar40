# Closure 4.1 · G (test integrity) · the tests I will challenge

Reviewer: Sharon, 22 December 2026. **Selection only: nothing has been broken or run, so nothing is verified.** Second Eye leads G; this is the independent challenge.

## How each is challenged
On a scratch copy of the final version, break the protected behaviour and run the named safeguard. It must go red for that reason. Green means the safeguard is not evidence, whatever it is called. Nothing broken is ever pushed.

## Why these: ways a check here has passed when it should not have
| Known case | What to look for |
|---|---|
| A route test compared only the loading shell of a streamed page (S2b) | page assertions, above all «does not show», that never reach the resolved content |
| A fixture without the case the rule is about (S2b) | refusals with nothing to refuse |
| A «must not» that held without reaching the page (E3a walk) | negative walks |
| A check that read only the source while the running page differed (S3b) | source scans standing in for behaviour |
| A measurement whose sittings were not overdue, so it could not fail (A2a) | thresholds and timings |
| A preflight row reading PASS for a step that did not run | rows that are vacuous |
| A local run that skipped the database tests (S2b) | what was skipped, and whether it says so |
| A sweep that judged by page, not by every use (S3a) | sweeps and lists |
| A plant that stayed green until built (F1) | plants never seen red |

## The safeguards to break
| # | Protected behaviour | Break | Directive |
|---|---|---|---|
| 1 | A passed result needs the sealed mark **and** every safety-critical question | compare with > instead of ≥; drop the safety condition | G05, B03 |
| 2 | An answer beyond the late window does not count | count it | G01, B11 |
| 3 | A certificate only for a passed, certifying result in force | allow one for practice; allow one after a downward key correction | G05, B04, B05 |
| 4 | A certifying result shows the learner no key, no per-question mark, no percentage | draw one on the result page | G04, B16 |
| 5 | Another school's and another class's records are refused | loosen one rule at a time, table and function | G04, D |
| 6 | A leader's withheld figure carries no count | add the count to one surface | G07 |
| 7 | Teacher pages refuse everyone but the class's educator before reading data | remove the guard from one page | G04 |
| 8 | «A held answer is sent only while it is still the learner's latest, and only for its own learner; only an answer that counts is shown as saved» | remove one clause at a time; the unit's tests and journeys | G01, G07 |
| 9 | An ended, locked or expired session is refused | let one through | G04 |
| 10 | «Does not show» assertions in the route tests that do not use the resolving helper (the files listed below) | put the forbidden text into the resolved page | G03 |
| 11 | The verdict is green only when every job ran and succeeded; the test floor | skip a job; remove a test | G08 |
| 12 | The sensitive-data scan | a synthetic key shape in a scratch commit | G07 |

Item 10, to be checked first (a code search, a hypothesis: these read page text, hold «does not contain» assertions and do not use the helper): `a3-layar`, `arb-l142-layar`, `arb-masuk`, `arc-c5-app`, `b1-layar`, `b4`, `bob28`, `bob29`, `bob51`, `c3w-z`, `ci2`, `d101`, `dr150b`, `login`, `m1-form`.

## Also to be answered, not by breaking
- G13: the one intermittent failure recorded as UNRESOLVED (J-lessons §7) stays unresolved until its cause is shown.
- G16: each earlier verification exception is re-read against the final version.
