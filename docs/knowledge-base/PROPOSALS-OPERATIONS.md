# Operating procedures: four proposals for the owner

> **STATUS (16 Dec): the eight policy decisions below are ADOPTED AS POLICY by the owner (ACTIVE-GOVERNANCE §7, «Operational policies»; live copy on `claude/bob-41-master-plan` until the records refresh reaches main). The procedures O-1 to O-4 are written in [OPERATIONS-AND-RECOVERY](OPERATIONS-AND-RECOVERY.md) §6 and become operational only when reviewed and, where stated, demonstrated. None is demonstrated. Adopted is not demonstrated.**
> The sections below keep the original proposals as history; where they differ from the owner's decisions, the decisions govern. Nothing on this page is a procedure, a rule or an approval by itself. Each item records a gap in what PINTAR can do without its builders, what the proposal is built from in the existing records, and the questions only the owner can answer. Until the owner adopts one, it stays in [GAPS](GAPS.md) as «could not be established». Production changes, spending and scope remain the owner's (ACTIVE-GOVERNANCE §2). No credential, key or secret is, or may be, written here: «access» means the **route to ask**, never the secret.

Drafted 14 Dec 2026 by Pete from the repository and the plan of record. TO VERIFY: Sharon and Bob (accuracy of what exists); the owner (every question below).

## At a glance: who can act, what triggers it, who is told, what needs the owner

**All of this is proposed.** Roles, not people, are named; the owner decides who holds each role. «Engineering lead» is the role the owner has delegated 4.1 coordination to ([B · Governance §1a](B-governance.md)). «Security reviewer» is the independent security and privacy role. «Platform administrator» is the product role that can schedule platform-wide maintenance and call an emergency stop. «Custodians» hold the recovery keys.

| | Who can act | What triggers it | Who is contacted | What needs the owner's approval |
|---|---|---|---|---|
| **O-1 Access** | The owner grants; the engineering lead requests for the team | A new or departing team member or successor; a scheduled review | The owner, or the owner's named delegate | Every grant of access to a platform, and every credential (entered by the owner personally) |
| **O-2 Maintenance** | A school's administrator for their own school; the platform administrator for chosen schools or the platform; **an emergency stop is the platform administrator's alone** | A planned change that affects sittings (for example a production migration); a confirmed security or integrity event (emergency) | The people affected (a one-line notice); the owner for anything touching production or an emergency stop | The underlying production change (always); proposed: an emergency stop is allowed at once with the owner told immediately |
| **O-3 Alerting** | The people the owner names as watchers of the repository; the engineering lead triages | An alert from the production watch, once switched on | The engineering lead; the owner if production is affected | Switching the watch on; any new monitoring service or spend |
| **O-4 Incident** | The engineering lead declares and coordinates; the security reviewer classifies; the platform administrator contains | Confirmed or suspected harm to people's data, to the integrity of results or certificates, or to availability | The owner at once; affected schools' administrators; counsel where personal data may be involved; users, in plain words, through a notice | Any production change (restore, redeploy, configuration); any notification outside PINTAR; anything the owner reserves in ACTIVE-GOVERNANCE §2 |

