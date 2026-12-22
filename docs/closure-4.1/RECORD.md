# PINTAR 4.1 · closure record (closure directive)

**Owner of this record:** Pete. **Directive:** `docs/closure-4.1/DIRECTIVE.md` (branch `claude/quirky-meitner-a04smj` at `591bc3e6d`). **In progress:** ~~sections F, G, J and K opened~~ sections A, F, G, J and K opened; the other sections follow. Section A’s detail is in `MATRIX.md`.

**Status words:** VERIFIED PASS · FAIL · UNVERIFIED · EXCEPTION PROPOSED · EXCEPTION ACCEPTED · NOT APPLICABLE. Every row starts UNVERIFIED. A row passes only after someone other than the builder has seen it on the final version. No candidate version is fixed yet.

## A. Requirements reconciliation (lead: Pete; independent review: Bob and Sharon)

| Reference | Authority | Expected behaviour | Implementation | Verification method | Observed result | Evidence | Candidate SHA | Independent reviewer | Disposition |
|---|---|---|---|---|---|---|---|---|---|
| A01 | Directive A | Every approved 4.1 requirement is in one inventory. | — | each approved source read line by line; the sources and their readers are listed in `MATRIX.md` | 752 requirement rows: 715 UNVERIFIED, 14 FAIL, 12 EXCEPTION ACCEPTED, 11 NOT APPLICABLE. No listed source is left unread. Execution records and evidence folders of `docs/completion-4.1/` were not read; the Chief Architect accepted them as evidence, not a source of requirements. One reader, one pass: completeness is not shown | `MATRIX.md`, «Approved sources» | — | — | UNVERIFIED |
| A02 | Directive A | Each of the 19 original units is reconciled against its approved scope. | — | unit tables of `MATRIX.md` | All 19 units have rows. ~~Nine are taken item by item; ten have one row each, not yet reconciled item by item.~~ All are now taken item by item (UN-01 to UN-24 for the last ones; W1, K1 and L1 had rows). **Limit:** the 14 December consolidated plan is not in the repository, so a difference between it and the recorded approvals cannot be seen. Open in the new rows: one walk with no record (UN-16), two test runners CI does not run (UN-21) | `MATRIX.md`, «The other units» | — | — | UNVERIFIED |
| A03 | Directive A | Every later approved correction and supplementary work is accounted for. | — | corrections and owner-answer sections of `MATRIX.md` | Correction rows (C-), the owner’s answers of 22 December and the database changes (DB-) have their own rows. Not yet matched back one by one from each approval to a row | `MATRIX.md` | — | — | UNVERIFIED |
| A04 | Directive A; rulings 1 to 117 | Every applicable owner ruling has a disposition. | — | the rulings file read line by line; one line per ruling added 22 Dec | 124 ruling lines (117 numbers and their lettered parts), each with where it is held, «after 4.1» or «nothing of the product». The dispositions are the record keeper’s reading; a named row carries the status | `MATRIX.md`, «A04: each owner ruling and where it is held» | — | — | UNVERIFIED |
| A05 | Directive A | Every Audit 79 finding is reconciled. | — | the findings ledger read in full; one line per finding | All 170 ids of the ledger have a line: where it stands and what holds it. «Held» is by reading: nothing run or walked, no fix undone to see a test fail (PT-01) | `LEDGER-TABLE.md` | — | — | UNVERIFIED |
| A06 | Directive A; Design Rules Version 1 (owner, 17 Dec) | Version 1 is reconciled against the approved document itself. | — | the README and block pages read line by line; the 74-page check judged from the walker’s captures | Rules entered as DR-01 to DR-15; the check gave 44 rows. Not every capture was read (PT-02), and the walk could not reach B2, B6, B11 and page 13 beyond its refused state | `MATRIX.md`, `DESIGN-CHECK.md` | — | — | UNVERIFIED |
| A07 | Directive A | Omitted, narrowed, misread or deferred requirements are named. | — | rows found by the source reading; the earlier omission rows | 14 rows read ABSENT on main: OD-21, SR-11, SR-19, AD1-14, AD1-26, TP-31, TP-32, TP-35, TP-38, PoR-19, PoR-22, ZO-04, XA-01, CP-07 (CP-07 has since moved to the release list). Omission and narrowing rows of the corrections table stand with the owner’s answers. A code reading is a hypothesis until walked | `MATRIX.md` | — | — | UNVERIFIED |
| A08 | Directive A | Every exception has an identifiable owner decision. | — | each row carrying «EXCEPTION ACCEPTED» read | 16 rows carry the words (12 count as that status; the other four also hold a part still UNVERIFIED); each names the owner’s answer of 22 December. C-22, DC-10 and DC-33 are accepted on a condition, still to be seen on the final version | `MATRIX.md`; `VERIFICATION-SHEET.md`, «Conditions on accepted exceptions» | — | — | UNVERIFIED |
| A09 | Directive A | Nothing is marked complete only because its unit merged. | — | status columns counted by the checker | No row is VERIFIED PASS, so none rests on a merge. The first-pass unit rows that cite a merge stay UNVERIFIED | `scripts/closure/periksa-catatan.mjs` | — | — | UNVERIFIED |
| A10 | Directive A | Contradicted, obsolete or superseded requirements name their replacements. | — | each NOT APPLICABLE row read | 11 rows: S2b-02, OD-01, SR-01, SR-30, SR-37 name the text or ruling that replaces them; CP-07 and D2-02 where they moved; C-97, D-16, W-04 why they are not a requirement; S3b-09 rests on its own condition. The struck text of the other rows was not checked one by one | `MATRIX.md` | — | — | UNVERIFIED |
| A11 | Directive A | No deferred 4.5 or 5.0 requirement is shown as delivered. | — | code read for the deferred AI capabilities | Deferred AI capabilities: no screen presents one as available; some refusal lines speak of a school’s allowance. **Not checked:** the public website draft, handbook material outside `main`, and the other 4.5 subjects. Not yet seen on screens | `MATRIX.md`, «Deferred AI capabilities» | — | — | UNVERIFIED |

