# RAND-POS and RAND-SEED · F1-F4-PROOFS-PLAN.md §3a (ar79/fgh-prep 3b41b281) · Sharon's confirmation

Read on the pushed text. Both assertions are CONFIRMED, with the additions below. Test-only, no product change; a red on unplanted code is a finding for the Chief Architect and me, not a test to adjust.

## RAND-POS: confirmed
Position-to-label through `record_answer` for every (question, position), the vacuity guard (at least 20 of 30 shuffled), the count guard, and plants P-POS-1..3 are what I asked for; the plants are function-text replacements guarded by `PLANT_MISSED`. No change.

## RAND-SEED: confirmed; the platform administrator IS covered
- (b) lists eight identities: an unrelated learner, the sitting's learner, a teacher, a head of department, the school administrator, the dean, **the platform administrator**, and `anon`. The owner's question is answered: the platform administrator is among them, no exception is needed.
- The service role and the database owner read the seed by design (the engine needs it); the plan states this in its Limits and they are not learner or staff roles. I record that as a stated boundary, not an authorised exception; if the owner wants it listed as an exception, the plan's Limits sentence is the place.
- **Additions:** (1) two more identities in (b) and (d): a professional-learning participant and a professional-learning head, since the owner's words were «all learner and staff roles» and the professional release has its own audience. (2) Each identity is a real person with real claims (a sign-in, not only a role switch). (3) **P-SEED-4:** a function executable by `authenticated` that serialises the whole session row (`to_jsonb(s)`, `row_to_json(s)`, `select s.*` into a jsonb) names no `shuffle_seed`, so (c)'s lexical rule can miss it. Add a catalog rule: any executable function that loads the session row type into a variable and serialises it whole is flagged unless named with a reason; and plant P-SEED-4 (such a function) must turn (c) or (d) red. (4) (b) asserts `42501` and that the message does not include the value.
