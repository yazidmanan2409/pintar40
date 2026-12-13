# F4 probe (a): can a sitting START on a definition that neither guard protects? · Second Eye, 13 Dec · local stack, main e16a29c8, nothing pushed but this note

**Verdict: NO DEFECT. No path was found; each is closed by a named line. Option labels of a cited item cannot change by any path.**

## Paths tried (every place a sitting is written)
**There is exactly one writer of `assessment_sessions`:** `open_assessment_session` (the only function whose body inserts into it; no client role holds INSERT, only `postgres` and `service_role`). Its only caller is `start_learning_session` (the other hit, `assert_engine_takes_no_identity`, is an assertion). So class assignments, Pemetaan (pre-test), Uji Penguasaan (post-test), Uji Cepat and every other start are one function with two arms:
1. **Learning-cycle arm** (class assignment, Pemetaan, Uji Penguasaan; walked for the post-test on the bootstrap fixture): `start_learning_session` refuses unless `release_starts_new_sessions(la.plp_release_id)`: release status `PUBLISHED`, or `SUPERSEDED` and not withdrawn. Raise: «the chapter it binds has not been published».
2. **Uji Cepat arm** (ad hoc): the release is resolved as `status in ('PUBLISHED','SUPERSEDED') and withdrawn_at is null`; none → «the chapter has not been published, or is no longer shared».
3. **Copy / revision paths** (`course_revision_lineage`, the launcher, release copies): they INSERT new definition rows under a new course/release; none edits a definition a sitting cites. `koreksi_kunci_pindah` and the release move change an ASSIGNMENT's pointer, not a definition.

## Why the guards then cover every such sitting (the lines)
- `content_is_sealed(course)` is true when the course OR any release of it is FROZEN, PUBLISHED or SUPERSEDED. Every sitting-capable release is PUBLISHED/SUPERSEDED, so its course is sealed by that release alone. Observed on the fixture: course status **APPROVED**, release **PUBLISHED**: sealed through the release, not the course.
- A sitting's release must be of the definition's own course (`enforce_session_release_is_its_course`: `v_def_course is null or v_rel_course is null or v_def_course <> v_rel_course` → PR060). So no sitting on a definition without a course.
- A PUBLISHED release cannot move backwards: tried `PUBLISHED→INGESTED` and `PUBLISHED→APPROVED` on the fixture release: both refused («illegal content transition … not in the allow-list»). (`courses.status → APPROVED` "succeeded" only because it already was APPROVED: a no-op, not a regression.)
- Items a sitting draws come from the definition's own course/module (`eligible_items_for_definition`, both arms use `d.course_id`/`d.module_id`), i.e. the sealed course; so `item_options_taught_immutable` covers every option of every cited item.
- The one exemption, ad-hoc definitions (`is_ad_hoc`, outside the taught guard by design), is covered by INV-29: `assessment_definitions_quick_rules_fixed` refuses every listed column, `shuffle_policy` included, once any session cites the definition. Proven by F04-T04d (PASS, run today on this stack).
Not walkable: forcing a release into INGESTED/APPROVED under a live assignment (the harness may not disable triggers: `session_replication_role` is denied); the gate is read from its definition above, not forced.

## Direct attempts on a started sitting (sitting `8990228a-…`, ITEMS_AND_OPTIONS, release PUBLISHED; as the platform author, who is CAN_DRAFT in every school; the triggers are BEFORE triggers and do not look at the role)
| Attempt | Result |
|---|---|
| direct `UPDATE assessment_definitions SET shuffle_policy='NONE'` | **refused**: «shuffle_policy is immutable once the course is frozen (INV-04)» |
| direct `UPDATE item_options SET label='Z9'` | **refused**: «item_options.label is immutable once the course is frozen (INV-04)» |
| `DELETE` an option | **refused**: permission denied (no DELETE grant); the trigger also refuses delete under a frozen course |
| `INSERT` an option on the cited item | **refused**: «taught content cannot be added under a frozen course (INV-04)» |
| `save_assessment_definition(shuffle_policy→NONE)` | **refused**: «a rule is set while its chapter is still being drafted; this chapter is APPROVED» |
After all five: policy still ITEMS_AND_OPTIONS; the option order of the first question identical before and after (`C@1,B@2,D@3,A@4`).

## Other writers of option labels
`item_options` has the taught trigger (INSERT/UPDATE/DELETE) and `item_options_c1w_revision` (AFTER, bumps a revision). Key corrections change the key by a governed row (`key_corrections`), never the label. No other function updates `item_options.label` (grep over function bodies in the local database).

## What is still true (not a defect)
The option order stays a live recomputation: safe only because of the guards above. That is a design dependency, not a gap. The owner's regression test (c) is therefore **a pure missing-proof, test-only**: sitting with ITEMS_AND_OPTIONS; record question order and every option order; attempt the five changes above (and, for an Uji Cepat, the INV-29 one); assert refusal and identical orders; plants: drop the taught trigger's `shuffle_policy` column / the INV-29 column → red. **No migration is needed; the INV-29 extension I floated is NOT needed.**
Caveat: probes ran as the platform author and the learner of the bootstrap fixture on the post-test; Pemetaan and Uji Cepat were established from the single shared start function and F04-T04d, not each re-driven. Probe scripts were kept out of the repository (scratchpad).
