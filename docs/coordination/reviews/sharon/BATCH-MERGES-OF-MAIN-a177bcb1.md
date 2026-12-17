# Batches 1b, 2 and 6 after the merge of main (a177bcb10): confidentiality PASS stands at the merge heads

Given 09:13Z 17 Dec 2026. Main a177bcb109c3c5d88bd3d5eaec9d019105971681 (PR #98 merged: a merge commit whose second parent is 48cda5480, the sha I passed). Pete merged main into each open PR as ONE plain merge commit (no rebase, no force-push). Checked by git, each head against the API head:

| PR | merge head | first parent (my pin) | second parent | the PR's own diff against main | files that differ between my pin and the merge head |
|---|---|---|---|---|---|
| #100 batch 1b | 40ff6dbc4479bddac7fcdecaa7735be564d4bb03 | 04661cdb9 | a177bcb10 | 2 files, +4251 −1 (the plan of record, ACTIVE-GOVERNANCE) | only files that came from main (the design docs of #98) |
| #101 batch 2 | 9c7adad04da85feefccc61dc40b583ae02240489 | 1f75a7a23 | a177bcb10 | 8 files, +257 | only files from main |
| #102 batch 6 | b37704b5ee8b23aff296be28ab472925b76f7056 | da545f1f4 | a177bcb10 | 9 files, +896 | only files from main |

For each: the merge-base with main is now a177bcb10 (no base left behind); none of the PR's own files differs between my pin and the merge head; every file the merge brought in is a file of main's own change (#98, already passed); the PR's diff against main equals what I passed (same files, same line counts). **Confidentiality PASS stands: #100 @ 40ff6dbc4, #101 @ 9c7adad04, #102 @ b37704b5e.** Bob pins each merge after CI and a fresh check. Not merge approvals; each lapses on any head or base move; if main moves again, one more plain merge needs only this same check.
