# PR #115 (moves internal documents, rebuilt on the new main) confidentiality PASS @ fad54dddc688c3ef0b78ed975ef498d525f4980c

Read from git and the API. Reviewer: Sharon. Replaces PR #112 (reviewed head 32b163fa4, PASS).

**Verdict: confidentiality PASS.** Held for Bob's merge; #112 closes unmerged after it.

- API and git: open, head fad54dddc688c3ef0b78ed975ef498d525f4980c, base eff773d5ab75810d5300a3e04492db5ca1a8f153 (current main, after the guard unit merge), ONE commit, 37 files, 41 insertions and 4,737 deletions; neutral title and body.
- The docs tree of this head is IDENTICAL to the reviewed head of #112 (`git diff` of the two heads over docs/ is empty): the same 14 deletions and 23 pointer rewordings. The only differences between the two heads are the files the guard unit's merge brought into main.
- No history rewrite; the three test-bound documents stay (ruled).
- Pin: fad54dddc688c3ef0b78ed975ef498d525f4980c. A head or base move lapses it; the standing one-commit check is Bob's before the merge.
