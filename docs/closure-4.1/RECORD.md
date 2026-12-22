# PINTAR 4.1 · closure record (closure directive)

**Owner of this record:** Pete. **Directive:** `docs/closure-4.1/DIRECTIVE.md` (branch `claude/quirky-meitner-a04smj` at `591bc3e6d`). **In progress:** sections F and G opened; the other sections follow. Section A’s detail is in `MATRIX.md`.

**Status words:** VERIFIED PASS · FAIL · UNVERIFIED · EXCEPTION PROPOSED · EXCEPTION ACCEPTED · NOT APPLICABLE. Every row starts UNVERIFIED. A row passes only after someone other than the builder has seen it on the final version. No candidate version is fixed yet.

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
| F18 | Directive F; Design Rules Version 1 (owner, 17 Dec) | Verify that no displayed instruction promises an action or outcome PINTAR cannot deliver. | dictionary at main `35fac7b16` | dictionary read: ~~772~~ 965 of 4,360 rows (3,395 not read, UNVERIFIED); code read only where a sentence was doubtful; nothing run or rendered | Daisy: F18 FAIL. ~~Rows 1 to 5 and 7 are held until the reviewer has read them (ids C-57 to C-62); row 6 is left out on purpose.~~ Wording findings, in the reviewer’s words: row 4 «A line promises reopening with a PIN; not every account can.» (C-60); row 5 «A line says e-mails are sent; they are attempted after the reply, and an owner with no e-mail gets none.» (C-61); row 7 «The reopening line offers more than the request queue accepts.» (C-62). Rows 1 to 3 are held until the reviewer has answered (C-57 to C-59); row 6 is left out on purpose. Not judged by Daisy: «Biasanya kode tiba dalam satu menit»; lapor.triase.arti_platform «tim PINTAR menindaklanjuti sisanya»; pemeliharaan.* (with C-16); other «guru» sentences on participant screens; kesehatan.judul and tindakan.ulangi / lanjut (retired words, no screen found drawing them); studio.ai.bekerja «hingga satu menit». One further line is held. | Daisy’s read, 22 Dec | — | Daisy (words) | FAIL |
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
