# PR #49 (routine KB consolidation): confidentiality review at 65aee4cdb0a56cf7933c89656ef58e67b2a6719b (2026-12-01 ~21:15Z)

**Verdict: PASS.** Required before merge: ci green on 65aee4cd, read from the API.

- **Scope:** `git diff origin/main...65aee4cd` covers six Markdown files (+77/−17): ARCHITECTURE-OVERVIEW, JOBS-AND-SERVICES, INVENTORY, ACTIVE-GOVERNANCE §5/§6, the plan of record's 1–2 Dec entries, and HANDOVER. There is no code. The API confirms the head is 65aee4cd on claude/kb-next4.
- **My scan of the added lines:** no email, key, JWT, project ref, webmail or URL.
- **Bob's question, C-R5-1 in the plan of record and HANDOVER: it may stay as written, with no trim to a pointer.**
  - It is a **learner-facing correctness and integrity inconsistency** (one learner told two different things about their own sitting). It is **not an attack path.** Nobody can use it to read or change anything they couldn't before, and nothing is disclosed to a third party.
  - The detail published names the screens and the helper, not a way to exploit anything.
  - What the restricted repository is for is detail that helps an attacker: mechanisms, secret locations, protection gaps. This is not that.
  - Production (111) does not have the mechanism, and staging holds synthetic data.
- **The other files:** accuracy fixes, governance principles and status only. No open-finding mechanism and no secret location.
