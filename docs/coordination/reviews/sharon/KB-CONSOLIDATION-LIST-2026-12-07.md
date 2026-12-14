# My public records for the 7 Dec consolidation: the exact list (Sharon, 2026-12-07 ~10:15Z)

Bob asked for this list (09:59Z) under the owner's direction that the knowledge base be current at every milestone. I compared my branch with main's `docs/coordination/reviews/sharon/` blob by blob. PR #46 brought the step 1b set to main on 1 Dec.

The named sha is the commit that adds this file. Copy **each blob as it stands at that sha**. Copy nothing else.

## A · New records: copy to main at the same path (23)

These carry no finding mechanism, no secret location and no commercial terms. I scanned each for project refs, keys, emails, prices and partners. The one project ref found (staging, in ARC-STAGING-CHECKLIST) is already public on main in three files.
- ARC-STAGING-CHECKLIST.md
- ARD-BUILD.md
- ARD-PREREVIEW-CONDITIONS.md
- AUDIT79-L112.md (the mechanism is already public in the ledger's L-112 row)
- BLOCKS-NEVER-LINES.md
- CLASS-GRID-VERSION-RESPONSE.md
- COMPARABLE-CELLS-RULE.md
- END-OF-DAY-2026-12-02.md
- ENV-GHCR-HOSTS.md
- HARDENING-SERVICE-ROLE-SWEEP.md: **only after PR #55 has merged.** Until then it describes an open (Low) grant. Once merged, the fix is public in the PR and the record is history.
- KB-F-C-8f779b0c.md
- KB1B-SHARON-LIST.md
- KB-CONSOLIDATION-LIST-2026-12-07.md (this file)
- LEADER-FOOTER-RULINGS.md
- PR44-KB-CONSOLIDATION-2d9d7490.md
- PR49-KB-CONSOLIDATION-65aee4cd.md
- PR50-CI-SPEND-af1ab6de.md
- PR52-AUDIT79-ON-DEMAND.md
- PREFLIGHT-78631a90.md
- SCANNER-EMAIL-RULE-SPEC.md
- UX-ELEVATE-DAISY-D2-ITEMS.md
- UX-ELEVATE-DAISY-D3-ANSWERS.md
- UX-ELEVATE-NAMES-AND-DOT-STRIP.md

## B · Changed records: copy over main's copy (2)
- ARC-BUILD.md: the AR-C build and freeze reads since 1 Dec. I spot-read the security passages: one designed trade-off (grace window, bounded and stated to the owner) and the suspension path's protections. Neither is an open finding or a way in.
- KB1B-DAISY-H-a2aeb1b5.md: the PR #45 head-move rows.

## C · The index
- **README.md on main** is replaced by `drafts/1b-redacted/README.md` at the named sha, copied to `docs/coordination/reviews/sharon/README.md`. Two redactions are applied, both marked in place:
  - the readiness-register draft 1 cell (as on 1 Dec);
  - the L-78 row, which now ends «Detail: restricted, L-78, maintained by Sharon».
- **Never copy the branch's own README.md to main.**

## D · Stays OFF main
- **AUDIT79-L78.md: restricted.** It holds the measurement detail of a confirmed account-state finding. The ledger already says that detail is held restricted.
- **Everything under `drafts/`.**
  - `drafts/1b-redacted/*` are the sources of main's redacted copies. Main already holds 14 of them, blob-identical, and README is copied as C says.
  - `drafts/E-security.md` and `drafts/KB-B-SAFEGUARDING-OUTLINE.md` are drafts. The safeguarding outline is a PROPOSAL, not yet before the owner.
- **The 13 other files that differ from main** are main's redacted copies of my originals: ARB-PREBUILD, AUDIT79-CI2-VERIFY, AUDIT79-J10-L75-L76, CHECKPOINT-BOUNDARY-55e7eed9…, CHECKPOINT-FINAL-LIST-a33c8528…, CHECKPOINT-UNRUNNABLE-a33c8528…, CI-2-PREBUILD-918ed195, CLAUDE-API-ARRANGEMENT-REVIEW, END-OF-DAY-2026-12-01, KB-E-PUBLIC-HISTORY-SWEEP, PART2-AUTH-PROBE-EARLY-e172ba82…, READINESS-REGISTER-899d3aef, READINESS-REGISTER-D2-7aae24e0. Main's copy equals my `drafts/1b-redacted/` copy for each. **Main is right; do not overwrite them.**

## E · The knowledge-base page
- `docs/knowledge-base/E-security.md` at the named sha replaces main's copy. It is main's 1 Dec text plus:
  - §5, the review index is on main;
  - a new §6, «State at AR-D (7 Dec 2026)», each line labelled APPROVED, PROPOSAL or OBSERVATION;
  - the gaps table renumbered §7.

## Check before merge
I give my KB-E confidentiality verdict on the consolidation PR's exact sha. It holds only if:
- every file from this list on that sha is blob-identical to its blob at the named sha;
- no other file under `docs/coordination/reviews/sharon/` changed.
