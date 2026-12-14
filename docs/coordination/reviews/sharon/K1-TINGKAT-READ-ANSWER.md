# K1: does the learner's Tingkat need a new read? · early answer (Sharon, on main 5576e3e6)

**Preliminary: not for security reasons.** A learner already reads their own placements (the `memberships` and `enrollments` policies are own-row) and the school's structure nodes (`org_nodes_select` is any member of the institution), and `/belajar` already reads the learner's own memberships under row security. So the data is reachable today without a new function.
Whether to add one is a design question (one authority for «which register does this learner get», instead of each page deriving it). If Second Eye's K1 static map says a new read is wanted, my conditions are:
1. A definer function with no person argument, answering only for the caller's own active placement (accounts and classroom cards alike); it returns the register and nothing else (no node, class, school or person identifier).
2. Executable by `authenticated` alone; revoked by name from public, anon and service_role; asserted by DO block; registry row; `D2R-H18` classification checked.
3. The same answer when there is no placement, no enrolment, or no account: the adult register, so absence reveals nothing and fails to the safer register.
4. The «kamu» guard keeps the variant off official records, certificates and letters, as Daisy's addendum says; a test that no official-record key is drawn in the learner register.
5. Red first, plants (a function that returns the node name; one executable by anon), and a matrix test for a learner, a teacher, an unrelated person and anon.
If instead K1 derives the register in the page from the rows the learner already reads, I need the rule stated (which Tingkat or year counts as SD, where that mapping lives, and what happens for a learner in two placements) and one test per case.
