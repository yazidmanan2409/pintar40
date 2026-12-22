# Closure 4.1 · B (educational correctness) · known answer sets, by design

Reviewer: Sharon, 22 December 2026. **Design only: nothing here has been run, so nothing is verified.** To be run once, on the final version. All data synthetic.

## Method
- Each expected result below is worked by hand from the approved rules, **never with the product's scoring code** (directive B). The scoring functions were not read to write it.
- The actual side comes from the product: the sets are answered through the product's own path, then the stored result and every screen that shows it are compared with this table.
- A difference is a finding. The table is not edited to fit what the product does; a rule is corrected only from its own source.

## Rules used
| Rule | Source |
|---|---|
| Every delivered question weighs the same | the versioned policy record `pintar-scoring/1` (ADR-0007; migration 20260914091500) |
| A multi-answer question is right only when the chosen set equals the key; no partial credit | same record |
| Every safety-critical question delivered («soal penting») must be right, whatever the score; with none, the condition holds | same record; `docs/rebuild/07` (INV-10) |
| Passed = score ≥ the pass mark sealed on the attempt, **and** the safety condition | SCHOOL-PASS-MARK-ARCHITECTURE; D2 specification §1.2 |
| At expiry, what was answered is scored; an unanswered question earns nothing | policy record, `timeout_policy`, with equal weight per delivered question |
| Inside the late window an answer counts; beyond it, it is kept and not counted | policy record, `late_sync_policy` |
| The latest completed result is the one in force; a passed learner cannot retake a certifying assessment voluntarily | ACTIVE-GOVERNANCE §5 (81, L-166) |
| A corrected key writes a new linked result; the original stays; no certificate is valid unless the result in force passes | ADR-0007 §3; ACTIVE-GOVERNANCE §5 (96, 97, 78 K-05) |
| A learner never sees key, per-question correctness or percentage of a certifying sitting | ACTIVE-GOVERNANCE §5 (74, 91) |

**No rounding rule is written anywhere I found.** The sets compare the exact fraction with the mark (2 of 3 is below 67%). If the product rounds first, K02 shows it, and that goes to the owner.

## The sets (certifying «Uji Penguasaan» unless said)
S = single answer, M = multi answer. A question marked * is safety-critical.

| Set | Paper and mark | Answers given | Expected score | Expected outcome |
|---|---|---|---|---|
| K01 equality | 4 S, mark 75 | right, right, right, wrong | 3/4 | passed |
| K02 just under | 3 S, mark 67 | right, right, wrong | 2/3 | not passed |
| K03 just over | 3 S, mark 66 | right, right, wrong | 2/3 | passed |
| K04 full mark | 4 S, mark 100 | all right; second attempt set: one wrong | 4/4; 3/4 | passed; not passed |
| K05 multi, subset | S, S, M{A,C}, M{A,C}; mark 75 | right, right, {A}, {C,A} | 3/4 (order of choosing is irrelevant) | passed |
| K06 multi, superset | same paper | right, right, {A,C,D}, {A,C} | 3/4 | passed |
| K07 multi, both wrong | same paper | right, right, {A}, {A,C,D} | 2/4 | not passed |
| K08 safety fails a high score | 5 S, last one *, mark 60 | right ×4, wrong* | 4/5 | **not passed** |
| K09 safety passes, score low | same paper | wrong ×4, right* | 1/5 | not passed |
| K10 safety unanswered at expiry | same paper | right ×4, the * not answered | 4/5 | not passed |
| K11 unanswered at expiry | 4 S, mark 50 | right, right, none, none, then time runs out | 2/4 | passed |
| K12 changed answer | 2 S, mark 100 | Q1 wrong then right; Q2 right | 2/2 | passed |
| K13 changed to wrong | 2 S, mark 100 | Q1 right then wrong; Q2 right | 1/2 | not passed |
| K14 late inside the window | 2 S, mark 100 | Q1 right; Q2 right, arriving after the deadline inside the window | 2/2 | passed |
| K15 late beyond the window | 2 S, mark 100 | Q1 right; Q2 right, arriving beyond the window | 1/2 | not passed; never shown as counted |
| K16 late change beyond the window | 2 S, mark 100 | Q1 right; Q2 wrong in time; Q2 right beyond the window | 1/2 | not passed; the earlier answer stands |
| K17 mark sealed | 4 S; school mark 75 at start, raised to 100 during the sitting | 3 right | 3/4 against 75 | passed; the next learner's new attempt is held to 100 |
| K18 retake | 4 S, mark 75 | attempt 1: 2 right; attempt 2: 3 right | 2/4 then 3/4 | in force: attempt 2, passed; a third voluntary attempt is refused |
| K19 key corrected upwards | 4 S, mark 75 | 2 right; then the key of one wrong question is corrected to what was chosen | 2/4 → 3/4 | a new linked result, passed; the original still readable as not passed |
| K20 key corrected downwards | 4 S, mark 75 | 3 right, certificate issued; a key correction makes one of them wrong | 3/4 → 2/4 | not passed; the certificate is not shown as valid anywhere, verification included |
| K21 set aside | K01's answers, then set aside by an integrity review | as K01 | not counted | «Tidak dapat dihitung», no verdict word, no certificate |
| K22 not certifying | the K08 paper as quick test or practice | as K08 | 4/5 | no certificate, no «Lulus»; the non-certifying words only |

## Checked on every set
1. The stored result and its policy version.
2. Learner, teacher, leader and administrator screens show the same outcome, ID and EN (B12); the learner sees no score or per-question result on a certifying set (B16).
3. A certificate exists only where the outcome is passed and certifying (B04, B05).
4. A missing or withheld figure is never zero and never a verdict (B13, B14).

## Not yet covered
Initial mapping and its reading recommendations (B06), authorised extra attempts after exhaustion (B09), professional-learning participants (B10), and response-evidence capture (B15) need their own sets; their rules are still to be gathered.