Read against `main` `7ced3343`, which is not yet the candidate.

## F. Design Grammar Version 1 (lead: Pete and Daisy; independent visual verification: Z-UX)

| Reference | Authority | Expected behaviour | Implementation | Verification method | Observed result | Evidence | Candidate SHA | Independent reviewer | Disposition |
|---|---|---|---|---|---|---|---|---|---|
| F01 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Reconcile every approved design rule against its original source. | — | — | — | — | — | — | UNVERIFIED |
| F02 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Account for all 74 identified pages and establish inventory completeness. | — | — | — | inventory draft: 74 pages and 12 surfaces and forms (`docs/post-4.1/DESIGN-V1-INVENTORY-DRAFT.md`, branch `claude/design-v1-status`) | — | — | UNVERIFIED |
| F03 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify desktop and mobile presentation. | — | — | — | — | — | — | UNVERIFIED |
| F04 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify Indonesian and English presentation. | — | — | — | — | — | — | UNVERIFIED |
| F05 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify relevant differences between roles. | — | — | — | — | — | — | UNVERIFIED |
| F06 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify sign-in, activation, loading, empty, error and refusal states. | — | — | — | — | — | — | UNVERIFIED |
| F07 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify printed views. | — | — | — | — | — | — | UNVERIFIED |
| F08 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify headings, hierarchy and primary actions. | — | — | — | — | — | — | UNVERIFIED |
| F09 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify navigation and row-link affordances. | — | — | — | — | — | — | UNVERIFIED |
| F10 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify shared decision-card conventions. | — | — | — | — | — | — | UNVERIFIED |
| F11 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify evidence-basis information, including relevant assessment, population and time context. | — | — | — | — | — | — | UNVERIFIED |
| F12 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify participation presentation against the approved rules. | — | — | — | — | — | — | UNVERIFIED |
| F13 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify pass conditions and assessment result presentation. | main `35fac7b16` | code reading; not walked | Sharon, by code reading: a sitting that ran out of time, never handed in, is counted as handed in on the «who» page, the pupil page and the professional-learning record (C-65) | `CLOSURE-B-KNOWN-ANSWER-SETS.md` P05, P07 (branch `claude/gracious-lamport-0m1qjr` at `fa19f84b4`) | — | Sharon | UNVERIFIED |
| F14 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify sufficient, insufficient and withheld evidence presentation. | — | — | — | — | — | — | UNVERIFIED |
| F15 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify approved educational terminology. | dictionary at main `35fac7b16` | dictionary read; nothing run or rendered | ~~Daisy, word for word: «1. FAIL on main: agreed words are not built. 91 of 92 rows of args-harapan.json differ and the 92nd key is absent; 5 of 5 in ars4-harapan.json differ (lane-daisy-k1-prep). I found no pushed S4 candidate.» «2. FAIL: EN «Educators'» is retired (school / teacher only, L-24): pengembangan.eyebrow and config.struktur.untuk_guru are drawn: «Teachers' professional learning».» «3. FAIL: pengembangan.tercapai / belum_tercapai «Tercapai» / «Belum tercapai» («tercapai» alone is retired): «Mencapai target» / «Belum mencapai target», «Reached the target» / «Not yet at the target»; if that result is certifying, «Lulus» / «Belum lulus». Which it is I did not check.»~~ Daisy’s later version replaces it (22 Dec): (1) 97 agreed rows not built, all planned (96 in S4, 1 in the assessment unit): no correction id. (2) EN «Educators’» is retired: pengembangan.eyebrow, config.struktur.untuk_guru → «Teachers’ professional learning» (C-55). (3) «Tercapai» / «Belum tercapai» → «Mencapai target» / «Belum mencapai target», or «Lulus» / «Belum lulus» if the result certifies: by reading, it does (C-56). | Daisy’s read, 22 Dec | — | Daisy (words) | FAIL |
| F16 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify readable layouts without obscured or overlapping content. | — | — | — | — | — | — | UNVERIFIED |
| F17 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify accessible keyboard navigation, labels and relevant screen-reader behaviour. | — | — | — | — | — | — | UNVERIFIED |
| F18 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify that no displayed instruction promises an action or outcome PINTAR cannot deliver. | dictionary at main `35fac7b16` | dictionary read: ~~772~~ 965 of 4,360 rows (3,395 not read, UNVERIFIED); code read only where a sentence was doubtful; nothing run or rendered | Daisy: F18 FAIL. ~~Rows 1 to 5 and 7 are held until the reviewer has read them (ids C-57 to C-62); row 6 is left out on purpose.~~ Wording findings, in the reviewer’s words: row 4 «A line promises reopening with a PIN; not every account can.» (C-60); row 5 «A line says e-mails are sent; they are attempted after the reply, and an owner with no e-mail gets none.» (C-61); row 7 «The reopening line offers more than the request queue accepts.» (C-62). ~~Rows 1 to 3 are held until the reviewer has answered (C-57 to C-59); row 6 is left out on purpose.~~ Row 1 «A professional-learning participant who loses the session during a Mastery Check cannot be permitted to continue through the product.» (C-57; the reviewer’s fuller words are in `MATRIX.md`); row 2 «The revocation confirmation says a new certificate can be issued; for that result it cannot.» (C-58); row 3 «A Studio setting for working offline is saved and has no effect.» (confirmed by reading; C-59). Beside row 5: «A line says two e-mails are sent; they are attempted after the reply.» Row 6 is left out on purpose. Not judged by Daisy: «Biasanya kode tiba dalam satu menit»; lapor.triase.arti_platform «tim PINTAR menindaklanjuti sisanya»; pemeliharaan.* (with C-16); other «guru» sentences on participant screens; kesehatan.judul and tindakan.ulangi / lanjut (retired words, no screen found drawing them); studio.ai.bekerja «hingga satu menit». ~~One further line is held.~~ UNVERIFIED, to be confirmed (belongs with section H): the screen says «Cadangan dan log layanan: data yang dihapus dari PINTAR masih ada di cadangan sampai cadangan itu berakhir, saat ini 7 hari.» | Daisy’s read, 22 Dec | — | Daisy (words) | FAIL |
| F19 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Account for every proposed design exception. | — | — | — | design table draft and `MATRIX.md` (correction ids C-) | — | — | UNVERIFIED |
| F20 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Reconcile final visual behaviour with the accepted Design Grammar source. | — | — | — | — | — | — | UNVERIFIED |

