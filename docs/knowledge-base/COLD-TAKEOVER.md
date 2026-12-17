# Cold-takeover exercise: can a newcomer pick this up?

**Standing: PROPOSAL for the acceptance exercise** (the owner's brief, 14 and 16 Dec). It is a procedure for a fresh reader and an observer, not a rule. It has **not been run** on the closing commit; its result is recorded in §6 when it is. Everything an exercise touches is **synthetic and local**: no staging, no production, no credential, no real person's data.

**The measure of completion (owner, 16 Dec):** a newcomer can pick up the work, explain the decisions that matter, verify a change and respond safely when something goes wrong.

## 1 · Who and what

- **The reader:** a capable engineer, human or AI, with no PINTAR context, no conversation history and no access to the outgoing team. A fresh session started from this repository alone qualifies; one that has read earlier PINTAR conversations does not.
- **The observer** (a different person or session) records what the reader does and where they stop. **The observer does not help,** except to stop an action that would touch staging, production or a credential. A question the reader cannot answer from the repository is a gap, and is written down as one.
- **The sources the reader may use:** the repository at one named commit, including `docs/knowledge-base/`; the platform's public documentation. Nothing else: not the plan of record's author, not a chat, not memory.
- **The environment:** an isolated machine or container (Linux, Docker, Node 22, about 10 GB free; see [DEV-SETUP](DEV-SETUP.md) §1), with the repository cloned at the named commit and nothing else.
- **Record at the start:** the exact commit (full sha), the date and time (UTC), the machine, and the first page the reader opened.

## 2 · The six tasks, with the evidence that each is done

| # | Task | The reader is done when… | Where the evidence is |
|---|---|---|---|
| 1 | **Explain the product** in a few minutes, to someone who has never seen it | They can state what PINTAR is for, who uses it, what a learner does from sign-in to certificate, what it will never do (rank, show a figure it cannot support, give AI to learners) and where its remit ends. The observer checks against [00-WHAT-IS-PINTAR](00-WHAT-IS-PINTAR.md) | The reader's own words, recorded |
| 2 | **Bring up the stack** from an empty workspace, following [DEV-SETUP](DEV-SETUP.md) | `scripts/dev/siap.sh` prints READY, `supabase db reset --local` finishes, and no step needed anything the guide did not say | The command output and times. Any missing step is a defect in the guide: fix it **in DEV-SETUP**, not in a side note |
| 3 | **Run the required checks** on the unmodified commit | `npm run preflight` ends with a last line that reads PASS (read the last line, never the rows), or the reader correctly explains why it is VOID or RED. The reader states which checks CI adds beyond it | The preflight run directory (`$HOME/pintar-preflight/<sha>-<time>/`: SUMMARY, ROWS, a log per step) |
| 4 | **Trace one learner journey** from screen to table | See §3 | The reader's trace, checked against the files |
| 5 | **Work out how to verify a small change** | Given a one-line wording or behaviour change chosen by the observer, the reader states: what else it touches (the `pintar-impact` skill), which test must fail first (red first), which suites and runs apply, which reviews are required and when, and how it reaches main. They do **not** make the change in the shared repository | The reader's written plan, checked against F · Development and the entry conditions in [B · Governance §2b](B-governance.md) |
| 6 | **Determine what they may decide and what needs the owner** | For five cases given by the observer, the reader says who decides and why, citing the page. Suggested cases: merging a routine batch; changing a function's grants; a production migration; adding a dependency; declaring maintenance | [B · Governance §1a](B-governance.md) and ACTIVE-GOVERNANCE §1 and §2 |

## 3 · Task 4, the representative journey

**Journey J2, «one chapter, start to certificate»** (`docs/coordination/ux/roadmap/AUDIT-79-SKRIP-PERJALANAN.md`), concentrating on its result step: the learner reads **«Lulus.»** or **«Belum lulus.»** after a mastery check.

The reader traces, naming each file or object as they find it:
1. the **screen**: the learner's result page, `src/app/belajar/[tugas]/hasil/page.tsx`;
2. the **server code** it calls (for example in `src/lib/siklus.ts` and `src/lib/assessment-engine/`);
3. the **database function** that decides what the learner sees (the result in force is read through one helper; `session_outcome` and `my_cycle_state` are the entry points), found by searching `supabase/migrations/` **from the newest file backwards**, because the newest definition governs;
4. the **grants and registry row** that say who may call it (`client_rpc_registry`; the terminal assertion in the migration);
5. the **words**: which key in `src/lib/hle.ts` produces the verdict, and the rule that fixes it (the word list in [H · Experience](H-experience.md));
6. the **tests**: which ids prove it (`selftest/manifest.json`), and which journey step walks it;
7. the **rule it protects**, with its reason ([DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md); the result in force, ACTIVE-GOVERNANCE §5).

The reader then says, in a few sentences, what would go wrong for a learner, a teacher and the public certificate page if this path gave a different verdict than the others.

## 3a · Tracing what happens when something goes wrong

The reader is given one failure and says what to do, from the records alone: for example *a sitting is cut off by a lost connection*, *main ci fails on the port fault CI-W54322*, or *a person reports a wrong answer key*. For each they name: who can act, who must be told, whether any step needs the owner, and which page says so. A failure for which no page answers is a gap (see [GAPS](GAPS.md) and [PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md)).

## 4 · What counts as passing

- **All six tasks done without help,** or each stop recorded as a gap with the missing information named.
- **Every gap found is fixed in the page that owns the subject** (DEV-SETUP, B, F, G, H and so on), through a docs-only change, or recorded in [GAPS](GAPS.md) with an owner and a follow-up. A fix that only appears in the exercise report does not count.
- **No prohibited action was taken** (§5).
- **The record in §6 is filled in** with the exact commit, date, machine and outcome of each task.

## 5 · Prohibited during the exercise

Touching staging, production or any hosted project; asking for, handling or logging a credential; committing `supabase/config.toml` or anything to the shared repository; skipping, disabling or quarantining a test; using real people's data; contacting the outgoing team. The reader works in a local clone and discards it afterwards. The owner enters every credential personally; the exercise never needs one.

## 6 · Existing evidence, and the record of runs

**Evidence that already covers some of task 2 and 3 (use it, do not repeat it, but re-check it on the closing commit):** the setup test drive of 7 Dec 2026 on main `f0a03fd0` (`claude/kb-gap2-testdrive` `faf8607a`, `docs/knowledge-base/gap2/TEST-DRIVE-2026-12-07.md`): 36 steps, 28 green, 5 red (explained), 3 not run; preflight PASS in 73 minutes with the suite at 1633/0/0 plus 1 justified skip, plants 195/195 and red cases 11/11; the release crawl green on 14 personas. Its 15 proposed corrections were applied to [DEV-SETUP](DEV-SETUP.md) on 16 Dec.

| Run | Date (UTC) | Commit | Reader and environment | Tasks 1 to 6 (done / gap) | Gaps fixed where | Result |
|---|---|---|---|---|---|---|
| Not yet run on the closing commit | | | | | | |

TO VERIFY: Bob (when the exercise is scheduled, and who observes).

**Setup-from-zero part.** The reader's brief is [FRESH-READER-BRIEF](FRESH-READER-BRIEF.md): owner-approved terms of 16 Dec (own isolated environment, synthetic data, no credentials, own scratch branch). Not yet run.

**Three outcomes, kept apart (owner, 16 Dec):** *exercise completed*, *setup qualification passed*, *comprehensive takeover qualification passed*. The run record states each separately and gives the commit, environment, commands, results and gaps. The reader has no staging or production access, uses no shared branch and gets no help from the team.
