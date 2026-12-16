# Operating and recovering PINTAR

**Owners: Bob and Sharon.** An index for someone who has to run PINTAR or bring it back after a failure. It says what is **demonstrated**, what is **built but switched off**, and what is **not yet established**, because a documented procedure is not a proven one. The records named govern; read the production-readiness register for the current state of each item. **Nothing here authorises a production change; every one needs the owner's separate authorisation.** Credentials and secrets are never in this repository: the owner enters them in the platforms' secret stores. Sources: `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md`, `docs/recovery/`, [G · Release](G-release.md), [JOBS-AND-SERVICES](JOBS-AND-SERVICES.md). Read 1 Dec to 14 Dec 2026; re-read before relying on a row. TO VERIFY: Sharon and Bob, before this page is declared current.

## 1 · The environments and who may touch them

| Environment | What it holds | Who may change it |
|---|---|---|
| Local | A disposable stack on your machine (`scripts/dev/siap.sh`; [DEV-SETUP](DEV-SETUP.md)) | You |
| `main` | The repository's authoritative code | A merge, only under ACTIVE-GOVERNANCE §2 ([G](G-release.md)) |
| Staging (`pintar-staging`) | Synthetic data only | The staging workflow, when a migration merges; reads within an authorised step |
| Production (`pintar-prod`) | Not yet promoted; no real results held (last stated 7 Dec; TO VERIFY: Bob) | **The owner, separately, every time** |

**How to obtain authorised access:** not documented in the repository. The owner grants access and enters every credential personally; no one else asks for or stores one. **Gap:** a successor needs a written procedure, kept in the restricted location, for who may request what, from whom (proposal O-1, [PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md)).

## 2 · Deploying and maintaining

- **Deployment:** the sequence is in `.claude/skills/pintar-release-governance/SKILL.md` and [G · Release](G-release.md) §2. Production deploys start only from a change to the owner's request files or a manual run, never from an ordinary pull request.
- **Maintenance is a product feature** (migration `20261120100000`, D-094 and D-100). A **planned window** is scheduled by a school's administrator for their own school, or by the platform administrator for chosen schools or the whole platform: from 15 minutes before, no new affected sitting starts; from the start, affected people's requests are refused by the database except a sitting already running, which can finish and be handed in; the person who controls a window can always end it. An **emergency stop** is the platform administrator's alone, confirmed by a typed phrase and a reason; it stops affected activity at once, finalising and discarding nothing, and can cover one class. Every schedule, start, end and stop is an audit row. **What is not written down is the operating procedure:** when to use which, who decides, and how long a notice is. That is proposal O-2 ([PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md)).
- **Scheduled jobs:** [JOBS-AND-SERVICES](JOBS-AND-SERVICES.md). Database jobs are declared once and installed by one installer; after a restore they must be reinstalled.

## 3 · Monitoring, backup and restoration

**The state of each safeguard is kept in one place, the readiness register** (`docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md`), and is not restated here, so that this page cannot drift from it. Read its rows for monitoring (the production watch), the off-site backup, the restore drill, the recovery-key check, the restore of the database and of stored files and settings, point-in-time recovery, and retention and deletion (R-2). Each row says whether it is built, switched on, demonstrated or open.

- **Scheduled jobs and what they do:** [JOBS-AND-SERVICES](JOBS-AND-SERVICES.md).
- **Procedures:** `docs/recovery/RUNBOOK-NATIVE-RESTORE.md` (the primary restore path); `scripts/recovery/` (the secondary path and the drills); `docs/recovery/OFFSITE-BACKUP-DESIGN.md` and `docs/recovery/W9.12-RESTORE-POSTURE.md` (design and the posture after a restore); `docs/recovery/EVIDENCE-INDEX-150.md` (what the recovery work has and has not proved).
- **Who executes each step of the native restore** (from `docs/recovery/RUNBOOK-NATIVE-RESTORE.md`, which governs; **production is reconstructed only on the owner's word**):

  | Step | Executed by |
  |---|---|
  | 1 Restore the database to a new project, then put back the scheduled jobs | the owner |
  | 2 New credentials for the new project | the owner |
  | 3 Repoint the workflows, once, in one reviewed commit | the coordinator (engineering lead), on the owner's decision |
  | 4 Re-apply Auth and email settings and read them back | the coordinator |
  | 5 Put back the files from the independent bundle | a custodian and the coordinator, with the owner's storage key |
  | 6 Keep or recover the two durable secrets | the coordinator (a custodian for a recovery) |
  | 7 Redeploy the application against the new project | the coordinator |
  | 8 Verify from outside and through the application | the coordinator; staff sign-in and Storage checks by the owner in production |
  | 9 Reopen, and record | the owner |

  Which of these have been rehearsed, and which await approval, is read from the readiness register (it is not restated here). **Latest demonstrated evidence** is named in the register's evidence column, not repeated here: the database restore is row PR-7 (`docs/recovery/JOURNEY-LOG.md` G2 and `docs/recovery/W9.12-RESTORE-POSTURE.md`); stored files, Auth and email settings and secrets are row PR-8; the monthly drill is row PR-6; who executes each step without depending on one person is row PR-18. A step is **demonstrated** only where the register says so; otherwise it is documented and awaits rehearsal. TO VERIFY: Sharon (confidentiality of this pointer). Rows of this table that depend on an unadopted procedure are **awaiting approval or rehearsal**.
- **A documented procedure is not a proven one.** Before relying on any of them, read the register's state for it and the evidence it cites.
- **Detail that would help an attacker** (what is and is not watched, and the recovery verdict) is held in the restricted knowledge base (KB-A) once it exists, not on this page.

## 4 · Incidents

- **A written incident-response procedure does not exist** in the knowledge base. It is drafted as proposal O-4 ([PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md)). **Security findings are reported privately and never on the public repository.**
- **Operating without one person** (readiness register PR-18): the register asks that who executes each runbook step is documented, so that no step depends on one person or one session. Open.

## 5 · Troubleshooting

[F · Development](F-dev-verification.md) §3 lists the known infrastructure faults and their handling (for example CI-W54322, the Docker port already in use: one re-run, only if the job died before any test ran). [HANDOVER](HANDOVER.md) §5 lists the traps.
