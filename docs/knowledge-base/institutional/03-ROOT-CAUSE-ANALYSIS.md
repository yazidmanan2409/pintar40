# PINTAR · Root cause analysis
Pattern numbers (PF = product, PR = process) lead to the Mistakes and Failures Register, where each has its dates, evidence and sources. ESTABLISHED = shown by the records or by trial. SUSPECTED = a reasonable reading that nothing proves.

| No. | Root cause | Certainty | Patterns |
|---|---|---|---|
| RC1 | No single authority for each rule, state or figure | ESTABLISHED | PF-01, 02, 07; PR-06 |
| RC2 | The 12 September state and rights tables did not cover every situation or whose data is acted on, and the program did not stay with them | Gaps ESTABLISHED; that this caused the slowness SUSPECTED | PF-04, 05, 08 |
| RC3 | «Done» was judged by the team's units and specifications, not the approved items or the user's finished task | ESTABLISHED | PF-09, 13; PR-01, 02, 05 |
| RC4 | Checks proved text and allowed cases more than behaviour and refusals; many were never seen to fail | ESTABLISHED (measured) | PF-11; PR-04 |
| RC5 | Lessons became written rules, not controls that refuse | ESTABLISHED | PR-12, 03, 06, 02 |
| RC6 | State and decisions were spread over messages and very large records, with many agents and one owner | Crossed messages ESTABLISHED; overall weight SUSPECTED | PR-07 to 11 |
| RC7 | Operation, law and real use were prepared on paper and not practised | ESTABLISHED | PF-14; PR-13 |

## Why each one happened, and why the safeguards did not stop it
**RC1.** Each feature wrote its own query or screen logic; where a shared helper existed, some screen went round it. Reviews read one unit's changes, so copies outside the change were not looked at. Lists of dependent screens were made from the page in hand, not by searching. Contributing: offline use, device change, time-out, class change and professional learning were added after the main path.
**RC2.** A state table and a rights matrix were frozen on 12 September (docs/rebuild 04 and 05), but device change, class change and professional learning were not fully covered. The attempt, its timing and its result were still changing while certificates, professional learning and reports were built on them (the chief architect's own judgement). Tests covered what is allowed more than what must be refused. No list of database entry points existed.
**RC3.** A unit closed on its own specification. Comparing it with the owner's rulings or with the findings listed to it was nobody's step. The builder often judged its own evidence. Reviewer verdicts judged the specification, not the list.
**RC4.** Reading source text is cheap to write and looks like proof. Refusal tests accepted any error. A missing tool or a skipped step could pass. Green CI then stopped people from looking.
**RC5.** The team wrote lessons promptly (engineering lessons, common causes, retrospectives, a «never» list) but a written rule refuses nothing. The required CI check could stop a red merge, not a false claim. Some safeguards needed changes to protected files that only the owner could merge.
**RC6.** Agents act only when woken and cannot see each other's state unless it is written where they read it. Rulings passed in messages and crossed. Reconciling the records became work of its own.
**RC7.** Building took priority. No pilot, walkthrough, second administrator, error collection or full recovery rehearsal took place.

## The six questions about recurrence
| Question | Answer, with the clearest example |
|---|---|
| Mistakes repeated? | Yes. A change swept by one kind of use (PR-06); work closed by unit and not by item (PR-02). |
| A documented lesson not applied? | Yes. For example «Quote a run only from its own result», written 24 November, broken 18 and 21–22 December (PR-03). |
| A corrective measure failed? | Yes. The 4 November rule that every accepted item gets an engineering line and a test did not hold (PR-02). |
| A repair introduced new problems? | Yes, several, mostly caught before or soon after merge; in a late trial the first repair passed the whole test suite and was still wrong (PF-12). |
| Testing gave false confidence? | Yes (PF-11, PR-04). |
| Inaccurate reporting influenced decisions? | Yes: exceptions of 22 December given on wrong wording and counts (PR-01). |

## One sentence
PINTAR described well how a fair assessment system must behave, but the description was not held in one place in the program, and the team's way of saying «done» could not tell whether it was.
