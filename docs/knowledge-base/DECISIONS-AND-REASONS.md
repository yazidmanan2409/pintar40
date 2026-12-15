# Decisions and the reasons behind them

**Purpose:** so a future team can change PINTAR safely. For each decision it records what was decided, the constraint or failure that drove it, and the alternatives that were rejected, **as the source records them**. It is an index with the reason kept visible, not a copy: the named record governs, and carries the full argument. Entries marked «see source» have alternatives recorded there that this page does not summarise. «TO VERIFY» marks a line written from a quick reading that the record's owner should confirm.

**Rule of use:** if you want to reverse something below, read its source first, find the constraint that drove it, and show that the constraint no longer holds. A rule that exists because of a past failure comes back as that failure if it is removed.

## 1 · Architectural decisions (the ADRs, `docs/adr/`)

| ADR | Decided | The reason (constraint or failure) | Rejected, where recorded |
|---|---|---|---|
| **0001** | One `org_nodes` tree with an ancestor path; people carry no institution column; enrolment and membership are dated, append-only rows; one fail-closed authorisation set used by both RLS and the server; the audit log refuses update and delete for every role; storage is private; `anon` executes nothing | The invariants INV-13 to INV-37 and the lessons of earlier versions; authorisation must have one source of truth | Alternative B (one table per level with recursive joins); see source |
| **0002** | The hint rule (a hint must not reveal the correct option) is enforced by a CHECK **and** a trigger | A CHECK cannot see another table, and the correct option lives on another table | CHECK alone: physically unable |
| **0003**, **0014** | A migration's verification block builds its own probe data, inside a subtransaction it rolls back | Migrations run **before** the seed, so a probe that assumed seeded rows failed every clean-database replay | Probes conditional on finding a seeded row |
| **0004** | `content_sha256` has a written, versioned contract (what is hashed, how rows become bytes, what happens when the answer changes) | A hash whose scope is decided by reading the code is a hash nobody can reproduce | — |
| **0005** | One assessment engine (INV-26), with five forced decisions recorded | The prompt did not say which layer holds the engine; six questions had no answer to read off | see source |
| **0006** | Assessment-mode labels are **added, never renamed** | The mode label is inside the content hash; renaming would change the hash of every sealed release, the one thing ADR-0004 prevents | Renaming `QUICK` etc. |
| **0007** | Scoring rules live in a versioned policy registry; a correction is a new policy version plus an audited recomputation writing new, linked result rows | INV-29: every rule that changes how a result is interpreted must be versioned and recorded with the result | Overwriting results in place |
| **0008** (amended by 0020) | An authorised non-production institution may hold OFFICIAL evidence for a bounded purpose; refused in production | Decision taken by the owner on 13 Sep (option 1); amended so each purpose has at most one | see source |
| **0009** | Certificates are `INSTITUTION_SCOPED`, not portable | A certificate is an **institutional attestation**: moving the row to another school would make that school appear to have attested what it never saw. The learner keeps the achievement: they hold the certificate and public verification confirms it against the issuer | `PORTABLE`: the argument is real and recorded, and it lost |
| **0010** | The public verification identifier is a random token, not the certificate number; the public payload is closed | A structured, institution-scoped number is an **enumeration oracle** for every other certificate that institution issued | Using the certificate number |
| **0011** | An ad-hoc (quick) assessment instrument is not taught content | Launching a teacher's Quick Assessment needs a new definitions row, which collided with existing constraints; the content-hash preimage had to stay unchanged. TO VERIFY: Second Eye, the exact collision | see source |
| **0012**, **0013** | The public verification route **verifies** at the API boundary; ADR-0012's decision to let `anon` execute the projection is withdrawn | `verify_certificate` read the verdict from stored fields and **never touched the signature**, so an altered stored payload showed «BERLAKU». The tamper tests had passed throughout because they exercised a different verifier | Granting `anon` execute (withdrawn) |
| **0015** | Canonical content is distributed through an authorisation mechanism, not a second content model | Every content table was tenant-owned, so a library authored once could not be taught by many schools | A nullable ownership column on seven tables (forks every RLS predicate and hash input); a parallel `canonical_*` hierarchy (a second engine, forbidden by doc 16) |
| **0016** | A correction to sealed content is a **new course**, deep-copied with lineage | Sealed content refuses every edit, so a correction had nowhere to go. Decision owner: the owner (pre-flight decision E1) | see source |
| **0017** | Studio governance: two capability checks added to the content state machine; one calm state per surface | Building the UI exposed two capability checks the content state machine was missing, and a question of where surface state is computed. TO VERIFY: Second Eye | see source |
| **0018** | Quick Assessment runs over authorised canonical content | Canonical content had become assignable, so an educator could teach an authorised canonical chapter; the decision concerns assessing over it. TO VERIFY: Second Eye | see source |
| **0019** | The architecture baseline (`docs/rebuild/`) lives in the repository and is proven by content | The amendment was decided elsewhere; what failed was its **distribution** into the canonical repository | — |
| **0020** | Human-evaluation persona switching, with five bounded personas (no Super Admin) | A "Super Admin" persona rested on a falsified premise; recorded with its errors visible | see source |
| **0021** | A new function is **closed by construction** (granted explicitly, registered, tested), not by remembering | `EXECUTE` defaulting to `PUBLIC` was caught **three times**, each time late; the execution prompt says to stop on a third repeat and write an ADR | Catching it again in review |
| **0022** | Anonymous feedback: one identity-bearing row; eligibility and consumption are one row, not two tables | The claim to support: no ordinary authorised path can produce a respondent-to-answer pair. A separate participation table means a row inserted at submission, which carries its own arrival order | Separate `feedback_eligibility` and `feedback_participations` tables (rejected on privacy grounds, not tidiness) |
| **0023** | A management workflow discovers its subjects through the rule that governs them | Management could open a feedback cycle about an educator but had no way to learn who that educator was | see source |
| **0024** | An institution assembles its own report from an approved set of metrics, and defines nothing | The requirement is reusable templates over canonical metrics, with authorisation filtering first | see source |
| **0025** | INV-03 (every option has a rationale) has one exception: a governed, two-person-approved key correction may withdraw a rationale that contradicts the corrected key, and the revision cannot be submitted until it is rewritten | After a key correction, a learner could see a mark beside an explanation that **contradicts** it (found by Daisy). Owner decision of 12 Nov, option A1 | see source |

