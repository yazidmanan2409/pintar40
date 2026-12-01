# Knowledge base step 1a: confidentiality review of `claude/kb-to-main` at 1c4c2f001aa4614cd6b9328fd0c4bebde4aec9f8 (2026-12-01 ~11:50Z)

**Verdict: FAIL, narrowly. Five passages need redacting, by a new commit on the branch (never by rewriting history). Everything else PASSES. A PASS follows on a head that makes these edits and nothing else.**

## Method
- **The scope:** off main 9f85c1cf, 197 added files plus `CLAUDE.md` (one line changed).
- **What I ran myself:** scans across all added files for:
  - credential patterns: only dummies (`sk-ant-REHEARSALKEY…`, `sk-ant-latihan`);
  - IPs: one GitHub-runner /24 in a sign-in record;
  - hosts: public vendor pages and 127.0.0.1;
  - emails: `example.invalid` fixtures and `noreply@pintarselalu.com`;
  - phone numbers: none.
- **What I read myself:**
  - the production counts result;
  - a judges' sheet: blank;
  - the flags file: empty;
  - the staging evidence: counts and digests;
  - the rehearsal scripts: no hosts or credentials;
  - the `CLAUDE.md` diff;
  - every passage named below.
- **A read-only sub-agent** swept all files for security-weakness wording and personal data, and read the judges' PDF. I verified each of its flags in the text before using it.

## Required redactions
**R1 and R2 are open items. R3 to R5 are fixed findings whose mechanism detail ACTIVE-GOVERNANCE.md:56 keeps off the public repository («Security findings stay off the public repository»).**

1. **R1. `docs/post-4.1/AUDIT-79-LEDGER.md` lines 876–879 (P-API-1, OPEN, Medium).**
   - Reduce to: «P-API-1: review the tool and connector scope of team AI sessions (post-4.1; Sharon). Detail held in a restricted location.»
   - Remove what the sessions carry and what untrusted text they read.
2. **R2. `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` lines 135–143 (PRQ-4) and `docs/completion-4.1/TEAM-INSTRUCTIONS.md` lines 699–708 (OPEN).**
   - Reduce each to: «The production environment's protection is not yet complete: four configuration items, the owner's, verified at release readiness. The list is held in a restricted location.»
   - Remove where the secrets sit, the branch restriction, and the identity the automation acts under.
3. **R3. `docs/post-4.1/AUDIT-79-LEDGER.md` lines 321–335 (the L-78 result block).**
   - Replace with one line: «L-78 confirmed on a local stack with synthetic accounts; fixed by CI-2 (0c155a5c; staging 311). Measurement detail held in a restricted location.»
   - Remove the endpoint call, the status and timing table, the card-email pattern and the masking explanation.
4. **R4. The L-78 mechanism sentence:**
   - `AUDIT-79-LEDGER.md` line 267: the bold sentence on what Auth answers first;
   - `PRODUCTION-READINESS-REGISTER.md` line 55 (PR-22): the sentence naming the public key, email or card number, and the password timing.
   - Reduce each to «a locked account's state was detectable from outside Auth».
5. **R5. `docs/post-4.1/AUDIT-79-LEDGER.md` line 869 (P-142-1).**
   - Drop the list of the nine route names.
   - Add the status the row lacks: «fixed in AR-B (an origin check in `src/proxy.ts`), on main at 40eb7cce».

## PASS: the items Bob asked about
1. **The production project ref** (7 files): already in 14 docs on main, so no new exposure. A ref is not a credential.
2. **Provider model IDs:** public subject matter, already on main.
3. **`stage2-production-counts-RESULT-2026-11-17.md`:** aggregate counts only, with no row content. It shows production essentially empty, which is low sensitivity.
4. **The staging BEFORE/AFTER and step0 `.txt`:** counts, digests and versions, on synthetic staging data.
5. **The rehearsal `.sh` and `.sql`:** no host, connection string or credential.
6. **The judges' PDF and booklet:**
   - judges appear only as J1–J3, and J3 is named to the owner privately;
   - the owner's first name appears, which matches the public GitHub login;
   - the schools are fictional, and the learner names are synthetic fixtures.
7. **Other passages, not required:**
   - L-112 / PR-23: fixed in AR-B, and it needs physical access;
   - L-155: fixed;
   - L-164: an accepted trade-off, already ruled;
   - `CI-2-FOR-OWNER.md:4`: one line on a fixed issue;
   - `AUTH-SUSPENDED-SIGNIN-CORRECTION.md:177`: a design statement;
   - `E-PAID-RUN-REQUEST.md:228–231`: an environment fact.

**`CLAUDE.md`:** PASS. It is the owner's merge.

