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