## G. Test integrity (lead: Second Eye; independent challenge: Sharon)

| Reference | Authority | Expected behaviour | Implementation | Verification method | Observed result | Evidence | Candidate SHA | Independent reviewer | Disposition |
|---|---|---|---|---|---|---|---|---|---|
| G01 | Directive G | Each material regression test exercises the condition it claims to verify. | — | — | — | — | — | — | UNVERIFIED |
| G02 | Directive G | Tests do not pass merely because a component exists or a page loads. | — | code reading of fifteen test files | Sharon: five are weak because nothing proves the block was drawn (`arc-c5-app` 123, `a3-layar` 159, `b1-layar` 471 and 479, `bob51` 98). Weak tests, not product faults; repair proposed with the next build | `CLOSURE-G-CHALLENGE-LIST.md` (branch `claude/gracious-lamport-0m1qjr` at `b8bdb5549`) | — | Sharon | UNVERIFIED |
| G03 | Directive G | Asynchronous interfaces are inspected after the meaningful state has resolved. | — | — | — | — | — | — | UNVERIFIED |
| G04 | Directive G | Security tests include actual unauthorised attempts. | — | — | — | — | — | — | UNVERIFIED |
| G05 | Directive G | Educational correctness tests compare outcomes with independently established expectations. | — | — | — | — | — | — | UNVERIFIED |
| G06 | Directive G | Previously discovered defects have corresponding permanent regression protection. | — | — | — | — | — | — | UNVERIFIED |
| G07 | Directive G | Critical regression safeguards demonstrate failure when the protected behaviour is deliberately broken. | — | — | — | — | — | — | UNVERIFIED |
| G08 | Directive G | Skipped tests, expected failures and exclusions are explicitly disclosed. | — | — | — | — | — | — | UNVERIFIED |
| G09 | Directive G | Test data represents the conditions the test claims to cover. | — | — | — | — | — | — | UNVERIFIED |
| G10 | Directive G | Tests do not manufacture impossible product states without clearly identifying the test's limited purpose. | — | — | — | — | — | — | UNVERIFIED |
| G11 | Directive G | The original approved assertion is preserved when tests are updated. | — | — | — | — | — | — | UNVERIFIED |
| G12 | Directive G | Outdated assertions are distinguished from genuine product defects. | — | — | — | — | — | — | UNVERIFIED |
| G13 | Directive G | Intermittent failures are not declared resolved merely because a subsequent run passes. | — | — | — | — | — | — | UNVERIFIED |
| G14 | Directive G | Infrastructure failures are distinguished from product failures, with evidence supporting the classification. | — | — | — | — | — | — | UNVERIFIED |
| G15 | Directive G | Test coverage is not misrepresented as requirements coverage. | — | — | — | — | — | — | UNVERIFIED |
| G16 | Directive G | Previously approved verification exceptions remain applicable to the final version. | — | — | — | — | — | — | UNVERIFIED |