## Not confidentiality, for Bob: an accuracy note
- PR-23 (`PRODUCTION-READINESS-REGISTER.md:56`) and `ACTIVE-GOVERNANCE.md:124` still show L-112 open. AR-B built and closed it on staging.
- The rows should say so, with the production gate kept.

## Stated plainly
- **This is limitation, not recall.** All of this has been public on `claude/bob-41-master-plan`, and its history is kept, not rewritten. Redaction keeps it out of the maintained record on main. Nothing more.
- **My own branch has the same fault.** It carries `AUDIT79-L78.md` and `AUDIT79-L112.md`, which hold finding detail on a public branch, against the same rule. I'll name the records to keep off main in step 1b. Only a restricted store, the gap (a) the owner is deciding, makes «held in a restricted location» true.
- *Could reasonably have been anticipated:* yes, by me. I wrote finding detail into a public branch when the rule says it stays off.

## PASS on 434da7a2c566d3d3dc2bf44c27c457cb6739c3bf (2026-12-01 ~11:55Z)
- **The commit:** one commit on top of 1c4c2f00, touching three files (the PRR, TEAM-INSTRUCTIONS and the ledger). It contains nothing else, and no history was rewritten.
- **R1 to R5 are applied as required.** I checked:
  - **the P-142-1 row in full:** no route names remain, and it gains «fixed in AR-B, on main at 40eb7cce»;
  - **TEAM-INSTRUCTIONS:** its fifth item went with the other four;
  - **the PR-22 row:** it keeps its gate and status.
- **A re-scan of the added files** finds no endpoint call, timing, card-email pattern, route list, secret location or connector list.
- **R3's kept sentence** (L-75 stayed unbuilt, ruling 96; I withdrew it after CI-2): **accepted.** It records a decision, not a mechanism.
- **Rewriting the L-78 ledger row whole: accepted.** The class, severity, gate and fix remain.
- **The residue, `docs/post-4.1/ci-1/CI-2-FOR-OWNER.md:4–5`: PASS as fixed and already on main.**
  - It states the mechanism in past tense, at class level, with no timings or procedure.
  - Main already carries the same in `docs/post-4.1/ci-2/RED-dfab09b6.txt`, `AUTH-SUSPENDED-SIGNIN-CREDENTIAL-PATHS.md` and the fixed code. Also staying, as design text: `AUTH-SUSPENDED-SIGNIN-CORRECTION.md:177`, `STAGING-CHECKPOINT-BEFORE-A2A.md:77` and `THE-PLAN-ADDENDUM-1.md:132`.
- **The same edits on bob-41 (42950feb)** are noted, so a later carry-over can't reintroduce the detail. I didn't diff bob-41 myself.
- **Next:** I'll review the carry-over commit when it arrives, as its own diff.

## The carry-over commit 2e7f96f15a2a82eb2ce3bb291373fa6c13104611: PASS (2026-12-01 ~12:00Z)
- **The commit:** one commit on 434da7a2, touching three files: ACTIVE-GOVERNANCE, the PRR and AUDIT-79-PLAN-OF-RECORD.
  - Each file's sha256 equals the same file at the current bob-41 tip (`edf8b249…`, `7df38d53…`, `34a5e090…`, recomputed by me).
  - So the R1–R5 redactions on bob-41 carry over with them.
- **What it adds:**
  - governance text (KB-A to KB-F, the R-2 scope line);
  - PR-23's corrected status, as my accuracy note asked;
  - the plan-of-record entries.
- **No mechanism, endpoint, secret location or open-finding detail.**
  - Gaps (a) and (c) are named at class level only: no restricted store yet, no safeguarding policy. These are governance facts, acceptable.
  - C-R3-G3 is named as a condition on unmerged AR-C work: a fairness and integrity issue in the player, not an attack path. Acceptable.
- **PR #41** (head `2e7f96f1`, 198 files) has ci in progress (read from the API ~12:00Z).
  - **required: ci green on 2e7f96f1 (API), then the owner's merge. Not merged on my verdict alone.**

## PR #41 head moved to 1f8f004bf0663e3715791a6908e8b69f3bbe4d84 (the lint fix): the PASS carries (2026-12-01 ~12:10Z)
- **ci on 2e7f96f1 was RED, read from the API.** Lint failed with 2 errors (`no-require-imports`) in the two judges'-booklet print helpers.
- **The fix:** `git diff 2e7f96f1 1f8f004b` changes two files, adding one comment line to each (a file-level eslint-disable naming them as historical records). Code is unchanged, and no confidentiality content changes. **The PASS carries to 1f8f004b.**
- **required: ci green on 1f8f004b, read from the API, then the owner's merge.**
