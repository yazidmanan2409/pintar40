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

## 3 · Monitoring

- **Built, switched off:** `production-watch.yml` (hourly, read-only, from outside). **Running:** `environment-facts.yml` (daily, reads what each environment runs) and `actions-spend.yml`.
- **How an alert would reach a person (designed, switched off):** `production-watch.yml` checks, from outside and read-only, that the production sign-in page answers and is PINTAR's, that the platform's Auth health answers, that the TLS certificate has at least 14 days left, and that the latest completed backup is no older than 26 hours. On a failure it opens (or comments on) **one GitHub issue**, which GitHub sends to the repository's watchers; when everything is green it closes it. It assumes no paid alerting service and no named person.
- **Absent by design at last reading:** no error-monitoring service, so a fault inside the application that does not break those four checks is not detected. **Not established:** who watches the repository, how often, and out of hours (the owner's decision, `production-watch.yml` header). No response-time promise is made without a process behind it (ACTIVE-GOVERNANCE §5). See proposal O-3.

## 4 · Backup and restoration

| Capability | State | Evidence | Register item |
|---|---|---|---|
| Nightly independent encrypted backup to the owner's own bucket | **Built, switched off.** Scheduled runs skip until the owner switches it on; its fail-closed behaviour on a missing secret is tested **at switch-on** | runs 41–43, 15–18 Nov, all skipped | PR-5 |
| Monthly restore drill | **Built, switched off** | its one scheduled run (2 Nov) was skipped | PR-6 |
| Quarterly recovery-key possession check | **Built, switched off** | no scheduled run recorded (1 Dec) | PR-27 |
| Restore of the database | **Partly demonstrated.** A native restore of staging was rehearsed (8 min 03 s); a logical restore plus the posture step gave 24/24 PASS (6 Nov, run 42174482669). To repeat once on the release candidate's data shape, timed | `JOURNEY-LOG.md` G2; `docs/recovery/W9.12-RESTORE-POSTURE.md` | PR-7 |
| Restore of stored files, Auth and SMTP settings, secrets outside the database | **Not demonstrated.** Procedures written; to rehearse once | W9.9 «implemented, not verified» | PR-8 |
| Point-in-time recovery | **Unknown / off.** Daily physical backups; recovery point about 24 h, awaiting the owner's acceptance | owner screenshots, 5 Oct | PR-9 |
| Retention and deletion, including backups, and a restore resurrecting deleted data | **An open owner decision with counsel** | R-2 | PR-2 |

**The headline, recorded 6 Oct and accepted by the owner:** the recovery objective, *PINTAR can be reconstructed safely, predictably and verifiably after a serious failure*, was **not yet proven** (#150 verdict NOT PASS: the controls PINTAR owns are built and proven; the evidence that depends on the provider and owner was not yet produced). It is **not known to this page whether that verdict has been superseded**; read the register (TO VERIFY: Sharon).

**Procedures:** `docs/recovery/RUNBOOK-NATIVE-RESTORE.md` (the primary path, when the Supabase project is lost); `scripts/recovery/restore-bundle.mjs` (the secondary path, from the independent bundle into an empty project, never presented as equivalent); `docs/recovery/OFFSITE-BACKUP-DESIGN.md`; `docs/recovery/BACKUP-DR-REVIEW-2026-10-05.md` (history). The two durable secrets have a recovery mechanism that fails safe rather than minting (`docs/recovery/EVIDENCE-INDEX-150.md`).

## 5 · Incidents

- **A written incident-response procedure does not exist** in the knowledge base: what counts as an incident, who declares it, who decides containment, how users and the owner are told, how it is reviewed. The nearest records are the security rules (E · Security), maintenance and containment (above), and the escalation rules in ACTIVE-GOVERNANCE §1 and §2. Recorded as a gap and drafted as proposal O-4 ([PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md)). **Security findings are reported privately and never on the public repository.**
- **Operating without one person** (PR-18): every promotion, restore and approval waits on the owner by design; the register asks that who executes each runbook step is documented so no step depends on one session. Open.

## 6 · Troubleshooting

[F · Development](F-dev-verification.md) §3 lists the known infrastructure faults and their handling (for example CI-W54322, the Docker port already in use: one re-run, only if the job died before any test ran). [HANDOVER](HANDOVER.md) §5 lists the traps.
