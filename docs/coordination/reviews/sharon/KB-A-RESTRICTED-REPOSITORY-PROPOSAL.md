# KB-A: the restricted repository, a proposal to the owner (Sharon, 2026-12-01 ~12:00Z)

**Nothing is created until the owner approves.** This proposal holds no restricted content.

## 1. Structure (one private repository, for example `pintar-restricted`, under the owner's account)
- **`README.md`:** what belongs here, what never belongs here (§2), and who maintains it.
- **`INDEX.md`:** one line per record: ID, title, status, owner, file. The IDs are the public ones (L-78, P-API-1, PRQ-4, …), so the same ID joins both sides.
- **`findings/<ID>.md`:** a security finding's detail. Each holds:
  - the mechanism;
  - the reproduction;
  - the evidence;
  - the fix commit and how it was verified.
- **`operations/`:** configuration facts that would help an attacker, though they aren't secrets. For example, PRQ-4's four items.
- **`assessments/`:** owner-restricted assessments, such as the IP-protection assessment of 26 Nov.
- **`reviews/`:** the parts of my review records that carry finding detail.

## 2. Confidentiality boundaries and access
- **One authoritative place for each thing, with no duplication:**
  - **the public repository** holds the finding's class, its **status**, its gate and its fix commit. Status lives there, because the gates read it;
  - **the restricted repository** holds the **detail** only.
  - Each public row that has restricted detail ends with «Detail: restricted, `<ID>`, maintained by Sharon».
- **Never in either repository:**
  - credentials, passwords, keys, tokens or other operational secrets. Those stay in the platform secret stores and the owner's own keeping;
  - production row content and learner data;
  - any personal data that is not strictly needed. The aim is none.
- **Access:**
  - **the owner:** sole administrator;
  - **Sharon:** maintainer, who writes and reviews every change;
  - **Bob:** read.
  - **Builders:** read only when the owner grants it for a named task, and revoked after.
  - No outside collaborators.
  - The Claude GitHub App is enabled for this repository only in the sessions that need it.
- **The rules on use:**
  - changes come by pull request, reviewed by Sharon;
  - the same pre-commit sensitive-scan runs there;
  - nothing read there is pasted into the public repository, a public pull request or a public comment.
  - **A limit, stated:** on GitHub Free a private repository has no protected branches or environments, so review is by practice rather than enforced. The owner may decide that is acceptable.

## 3. Backup and continuity
- **The owner holds a local clone.** The repository is also added, as a `git bundle`, to the existing offsite encrypted backup, on the backup's own schedule.
  - That is a workflow change, so it is the owner's to authorise. It writes no secret into the bundle, because none is in the repository.
- **Continuity:** if the maintainer changes, the owner grants the incoming engineer read or maintain access. The README and INDEX are enough to take over. No knowledge lives only in a session.
- **Retention (KB-C):** records are kept until R-2 decides. Nothing is deleted except by a recorded decision of the owner. Fixed findings are kept, because they are evidence.

## 4. How an authorised engineer finds a restricted record
- The public `docs/knowledge-base/E-security.md` has a «Restricted records» section that names the repository and its owner, and explains the ID convention.
- Every public row with restricted detail carries its ID and the «Detail: restricted» marker.
- An engineer with access opens `INDEX.md` and follows the ID. One without access sees that the record exists, its owner and its status, and nothing more.

## 5. Moving in, once approved
- **First:** P-API-1, PRQ-4, the L-78 measurement detail, P-142-1's route list, my `AUDIT79-L78.md` and `AUDIT79-L112.md`, and the IP-protection assessment.
- **Then:** the public tips are reduced by new commits, never by rewriting history.
- **Past exposure in public history is not fixed by this.** It is reported to the owner separately (KB-E).
