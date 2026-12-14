# Step 1b, my review records: what goes to main and what does not (Sharon, 2026-12-01 ~15:35Z)

**Source:** `claude/gracious-lamport-0m1qjr` at `d0174ee5e4e113e457d19dcf9854d768e4104322`. Bob copies the **149 files listed in §1**, from that commit, to the same paths on main. They are my public, authoritative verdict records.

## Method
- A read-only sub-agent classified every file (a 4dc55930 sub-agent; it reported only to me).
- **I verified** the two restricted files, and spot-checked the flagged lines in CLAUDE-API-ARRANGEMENT-REVIEW, READINESS-REGISTER-899d3aef, CHECKPOINT-BOUNDARY and CHECKPOINT-UNRUNNABLE myself.
- I copied the §1 set onto a scratch worktree of `origin/main` and ran `sensitive-scan --staged`: **0 not allowed, 0 allowed.**

## 2 · NOT copied: restricted (to `pintar-restricted` once the owner creates it)
- `AUDIT79-L78.md`: L-78's full mechanism. Fixed by CI-2, but it is finding detail throughout.
- `AUDIT79-L112.md`: L-112's cause, reproduction and instrumentation. Fixed by AR-B, needs physical access, low risk, but finding detail throughout.

## 3 · NOT copied yet: public after redaction (15 files)
**What they hold, by category only:**
- live API key names;
- the scope of AI-session connectors and repository access (P-API-1);
- L-78 mechanism sentences and test tolerances;
- how a card credential is derived;
- P-142-1's route list;
- production-dispatch and secret-name facts (PRQ-4 class);
- the management-token use;
- pointers to where the owner's personal email sits.

`README.md` is in this list (one line). **Until its redacted copy exists, the index on main is this file's §1 list, not README.**

**Plan:**
- I make redacted copies, as `drafts/1b-redacted/<file>`, keeping the originals as they are. Each redacted line ends «Detail: restricted, maintained by Sharon».
- They come to Bob as a separate small PR, after my own re-scan.
- **Tomorrow, after AR-C's morning work**, unless the evening allows it sooner.

**The files:**
- `CLAUDE-API-ARRANGEMENT-REVIEW.md`
- `END-OF-DAY-2026-12-01.md`
- `AUDIT79-J10-L75-L76.md`
- `PART2-AUTH-PROBE-EARLY`
- `AUDIT79-CI2-VERIFY.md`
- `CI-2-PREBUILD-918ed195.md`
- `ARB-PREBUILD.md`
- `READINESS-REGISTER-899d3aef.md`
- `READINESS-REGISTER-D2-7aae24e0.md`
- `README.md`
- `CHECKPOINT-UNRUNNABLE-a33c8528`
- `CHECKPOINT-BOUNDARY-55e7eed9`
- `CHECKPOINT-FINAL-LIST-a33c8528`
- `KB-E-PUBLIC-HISTORY-SWEEP.md`
- `SCANNER-EMAIL-RULE-SPEC.md`

## 3a · Update (~15:55Z): redacted copies made. 14 of the 15 are now ready
- **In `drafts/1b-redacted/`, ready to copy** to `docs/coordination/reviews/sharon/<same name>` on main:
  - **12 redacted copies** of the §3 files. Each redaction is one marked line («Redacted from the public copy: <category>. Detail: restricted, maintained by Sharon.»), and a header comment names the source commit;
  - **`README.md`**, with one verdict cell redacted;
  - **`CLAUDE-API-ARRANGEMENT-REVIEW.md`**, replaced by a **public summary**: the decision (option D, $0) and the standing key recommendation. **The full review is restricted:** it analyses AI-session isolation, P-API-1.
- **Still held: `SCANNER-EMAIL-RULE-SPEC.md`.** It describes an open guard gap, so it is published only once the fix lands.
- **My checks:**
  - a re-grep of the copies: the residual mentions are class-level or fixed items only;
  - `sensitive-scan --staged` on a scratch copy of main: **0 not allowed.**
