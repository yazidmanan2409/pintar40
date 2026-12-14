# Proposed unit: least privilege on the direct read of per-learner evidence (`presented_items` and `responses`)

**Status: PROPOSAL for the consolidated F/G/H plan. A plan, not a build: no implementation is authorised, nothing is built or merged, no unit is open.** Author: Second Eye, 14 Dec 2026. Base: main `407c5eed`. Direction: the owner's 14 Dec position (plan of record `1abad15d`): *the direct table access is addressed early in F/G/H; `presented_items` and `responses` form one authority review covering both heads of department and the platform administrator; administrative authority alone does not confer unrestricted access to individual students' answers; exceptional access is purpose-bound, authorised and audited, on the model `jawaban_untuk_pemeriksaan` already uses; legitimate educational and operational journeys, learners' access to their own evidence and the professional-learning arm are preserved.* Evidence base: `HOD-NARROW-READ-NOTE.md` (draft 3, with Sharon's four additions); every number there is a reading on `407c5eed`. Verification: `VERIFICATION-METHOD.md`.

## 1 · What the unit does, in one paragraph

Today a person who holds **both** `CAN_REVIEW_INTEGRITY` and `CAN_VIEW_LEARNER_RESULT` at the node of an academic sitting (in a school, the head of department; everywhere, the platform administrator, who meets every node) can select rows of `presented_items` and `responses` directly through the data API. The unit removes that third arm from both policies, so that on these two tables a person reads **their own sitting's rows** (arm 1) and, for professional-learning sittings, the platform administrator keeps the existing arm (arm 2). Anyone who needs an individual's answers for a reason beyond their own sitting uses the purpose-bound path that already exists, `jawaban_untuk_pemeriksaan` (a stated case, a stated reason, an audit record). Nothing else changes.

## 2 · Exact scope

### 2.1 Policies (two, one authority)

| Object | Change |
|---|---|
| `presented_items_select` (SELECT, `authenticated`) | restated with arms 1 and 2 only: **own sitting**, or **professional-learning release and `is_system_admin()`**. Arm 3 (academic sitting, both capabilities at the node) is removed. |
| `responses_select` (SELECT, `authenticated`) | the same restatement, in the same migration |

**Decision D1 (one authority, for Sharon).** Today the predicate is written out in each policy. Recommended: **one named helper**, `evidence_row_readable(p_session uuid) returns boolean` (security definer, search path pinned, registered, executable by `authenticated` because a policy evaluates it as the caller), called by both policies, so the rule exists once and a future change cannot reach one table and not the other. Alternative: two written copies and a test that asserts the two policy texts are equal apart from the table name. The helper adds one object to register and fingerprint; the copies add a test and keep a second expression.

### 2.2 Grants

**No change proposed.** `authenticated` keeps table-level `SELECT` on both tables; the policy decides which rows. Reason: `a1-layar.test.ts` (and, per the static pass, other tests) read these tables **as the learner** under the learner's claims; revoking the grant would remove arm 1 for them and for any client outside this repository that reads a learner's own rows, which has not been inventoried.

**Decision D2 (for the owner, deferred, not part of this unit).** A stronger step is to revoke `SELECT` from `authenticated` on both tables entirely, so that nobody reads them directly and every read goes through a function (the learner engine already does). It closes the data-API reach completely, including the learner's own direct reach, but it needs an inventory this proposal has not done: every test and any outside client that reads as the learner. The inventory's static pass flags 20 of 46 files as reading under a role switch (§3.3 of the method), of which the measurement showed 2 read as a non-owner; the other 18 are not yet classified between «reads as the learner» and «not a read». Recommended order: the policy change now; revisit the grant when that classification is done.

### 2.3 Functions

