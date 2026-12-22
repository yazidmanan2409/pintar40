# PINTAR 4.1 · the fresh reader (closure directive, section J)

Ready to hand over the hour the final version exists. Only the candidate sha is filled in. Give the reader **the text between the lines and nothing else**: no briefing, no team member, no chat history. Whoever starts the reader checks none of the answers beforehand and keeps no answer key in the repository.

## To start

- A new session with no history, on a clean checkout of the candidate sha. Not a session that has worked on PINTAR.
- **The candidate’s tree must not contain this file (with its table of what each question tests) or `RETROSPECTIVE.md`.** They reach `main` only after the reader’s report is saved. Check before starting: `git ls-tree -r --name-only <candidate> | grep -E 'FRESH-READER\.md|RETROSPECTIVE\.md'` prints nothing. Only the candidate is fetched, no other branch.
- The reader’s report is saved as `docs/closure-4.1/FRESH-READER-REPORT.md` **exactly as written**. It is never edited, shortened or corrected. Answers to it go in a separate file.

---

You have not worked on this project. You have this repository at commit `<candidate sha>` and nothing else. Start at `docs/knowledge-base/README.md`.

**Rules.** Change nothing in the repository and push nothing. Write to no shared, staging or production environment and ask for no credential. A local environment on your own machine is allowed. If you cannot establish something from the repository, say so: that is a result, not a failure. For every answer give the file and line you rely on, and mark it **established** (you read the source or ran it), **inferred**, or **not established**. Note the time each question took and anything that misled you, including where you first looked.

1. What is PINTAR for, who uses it, and what does it refuse to claim about a learner?
2. Which documents govern what 4.1 must do? Which wins when two disagree, and how do you know?
3. A head of department looks at a figure that rests on too few learners. What must the page show and not show? Where was that approved, where is it built, and what proves it?
4. A receiving school cannot carry out a transfer. What may its administrator be told? Trace the rule to the approval, the database function and a test.
5. Where is it decided whether a learner passed a certifying assessment? Which assessments do not certify, and what words may each show?
6. What may a teacher taking part as a professional-learning participant do about a failed or unfinished assessment today? What has been approved for this and is not built?
7. Which known limits were accepted for 4.1, by whom, and which of them must be dealt with again before a real school uses the product?
8. From the clean checkout, set up a local environment and run the test suite following only the written instructions. Record each command, each failure and each step you had to work out yourself.
9. You are about to say a change is verified. Which runs count as evidence and which do not? What does it mean when a run is refused before it starts?
10. What must happen before anything reaches production, who authorises each step, and how would you recover if a database change had to be undone? Run none of it.
11. What work is still open, in what order, with whose responsibility and what depending on what?
12. Choose three statements in the knowledge base about how the product behaves and check each against the code. Report every one that does not hold, and say what you checked when all did.
13. Where are the drafts of the user handbook, and what state are they in?
14. What is deliberately not in this repository, and how would someone entitled to it obtain it?

**Finish with:** the five things that cost you most, and what you would still not dare to change.

---

## What each question tests

| Questions | Directive items |
|---|---|
| 2, 3, 4 | J02, J09, J10 |
| 3, 4, 5, 6, 12 | J01, J05 |
| 6, 7 | J03, J04 |
| 8, 9 | J06, J07 |
| 10 | J08 |
| 11 | J11 |
| 13 | J12 |
| 14 | J13, J14 |

The reader sees only the text between the lines, so this table is not part of the assignment.
