# J · Engineering lessons and common causes

**Owner: Bob.** These are mistakes already paid for. Read them before you build.

## 1 · Where the lessons are

| Record | What it holds |
|---|---|
| `docs/ENGINEERING-LESSONS.md` | Standing engineering lessons, especially on grants, RLS and verification |
| `docs/post-4.1/AUDIT-79-COMMON-CAUSES.md` | **The twelve common causes, C-1 to C-12**, behind every conflicting screen Audit 79 found. Fix the cause, not the screen |
| `docs/post-4.1/AUDIT-79-AR79-PLAN.md`, the «pre-settle checklist» | Every lesson from AR-A and AR-B, turned into steps that run before a batch is called ready |
| `docs/completion-4.0/retrospektif/*` | The 4.0 retrospective |

## 2 · The lessons most often repeated (short form; the records above govern)

1. **Run the same checks locally that CI runs: lint, typecheck, static and the tests.** That includes a "docs-only" change that carries any script (PR #41, 1 Dec).
2. **Read the PR's mergeable state before calling it ready.** A branch behind main is not ready (AR-B).
3. **"Callers" includes the workflows, `scripts/`, the journey walks under `audit/` and the proxy,** not just `src/` (AR-B).
4. **Freeze, then verify once.** A walk or a run on a moving head is wasted (AR-A).
5. **Red first.** A test that has never been seen failing proves nothing. Show the red, then the fix.
6. **"Flake" is not a cause.** A job is re-run at most once, and only when it died before any test ran (CI-W54322, the Docker port fault).
7. **An acceptance-cycle target never suppresses or reclassifies a finding** (owner, 1 Dec).
8. **A recurring fixture failure stays visible as a test-reliability issue,** never an accepted exception (owner, 1 Dec; T-F22-K06).
9. **Keep the three outcomes distinct:** «Belum lulus», «Belum dapat ditentukan» and «Tidak dapat dihitung» (Daisy).
10. **One system, not a collection of features** (`STANDING-PRINCIPLE-ONE-SYSTEM.md`): ask what else a change affects.