- **No existing function changes.** The 30 definer functions that name `presented_items` and the 21 that name `responses` read as their owner and do not depend on the policy; the invoker function and the two invoker views are not callable by a school role (`HOD-NARROW-READ-NOTE.md` §2, §2a). The role `analytics` has no login, does not bypass row security, and holds no privilege on `responses`, so it is not affected.
- **The exceptional path already exists and already covers the roles.** `jawaban_untuk_pemeriksaan(session, reason)` requires `CAN_REVIEW_INTEGRITY` at the sitting's node (a platform administrator meets every node), an **academic** sitting, an integrity observation still undecided (the case), a stated reason of 10 to 500 characters, and writes the audit record `integrity.answers_opened` with the reason and signal ids before returning position, question and final answer. It returns the content of **both** tables for the purpose, so it is the model and the path for them.
- **Decision D3 (for the owner).** Is there a purpose, beyond integrity review, for which the platform administrator or a head of department needs an individual's answers (support, a dispute, a data-subject request)? The repository shows none. If one is named, it gets its own purpose-bound function on the same model (case, reason, audit), designed then; none is built speculatively here.
- **Decision D4 (for the owner and Sharon).** `riwayat_hasil_sesi` and `daftar_pengerjaan` need only a role at the node and write no audit; they return no answers (`HOD-NARROW-READ-NOTE.md` §6a). They are outside this unit as proposed. If the principle is to be applied to them too, that is a second, separate unit.

### 2.4 Tests

- **Rewritten:** the two files that assert who may read (`bob43.test.ts`, BOB43-K01; `db/fable37.sql`, `f37_baca`): the head of department and the platform administrator now read **no rows** of either table on an academic sitting; every other role's expectation is unchanged.
- **New (one file, about 8 ids), red first:** (i) a head of department's direct select on an academic sitting returns nothing from both tables; (ii) the same for the platform administrator; (iii) the platform administrator still reads a professional-learning sitting's rows; (iv) a learner reads their own rows and no one else's; (v) `jawaban_untuk_pemeriksaan` still works for each role that holds the capability, with its case, reason and audit, and still refuses without them; (vi) the two policies agree (one authority: the helper's own test, or the text-equality test of D1); (vii) the registry and surface lists see the new object. **Plants:** restore arm 3 in either policy (red); drop the helper (red); weaken the helper to ignore the professional arm (red).
- **Counts:** one migration (pin 336 → 337, plus the helper in the registry if D1 is taken).

### 2.5 Staging

BEFORE and AFTER read-only comparison of: the two policy texts, the helper and its grants, the table grants (unchanged), `statement_timeout` of `authenticated` (unchanged), and **the data-API configuration of staging and production** (not read so far; `HOD-NARROW-READ-NOTE.md` §1a). If the API's request logs are available read-only, a check of whether any caller other than the application has selected these two tables as a head of department or a platform administrator is a cheap addition.

## 3 · Impact: every journey and reader, each with a reason

