# DRAFT: standing emergency recovery authorisation

> **DRAFT for the owner's review. It is not an authorisation and gives no one authority.** It becomes one only when the owner approves and signs a final version, kept in restricted storage (KB-A), never in this repository. Policy 7 was approved in principle by the owner on 16 Dec (ACTIVE-GOVERNANCE §7, «Operational policies»). Sharon reviews this draft for security before it goes to the owner. Drafted by Pete. **Who holds what, and where it is kept, is deliberately not on this page: it is restricted.**

## 1 · Purpose

To let a small, accountable group rebuild PINTAR **in a separate environment** if the owner cannot be reached during a serious loss, without waiting. It does not let anyone change production.

## 2 · Triggers (all must hold)

1. A serious loss or corruption of the production database, its files or its hosting, **confirmed** by the security reviewer or the engineering lead (not a suspicion alone).
2. The owner cannot be reached by every contact route recorded privately, for a period the owner sets in the signed version (the draft proposes the owner chooses it; the number is not set here).
3. A recorded attempt to reach the owner and, where one is named, the stand-in, with the time of each attempt.

## 3 · What is permitted

- **Restore into a new, separate environment and verify it** (the procedure in `docs/recovery/RUNBOOK-NATIVE-RESTORE.md`, steps that build the new environment and check it).
- Read-only inspection of audit rows and logs needed to confirm the trigger.
- Inform the owner, schools' administrators and counsel as the incident procedure (O-4) already requires.

## 4 · What is never permitted under this authorisation

- **No production overwrite, no traffic redirection, no promotion, no cutover.** Each needs the owner's explicit authorisation at that time.
- No access to confidential answer evidence (separate authorisation).
- No new credential entered by anyone but the owner; no use of a credential the actor does not already hold by the owner's own arrangement.
- No spending, no new service, no change to workflows, `CLAUDE.md` or `.claude`.
- No deletion of the damaged environment: it is kept as evidence until the owner decides.

## 5 · Custody

- Two custodians act together; never one alone.
- The material the custodians use is held in restricted storage; this page names neither holders nor places.
- A successor custodian is added or removed only by the owner, in writing, kept in restricted storage.
- No AI session is a custodian, and no step depends on one (KB-A condition).

## 6 · Accountability

- **Every use is reported to the owner at first contact**, with: time, trigger evidence, who acted, what was done, what was not done.
- A written record of each step is kept as it is taken.
- The restored environment is verified (application function, educational evidence, access boundaries) and **left unconnected to users** until the owner decides.

## 7 · Revocation and review

- The owner may revoke it at any moment, by any route, and the revocation takes effect at once.
- It lapses on the date the owner sets in the signed version, and is reviewed at least quarterly and after every use.
- It is withdrawn automatically if a custodian role or the stand-in changes, until the owner confirms it.

## 8 · Before it can be relied on

- The timed restore rehearsal (policy 8) has been done, so the recovery time and recoverable data point are known.
- Sharon has reviewed it for security; counsel has been asked whether notification duties begin at a restore.
- The owner has signed the final version and recorded it in restricted storage.

**Open points for the owner:** the period of unreachability (§2.2); the review interval; whether a stand-in may be a second party to the custodians' decision or only a contact (recommendation: only a contact).