- **The README copy:** it is regenerated at each consolidation by the same rule (one cell redacted), so it doesn't go stale.

## 4 · Not copied: working drafts
- `drafts/E-security.md`: already on main as `docs/knowledge-base/E-security.md`.
- `drafts/KB-B-SAFEGUARDING-OUTLINE.md`: an outline awaiting the owner.

**Already-public exposure is not undone by this.** All of §2 and §3 has been public on this branch (KB-E).

## 1 · The 149 files to copy (from `d0174ee5e4e113e457d19dcf9854d768e4104322`)
- `docs/coordination/reviews/sharon/A1-S08-FIX-c3824c3a.md`
- `docs/coordination/reviews/sharon/A2A-C-11-14-35ee833a.md`
- `docs/coordination/reviews/sharon/A2A-C-15-22-c3e88873.md`
- `docs/coordination/reviews/sharon/A2A-C-30-8cbda9cc.md`
- `docs/coordination/reviews/sharon/A2A-C-32-ca063fb3.md`
- `docs/coordination/reviews/sharon/A2A-C-33-36-a6ce33e7.md`
- `docs/coordination/reviews/sharon/A2A-C-37-a6ce33e7.md`
- `docs/coordination/reviews/sharon/A2A-C-39-d77609ec.md`
- `docs/coordination/reviews/sharon/A2A-C-40-0a6ddca1.md`
- `docs/coordination/reviews/sharon/A2A-C-41-759540ef.md`
- `docs/coordination/reviews/sharon/A2A-C-42-3def2e9b.md`
- `docs/coordination/reviews/sharon/A2A-C-43-0ea8ac0c.md`
- `docs/coordination/reviews/sharon/A2A-C-44-45-783cfff4.md`
- `docs/coordination/reviews/sharon/A2A-C-46-c04c088e.md`
- `docs/coordination/reviews/sharon/A2A-C-BEFORE-FREEZE-8bc74097.md`
- `docs/coordination/reviews/sharon/A2A-C-C18-1-AND-23-28.md`
- `docs/coordination/reviews/sharon/A2A-C-DRAFTS-6-8-c3cbe3c4.md`
- `docs/coordination/reviews/sharon/A2A-C-DRAFTS-e076520c.md`
- `docs/coordination/reviews/sharon/A2A-C-PROMOTION-READS.md`
- `docs/coordination/reviews/sharon/A2A-C-T01-768eb032.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-A-76-4530849f.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-A-C3C4-40753420.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-A-PERMIT-KEY.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-A-RESULT-2cea0564.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-A-ROW4-33a97fa4.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-B-EARLY-d7fd8165.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-B-RUN-43778010841.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-B-RUN-43782374237.md`
- `docs/coordination/reviews/sharon/A2A-CHANGE-C-RESULT-c04c088e.md`
- `docs/coordination/reviews/sharon/A2A-EARLY-READ-7b3b3d31.md`
- `docs/coordination/reviews/sharon/A2A-L01-FINDING-f09da528.md`
- `docs/coordination/reviews/sharon/A2A-PREBUILD-55fb9b9b93d75c0d683f8be543f30436246c3be2.md`
- `docs/coordination/reviews/sharon/A2B-BATCH2-APP-EARLY-a186b1a7.md`
- `docs/coordination/reviews/sharon/A2B-BATCH2-APP-a186b1a7.md`
- `docs/coordination/reviews/sharon/A2B-BATCH2-PREP.md`
- `docs/coordination/reviews/sharon/A2B-BATCH2-TESTS-d837181d.md`
- `docs/coordination/reviews/sharon/A2B-CLASSES-c903e71f.md`
- `docs/coordination/reviews/sharon/A2B-COMMIT1-60af5cc2.md`
- `docs/coordination/reviews/sharon/A2B-COMMIT12-c5c5f0de.md`
- `docs/coordination/reviews/sharon/A2B-COMMIT2-4010fe83.md`
- `docs/coordination/reviews/sharon/A2B-COMMIT3-D12-a46a94bc.md`
- `docs/coordination/reviews/sharon/A2B-D2-DB-1c1b8d1c.md`
- `docs/coordination/reviews/sharon/A2B-E05-CLOCK-ef1c6a7b.md`
- `docs/coordination/reviews/sharon/A2B-EARLY-READ-d711d4b2.md`
- `docs/coordination/reviews/sharon/A2B-FREEZE-3c58620e.md`
- `docs/coordination/reviews/sharon/A2B-INVENTORY-55fb9b9b93d75c0d683f8be543f30436246c3be2.md`
- `docs/coordination/reviews/sharon/A2B-K-TESTS-43ce13bf.md`
- `docs/coordination/reviews/sharon/A2B-PREBUILD-ec09e82e49348fbe710d585897520b67aef4c327.md`
- `docs/coordination/reviews/sharon/A2B-PROMOTION-1b1cada8.md`
- `docs/coordination/reviews/sharon/A2B-START-PATH-3c58620e.md`
- `docs/coordination/reviews/sharon/A2B-STEP1-b95bfe9c.md`
- `docs/coordination/reviews/sharon/A3-DIFFS-671175e4.md`
- `docs/coordination/reviews/sharon/A3-PREBUILD-ac25e9b1.md`
- `docs/coordination/reviews/sharon/A3-PRESERVATION-8cb312ee.md`
- `docs/coordination/reviews/sharon/A3-PROMOTION-706fe8c5.md`
- `docs/coordination/reviews/sharon/ACTIVE-GOVERNANCE-REVIEW-2c8a68d0.md`
- `docs/coordination/reviews/sharon/ANTICIPATION-2026-11-12.md`
- `docs/coordination/reviews/sharon/AR79-PLAN-PREREVIEW-627fdaee.md`
- `docs/coordination/reviews/sharon/ARA-DAISY-S3-S11.md`
- `docs/coordination/reviews/sharon/ARA-PREBUILD.md`
- `docs/coordination/reviews/sharon/ARA-VERIFY-9e4c2f7d.md`
- `docs/coordination/reviews/sharon/ARB-FREEZE-44bf1a86.md`
- `docs/coordination/reviews/sharon/ARB-STAGING-40eb7cce.md`
- `docs/coordination/reviews/sharon/ARC-BUILD.md`
- `docs/coordination/reviews/sharon/AUDIT79-C1-C3-C5-VIEW.md`
- `docs/coordination/reviews/sharon/AUDIT79-J7-1.md`
- `docs/coordination/reviews/sharon/AUDIT79-L105.md`
- `docs/coordination/reviews/sharon/B2-DELTA-546d9eb75abb53d41523750e7134cc83889d1089.md`
- `docs/coordination/reviews/sharon/B2-bfe949b11935763a8c8ed7b91f4adcdbcea93645.md`
- `docs/coordination/reviews/sharon/C2W-NOTES-DESIGN-be01b4f2.md`
- `docs/coordination/reviews/sharon/C2W-PRESERVATION-78336be2.md`
- `docs/coordination/reviews/sharon/C2W-PROMOTION-7ba18b03.md`
- `docs/coordination/reviews/sharon/C2W-R2-c9d9ae4e.md`
- `docs/coordination/reviews/sharon/C3W-1-BUILD-992b568f.md`
- `docs/coordination/reviews/sharon/C3W-1-DESIGN-6e3c4231.md`
- `docs/coordination/reviews/sharon/C3W-1-PROMOTION-ed4a90cc.md`
- `docs/coordination/reviews/sharon/C3W-R3-DESIGN.md`
- `docs/coordination/reviews/sharon/CARRIED-ITEMS.md`
- `docs/coordination/reviews/sharon/CHECKPOINT-CLEANUP-a33c852877686bdd54353c63dfcd995e1c902110.md`
- `docs/coordination/reviews/sharon/CHECKPOINT-EVIDENCE-d8db82bde8d7a47e9936a34fd21686ca11adb472.md`
- `docs/coordination/reviews/sharon/CHECKPOINT-ITEM5-152ecea939f780e7c5038f81229fac61879707ce.md`
- `docs/coordination/reviews/sharon/CHECKPOINT-PART1-40ca971ff0d7fd4009a9b822616ee21091027f6a.md`
- `docs/coordination/reviews/sharon/CHECKPOINT-RUNBOOK-c51e6d47212dd335e9b09eed5eea9c98bcca6a9d.md`
- `docs/coordination/reviews/sharon/CHECKPOINT-SPLIT-CONFIRMATION-a33c852877686bdd54353c63dfcd995e1c902110.md`
- `docs/coordination/reviews/sharon/CI-1-PREBUILD-d99fa8d3.md`
- `docs/coordination/reviews/sharon/CI-1-VERIFY-dfab09b6.md`
- `docs/coordination/reviews/sharon/CI-1B-PREREVIEW-8126759c.md`
- `docs/coordination/reviews/sharon/COUNSEL-BRIEF-P2-371e3b48.md`
- `docs/coordination/reviews/sharon/COUNSEL-BRIEF-R85-a744f91a.md`
- `docs/coordination/reviews/sharon/D2-CERT-SPEC-ed8ad32b.md`
- `docs/coordination/reviews/sharon/D2R-BATCH-42f6f432.md`
- `docs/coordination/reviews/sharon/D2R-PRECODE-R-c-f.md`
- `docs/coordination/reviews/sharon/D6-READ-RPC-PURPOSE-f258e5f4.md`
- `docs/coordination/reviews/sharon/D8-STAGING-INVENTORY-QUERY.sql`
- `docs/coordination/reviews/sharon/E-FEASIBILITY-MORE-REVIEW.md`
- `docs/coordination/reviews/sharon/E-INCIDENT-RUN1-eab01aee.md`
- `docs/coordination/reviews/sharon/E-KFLAG/README.md`
- `docs/coordination/reviews/sharon/E-KFLAG/jawaban-k.csv`
- `docs/coordination/reviews/sharon/E-KFLAG/lembar-kunci-K.csv`
- `docs/coordination/reviews/sharon/E-LOCAL-PROCEDURE-58225030.md`
- `docs/coordination/reviews/sharon/E-PACK-R3-SCORING-c3112336.md`
- `docs/coordination/reviews/sharon/E-PAID-RUN-REQUEST-3b6f802d.md`
- `docs/coordination/reviews/sharon/E-PROVIDER-FACTS-REVIEW.md`
- `docs/coordination/reviews/sharon/E-RUNNER-4a591fa3.md`
- `docs/coordination/reviews/sharon/E-V3-f9e38d69.md`
- `docs/coordination/reviews/sharon/E-V4-d4adbeb6.md`
- `docs/coordination/reviews/sharon/ENG-SKILLS-REVIEW-ecf2b5cc.md`
- `docs/coordination/reviews/sharon/F1R1B-97a40ebb0e52a2f0ba558418426f9fc5d71aca4b.md`
- `docs/coordination/reviews/sharon/G2-ROWS-SHARON.md`
- `docs/coordination/reviews/sharon/HANDOVER-MONDAY-A2A-C.md`
- `docs/coordination/reviews/sharon/INFRA83-SAFETY-c1f04845.md`
- `docs/coordination/reviews/sharon/J12-L155-STAFF-CARD.md`
- `docs/coordination/reviews/sharon/J8-L151-L149-ACCESS.md`
- `docs/coordination/reviews/sharon/KB-A-RESTRICTED-REPOSITORY-PROPOSAL.md`
- `docs/coordination/reviews/sharon/KB1A-CONFIDENTIALITY-1c4c2f00.md`
- `docs/coordination/reviews/sharon/KB1B-DAISY-H-a2aeb1b5.md`
- `docs/coordination/reviews/sharon/L1F2-DELTA-9db58dd51aa4f785741bbb2e9fa33c76312b57d5.md`
- `docs/coordination/reviews/sharon/L1F2-e27f4a77a10c7c448170bb2851462e4561daadf7.md`
- `docs/coordination/reviews/sharon/L1F4-3a63a2b2158ea4834c1f12653c864baf157c0dd5.md`
- `docs/coordination/reviews/sharon/L1F4-DELTA-7e42db9690486e82aab45dcdc4fc1ea5ebb68945.md`
- `docs/coordination/reviews/sharon/L1F4-INTERIM-ea3c4b6f1d10a2a01281f16e8cce893235bfbef2.md`
- `docs/coordination/reviews/sharon/LOOKBACK-4.0.md`
- `docs/coordination/reviews/sharon/PART2-EVIDENCE-RULING.md`
- `docs/coordination/reviews/sharon/PART2-VERDICT.md`
- `docs/coordination/reviews/sharon/PART2-VERIFY-ROWS-1-3-4.md`
- `docs/coordination/reviews/sharon/PLANNING-AUDIT-42-45-50-63c66ba9.md`
- `docs/coordination/reviews/sharon/PR37-CLAUDE-MD-INDEX-77884df5.md`
- `docs/coordination/reviews/sharon/PR38-KUNCI-ANTHROPIC-64a7eb17.md`
- `docs/coordination/reviews/sharon/PR39-API-RUNNER-5ade208c.md`
- `docs/coordination/reviews/sharon/PR42-KB-CONSOLIDATION-91a67bb3.md`
- `docs/coordination/reviews/sharon/PR43-KB-CONSOLIDATION-2385cc6a.md`
- `docs/coordination/reviews/sharon/R15-SHARON-ITEMS-7ba18b03.md`
- `docs/coordination/reviews/sharon/REGISTER-TESTS-F1R1B-R1-B2-R-S1.md`
- `docs/coordination/reviews/sharon/REHEARSAL-STAGE1-0ee5e36c.md`
- `docs/coordination/reviews/sharon/RESUME-NOTE-2026-11-25.md`
- `docs/coordination/reviews/sharon/RESUME-NOTE-2026-11-26-LONG-WEEKEND.md`
- `docs/coordination/reviews/sharon/RULING40-DATA-HANDLING-8ae28e78.md`
- `docs/coordination/reviews/sharon/RULING55-D1-D8-D6-7ba18b03.md`
- `docs/coordination/reviews/sharon/VERIFY-58-feb1317b.md`
- `docs/coordination/reviews/sharon/X1-DATA-WARNING-54bce354.md`
- `docs/coordination/reviews/sharon/Z-D1-GUARD-CHOSEN-f9530db0.md`
- `docs/coordination/reviews/sharon/Z0-K01-INVENTORY-c9466159.md`
- `docs/coordination/reviews/sharon/Z1-SQL-df8d84a0.md`
- `docs/coordination/reviews/sharon/Z2-8614bd26.md`
- `docs/coordination/reviews/sharon/Z5-S01-4dbb448f.md`
- `docs/coordination/reviews/sharon/Z8-R15-CLASSES-36299159.md`
- `docs/coordination/reviews/sharon/Z9-EQUIVALENCE-9a819a7c.md`
- `docs/coordination/reviews/sharon/Z9-PROMOTION-0237cf2a.md`
- `docs/coordination/reviews/sharon/ZUX-WORKFLOW-SASARAN.md`

## PR #46 (head 7b3e94d541a6bc4bbfe30b92f6c635eaa307862a): PASS (2026-12-01 ~16:20Z)
- **163 added files, exactly the approved set,** compared blob by blob:
  - the 149 §1 files are identical to d0174ee5;
  - the 14 redacted copies are identical to `drafts/1b-redacted/` at bc3ef76b, at their plain paths;
  - the file set equals the expected list, with nothing extra.
- **Not present:** AUDIT79-L78, AUDIT79-L112, SCANNER-EMAIL-RULE-SPEC and `drafts/`.
- **required: ci green on 7b3e94d5, read from the API.**