## 2 · Decisions about how PINTAR is governed and built

| Decision | Why | Source |
|---|---|---|
| **Merges to main may be delegated to engineering leadership** on a trial basis, only under every listed condition; production, spending and scope stay the owner's | To keep routine batches moving without weakening any independent review; delegation lapses if real data reaches staging | ACTIVE-GOVERNANCE §2 (ruling 117) |
| **A Sharon FAIL blocks a merge** until resolved or the owner accepts the residual risk in writing | Security and integrity classification must be independent of the builder | ACTIVE-GOVERNANCE §1 |
| **Acceptance belongs to the exact commit** (head, tree and base named in every instruction); a push to a frozen head re-opens the freeze | Walks and runs on a superseded commit were wasted or wrongly accepted (AR-A, AR-D, #55) | J-lessons 4, 11, 12 |
| **Red first:** a test that has never been seen failing proves nothing | Tests that pass without the fix hide missing guards | J-lessons 5 |
| **Push only after a full local preflight passes**, quoting its last line | AR-D2 merged with no push after freeze and no red CI on its first cycle; the owner made it standard practice | Plan of record, 7 Dec |
| **AR-D2: a mixed-test cell never shows a combined percentage** (owner option A) | «PINTAR must be trustworthy before the pilot, not merely correct on today's staging data» | Plan of record, 7 Dec 04:00Z |
| **A job is re-run at most once, and only if it died before any test ran**; diagnose first | A retry spent on a persistent fault buys nothing (the CI gate, 14 Dec) | J-lessons 6, 18 |
| **An optimisation must never become a single point of failure** | The proof-reuse gate stopped all CI on one upstream error; repaired in #80 | Plan of record, 14 Dec |
| **No history rewrite, no force-push; protected files change only with the owner** | The record of who changed what and when is itself evidence | CLAUDE.md «Never»; ACTIVE-GOVERNANCE |
| **Security findings, credentials, commercial and partner detail stay out of the public repository**; a public page names the class only | The repository is public; removing a file from a branch does not undo past exposure | ACTIVE-GOVERNANCE §7 (KB-A, KB-E) |
| **Warm colour means only «di bawah target»** (`--status-attention`); no new colour | A colour with one meaning is recognisable; a second meaning would make it an alarm on a learner's result | Plan of record, 7 Dec 03:25Z, corrected 03:33Z |
| **Rationalisation comes right after 4.1 and before any 4.5 build** | Small changes cost heavy verification because shared behaviours (anchor landing, focus ring, tap size, block presentation) are not guaranteed once by shared components | Plan of record, 7 Dec 06:24Z and 06:30Z |

## 3 · Decisions deferred, rejected or parked (so nobody re-opens them by accident)

- **Guest mode:** deferred (ruling 66).
- **Third-party agent tools** (several named in ruling 108): rejected.
- **Randomisation hardening** (exact reproducibility of the administered question and option mapping): parked with PINTAR Paper; no migration in 4.1 (owner, 13 Dec).
- **Narrower head-of-department read:** scope and placement are the owner's open decision (plan of record, 14 Dec).
- **Revision 3.4** of the roadmap: a proposal until the owner approves it.

## 4 · What is not recorded here (gaps)

- **ADRs 0001 to 0025 were written during 4.0.** Decisions made in 4.1 are in the plan of record and the owner rulings, not in ADR form; there is no ADR for the 4.1 decisions in §2. Whether to write them is a question for Bob.
- «see source» rows: the alternatives are in the ADR and were not summarised in this pass. TO VERIFY: Second Eye, that §1's one-line reasons match each ADR.
