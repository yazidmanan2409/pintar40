# D1 (PR #116): FINAL @ 2bde2ad36152015900d44b115dcfb0e7056e661f

Reviewer: Sharon. Read 2026-12-17 21:17Z, from the API and git only. Base e70fca82445f928c8f2be866da2e5c3dc1116058.

**Verdict: content FINAL, confidentiality PASS, on 2bde2ad36 (head and base unchanged since the freeze).** A head or base move lapses it; Bob merges sha-pinned after a fresh check.

## Evidence
- CI, run 50151083974, event pull_request, attempt 1, conclusion **success**, updated 21:14:06Z, 19 of 19 jobs success; selftest 1893 passed, 0 failed, 0 skipped, 0 contract problems.
- Journeys, run 50152286501, workflow_dispatch from the branch, RELEASE_SHA = 2bde2ad36, attempt 1, conclusion **success**, updated 21:15:35Z, both jobs success. D1B: «blok: 28 check(s), 0 red». D1P: «plants: 6 of 6 red as expected».
- Merge head 2bde2ad36 is a plain merge of main over 70c4995ad; nothing outside docs/ differs from 70c4995ad (Z-UX re-check PASS). No guarded path in the PR diff against main.
- D1-K1 (row-link chevron not at the edge) fixed at 70c4995ad (CSS, check D1-B07, plant B07-tengah); Z-UX measured chevron 12 px from the right edge on every row.

## Findings
- NOTE: while a link is pending the working dot takes room and moves the chevron by its width (momentary).
- NOTE: the D1P step title still says «five defects» while six plants run.
- LATER (accepted): three review markers are not yet keyed in the annotation scan (review notes, mock names, reader-pair labels); to be keyed by the first adopting unit (S2b).
- BLOCKER: none.
