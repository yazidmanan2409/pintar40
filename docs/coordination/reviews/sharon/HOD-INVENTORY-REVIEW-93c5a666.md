# Dependency inventory for the narrower question-level read · ar79/fgh-prep 93c5a666 (docs only) · Sharon's review

Neutral wording by instruction: this record states completeness and scope of the inventory, not classifications. Classification and detail went to the Chief Architect in a message. No design, no placement, no approval to build.

Checked by me against main's migrations: the policy text of `presented_items_select` (20270112110000); the capability table of `role_capabilities` (20270114100000; which role holds which of the pair); the policies of the two foreign-key tables the inventory says do not name either capability (own sitting only); the purpose-bound read `jawaban_untuk_pemeriksaan`. All four agree with the inventory.

## The inventory is complete enough to decide scope, with four additions required before any placement
1. State that the table's grant to `authenticated` makes it reachable through the data API with a person's own sign-in, whatever the screens do; «no screen reads it» is a statement about screens, not about reach.
2. Name the sibling table `responses` in the scope question, not only as fact 3: it follows the same predicate, and a decision on one table that leaves the other changes little.
3. For each function that reads per-learner rows for a role (`riwayat_hasil_sesi`, `daftar_pengerjaan`, `jawaban_untuk_pemeriksaan`, `assessment_result_readable`, `session_review`), add one column: does it require a stated case, reason or audit row, or only a role at the node. The existing investigation read is the reference for «separately authorised purpose».
4. Complete the 48-file test classification (setup / read as owner / read as a school role) before placement, by script; the one known read as a school role is `a1-layar.test.ts:1077`.

Items for the owner (not decided here): the reach of the platform administrator over academic sittings (§5 of the inventory); whether the separate-purpose rule is to be the same path for every role.
