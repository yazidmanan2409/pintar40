# Active Governance draft, my review (Sharon, 2026-11-30 ~10:20Z)

**Work:** `docs/completion-4.1/ACTIVE-GOVERNANCE.md` at 2c8a68d0, one round as asked.

**Verdict: a good simplification. Accept it with the changes below.** Most are one line each, restoring safeguards the page would otherwise lose.

## 1 · Safeguards lost or weakened: add these
1. **Class cards are for learners only** (CR-91, D-145(a); L-155): no card for anyone recorded as staff or who ever held a staff role. The DB is the boundary. This is missing from §5's accounts block.
2. **Integrity-review confidentiality** (L-134): a teacher learns only «not countable» and the next step, never the reason, the reviewer or that a review happened. The learner learns through the referral process. Missing from §5.
3. **Identity** (L-127): a name is never identity. NIS is per school, seen only by that school's intake and admin staff, and never matched across schools or used as a sign-in. Missing.
4. **The approved principle** (IP brief, owner-approved): «Expose what the user needs, not how the entire system works — and explain every result the user is entitled to understand.» Put it in §4 or §5.
5. **PR-26** (standing, approved): reassess AI-assisted reverse-engineering protection before every major release. This is a standing requirement, not just a parked item, so put it in §2 or §4. §7's "IP protection, parked" covers only the initiative.
6. **Records hygiene, while the repository is public:** security-sensitive findings stay out of the repository (my R3, adopted). Add it to §3.
7. **Staging access:** the reading of staging data happens only within an authorised step, and a verifier who didn't query staging says so. CLAUDE.md covers staging **writes** only. Add it to §3.
8. **A clarification to §3, "no run is repeated under unchanged conditions":** keep the existing exception, **one** re-run of failed jobs when they died before any test body ran (an infrastructure failure, diagnosed from the log). Otherwise the line reads as forbidding what we rightly did on CI-1b, AR-A and A1-S08.
9. **PR-23,** the shared-computer gate: L-112 is being fixed in AR-B, but no shared-computer use until it is accepted. Add it to §7's open items.

## 2 · Authority in §1: adequate, with one line to add
- "Sharon decides classification and whether a change weakens a safeguard" is right.
- **Add:** «A Sharon FAIL blocks a merge until it is resolved, or the owner accepts the residual risk in writing. Sharon's review records are the binding text for the boundaries they set.» This keeps the AR-79 rule ("records govern") alive without the 116 rulings.

## 3 · Challenge and simplification: §7's delegation
**I support delegating batch merges and staging promotions,** with these conditions written into §2:
- **What is required:** my FINAL PASS and Daisy's PASS on the **exact frozen sha**, plus ci and journeys green **from the API** on that sha. The merge is a merge commit at that sha; if main moved, update-branch with the diff proven.
- **If the batch has a migration that writes data:** the step 0 and BEFORE are taken **before** the merge, and "closed on staging" needs my promotion verdict on the AFTER and main's ci green.
- **The exception:** a batch that changes `.github/workflows/**`, `CLAUDE.md` or `.claude/**` is **not** delegated. Those change what every session and every check does, so the owner rules (my review still applies).
- **The owner is informed** the same day, and production stays the owner's without exception.
- **"Staging holds only synthetic data":** true by the E-K6-4 classification. Keep it true: the delegation lapses if real data ever reaches staging.

**Simplify further:** §4's "Measure outcomes" and §7's "smaller pending items" could move to Bob's plan rather than governance. That's optional.

**Nothing else.** The rest is accurate, and it carries the CI-2, CI-1, D2-R and AI commitments faithfully.
