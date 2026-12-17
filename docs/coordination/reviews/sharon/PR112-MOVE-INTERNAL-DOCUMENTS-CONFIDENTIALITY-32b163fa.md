# PR #112 (moves internal documents to the restricted repository) confidentiality PASS @ 32b163fa43e6b5a93a5b742119012531eb3df81a

Read from git and the API. Reviewer: Sharon.

**Verdict: confidentiality PASS**, to be merged only after the owner's confirmation of the restricted copies and his local backup (the owner's ruling; Bob relays it).

- API and git: open, head 32b163fa43e6b5a93a5b742119012531eb3df81a, base 05773d262 (main after the S2a merge), ONE commit, 37 files: 14 deleted, 23 changed, 41 insertions and 4,737 deletions.
- Every inserted line is the neutral phrase «a document held in the restricted repository» replacing a mention of a removed file, or an unchanged sentence around it; no inserted line adds a fact. No history rewrite.
- Three of the seventeen documents are not removed in this PR (a test, DR-S13, reads one of them and the files its steps name); this is accepted for now and carried with the post-4.1 recovery-machinery change (a test change, the owner's release).
- Nit, not a condition (editable on GitHub without moving the head): the title and body say «recovery documents»; «internal planning documents» is a neutral choice.
- One changed line is in a data file that scripts read (a descriptive string only); CI decides whether any test hashes it.
- Pin: 32b163fa43e6b5a93a5b742119012531eb3df81a. A head or base move lapses it; the standing one-commit check is Bob's before the merge.
