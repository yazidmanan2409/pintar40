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
| A certifying sitting offers no hint and no worked example; its result shows counts only | rulings 55 (D-2), 74, 74a; D2 specification R-h |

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
2. Learner, teacher, leader and administrator screens show the same outcome, ID and EN (B12); ~~the learner sees no score or per-question result on a certifying set (B16).~~ on a certifying set the learner sees counts of right and wrong only: no percentage, no per-question mark, no key, no explanation, and no help is offered during it (B16; rulings 74, 74a, 55; corrected 22 December).
3. A certificate exists only where the outcome is passed and certifying (B04, B05).
4. A missing or withheld figure is never zero and never a verdict (B13, B14).

## Added 22 December: the boundary, mapping, attempts, professional learning, recorded evidence

The stored score keeps four decimals and is compared with ≥ (the Chief Architect's reading; no rounding up). With equal weights, four decimals cannot turn a failed paper into a passed one below 200 questions.

### The boundary as printed
| Set | Case | Expected |
|---|---|---|
| K23 | K02 (2 of 3, mark 67), on every screen that prints the score or the mark: learner (non-certifying), teacher, extra-attempt queue, leader, export and print | no figure reads equal to or above the mark beside a «not passed» or «not reached» word |

**By code reading, not walked:** the shared percentage format rounds to a whole percent, so this case reads «67%» beside a 67% target on the non-certifying result page and in the extra-attempt queue. The class reports already have a format that shows a decimal near a line (`persenJujur`); it is the one to reuse.

### Initial mapping (B06)
| Set | Case | Expected |
|---|---|---|
| M01 | any Pemetaan Awal, all wrong included | no pass or fail, no safety lock-out, no explanation |
| M02 | parts answered 0 of 2; 1 of 2; 3 of 4; 4 of 5 | read it first («wajib»); suggested; suggested; strong |
| M03 | a safety question missed in a part otherwise right | that part comes first, as to be read |
| M04 | Uji Penguasaan after mapping | no question, and no parallel form of one, that the mapping showed (INV-24) |
| M05 | mapping and Uji both finished; only one finished | growth is the difference of the two, the learner's own only; with one, no growth is drawn |

M01, M04, M05: `docs/rebuild/07`. M02 and M03: Dr Gladys's learning-cycle specification (under 50 read, under 80 suggested). Its code is historical: if the product uses other steps, that is a question for the owner, not yet a finding.

### Attempts (B09)
| Set | Case | Expected |
|---|---|---|
| A01 | limit 2, two failed | a third is refused |
| A02 | one failed on version 1, one on version 2 | a third is refused (limits count across versions, ruling 46) |
| A03 | one extra attempt asked and approved by the second approver | exactly one more; the asker cannot approve their own (O41-16) |
| A04 | passed with an attempt left | no voluntary retake, at the database and on screen (L-166) |
| A05 | teacher ends a sitting «Dinilai»; «Tidak dihitung» | the first uses an attempt, the second none (A1) |
| A06 | the sitting recovered on another device | no attempt used, no time added |
| A07 | time runs out | scored from what was answered; the attempt is used |
| A08 | the assignment ended or withdrawn during a sitting | ~~**no written rule found** on whether it uses an attempt: record what happens and ask~~ by code reading no attempt is used and nothing is scored (a sitting already past its deadline ends by time instead); no written rule found: confirm with the owner |

### Professional learning (B10)
| Set | Case | Expected |
|---|---|---|
| P01 | K01, K02, K08 sat by a participant | the same scores and outcomes |
| P02 | a passed certifying sitting | a valid certificate, counted in no school credential figure |
| P03 | every school, class and leader figure, before and after | unchanged by the participant's sitting, result and certificate |
| P04 | retake today | the same limit rules; no screen speaks of the 14-day interval, which is not built |
| P05 | a sitting ended by time, never handed in | no screen or record says «handed in» |
| P07 | the same for a school class: time runs out, nothing handed in, the sitting is then scored | the teacher's «who» page, class headline and pupil page, and every report: no «handed in» |
| P08 | a sitting ended «not counted», then a new one started, then finished | the participant's record reads neither «under way» nor «not started» after the ending; «under way» once restarted; done once finished |

**P05 and P07, by code reading (not walked):** the «who» page, the pupil page and the professional-learning record count a sitting as handed in once its status is submitted or finalized, and a sitting scored after its time ran out is finalized. So both would fail today. P08 would fail too: the record counts any sitting that is not submitted or finalized, an ended one included, as under way.
| P06 | who can end it or grant another attempt | only as the database allows (the platform); no school staff; any dead end is named |

### Recorded evidence (B15, B11)
| Set | Case | Expected |
|---|---|---|
| E01 | one answered sitting | each answer stored with person, school, sitting, question as shown, assessment version, release, engine and policy versions, channel, class, server time and how it was received (`docs/rebuild/06`) |
| E02 | an answer changed | a new record; the earlier one unaltered |
| E03 | K15 and K16 | the late answer is kept and marked as not counted |
| E04 | hints and hesitation on a non-certifying sitting | recorded; the score equals the same answers unaided |
| E05 | the learner moves class afterwards | the record keeps the class of the time |
| E06 | a synthetic school | its evidence is marked synthetic and reaches no official figure |

## ~~Not yet covered~~
~~Initial mapping and its reading recommendations (B06), authorised extra attempts after exhaustion (B09), professional-learning participants (B10), and response-evidence capture (B15) need their own sets; their rules are still to be gathered.~~ Added above.
