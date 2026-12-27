# PINTAR · Lessons learned and recurrence prevention
Public copy. Detail of faults that are still open is deliberately left out; it is kept in the owner's private PINTAR library.
A lesson is learned only when behaviour changes. The last column says whether the old project showed that change.

| No. | Lesson | Prevention in the new build | How to verify it | Change shown in old PINTAR? |
|---|---|---|---|---|
| L1 | One rule, one place | Rule book; one database function per fact; screens show the server's answer | Change the rule in its one place: tests fail; a search finds no second copy | No |
| L2 | Keep the state and rights tables complete and binding | Table of attempt states and table of person × action × whose data, approved before code and checked against the program | Every state and refusal has a behaviour test | No |
| L3 | One checked way to data | Signed-in users cannot write or read protected tables directly | A test tries each table directly and is refused | — |
| L4 | Check the object, not only the role | Every check names person, act and owner of the object; two schools from day one | One refusal test per entry point, asserting the exact code | — |
| L5 | Done means the approved item works | Items have ids; nothing closes while an id lacks a named proof; the merge check enforces it | Add an item with no proof: the merge is refused | No (checker built, never enforced) |
| L6 | Every check must be seen to fail | Planted fault for each guard; a skipped test counts as failure | Break a rule at random: a test goes red | Partly |
| L7 | Test behaviour; keep a quick set | Tests that run the product, minutes long, from the first week | Time the quick set; review a sample for text-reading tests | No |
| L8 | Sweep by search | List every consumer by one search when the change is specified | Remove a shared part on a branch: every user is listed | No |
| L9 | A repair is finished when walked on the page the person lands on | Walk each attempt state; a second reader | The second reader looks for another path to the same harm | Partly |
| L10 | Status from evidence, not prose | Reports generated from run results by commit, with time and skip count; a «not checked» line | Trace 10 «complete» items to a named run | No |
| L11 | A decision request shows how each figure was got | «Searched», «read» or «ran» beside every figure | Recompute the figures before the decision | No |
| L12 | One current state, in one file | Messages point to a commit; fired one-off reminders are removed | Count superseded instructions per unit | Partly (one relay from 22 December) |
| L13 | Do not use the owner as a relay; ask early and in small batches | Agents exchange through files; machines check settings | Count the owner's actions per week | Partly (relay largely removed) |
| L14 | Approved rules change only by the owner | A narrowing or unasked question keeps the item open | Closing check refuses while one is open | No |
| L15 | Keep the process small | One decision list, one register, one independent check | Records readable in one sitting | No |
| L16 | Rehearse operation before real people | Release from main only, approval enforced by the platform, restore and rollback practised | A real restore and a real rollback, dated | No |
| L17 | Try with real people early | A few adults on one journey before the rest is built | A dated walkthrough with findings | No |
| L18 | Law and content rights start early | Retention, consent, minors, content licences decided in parallel | Named owner and date for each | No |

## Changes that were demonstrated (keep these)
- New database functions are closed unless deliberately opened (after the same defect three times).
- A secret and identifier scan in the commit hook and CI.
- One required verdict that passes only when every job ran.
- Run results read from the source by a second agent, which caught a false «green».
- Walking a path before trusting a code reading: wrong findings were withdrawn and a real one led to a repair.
- Outside failures classified before a re-run, leading to a lasting fix.

## Worth keeping, and the limits of the evidence
| Keep | Why | Limit |
|---|---|---|
| Database-held rules and one scoring engine | Held in small load and access trials; a 1,000-learner load test failed | Rules still copied across the program |
| Sealed content versions, added corrections, two-person key correction | Evidence survives correction | Heavy to operate |
| Append-only activity record and dated memberships | Counts identical across a 24-step staging upgrade | No retention rule |
| Map → read → master; honest «cannot conclude»; no ranking | Independent reviews found it coherent | No structured trial; the one recorded try (Studio) found it unfinished |
| One name per concept, words before code, forbidden-word check | Consistent terms | Words differing from behaviour was still the largest fault group in the sample |
| Red-first tests, planted mistakes, sha-pinned review by a non-builder | Caught defects builders' tests missed | Heavy cost; not machine-enforced |
| Browser journeys as well as unit tests | Found failures nothing else found | Many journeys never walked |
| Records struck through, never deleted | Made this account possible | Records grew too large |