## J. Knowledge base and human maintainability (lead: Pete; independent fresh reader)

| Reference | Authority | Expected behaviour | Implementation | Verification method | Observed result | Evidence | Candidate SHA | Independent reviewer | Disposition |
|---|---|---|---|---|---|---|---|---|---|
| J01 | Directive J | Knowledge base accurately reflects the final candidate. | — | — | corrections found since the last update are drafted and not yet on main | `docs/knowledge-base/` on main | — | — | UNVERIFIED |
| J02 | Directive J | Original owner decisions and subsequent amendments remain traceable. | — | — | — | — | — | — | UNVERIFIED |
| J03 | Directive J | Superseded information is clearly identified. | — | — | — | — | — | — | UNVERIFIED |
| J04 | Directive J | Known limitations are accurately described. | — | — | — | — | — | — | UNVERIFIED |
| J05 | Directive J | Architectural authorities and critical responsibilities are discoverable. | — | — | — | — | — | — | UNVERIFIED |
| J06 | Directive J | Development setup instructions remain usable. | — | — | — | — | — | — | UNVERIFIED |
| J07 | Directive J | Test and verification instructions reflect actual operation. | — | — | — | — | — | — | UNVERIFIED |
| J08 | Directive J | Deployment, migration and recovery instructions identify their prerequisites and authority boundaries. | — | — | — | — | — | — | UNVERIFIED |
| J09 | Directive J | An independent fresh reader can locate authoritative requirements without conversational briefing. | — | — | no fresh-reader read has been made for this closure | — | — | — | UNVERIFIED |
| J10 | Directive J | The fresh reader can identify how a requirement maps to implementation and verification. | — | — | — | — | — | — | UNVERIFIED |
| J11 | Directive J | Outstanding work is clearly prioritised, with ownership and dependencies. | — | — | — | — | — | — | UNVERIFIED |
| J12 | Directive J | Handbook drafts are preserved for subsequent continuation. | — | — | handbook work is paused until 4.1 is accepted | — | — | — | UNVERIFIED |
| J13 | Directive J | Restricted information is retained in appropriate private records. | — | — | — | — | — | — | UNVERIFIED |
| J14 | Directive J | No secret or restricted information is included in public handover artifacts. | — | — | — | — | — | — | UNVERIFIED |

