# Closure 4.1 · B12 to B14 · how the report figures count: independent reading

Reviewer: Sharon, 22 December 2026. **Code reading on main 35fac7b16; nothing walked or run.** Asked by the Chief Architect to confirm or correct seven readings.

| | Reading checked | Result |
|---|---|---|
| a | The school's cohort comparison averages (learner, release) cells with no lineage and no test check | **Confirmed.** After a corrected key both releases of a chapter go in and a learner who sat both weighs twice. «Pemahaman» withholds in that case; the comparison does not |
| b | Recurring misunderstandings filter neither mode nor sitting status | **Confirmed, and it is wider:** every saved answer counts, including a choice the learner **changed** before finishing, an answer kept but not counted as late, and a sitting ended «not counted» |
| c | The correct-answer rate counts answers while its line says students | **Confirmed, wider in the same way:** each change of one learner counts again |
| d | Question position is first and last over all papers; the line speaks of one paper | **Confirmed.** The average time is also over every saved answer |
| e | «Pemahaman» and the cohort mean weigh a learner by the number of chapters | **Confirmed** |
| f | After a correction the class report has two rows with one title | **Confirmed** (rows are per release) |
| g | Only the mode keeps quick tests out, outside the two newer units | **Confirmed for the calculators.** In the misunderstandings and question statistics nothing keeps them out |

**Who sees what.** Misunderstandings: the class report and the teacher's class figures, today. Correct-answer rate, options chosen, position: **no page shows them with a number.** They are not in the standard reports; a report asks them of a unit, not of a question, so nothing matches. A head of department or school administrator could ask for one question through the data interface. The same answer counts feed Question Health, and I found no screen or scheduled job that recomputes it.

**The one correction needed for b, c and d:** these figures should read the counted answer of each question (the rule scoring already uses) from finished, counted sittings. That is a database change. Which modes count (mapping before teaching) is the owner's and Dr Gladys's; counting a changed choice is not an educational question.

**Withholding in (a): does it open a way to infer a small group?** By reading, no: it only removes numbers. Keep three things: the existing small-group reasons are applied first; on a leader's view the reason is the one neutral sentence, never «different tests»; and no count goes with it.

## Sets added to B
| Set | Case | Expected |
|---|---|---|
| F01 | a learner picks a wrong option, changes to the right one, finishes | no misunderstanding counted for them; one answer, right |
| F02 | the same wrong option in the mapping only | as the owner and Dr Gladys decide |
| F03 | a sitting ended «not counted» | in no figure |
| F04 | a key corrected, one learner sits again | the learner weighs once per chapter; one row per chapter title |
