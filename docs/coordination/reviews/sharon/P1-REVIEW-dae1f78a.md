# P1 · PR #81 · head dae1f78a124c1cb36851e2cc0d6b773f0e3ad67d (tree 065c8221, base main 407c5eed) · Sharon's review

Read 14 Dec ~12:40Z from the API and from the tree at the sha.

## Content: MET against the nine conditions of P1-PROPOSAL-REVIEW-f661945a.md
1. D1: the helper was measured on 103,218 + 103,218 rows: about 10 s unfiltered against the 8 s bound, inline 64–67 ms, so two inline copies with equality asserted twice (the migration's closing block and P1-D04). That is the branch my condition set out.
2. Matrix: P1-D01/D02, direct select with each role's claims on both tables, academic and professional: own learner, other learner, learner with no sitting, teacher, dean, school admin, head over the node, sibling head, other-school head, other-school admin, expired and revoked heads, platform administrator, anon (42501), service role; rows-exist guard.
3. Exceptional path: P1-D03 all refusals and the five allowed openings, audit keys exactly actor_role, reason, signals; no learner content; refusals write none.
4–5. The owner's residual (platform administrator on `jawaban_untuk_pemeriksaan`) and the 24 `assessment_sessions` columns (no score, result, answer or seed) are in the PR body for the owner.
6–7. Staging BEFORE/AFTER list given; production configuration left to the owner; one transaction; forward-only; the 18 unmeasured files measured, the two non-owner readers (bob43, fable37) and the journey script T03/T04 restated with reasons.
Plants (P1-D05, seven) are the old behaviour: they are the red-first evidence inside CI itself.

## Evidence read from the API (14 Dec)
- PR #81 head dae1f78a, base 407c5eed = main (unmoved), mergeable_state clean.
- ci run 49277492746 on dae1f78a: success, updated 12:22:58Z, 19 of 19 jobs; selftest job 151621584044: P1-D01..D05, BOB43-D01, F37-D01, D2R-H18, A2A-L01, UX1-TUR-ORANG-01 PASS; 1782 passed, 0 failed, 0 skipped (main 1777, +5).
- journeys run 49277669950: success (12:14:32Z); jobs A and B success; RELEASE_SHA dae1f78a in the job logs.
- S2 local preflight PASS, quoted by the builder (read 11:36:52Z, same tree): the second of the two full runs.

## The two open points in the PR body: no action needed before the merge
(a) The four application-facility ids read statically ran green in S2 and in CI on this sha. A test that read as a non-owner and expected rows would be red now (as bob43 and fable37 were); a test that expects emptiness passes either way. (b) The clone ACL representation concerns S1 clone instruments only; the grants are asserted on the primary and in CI (P1-D04).

## One number outstanding before FINAL
`BOB43-D01`'s floor of non-empty reader×table sets goes 12 → 10 with the reason «the two platform-administrator sets are empty by design». The head of department's two sets (responses, presented_items) should have emptied too, which would be 4 sets. Either the old actual value was above 12, or the floor has slack. A restated floor must equal the measured value, or the test no longer proves what it says. Required: the measured `setara_isi` on main's tree and on this tree (bob43 was run on clones in S1; the value is deterministic) and the floor set to the measured value after. If the measured value after is 10, nothing changes and FINAL stands on this sha; if it is higher, the floor is tightened in one commit (new sha: CI and S2 again, or a carry-over proof for the unaffected evidence).

## S8 (after FINAL and the merge)
Staging workflow success; Bob's read-only AFTER: migrations 337, latest 20270202100000; both policy texts changed, and to prove them equal and equal to the tree, the md5 of each text with the table's own name replaced by T is the same for both tables and equals the same md5 computed on a local database built from this sha; grants md5 d2091103, registry 348, statement_timeout 8 s, and the definitions of jawaban_untuk_pemeriksaan, can_on_node, release_is_professional and is_system_admin byte-identical (md5); main ci success on the merge commit.

## FINAL on dae1f78a124c1cb36851e2cc0d6b773f0e3ad67d (14 Dec, read at the time of the send below)
The number: Second Eye measured `setara_isi` on a freshly reset database for each tree (13:05–13:07Z): main 407c5eed = 12 non-empty sets, dae1f78a = 10; the two that dropped are the platform administrator's sets on responses and presented_items. The head of department's two sets were already empty on main in bob43's world (the only sittings with responses are two owned by none of the readers, in classes the head does not hold), and the learners' own sittings there have no responses. So the floor of 10 equals the measured value: tight, not slack. The gap he names is real and pre-existing: BOB43-D01 never exercised the head's reach inside the head's own node nor a learner reading their own rows; P1-D01 (direct select, each role's claims; head 0, platform 0, learner own rows) and F37-D01 carry that, red-first through the plants. No new commit is needed. Ordered here as a carry-forward, not a condition: a sitting with responses in Kelas A could be added to bob43's world when that file is next touched.
Evidence on this sha as above: ci 49277492746 success (12:22:58Z, 19/19, 1782/0), journeys 49277669950 success with RELEASE_SHA dae1f78a, S2 PASS (builder), head and base unmoved. **FINAL.** Merge sha-pinned is Bob's; S8 list above.

## S8 · read 14 Dec 14:10Z: all but one comparison; the local T-md5 is outstanding
Read by me from the API: PR #81 merged 13:20:40Z, merge commit 8598a1e5ebb8c915ea093dcab37c81fee13f57d0 (parents 407c5eed, dae1f78a); staging workflow run 49295851821 success (13:21:42Z); main ci run 49295851743 on 8598a1e5 success (14:05:31Z), 19 of 19 jobs (Bob's «20/20» counts one more check); main is 8598a1e5.
Bob's read-only staging AFTER (his word): migrations 337, latest 20270202100000; md5(replace(qual, table, 'T')) = 149d60d7 for BOTH policies (raw ca771871 / 58cb74be, BEFORE 6bf7ed14 / c0209424); 2 policies; grants md5 d2091103, registry 348, statement_timeout 8 s unchanged; can_on_node 73e17fff, is_system_admin 76c965bd, jawaban_untuk_pemeriksaan 53a4588a, release_is_professional f9bfc447 identical to BEFORE. The two staging policies are equal to each other (one predicate). **Open: Second Eye's md5 of the same normalised text on a local database built from this sha, expected 149d60d7**; S8 closes on it. Neither number can be computed from the migration's source text.

## S8 · CLOSED ON STAGING (14 Dec 14:15Z)
The outstanding comparison arrived: Second Eye's local database, freshly reset from main 8598a1e5 (337 migrations): left(md5(replace(qual, tablename, 'T')), 8) = 149d60d7 for presented_items_select and 149d60d7 for responses_select, read 14:09Z, equal to staging's 149d60d7 for both. The staging policies are therefore the tree's policies, and one predicate. Everything else of the AFTER list matched (above). P1 is accepted.