## K. Engineering retrospective (lead: Pete; contributions: all)

| Reference | Authority | Expected behaviour | Implementation | Verification method | Observed result | Evidence | Candidate SHA | Independent reviewer | Disposition |
|---|---|---|---|---|---|---|---|---|---|
| K01 | Directive K | Cover the whole available development history, not merely recent 4.1 units. | — | — | a draft is in progress and does not yet cover the whole history | `D1-RETROSPECTIVE-DRAFT.md` (branch `claude/d1-retro`; later rows not yet pushed) | — | — | UNVERIFIED |
| K02 | Directive K | Separate genuine technical discoveries from avoidable engineering mistakes. | — | — | — | — | — | — | UNVERIFIED |
| K03 | Directive K | Identify repeated mistakes despite previously documented lessons. | — | — | — | — | — | — | UNVERIFIED |
| K04 | Directive K | Identify false-green verification incidents. | — | — | — | — | — | — | UNVERIFIED |
| K05 | Directive K | Identify failures of requirements traceability. | — | — | — | — | — | — | UNVERIFIED |
| K06 | Directive K | Identify wasted reruns, interrupted execution and preventable infrastructure failures. | — | — | — | — | — | — | UNVERIFIED |
| K07 | Directive K | Identify shared incorrect assumptions between implementers and reviewers. | — | — | — | — | — | — | UNVERIFIED |
| K08 | Directive K | Distinguish root causes from symptoms and consequences. | — | — | — | — | — | — | UNVERIFIED |
| K09 | Directive K | Quantify impacts only where supporting evidence exists. | — | — | — | — | — | — | UNVERIFIED |
| K10 | Directive K | Identify the actual preventive safeguard for each material lesson. | — | — | — | — | — | — | UNVERIFIED |
| K11 | Directive K | Identify whether the safeguard is implemented, verified or still outstanding. | — | — | — | — | — | — | UNVERIFIED |
| K12 | Directive K | Explain why previously established safeguards failed where mistakes recurred. | — | — | — | — | — | — | UNVERIFIED |
| K13 | Directive K | Assign an owner to outstanding corrective measures. | — | — | — | — | — | — | UNVERIFIED |
