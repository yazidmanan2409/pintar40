# HANDOVER · the current state of PINTAR

**As of 18 Dec 2026, main `c55a937a` (S2b, PR #133, pinned to `66bb8022`) (updated by Pete from the plan of record and the merge reports; TO VERIFY: Bob, before it is declared current).** Earlier text: 7 Dec 11:50Z (Bob). Refreshed at every completed milestone; that is a closure condition (ACTIVE-GOVERNANCE §2 and §4, owner 7 Dec). **Read this first: on main, the plan of record and the other working records are older than their live copies on `claude/bob-41-master-plan` (see [README §4](README.md)); a handover that quotes «on main» must say which copy it read.** **If this date is old, read the latest entries of the plan of record** (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`) on the working branch `claude/bob-41-master-plan`. Until the next consolidation, they are work in progress.

## 1 · Versions

| | Where | State |
|---|---|---|
| **main** | `c55a937a` (S2b, PR #133, pinned to `66bb8022`; before it the docs PRs #132 and #134 and `1174b864`; `5afa9f54`: unit 19, PR #127, pinned to `02065f25`; before it `4af3a2bd`, the knowledge-base refresh with D2, PR #129; `298e23c0`: D2, PR #120; before it `f643386cd`, the docs PR #119; before it D1, PR #116, `18cdd644`; before it the docs PRs #117 `e70fca82` and #115 `92b56971`; the guard unit, PR #109, `eff773d5`; L2, PR #107, `d73f7fc7`; S2a, PR #105, `05773d26`; before them `62911280` (the docs trim to KB-A, PR #96; before it `ef43813b`: L1, PR #94; `96367553`: CI-T3, PR #95; `1dbd4144`: S1, PR #93; then `666a6336`: CI-T2, PR #91, pinned to `7a55462f` after Sharon's FINAL; before it `901a6647`: CI-T1, PR #90, pinned to `a1f4c4c3`; before it `e9df266c`: M1, PR #89; before it K1, PR #88, `710b5148`; H1, PR #86, `86acf88b`, merged 15 Dec 23:52Z; before it `5576e3e6`: F1, PR #84, with the register row PR-28, PR #83; before them W1, PR #82, `1c3d6829`; P1, PR #81, `8598a1e5`; E7b, PR #79, `407c5eed`) | main ci on `1c3d6829`: success, 19/19 (plan of record, 14 Dec 19:34Z); on `5576e3e6`: success, 19/19 (run 49417829408, read by Bob 15 Dec 00:15Z); on `86acf88b`: success (run 49677782822, read by Bob). **On `710b5148` main ci was cancelled by the selftest job's 30-minute limit** (tests ran, no re-run); **main ci 49717493288 on `e9df266c` (the M1 merge) was also cancelled at the old limit with tests running (no re-run).** CI-T1 (PR #90, owner-approved) raised the limit to 45 minutes and merged as `901a6647`. **K1 and M1 are CLOSED** (Sharon, 16 Dec 06:08Z) on main ci run 49725251202 (push on `901a6647`): success at 06:00:13Z, 19/19 jobs, selftest 23.4 minutes. The exact commits are K1 `710b5148` (#88), M1 `e9df266c` (#89) and CI-T1 `901a6647` (#90); the two earlier main runs stay recorded as cancelled at the 30-minute limit, not re-run. CI-T2's own pull_request ci (run 49725514008) passed 19/19, selftest 22.8 minutes. Main ci on `62911280`: success, 19/19, attempt 1 (plan of record, 17 Dec 01:21Z). Code, migrations, CI and skills: always read main |
| **staging** | `pintar-staging`, migration **337**, latest `20270202100000` | Every unit to P1 is closed on staging (W1 has no migration). Synthetic data only |
| **production** | `pintar-prod`, migration **111** | **Untouched** (last stated in the plan of record, 8 Dec; TO VERIFY: Bob). Every promotion needs the owner's separate authorisation; gate PR-22 is open |

## 2 · Active work

- **Audit 79 Part I, AR-E: complete, 17 of 17 units** (E7b closed 14 Dec 05:28Z). Closed since 7 Dec, in order:
  - **AR-D2** (the /pimpinan grid integrity, owner option A): merged 7 Dec, main `18e238b9`, closed on staging 7 Dec 18:02Z.
  - **AR-D3** (the chapter figure across tests, a preventive guard): merged 8 Dec, PR #61, main `5d0e2fb1`, staging 326.
  - **KC1** (key-correction rule): merged 8 Dec, PR #63, main `ec4b494a`, staging 327. KC2 was withdrawn as a walk gap, not a defect.
  - **AR-E, E1 to E7b**: E1 (#65), T1 (#66, test-world collision), E2a (#67, content check; E2b closed as a check), E3a (#64), E3b (#68, test-only), E4a (#69, Pustaka and the owner page), E4b1+E4b4, E4b2, E4b3, E4c (#71), E4d (#74), E5, E6 (test-only), E7 (#77, key reports), E7b (#79, the head-of-department reporting screen).
  - **#80**, the CI proof-reuse gate repair (14 Dec): the historical lookup is skipped for PRs to main; an unreadable job list is never proof.
- **AR-F/G/H as restructured: approved by the owner on 14 Dec (decisions 1 to 8 as corrected; 9 to 11 stay deferred), merging strictly in this order:** P1 → W1 → F1 → H1 → K1 → M1 → S1 → S2a → S2b → S3a → S3b → S4. No unit opens before Sharon's review for that unit; Sharon's verification-method review gates every unit. Production remains the owner's.
  - **P1: merged** (#81, main `8598a1e5`, 14 Dec 13:21Z). A least-privilege correction to the read policies on the tables that hold presented questions and learners' answers: migration `20270202100000`, no grant, function or registry change. Staging AFTER matched (337).
  - **W1: merged** (#82, main `1c3d6829`): every user-facing sentence is filled by one helper, its gaps named and its values as text, with static rules and a lookup check. Main ci 19/19 on `1c3d6829`; Sharon's closure line was pending at 19:34Z.
  - **F1: merged** (#84). The randomisation proofs (test-only, eight ids) and the shared form-error foundation. **PR #83** (merged) adds the readiness-register row PR-28 (docs only).
  - **H1: merged** (#86, shared layout components and pin-pill classes; no migration).
  - **K1: merged** (#88, `710b5148`): a learner's own screens speak «kamu» in a primary school. **M1: merged** (#89, `e9df266c`): the sign-in and recovery screens, including the reopening-request form.
  - **CI work before S1 freezes** (owner-approved 16 Dec): CI-T1 raised the selftest limit from 30 to 45 minutes (#90, merged); CI-T2 (#91, merged `666a6336`) adds a diagnostic and an earlier, read-back port reservation for CI-W54322 and is **not a root-cause fix**.
  - **S1: merged** (#93, `1dbd4144`: Studio forms say a refusal by its field; nothing typed goes into a response). **CI-T3: merged** (#95: the Mailpit sink is pulled from GHCR, pinned by digest, after the registry refused the image). **L1: merged** (#94: no log carries the database's or Auth's own message). **Docs trim: merged** (#96: restricted detail moved to KB-A, platform identifiers removed from public records; a records change, not a unit).
  - **Units (owner's count, 17 Dec):** 19 in all; **16 done** (P1, W1, F1, H1, K1, M1, S1, CI-T3, L1, S2a, L2, the guard unit, D1, D2, unit 19, S2b; the units merged on 17 and 18 Dec are set out in §2a). **Unit 19** (start-ownership database tests; approved by the owner on 17 Dec) merged on 18 Dec, ahead of S4, because it is tests only. **Still ahead, in this order:** S3a (Mengajar) → S3b (learner and certificate pages) → S4 (everything left, route by route), the last unit of 4.1. **A2A-L03** (a timing race found in H1's first run) is its own unit on main, not part of H1.
- **Still open for the owner:** decisions 9 to 11 of the F/G/H plan; the narrower head-of-department read (scope and placement); the Paper contract (approved in principle, no implementation); Revision 3.4 (a proposal).
- **Awaiting the owner's merge:** PR #57, the one-line CLAUDE.md clarification (open at last record; TO VERIFY: Bob).
- **Then:** Audit 79 Part II; rationalisation (see [I-roadmap](I-roadmap.md)); then 4.5.
- **Pace:** normal pace resumed 14 Dec 21:25Z (owner), after an economical night; the day-close rule (save sessions, do not renew) applies when the owner calls it.

## 2a · Units merged on 17 and 18 Dec, by the owner's six headings

*(Owner rule, 17 Dec: a unit is complete only when its knowledge-base update is on main. Facts are from each unit's pull-request text; "TO VERIFY" marks what that text does not state.)*

**1 · Implementation and architecture**
- **S2a** (PR #105, `05773d26`): Studio's form pattern lifted into the shared layer (`FormAksi`, renamed from the Studio form) and applied to Konfigurasi: a refusal is said at the form that was pressed, by the field when its code names one from the form's closed list; typed text comes back from the tab's own storage, never from the address, through one allow-list (`src/lib/isian.ts`: default not restored; passwords, codes, confirmations and files never); the page reads every word in the reader's language. Nothing in `supabase` or `.github`.
- **L2** (PR #107, `d73f7fc7`): the assessment engine's thrown database message is closed: the text crosses only as a contract token; the code and detail stay intact. No migration, no words.
- **Guard unit** (PR #109, `eff773d5`): test floors for every runner (manifest runners plus the plants, red-case, database-suite and, after D1, browser entries); strict in CI (a test lost as a «skip» is a failure of the floor itself); a rule for platform identifiers in the tree (GU-I01); a static preflight mode (`--statik`); a parity table between preflight steps and CI jobs; the log rule read by binding with the compiler API.
- **D1** (PR #116, `18cdd644`): the row-link and section primitives, the tokens listed once, the browser layer `audit/blok.mjs` run in the journeys' final pass with no workflow change (steps D1B and D1P), and the scan that keeps review annotations out of production (source and built output); the Konfigurasi menu lists adopt the row-link (chevron at the row's right edge).
- **D2** (PR #120, `298e23c0`, pinned to `90150b13`): the decision card as one component with three kinds, extending `MenungguAnda`; its rows are D1's row-link; the administrator's «Yang menunggu» block on Konfigurasi (six kinds: import, accounts with the pending sub-list, class, studio, attempt requests, key-correction notices) moves onto the card; /pimpinan draws the card as its headline and no separate count line above it (the repetition and the mislabel go together; each row's count is its own kind's). A failed read keeps today's behaviour. The journey step B4-W8 and the staging walk read the card row, not the retired block.
- **Unit 19** (PR #127, `5afa9f54`, pinned to `02065f25`; tests only): who may start a sitting, held by the database's own refusal. Executed tests through `start_learning_session` as the real signed-in learner (role `authenticated`, never the service role), each case in a rolled-back block: U19-K00 the control (the learner's own valid assignment starts one sitting), U19-K01 an assignment of another class of the same school, U19-K02 another school's assignment, U19-K03 the learner suspended, U19-K04 no sitting afterwards and no identifying detail in the words. The rows ride in the existing R1 gate (`selftest/db/r1.sql`, additions only), so no workflow change was needed. Nothing under `supabase/`, `.github/` or `src/` changed.
- **S2b** (PR #133, pinned to `66bb8022`; Pendataan, Pimpinan, Dekan on the design blocks): the leader's objectives and competency list shows every row (the cut at eight is gone); a withheld figure reads «{name}. Belum dapat disimpulkan.» alone, with no learner count and no cause, on both row kinds that printed one, and one neutral sentence per withheld block; the leader's class view carries no class count of any kind and reads the same for nobody, one learner and too few, with the class participants figure left out by one authority (`src/lib/peserta-kelas.ts`, used by the leader's evidence read and the class report); the school summary's cohort lines and the per-class readiness lines are the phrase alone for a leader, the roster headcount line is removed from the leader's «Per kelas» view (it stays on the administrative pages), and 21 cause-bearing keys are retired; one section primitive (`Bagian`, with a screen-reader word and letter beside the decorative badge) on Pendataan, Pimpinan, its branch page and the school summary; row-links on Pendataan's history and Pimpinan's «Lanjut»; «Kesiapan bukti» loses the blue and its sentence is drawn once. The whole-school Murid total keeps its count, and the whole-school nobody-versus-few distinction stays. Same-school fixture work in the route test led to one change on the class report entry so that every kind of class id answers alike. Nothing under `supabase/` or `.github/`.
- **Docs** (PRs #115 and #117): internal planning documents moved out of the public tree; status statements replaced by a pointer to the restricted repository. A records change, not a unit.

**2 · Owner decisions and rationale**
- Order approved 14 Dec: S2a → L2 → guard → D1 → D2 → S2b → S3a → S3b → S4. Design Rules Version 1 approved 17 Dec. Unit 19 approved 17 Dec; its owner-requested outcome (18 Dec): no defect in the shipped function, the three refusals verified by the database's own words, the plants red first, no code changed. The new tests ride in the existing R1 gate rather than a new gate, because a new plant gate would need a red-case group in the CI workflow, which is the owner's change (Bob and Sharon). S2b rulings (18 Dec): a leader's class view carries no class count of any kind (owner's refinement 1; Bob's ruling of 17 Dec), including the roster headcount beside a withheld result (Bob and Sharon, 18 Dec: it lets a reader infer the cause); the Dekan summary and the branch page are completed in S2b, not left for later (Bob); a lettered section is read aloud as «Bagian A» (Bob). The proportionality principle (17 Dec) and the rule that a unit's KB update is part of completing it (17 Dec). The docs moves were approved by the owner as a confidentiality sweep (17 Dec); the restricted copies are the owner's. D2: «Perpindahan» stays out (no read exists); the count line above the card on /pimpinan is dropped (the card is the headline), agreed by Second Eye and accepted by Sharon as a presentation change.

**3 · Verification evidence, by sha**
- **S2a** `5e112351`: static 771 passed; complete CI run 50033301753 `success`; journeys 50034194745 `success`; Sharon's FINAL at `5e112351` (record time 11:24Z).
- **L2** `d328ac2f`: static 775 passed; CI run 50068379773 `success` (19 of 19 jobs, selftest 1873 passed); journeys 50069320431 `success`; Sharon's FINAL at `d328ac2f` (record time 17:08Z); merged pinned to main `d73f7fc7`.
- **Guard unit** `abe97059`: static 782 passed; CI 50114831337 `success`; journeys 50116217730 `success`; Sharon's FINAL at `abe97059` (record time 18:20Z) with a named residual: two runners are not in CI (an owner workflow request).
- **D1** `2bde2ad3` (the final docs-only head over `70c4995a`): static 795 passed; Z-UX walk D1-r1 at `70c4995a` PASS (28 checks, 0 red, 6 of 6 plants; the chevron 12 px from the right edge on every row, spread 0); CI 50140388458 and journeys 50141718778 `success` on `70c4995a`; on `2bde2ad3` CI 50151083974 `success` (19 of 19 jobs, selftest 1893 passed) and journeys 50152286501 `success` (D1B 28 checks 0 red; D1P 6 of 6 red as expected); Sharon's FINAL at `2bde2ad3` (record time 21:17Z): no BLOCKER; NOTEs: a momentary chevron shift, the D1P title; LATER: three review markers; merged pinned to main `18cdd644`.
- **D2** `90150b13` (frozen head; Merge #120 is `298e23c0`): CI 50187265195 `success` (19 of 19 jobs, selftest 1902 passed, 0 failed, 0 skipped); journeys 50187885760 `success` (administration walk 13 of 13 including B4-W8; D1B 32 checks 0 red; D1P 7 of 7 plants red as expected); D2-U01..U07, D2-K01 and K02 pass; Z-UX walk D2-r1 PASS; Sharon's first read at `93792083` held one BLOCKER (D2-J1: the journey B4-W8 was not swept with the screen), fixed at `3d347c68`; Sharon's FINAL at `90150b13` (read 18 Dec 00:41Z): no BLOCKER. CI's first red on `93792083` appears to be the carried timing race A2A-C716 (A2A-L03) (Sharon's reading, not walked), green on the final head.
- **Unit 19** `46512f5e` (CI and journeys on it), carried to `02065f25` by a plain merge of main with nothing outside `docs/` changed: CI 50197831510 `success` (19 of 19 jobs, selftest 1907 passed, 0 failed, 0 skipped; U19-K00..K04, R1-K01..K03 pass); journeys 50198290670 `success`; on `02065f25` CI 50209916067 `success` (19 of 19); each new test shown to fail when its rule is removed (plants harness, 5 of 5 proved); floors db 531 → 536, plants 195 → 199. Sharon's FINAL at `46512f5e` (read 18 Dec 02:02Z), carried at `02065f25` (03:13Z): no BLOCKER, no defect in the shipped function. Her first read of `415afb2f7` held a BLOCKER (U19-J1: a test relied on seed state), fixed at `04ad7b6d` and shown red first and green after on a fresh database.
- **S2b** `66bb8022` (the frozen head; CI and journeys on that exact sha): CI success (19 of 19 jobs, read by Sharon at 11:49:56Z), journeys success (11:35:20Z); the spec `docs/post-4.1/S2B-SPEC.md` was read and passed FINAL by Sharon at `1cc37ec0` (after her findings S2B-J2 and S2B-J3 were added to it); her content FINAL on the build at `66bb8022` (18 Dec 11:57Z); Z-UX's walks found Q1, Q2 and W1, all fixed on later heads; static preflight seven PASS, the complete manifest with the database up 1787 passed, 0 failed on a freshly reset database (the author's reading); the standing enforcement is S2B-U12 (a sweep by call and by import, with plants), S2B-U05 (byte identity across causes), S2B-J01 and J02 (real routes) and S2B-U14 (classes of 1, 2 and 30 read alike). Restated tests carry a `RESTATED, S2b` comment (old, new, why).

**4 · Known limitations and deferred work (LATER)**
- S2a: «Minta pindah» keeps its refusal at the section line and does not restore its typed reason (a named limit). Guard: the journeys count floor and the CI red-case count need a workflow change (the owner's); recorded as open. D1: the «Dijawab …» review notes, review-page mock names and reader-pair labels are not keyed yet. D2: the «Perpindahan» row is out, no read exists. **D2 NOTEs (Sharon, FINAL):** the notices section on /konfigurasi has the same accessible name as the card heading; the print selector `[data-menunggu] [data-menunggu-anda]` is broader than needed; A2A-C716 (A2A-L03) is a carried timing race, red once and not fixed, only not seen again. **Unit 19 NOTEs (Sharon, FINAL):** one test sets up another school's assignment inside a rolled-back block (acceptable for a test; the start's own answer is the only gate under test); an assignment belongs to a class or cohort node, not to a named learner, so «another learner's assignment» is tested as a node the caller has no active membership under. **Unit 19 fixture fix:** a test relied on leftover local data and was red on a fresh database; it now builds its own. **S2b LATER:** the school-wide Murid card in its absent state lacks «di sekolah ini» (Z-UX and Daisy NOTE); about 19 route tests read streamed pages without the shell-resolving helper (Sharon); the working-dot chevron shift, the three review-marker keys, «Perpindahan», the learner result (moved to S3b), a calculation date; route tests of a streamed page must resolve the page before comparing (the helper was fixed in S2b; any other route test that strips scripts before resolving would have the same weakness). **D2 gaps (Z-UX, not walked; LATER):** the card on /studio/integritas (drawn only when notes wait in a part of the school the working context leaves out; no persona has that state; the page's own branch has no walk); the rows «tanpa kelas» and «kesempatan» on the administrator's card (no fixture gives a count above 0; words covered by D2-U04 and D2-U06, the latter at 1, 5 and 25 in both languages); an administrator with nothing waiting (card absent; covered by D2-U02 on the component, not the page); the old block's link targets were not read on the base (walked on the new side only); print was walked as visible or not per page, not as a paper proof.

**5 · Dependencies and current status**
- Next: S3a → S3b → S4 (the last unit); 16 of 19 done. The docs queue (#110, #111, #104, #102 and Bob's records) resumes after S2b merges. Docs: #125 and #126 are rebuilt next on the then-current main, one at a time. Docs pull requests merged on 17 Dec: #115, #117 and #119 (`f643386c`, the second status-pointer set). Still in review: the mailbox wording, the settings and permissions inventory, the handover packs, Daisy's records.

**6 · Superseded**
- The earlier line «S2a in build» and the «9 done» count above are superseded by this section and §2 (kept as history in the git record). The internal planning documents' former paths are superseded by the pointer.

## 3 · The team and how work moves

- **Roles and current sessions:** `docs/coordination/handover/` has one pack per role (Bob, Second Eye, Sharon, Daisy, Z-UX, Pete), a README with the standing constraints and messaging mechanics, and RECONCILIATION.md.
- **Sessions** are renewed from the packs at a completed batch, or saved and continued at a day close (owner, 8 Dec). A new session passes the three-point continuity check:
  1. its sources;
  2. its exact task and commit;
  3. its acceptance conditions and prohibited actions.
  The outgoing session first reconciles its knowledge into the permanent records (mandatory, owner 7 Dec).
- **Proportionality (owner's standing principle, 17 Dec):** material against theoretical risk, essential against desirable, blocker against later; a reasonable residual risk is accepted. No gold-plating in specifications or documents; a review finding is labelled **BLOCKER**, **LATER** or **NOTE**. After each unit merge this handover gets one short refresh (it may ride with the next docs PR).
- **Entry conditions apply throughout** ([B · Governance §2b](B-governance.md)): every assignment and verdict is pinned to «unit-rN @ sha» after a freshness check against the plan of record's ACTIVE REVISIONS block; one full-suite result is quoted on the tree S2 freezes (the preflight's own line counts); a pull request's head commit carries no «[skip ci]»; no two parties wait on each other.
- **Each batch, in order:**
  1. the pre-settle checklist;
  2. Z-UX's independent walk on the exact remote head;
  3. Daisy;
  4. Sharon MET;
  5. «settled»;
  6. the PR, with ci and journeys once;
  7. Sharon FINAL from the API;
  8. a merge commit at the exact sha;
  9. staging AFTER and Sharon's verdict;
  10. the owner informed;
  11. ~~the knowledge base made current~~ *Paused as a closure step by the owner on 7 Dec 19:10Z; the KB is refreshed in its own pass (this one, 14 Dec).*
- **Standing instruction (owner, 8 Dec):** Bob leads and assigns. Any team member may open pull requests for assigned 4.1 work; **only Bob merges**. Protected files, security safeguards and production restrictions are unchanged. Reserved to the owner: production releases, spending, material scope changes.
- **Pushing:** a full local `npm run preflight` first; the last line quoted with the head (standard practice since 7 Dec). The preflight's database half also runs in CI.
- **Local evidence:** `npm run preflight` and `scripts/dev/siap.sh`. siap.sh pulls images by the lock's digest and verifies them against the lock (C2/C3).
  - Local database results from a run whose log shows «digests ok» may be cited on the pinned stack, with the log attached.
  - They never stand in for ci.

## 4 · Knowledge base and continuity

- **On main:** the domain pages A to J and the reference pages.
- **The 7 Dec consolidation (PR #56, with waves 2 to 4) brought:**
  - governance;
  - the plan of record and the ledger to 7 Dec;
  - the handover packs and RECONCILIATION;
  - Rev 3.4 PROPOSED;
  - the roadmap direction documents;
  - DEV-SETUP §9a.
- **Gap 2, setup from zero:**
  - the 7 Dec test drive reported three placements for DEV-SETUP corrections (plan of record, 7 Dec 12:32Z); whether they are applied is TO VERIFY: Second Eye;
  - a fresh session must still run DEV-SETUP from zero, green, to close it.
- **Still on branches**, to come through their owners:
  - Sharon's public review records since PR #46;
  - Daisy's current word lists and reviews (`lane-daisy`, with its working branches). **The owner decided on 16 Dec that this lane's history stays intact: no rewrite is authorised;**
  - Pete's design direction (`docs/design/ux-elevate`, proposals; standing headers added 7 Dec; in PR #56, so on main once that merges; TO VERIFY: Bob);
  - the walk tooling and guards (`claude/audit-79-world`, through a scripts/dev PR).
- **The restricted repository (KB-A)** was created by the owner on 17 Dec and holds the first restricted records, copied in by him and verified by fingerprint; Sharon maintains it. The public records were then trimmed (#96). What it holds is not described here (TO VERIFY: Sharon).
- **Sol's two assessments** come once the gaps close (KB-F).

## 5 · Known faults and traps

- **CI-W54322**, the Docker port already in use: infrastructure. A job gets one re-run at most, and only when it died before any test body ran.
- **The hosting reclaims an idle sandbox** and reboots it on the next message (23 of 23 boots). siap.sh recovers. A build straight after recovery can fail once.
- **Message latency:** a sleeping session reads a message 20–40 minutes late, sometimes after its correction. Every instruction names the exact sha it applies to.
- **A job gets one re-run, and only after the failure has been read.** On 14 Dec the single re-run was spent on a persistent upstream error; diagnose first ([J-lessons](J-lessons.md)).
- **Test-world collisions** between fixtures made main ci red once (8 Dec, repaired by T1): fixtures must carry distinct codes.
- **Baseline-count tests** (the migration count in `selftest/experience.test.ts`) move with every migration. When two PRs each add one, the second to merge updates the count.

## 6 · Waiting on the owner

See ACTIVE-GOVERNANCE §7 and `docs/roadmap/DECISIONS-TO-TRACK.md`. In short:
- production authorisation (PR-22);
- decisions 9 to 11 of the F/G/H plan (deferred by the owner);
- the placement of the narrower head-of-department read, which waits for Sharon's accepted dependency inventory (`93c5a666`) and her four additions;
- the Paper / Post-Assessment recommendation: approved in principle with ten refinements for future roadmap reconciliation; Revision 3.3 is unchanged;
- merging PR #57;
- creating the restricted repository;
- approval of Roadmap Revision 3.4, which is a proposal until then;
- R-2 retention and deletion, with counsel.