**What each procedure permits, when to escalate, and how it is checked** (owner's consolidated instruction, 16 Dec 06:55Z):

| | Permitted action | Escalate to the owner when | How the outcome is verified and recorded | Status |
|---|---|---|---|---|
| **O-1 Access** | Request, record and review access; never enter or hold a credential | A request outside the recorded scope or period; any credential question | The request, grant and withdrawal are recorded without the credential; a scheduled review compares the list with the roles | Documented; policy adopted 16 Dec. **Not demonstrated** |
| **O-2 Maintenance** | A planned window with a notice; an emergency stop at the narrowest scope first | Any production change underneath a window; any stop beyond one school; a stop not explained within a day | The window or stop and its audit row, reviewed afterwards | The product feature exists and is built; the operating rule is documented; policy adopted 16 Dec. **Rule not demonstrated** |
| **O-3 Alerting** | Triage an alert; contain only with the product's own tools | Production affected; no response inside the promised hours; any need for spend | Each alert has a recorded outcome; the watch's switched-on state is read from the register | Documented; policy adopted 16 Dec. The watch is built and switched off; **not demonstrated** |
| **O-4 Incident** | Classify, contain (product tools only), preserve evidence, inform | At once: any suspected exposure of personal data, any forged or wrongly valid certificate, any wrong result; any production change; any outside notification | An incident record: time, level, actions, who was told, review afterwards | Documented; policy adopted 16 Dec. **Not demonstrated** as a procedure; the restore step has its own evidence (see Recovery) |

**Marking:** the policies behind these rows were adopted by the owner on 16 Dec; the procedures await review and are **not demonstrated**. Rows that depend on a restore or a switched-off safeguard are also **awaiting rehearsal or switch-on**; the state of each safeguard is in the readiness register.

## Recovery: who executes each step

The restore runbook (`docs/recovery/RUNBOOK-NATIVE-RESTORE.md`) names who executes each step; those roles are reproduced in [OPERATIONS-AND-RECOVERY §3](OPERATIONS-AND-RECOVERY.md). The state of rehearsal and the latest demonstrated evidence are the readiness register's rows and the recovery evidence index (`docs/recovery/EVIDENCE-INDEX-150.md`, `docs/recovery/W9.12-RESTORE-POSTURE.md`, `docs/recovery/JOURNEY-LOG.md`); they are pointed to, not restated, so this page cannot drift from them. Nothing here authorises a restore: **production is reconstructed only on the owner's word.**

## Policy decisions for the owner: one short list, with a recommendation for each

These are the decisions that need the owner's authority. **Each recommendation is Pete's proposal for the owner to accept, change or refuse.**

| # | Decision needed | Recommendation | Rationale | Owner's decision |
|---|---|---|---|---|
| 1 | Who is the owner's named delegate when the owner is unavailable (for access requests and the first hour of an incident)? | Name one delegate: **a named person**, not a role an AI session could hold. **Containment** means only the product's own containment tools (suspend, close, a class or school stop): no database access, no restore, no deploy. **Read-only inspection** means audit rows and logs, not people's records, unless the owner authorises more. The delegate may request and record access, but never enters or holds a credential. Never production changes | The owner enters every credential personally (CLAUDE.md). KB-A requires that successors do not depend on any AI session. The first hour of an incident needs someone who can stop harm without being able to cause it | **APPROVED.** A named human stand-in, within the containment, inspection and credential restrictions. The name is recorded privately, not here |
| 2 | Who may call an emergency stop, and who must be told? | The platform administrator may act alone for a confirmed security or integrity event. **Narrowest scope first:** a class, then a school, then the platform. The owner is told at once by a route that does not depend on the platform. Every stop is reviewed afterwards from its audit row. Platform-administrator accounts are few, named and strongly authenticated. **Open question (Sharon):** does that role need a second authorisation to read answer evidence? Planned maintenance still follows the owner's authorisation of the underlying change | A stop that waits for approval lets harm continue; a narrow first stop limits the cost of a wrong call; telling the owner by a route outside the platform covers the case where the platform is what failed | **APPROVED WITH CLARIFICATION.** Containment starts at the narrowest effective scope. Authority to stop an incident does not authorise access to confidential answer evidence: that needs separate authorisation (this closes the open question in the recommendation) |
| 3 | How much notice for planned maintenance? | At least 24 hours, no certifying sitting scheduled across the window, by a notice on the platform. Emergencies excepted | A sitting that is cut off costs a learner a result; the notice mechanism already exists in the product | **APPROVED.** At least 24 hours' notice, scheduled certifying sittings protected, emergency exception |
| 4 | Who watches for alerts, and when? | Switch the production watch on at the start of the pilot with two named watchers and a business-hours response promise only; no round-the-clock promise without a process behind it | The watch raises an issue and is off by default; a promise nobody can keep is worse than a smaller one that is kept | **APPROVED WITH CLARIFICATION.** Two named watchers (recorded privately) and a business-hours human response commitment. Automated monitoring and alerting continue outside those hours, with an emergency escalation route for serious incidents. No staffed 24/7 promise |
| 5 | Is a further monitoring service wanted before the pilot? | No new paid service before the pilot; revisit with the pilot's evidence | No paid spend without the owner (CLAUDE.md); the pilot will show what is missing | **APPROVED.** No additional paid monitoring service before the pilot; reassessed on actual evidence |
| 6 | What counts as an incident, and what must PINTAR notify? | Three levels (contained / affects some people / affects many people), defined by **the kind of harm as well as the number of people**. Any suspected exposure of personal data, any forged or wrongly valid certificate, and any wrong result is **at least the middle level and goes to the owner at once, even if it affects one person**. Counsel is asked specifically about children's data before real data enters. No regulator duty or deadline is written on this page until counsel confirms it (readiness items PR-1 and PR-19) | One wrong certificate harms trust as much as many slow pages; a count alone would under-rate it. Notification duties are a legal question, and a wrong statement in a public page is worse than none | **APPROVED.** Severity reflects the nature of harm as well as the number of people; the immediate-escalation and legal-review requirements are kept |
| 7 | Break-glass access if the owner cannot be reached | **A break-glass route is proposed; its holders and place are in restricted storage (KB-A).** It is usable only to restore. «Prior written authorisation» means a standing written authorisation made in advance, with its conditions. «Restore only» means restore into a new, separate environment and verify; no cutover or overwrite of production without the owner or an explicit standing condition. Two custodians act together, never one. Every use is reported to the owner at first contact. Reviewed quarterly | Recovery must not depend on one person being reachable; two custodians and a separate environment limit what a mistake or misuse can reach. Who holds keys or sealed material is restricted; that a route exists is public | **APPROVED IN PRINCIPLE.** A standing emergency recovery authorisation is prepared for the owner's review ([draft](DRAFT-STANDING-RECOVERY-AUTHORISATION.md)). Recovery stays in a separate environment; no production overwrite, traffic redirection or promotion without the owner's explicit authorisation |
| 8 | Rehearsal before the pilot | One timed restore rehearsal on the release candidate's data shape (the register's restore row) before real data enters production | A restore that has never been timed is a hope, not a procedure; the register records what has been demonstrated | **APPROVED.** A timed restore rehearsal before real data enters production, verifying application function, educational evidence and access boundaries, and recording the demonstrated recovery time and recoverable data point |


