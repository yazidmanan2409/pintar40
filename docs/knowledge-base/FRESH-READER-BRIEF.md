# Fresh-reader brief: setup from zero

**Status: PROPOSAL, for the coordinator to paste as the reader's first message.** Owner-approved terms (16 Dec): one new session, its own isolated cloud environment, synthetic data only, no credentials, pushes only to its own scratch branch. Start: at a break after S1 merges, from main once the corrected documentation has merged. Nothing else from the team's context is given to the reader, so the test stays honest. Where the result goes: [COLD-TAKEOVER](COLD-TAKEOVER.md) run record, filled by the observer, not by the reader.

## The text to give the reader

> You are new to this repository (`yazidmanan2409/pintar40`) and know nothing else about it. Use only what is in the repository. Follow `docs/knowledge-base/DEV-SETUP.md` exactly as written.
>
> Goal:
> 1. Bring the local stack up.
> 2. Run the required checks.
> 3. Trace one learner journey: a learner finishing a task and seeing the result, from the screen to the rule in the database and the test that covers it.
> 4. Find the evidence that each of these passed or failed, and say where it is.
> 5. Record, in your notes: the exact commit; the environment; the commands you ran; the results as observed; and every gap (a step that was missing, wrong or unclear in the guide).
>
> Rules: use synthetic data only; never ask for, enter or look for a credential; no staging or production interaction of any kind; do not touch any deployment file; use no shared branch: push only to your own new scratch branch, and only your notes; ask the team for no help (a question you would have asked is a finding: write it down). If a step cannot be done, say so and stop that step; do not work around it silently. Report results as you observed them, including failures and steps you could not run.

## For the coordinator (not given to the reader)

- Record the commit the reader starts from; it is the exact version.
- Do not answer the reader's questions about the product; a question is itself a finding, and the observer records it.
- Compare the reader's notes with the 7 Dec test drive (`docs/knowledge-base/gap2/TEST-DRIVE-2026-12-07.md` on `claude/kb-gap2-testdrive`) to see which earlier corrections held. Fixes go into DEV-SETUP through a documentation pull request, not by the reader.
- **Three outcomes, kept apart, recorded by the observer** (owner, 16 Dec): (1) *exercise completed* (the reader ran it to the end or to a recorded stop); (2) *setup qualification passed* (stack up, required checks run, evidence found, one learner journey traced); (3) *comprehensive takeover qualification passed* (the whole of [COLD-TAKEOVER](COLD-TAKEOVER.md)). One does not imply another. Gaps are fixed in the authoritative pages, not in the reader's notes.