| Reader or journey | Affected? | Reason |
|---|---|---|
| **Learner**: takes, finishes and reviews their own sitting | No | arm 1 stays; the engine functions are definer |
| **Teacher**: class question evidence, reviewer notes, sitting lists, attempt requests | No | all through definer functions (`teacher_question_evidence`, `catatan_peninjau_kelas`, `daftar_pengerjaan`, `percobaan_antrean`, `minta_percobaan`); a teacher does not meet arm 3 (no `CAN_REVIEW_INTEGRITY`) |
| **Head of department**: reviews and reports a wrong key (E7b) | No | `kunci_soal_lingkup`, `kunci_soal_ringkas` are definer and return per-question counts, no sitting |
| **Head of department**: integrity review queue | No | `integrity_signals_*`, `record_integrity_review` and `jawaban_untuk_pemeriksaan` are definer; `integrity_signals_select` is out of scope |
| **Head of department**: any *direct* read of the two tables | **Yes, removed** | the purpose of the unit; no screen or `src/` code does it (none reads either table) |
| **School administrator**: attempt decisions, integrity review | No | does not meet arm 3 today (no `CAN_VIEW_LEARNER_RESULT`); uses definer functions |
| **Dean** | No | holds neither capability |
| **Platform administrator**: academic sittings, direct read | **Yes, removed** | meets every node today; exceptional access becomes `jawaban_untuk_pemeriksaan` (purpose, case, audit) |
| **Platform administrator**: professional-learning sittings | No | arm 2 is preserved by direction |
| **Professional-learning roles** (facilitator, head, dean there) | No | their reads of these two tables are not through arm 3; `assessment_sessions_select` carries their audience list and is out of scope |
| **Definer readers** (30 of the 31 functions that name `presented_items`, 21 of the 22 that name `responses`; some name both) and their **database callers** (22 for `presented_items`; not counted for `responses`) | No | run as owner; do not evaluate the policy |
| **`analytics` role**, `service_role` (views `official_responses`, `academic_responses`, `service_*`) | No | `analytics` has no privilege on `responses`; `service_role` bypasses row security |
| **Tests** | 2 files rewritten (§2.4); the other 46 files named in the inventory do not evaluate either policy for a non-owner (measured; four files' application-only ids not run) | `HOD-NARROW-READ-NOTE.md` §7 |
| **A client outside this repository** that selects these tables through the data API as a head of department or platform administrator | **Would lose the rows; none known** | to be checked in the staging read of §2.5 |
| **Reports, certificates, exports, emails, printed pages** | No | none reads either table directly (searched `src/`) |

## 4 · Verification approach (detail in `VERIFICATION-METHOD.md`)

1. **Static dependency classification first** (done for the table: 48 files; the lexical pass flags 20 of 46 test files as possibly reading under a role switch, including both measured; the pass is calibrated against the measurement). The unit's own classification is regenerated on the candidate tree and compared.
2. **Targeted runtime checks** for what the static pass cannot settle: the new test file, the two rewritten files, and the 18 flagged-but-unmeasured files, each in a fresh database clone; the red-first evidence of §2.4 and each plant seen.
3. **One comprehensive regression** on the implementation candidate: the full preflight, once, on the final tree.
4. **Carry-over:** the E7b suite, the learner-engine suites and all word, screen and walk evidence carry from `407c5eed` to the candidate **only** under the proof rule of the method (the change set touches none of their dependencies); otherwise they run in step 3.
5. **Sharon** reviews before the build (the helper and the two policy texts, D1 to D4) and after (the staging AFTER).

## 5 · Out of scope, as directed

`assessment_sessions_select` (own sitting; professional audience; academic with `CAN_REVIEW_INTEGRITY` **or** `CAN_ASSIGN_LEARNING`; read by screens) and `integrity_signals_select` (`boleh_atas_sesi(session, 'CAN_REVIEW_INTEGRITY')`), unless the owner says otherwise. Also out: `lesson_progress` (tested beside these tables in `bob43.test.ts` but not part of the capability pair's policies), any change to which role holds which capability, anything on a screen, and the grant revocation of D2.

## 6 · Size and placement

One migration (two policies, optionally one helper), about two rewritten test files and one new file of about 8 ids. **No screen, no words, no Daisy or Z-UX walk** (no page changes; the only reader that could notice is a client outside the repository). One full preflight; Sharon's pre-build review and staging BEFORE/AFTER. **Independent of W1 and of F1–F4:** it touches none of their files or functions, so it can open as soon as the owner approves the plan; the owner's direction is «early in F/G/H», and the order within the programme is the Chief Architect's.

## 7 · Decisions the plan needs

D1 helper or two copies (Sharon). D2 grant revocation later or never (owner). D3 whether any purpose beyond integrity review needs individual answers (owner). D4 whether the role-only functions that return no answers are to be purpose-bound in a later unit (owner and Sharon). And the staging read of the API configuration (§2.5), which is a fact to establish, not a decision.