---

## O-1 · Obtaining authorised access

**The gap.** The repository states who may decide (ACTIVE-GOVERNANCE §1 and §2) and that the owner enters every credential, but not how an authorised successor or new team member gets access to GitHub, the hosting and database platforms, the backup storage or the mail service, or how access is withdrawn.

**Built from.** [JOBS-AND-SERVICES](JOBS-AND-SERVICES.md) §3 (the services and where each is configured); ACTIVE-GOVERNANCE §3 (read-only staging within an authorised step; no credentials in repositories); the readiness register PR-18 (operating without one person: «document who executes each runbook step so no step depends on one session») and PR-27 and the recovery-key custody in `docs/recovery/` (recovery keys with several custodians; a quarterly check that each still works); the KB-A conditions (successors can obtain restricted knowledge without depending on any AI session).

**What the proposal would say.** (1) For each platform and storage, the *role* that holds administration, the *role* that may request access, and the least privilege each activity needs (reading staging evidence, merging, promoting, restoring). (2) That a request is made to the owner or the owner's named delegate, states the purpose, the scope and the period, and is recorded without the credential. (3) That the owner enters every credential personally, in the platform's own secret store; the delegate may request and record, but never enters or holds a credential. (4) That access is reviewed on a schedule and withdrawn when a role ends. (5) That a successor reads the restricted index (KB-A) once it exists, and is introduced to the recovery-key custodians.

**Questions only the owner can answer.**
- Who holds administration of each platform today, and who is the named delegate if the owner is unavailable?
- Who may grant access, and does Bob's delegated authority include any of it?
- Who are the recovery-key custodians, and how is a successor added?
- Where is the restricted index kept before the restricted repository (KB-A) exists?
- What is the break-glass route if the owner cannot be reached, and who may use it?

---

## O-2 · Declaring maintenance

**The gap.** Maintenance is a built product feature, but no document tells an operator when to use it.

**What exists** (migration `20261120100000`; D-094, D-100). A **planned window** is scheduled by a school's administrator for their school, or by the platform administrator for chosen schools or the whole platform. From 15 minutes before, no new affected sitting starts; from the start, affected requests are refused except a sitting already running, which may finish and be handed in; the controller can always end the window; it ends by itself at its end time. An **emergency stop** is the platform administrator's alone, confirmed by a typed phrase and a reason, and stops affected activity at once without finalising or discarding anything; it can cover a single class. Notices are one line, read once per page. Every step is an audit row. See also journey J4 (an interrupted sitting) for what the learner and teacher see.

**What the proposal would say.** When a planned window is used (for example a database migration on production, which is itself the owner's authorisation), how long a notice is given, who checks that no certifying sitting is scheduled across it, who ends it and verifies afterwards, and when an emergency stop is justified (a confirmed integrity or security event) rather than a planned window.

**Questions only the owner can answer.**
- How much notice must users receive, and by what channel?
- Does a production deployment always need a window?
- Who may call an emergency stop outside working hours, and who must be told at once?
- What is told to a school whose window was extended?

---

## O-3 · Being alerted, and who is told

**The gap.** A production watch is built and switched off, and who would see an alert, how fast, and what an application-level signal would be, are undecided. The state of the watch is in the readiness register, and the detail of what it does and does not cover is kept for the restricted knowledge base (KB-A), not here.

**Built from.** The readiness register's monitoring and backup rows; `.github/workflows/production-watch.yml` and the other scheduled jobs ([JOBS-AND-SERVICES](JOBS-AND-SERVICES.md)); ACTIVE-GOVERNANCE §5 (no response-time promise without a process behind it).

**What the proposal would say.** The switch-on conditions the register already sets; who must watch for alerts; an expected reaction time that is honest about what a person can promise; an escalation when an alert stays open; and whether a further signal is wanted at all (spending is the owner's).

**Questions only the owner can answer.**
- Who watches for alerts, and who covers when they cannot?
- Is an alert acceptable out of hours, and to whom?
- Is further monitoring wanted before the pilot, and within what spending?
- What is the acceptable time between a failure and a person knowing?

---

## O-4 · Responding to an incident

**The gap.** No document defines an incident, who declares one, who may contain it, whom to tell, or how to review it.

**Built from.** The escalation table (ACTIVE-GOVERNANCE §1: Sharon classifies security, privacy and integrity; Critical findings go to the owner); the owner's reserved list (§2: production changes, destructive data operations, material security changes); the containment tools that exist (account suspension, closure and reinstatement with their rules; per-person emergency containment; the maintenance emergency stop, O-2); the recovery runbooks (`docs/recovery/RUNBOOK-NATIVE-RESTORE.md`; the secondary logical path) and what is demonstrated about them ([OPERATIONS-AND-RECOVERY](OPERATIONS-AND-RECOVERY.md) §3 and the readiness register); the privacy rule that security findings are never public; the lessons record (J) and the plan of record for review.

**What the proposal would say.** A short ladder: detect (the watch, a report, a person); classify (Sharon, in neutral wording); contain (the least tool that stops the harm: a person, a class, a school, the platform); preserve evidence before any change; tell (the owner always; affected schools; counsel where personal data may be involved; users in plain words, never in security detail); recover (the runbook, reconstruct and verify); review (what happened, why, what changed, recorded in the plan of record and J). It would name the roles that act when the owner or a specialist is unavailable, so that no step depends on one person or one AI session.

**Questions only the owner can answer.**
- What counts as an incident, and what are the severity levels?
- Who declares, who contains, and who may act alone for the first hour?
- What are PINTAR's obligations to notify schools, users or authorities if personal data is affected? (This needs counsel: readiness items PR-1 and PR-19.)
- Who speaks to schools and learners, and in what words (Daisy for wording)?
- Which recovery procedures must be rehearsed before this can be adopted (readiness items PR-7 and PR-8)?

---

## How these become real

If the owner adopts a proposal, it moves to the knowledge page that owns the subject ([OPERATIONS-AND-RECOVERY](OPERATIONS-AND-RECOVERY.md) for O-2 to O-4; restricted storage for the parts of O-1 that name holders), the adoption is recorded in the plan of record with its date, and its GAPS row changes from «could not be established» to «documented».
