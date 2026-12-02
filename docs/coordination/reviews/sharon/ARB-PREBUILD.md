<!-- Public copy of ARB-PREBUILD.md at d0174ee5, with 1 passage(s) redacted (step 1b, KB1B-SHARON-LIST.md). The original is kept on claude/gracious-lamport-0m1qjr. -->
# AR-B pre-build review (Sharon, read-only, 2026-11-30 ~06:05Z)

**Work:** the builder's (stream A) pre-build plan, 05:46Z, a read-only walk of main a72203d8 (rulings 111 and 115). Its binding texts are my records, named in the plan, and they govern.

**Verdict: FIT TO BUILD**, with my nine answers and the conditions below. The plan's re-reading of rulings is right: L-75 is withdrawn, and every DB rule gets a `pg_get_functiondef` plant.

## Base
- **AR-B is built on main after AR-A merges** (312), not on a72203d8. The migrations number 313 onward, and the dependents overlap AR-A's (certificates, verifikasi).
- If AR-A's merge is delayed, stop and ask. Never re-number or rebase over it.

## My answers to the nine choices
1. **L-112 scroll: DROP.** (`AUDIT79-L112.md` allowed either; dropping is simpler and leaves nothing to tune.)
2. **L-112 media: TIGHTEN.** Media counts only while a real input (C1's set) happened within the warning window. K8 is required: a started video alone locks.
3. **L-117: IN SCOPE, and the distinct line is acceptable.**
   - The person at the keyboard has just typed the three PINs, so a line saying the session ended after wrong PINs tells them only what they did.
   - **Condition:** the line names no remaining attempts, no account or lock state beyond this session, and no time.
   - Test: the returned `alasan` is one of a closed pair (PIN_GAGAL, BATAS_WAKTU), with nothing else in the payload.
4. **L-142:**
   - **List `evaluation/assume`.** Anything returning a token belongs on the secret-bearing list, whatever its risk.
   - **Add the `asalSendiri` origin check to `akun/aktivasi` NOW,** in this batch. It is a state-changing POST that creates PINs, and its sibling `kartu-kelas` already has the check: the same authority, so one fix.
   - Test: a cross-origin POST is refused before any PIN is made.
5. **L-134: (a).** B3 says screen **and** RPC. Conditions:
   - **The sweep comes first and is written down:** every teacher-reachable read of `assessment_sessions.evidence_class`, of raw `assessment_results`, and of `dihitung`. Each one is changed, or justified as not reachable by EDUCATOR.
   - Revoking the column must not break a teacher read that legitimately needs it. The journeys and the F37 family must stay green.
   - `dihitung` honours the override, through `effective_evidence_class` or `official_results`.
   - Your tests and the two plants, as listed.
   - **The admin audit trail** (Admin sekolah holds CAN_REVIEW_INTEGRITY) **may** show the reason. That is the referral process's own role (L-134: «those the referral process names»), so it is unchanged.
6. **L-126:**
   - **The closed list is ACCEPTED** as proposed. NOT_ENTITLED replaces the never-written REFUSED_ENTITLEMENT. The step 0 counts rows holding REFUSED_ENTITLEMENT (expected 0) before the CHECK or enum changes.
   - **Validation refusals get no row: ACCEPTED,** only for pure input-shape errors refused **before** any `ai_permintaan` row and before any external call. Anything about entitlement, allowance, ceiling or personal data is a refusal and records its code.
   - **The `selesai_at` terminal CHECK: ACCEPTED,** set in the same statement as `hasil`.
   - **Null `tujuan` on a refusal: YES,** with the CHECK that a DRAFTED row has it.
   - **The retry fix: YES,** red first on a real DB.
     - **Condition (spend):** each retry stays inside the existing reservation and ceiling accounting. A retry reserves and settles like a first try, and never exceeds MAKS_PERCOBAAN or the platform ceiling.
     - Test three provider failures: a terminal code, the allowance correct, and no fourth call.
     - AI remains active nowhere (PR-24 before C3w-2).
   - **The replay "success after a refusal" hypothesis:** walk it red first. If real, it is fixed here; if not, ledger it.
7. **L-155:**
   - **`tempatkan_murid` (PLACE_STAFF) and `daftarkan_kembali` move onto the helper: YES.**
   - **Email activation before a role: YES** (my 00:4xZ answer, J12 addendum).
   - **F23-C07 flipping is a stated change of a test whose expectation inverts under the binding text.** Record it as such in the evidence, red first.
8. **L-151, the set refused at storage** (`nama_bersih`):
   - C0 (U+0000–U+001F) and DEL (U+007F);
   - C1 (U+0080–U+009F);
   - bidi: U+061C, U+200E, U+200F, U+202A–U+202E, U+2066–U+2069;
   - zero-width and invisible: U+200B–U+200D, U+2060, U+FEFF, U+00AD (soft hyphen), U+180E;
   - separators U+2028 and U+2029.

   **Conditions:**
   - Step 0 first, local and then staging (Bob, read-only). Any hit stops the migration and goes to the owner; production goes through readiness.
   - Anonymisation's value passes the check.
   - Printable but unusual characters are flagged, not refused, as planned.
9. **L-99: Bob's direction is REVIEWED and accepted.** A learner is never told to sign out during maintenance, under A3's one-device rule; staff keep «keluar». It is a learner-safety and continuity rule, with no disclosure. The tests are as listed.

## Further conditions
- **L-127, NIS confidentiality at the database:** the new NIS column or table carries RLS limiting reads to that school's intake and admin staff. Test it: a teacher without intake or admin rights, and another school's admin, read no NIS, directly and through every RPC that touches the person. Add it to the "never carries NIS" list.
- **L-131 / L-142:** the PIN is shown once, on the sheet only. Reload and Back must not re-show it (journey). Refusals carry `no-store` too.
- **L-112:** the static guard against `loop` and `autoPlay` covers `src/**`, including Studio previews. The guard that only PenjagaSesi fetches `/api/sesi/detak` is right.
- **L-147:** the locale is taken from the request, never the account. That is accepted: a recovery requester's language reveals nothing.
- **Each item's "could reasonably have been anticipated"** is recorded in the evidence by the builder. I verify per item at the freeze.

## Order
As planned: L-112 → L-126 → L-155, L-127, L-151 (313–315) → L-142 and L-134 (318 if (a)) → the sign-in rows and C-9 → L-99, each red then fix. Local focused checks during development (ruling 115), and acceptance ci and journeys only on Bob's «settled». I pre-review again only if a design changes from this plan.

---

## Addendum: Daisy's AR-B words and the L-134 sweep (2026-11-30 ~06:20Z)

### Daisy's words (a55b1642, ARB-KATA): MET
- **L-117:** «PIN tidak cocok tiga kali, jadi sesi di komputer ini diakhiri. Masuk lagi untuk melanjutkan.» It reveals only what the person typed: no attempts left, no account or lock state, no time. That meets my answer 3.
- **L-134:**
  - the lines give counts, «tidak dapat dihitung» and the ordinary next step, never why, who, or that a review happened;
  - **not reusing «Diakhiri guru» is right,** because it would name a false cause;
  - meets B3.

### The builder's L-134 sweep: option (a) revised, my rulings
- **(i) The bar: CONFIRMED.** Every teacher-reachable read **agrees** that the sitting is "not countable", and **none** gives a reason, a reviewer, from/to class, or that a review happened.
  - It may read differently from the teacher's own NOT_COUNTED. The truthful minimum can't be made identical without stating a false cause.
  - The learner's own reads (F2) agree too. The learner is told the reason by the referral process, never through a screen.
- **(ii) Not revoking the raw column: ACCEPTED,** with the justification recorded.
  - An override never changes raw `evidence_class`, so revoking it hides nothing, and it would cut learners, HoD and admins too.
  - **What closes the gap:** P1 (`assessment_result_readable` refuses the raw result row of an overridden sitting to a non-reviewer), F1, F2 and F4, and the T-reads, so the raw and official reads now agree.
  - COLGRANT-S01 stays.
- **The predicate, "an override exists on this sitting":** ACCEPTED. It is right because overrides only reduce, and `effective_evidence_class = 'OFFICIAL'` would flip the synthetic fixtures. Using the predicate inside SECURITY DEFINER code (P1 and the RPCs) rather than the security-invoker `official_*` views is right.
- **(iii) F14 `teacher_question_evidence`: YES, skip overridden sittings** for a non-reviewer caller. They aren't countable evidence, and the whole teacher surface should agree. A test compares the official and raw counts for an overridden sitting.
- **(iv) F15, the public check showing DITINJAU after an override: PERMITTED and recorded.**
  - It is CI-1's designed public state: «sedang ditinjau», no reason, no score (J7-1).
  - Anyone holding the token sees that the certificate is under review, never why. It is out of B3's teacher-read scope.
- **The stated test changes are ACCEPTED,** recorded as stated in the evidence:
  - F37-D01 Guru `hasil` 1 → 0;
  - A1-S07 gains an override case;
  - the three plants, including the removal of the override check from `assessment_result_readable`.

So migration 318 becomes "the teacher reads agree on an override", as the builder proposes. **Build only after AR-A merges.**

---

## Addendum: L-147, the email language split (Daisy 880af347) (2026-11-30 ~06:25Z)
**CONFIRMED, with one adjustment.**
- **Agreed:**
  - the language comes from the **request**, never the account;
  - there are no bilingual notices;
  - security notices and every admin copy are **always ID**, so a stranger's page never chooses the holder's language;
  - the recovery code, the activation code and its resend, and the card email follow the request page.

  A code requested in a stranger's language reveals nothing to anyone.
- **The adjustment:** «**password changed**» moves to the **always-ID** group.
  - It is the notice that alerts the holder to a possible takeover. A password changed through recovery may be the attacker's act, from the attacker's page and language.
  - The alert must not depend on the requester's choice, the same reasoning as the other security notices.
- **Daisy's flag** (the reset notice may name «Admin PINTAR» when a school admin can reset): the builder checks who can call `admin_reset_recovery`, and the words name the true actor's role. It is a truthfulness point, with no disclosure.
- **Tests:**
  - EN requests give the EN subject on the request-language set;
  - the always-ID set stays ID whatever the request's language, password-changed included;
  - a route check that the locale comes from the request.

---

## Addendum: branching from the frozen AR-A head; the L-151 staging step 0 (2026-11-30 ~07:50Z)
**YES:** `ar79/ar-b` may branch from **a1536604** (AR-A's FINAL, PR #36) now.
- **Why it is equivalent:** AR-A's merge into an unmoved a72203d8 has a tree equal to a1536604's, so 313+ numbers as planned. My "build on main after AR-A merges" was to avoid renumbering and dependent conflicts, and this meets it.
- **Conditions:**
  1. Once AR-A merges, `main` is **merged into** ar-b (a merge commit, no rebase). At that point, prove that ar-b's diff against the new main equals its diff against a1536604.
  2. **No acceptance runs** until then, and Bob's «settled».
  3. ar-b changes nothing in AR-A's reviewed content except where an AR-B finding requires it, and each such change is named to me as it is built.
  4. If AR-A reopens, which only a genuine blocker can do, ar-b rebuilds on AR-A's new head, and the affected AR-B commits come back to me.

**L-151 staging step 0, from Bob's read-only count at 07:38Z** (I did not query staging): with my character set, **0 of 1,580** `persons.display_name` and **0 of 1,579** `account_activation_grants.display_name` match. **The condition is met on staging.** The local count is the builder's, before migration 315; production goes through readiness.

---

## Build review, finding 1: L-112 with L-114 (red 37acfc33, fix 31d9d6aa, branch ar79/ar-b) (2026-11-30 ~08:40Z)
- **The branch:** from a1536604, with main c2261dcd merged in as 13038456 (no rebase). The trees are equal, so the diff equals its diff against a1536604. My condition 1 is met, and no AR-A content is touched.
- **The red is real** (K1 at 390/320, K3, K5, K6, K8, and S01's 6 checks failed on a1536604), and K2/K4 are controls. **K6 is a good find:** the warning button counted a click made by page code.
- **MET:**
  - `PERISTIWA` is keydown, pointerdown, touchstart and wheel (scroll dropped);
  - pointermove counts only with movement;
  - every listener **and** the warning button's onClick ignore `!isTrusted`;
  - L-114: `.pin-jaga` z-index 42, above the tour's 40/41 and below a modal, with captures at 1280/390/320. UX2-JAGA-01's stated change is accepted;
  - the static guard (loop/autoPlay over `src/**`; only PenjagaSesi sends detak) and the journey plants (scroll restored; the movement guard removed) are caught.

### Change needed, M1: media must add nothing past the last real input
- **The problem:** as built, a playing video calls `aktif()` on each 5 s check while `kini - nyata < kunciDetik`. That resets the **local idle clock** (`lokal`) and clears the warning.
  - So the idle count restarts at the last media tick, as late as about one lock window after the press, and the lock comes **about two lock windows after the last real input** (K8's «within 10:10»).
  - **No warning shows during the first window.**
  - That doubles the time a shared screen can stay open after the person left, which is what L-112 exists to prevent. It also isn't my answer 2, which said the **warning** window, not the lock window.
- **My one line:** **media adds nothing past the last real input.** Remove media as activity: the media branch in `periksa` goes.
  - A learner watching a long video gets the warning at the usual time after their last press, and one press on «Saya masih di sini» continues. That is the designed human path.
  - (An equivalent that never moves the deadline past `nyata + kunciDetik` is acceptable, but removal is simpler and leaves nothing to tune.)
- **Tests:**
  - K8 becomes: a video started by a press, then no input, warns at the usual time and locks at about `kunciDetik` after the press, not ~10 min;
  - the static guard asserts that no media state reaches `aktif`;
  - a plant restoring the media branch must turn K8 red.
- **No other row is affected.**

### M1, MET (red 1f7b0f3f, fix ed04d45d) (2026-11-30 ~08:45Z)
- **The fix:** the media branch and its `nyata` are removed from PenjagaSesi. The only remaining mention of media is the comment (checked by grep). The isTrusted and movement guards are unchanged, and the warning button still goes through `aktif` and ignores untrusted clicks.
- **The red:** K8 (warning at ~4:00, lock ~5:00 after the press) and ARB-L112-S01 (no media state reaches PenjagaSesi, with a planted seed restoring the media branch). Red on 31d9d6aa, green on ed04d45d, per the builder.
- **Stated change, accepted:** BOB29-S01 used to assert that a playing video counts. It now asserts that PenjagaSesi reads no media. The inversion follows from my M1.
- **The noted commit-body slip** («4c…», really 1f7b0f3f) is recorded rather than rewritten. That's right.
- **L-112 / L-114 is MET in full.**

---

## Build review, finding 2: L-126 / PR-24 (red 6a60a70b, fix cba77573; screen red a0e878d5, fix 8fea36d3) (2026-11-30 ~09:15Z)
**Migration 313** `20270128100000_every_ai_refusal_records_its_code.sql` (sha256 begins `910970c8fd74`).

**MET:**
- **The closed list,** with NOT_ENTITLED replacing REFUSED_ENTITLEMENT; the migration stops if step 0 finds a row.
- **The terminal CHECK** `(selesai_at is null) = (hasil is null)`, and the `tujuan` CHECK, so a non-DRAFTED terminal row keeps no request content.
- **One place to end a request** (`ai_akhiri`), with every refusal after the row exists recorded and **answered**, not raised. `ai_minta_draf` writes NOT_ENTITLED, and personal data keeps no `tujuan`.
- **The grants:**
  - `ai_akhiri`, `ai_cadangkan_tolak` and `ai_minta_tolak` are revoked from everyone, including service_role, so they are called only by definer code;
  - `ai_catat_tolak`, `ai_cadangkan` and `ai_gagal` are service_role only.
- **The retry, my spend condition:**
  - every attempt reserves the worst case again against the school, the per-educator, option and platform ceilings, under the platform row's `FOR UPDATE` lock;
  - the request ends PROVIDER_FAILED at the third failure, and a fourth reservation is refused;
  - D03 asserts that what the school has used is **exactly the three settled costs**;
  - INVALID_OUTPUT ends the request at once.
- **The replay:** walked and confirmed (D04). The screen half is fixed: an answered refusal forgets the key, and an unknown outcome keeps it (S02). It fixes the older personal-data dead end too. Good.
- **The plants** (a bare raise for the allowance, the same for the ceiling, the terminal CHECK dropped) run inside the rolled-back transaction, the C3W pattern. That is acceptable.

**The builder's question, the no-row validations: ACCEPTED as pure input-shape**, each checked before any row or call:
- the key and the lengths;
- a missing or foreign lesson;
- AI_TANPA_TUJUAN and AI_TUJUAN_LAIN;
- **AI_HAK_SUMBER, the requester's own rights attestation left unticked.** That is a missing input, not an entitlement decision.

**Noted for the freeze and promotion:**
- **The migration writes data:** `selesai_at = dibuat_at` on existing terminal rows, and `tujuan` cleared on refused rows. The staging promotion therefore needs a **step 0 and a BEFORE/AFTER count of `ai_permintaan`** (total, terminal, refused-with-`tujuan`, REFUSED_ENTITLEMENT, expected 0). Production goes through readiness. AI is active nowhere, so the counts are likely 0. Show them.
- **The full static manifest was last run before its 8 fixes** (961/8, fixed and re-run as 68/68). Acceptance ci will cover it; nothing more is needed from me now.
- **The stated test changes** (T01/T03/T05/T06/F1/C3, R34, C34–C36, R01, the 312→313 baselines, A2A-L01) are accepted as listed. Each is marked RESTATED in place.

**L-126 is MET.**

---

## Build review, finding 3 (database half): L-155 (red 29e95305 and 17deef82; fix 9432d5e3, migration 314) (2026-11-30 ~09:55Z)
**Migration 314** `20270128110000_staff_kind_is_recorded_and_one_card_helper.sql` (sha256 begins `2372045275`).

**MET:**
- **Step 0 stops the migration** if a card-holder ever held a staff role.
- **`person_kind_records`** is append-only, with RLS on and no client access. A reason is required exactly when the source is RECLASSIFIED.
- **Intake records STAFF** (`import_open(..., p_staf)`; the old two-argument form is dropped and the grants are unchanged), audited.
- **`reklasifikasi_orang`** needs CAN_PROVISION_PEOPLE and a reason, and is audited. A reclassification to STAFF is refused for a card holder.
- **The twelve card-context functions** are restated onto one helper, including `tempatkan_murid` and `daftarkan_kembali`, with CARD_FOR_STAFF and PLACE_STAFF kept.
- **`staf_menunggu_peran`** refuses a teacher.
- **Email activation before a role stays allowed.**
- **F06-S01:** the 14 restated functions revoke from public and anon, and no access changes.
- **The F23-C07 flip** and the other stated test changes are accepted.

### Two changes needed
- **C155-1, the helper's "never held a role" clause counts *any* role.** `not exists (… role_assignments ra where ra.person_id = p_person)` includes **STUDENT** (`app_role` has STUDENT).
  - The binding is «never held a **staff** role». A learner with a historical STUDENT row would wrongly lose card eligibility.
  - **Fix:** `and ra.role <> 'STUDENT'` in that clause. Count STUDENT assignments locally, and on staging through Bob, to know whether any exist.
  - Add a test: a learner with a (revoked) STUDENT row stays eligible.
  - `memegang_peran_staf` (the live check) has the same shape, but its meaning predates AR-B. Either filter it the same way or state why STUDENT rows can't be live there. The step-0 count decides.
- **C155-2, `orang_lampiran` for `person_kind_records.person_id` must be DIJAGA, not BEBAS.**
  - DIJAGA is the registry's rule that **an anonymised person is given nothing new** (20270117130000: an insert trigger refuses PERSON_UNKNOWN).
  - A reclassification, with a free-text **reason** about the person, is new personal data attached to an erased identity.
  - "It grants no standing" is true, but the rule is about attaching data, not standing. "Activation refuses" covers a different path.
  - `recorded_by` as BEBAS (an actor) is accepted.
  - **Test:** `reklasifikasi_orang` on an anonymised person is refused PERSON_UNKNOWN.
- **No other row is affected.**

The screen half (BacaDanPetakan, pratinjau and DaftarNama, Aktivasi's staff lines with no card offer, Konfigurasi) comes as its own pair for Daisy and me.

---

## Bob's question: the selftest's database guard exists only on `claude/audit-79-world` (2026-11-30 ~09:55Z)
- **Yes, main must guard it.** The suite writes fixtures, **pauses pg_cron jobs** (A1-S08, `a2a-skala`) and **disables triggers** (`purge_certificates`). Pointed at a shared database (staging, or production through a wrong URL), it would change real state.
  - My earlier ledger note asked that a pause refuse a non-local database. This is the same risk, one level up.
- **Where:** **ride AR-B as a small, separate row**, as Bob proposes. It is test infrastructure and doesn't widen product scope.
  - `selftest/run.ts` refuses to start, before any connection writes, unless the database URL's host is `127.0.0.1` or `localhost` and its port is the local stack's (54322).
  - It refuses a world-loaded database by its marker, as the audit branch's guard does.
  - **Red first:** a run pointed at a non-local URL, and one at a marked database, must refuse with a named error and touch nothing.
  - Re-add the probe id to main's manifest.
  - `a2a-skala`'s and A1-S08's pauses inherit it, so no per-test guard is needed.

### C155-1 staging step 0 (2026-11-30 ~09:55Z)
- **Bob's count,** read-only at 09:47:50Z (I did not query staging): `role_assignments` with role 'STUDENT' are **total 0**, with live, revoked, lapsed and future all 0.
- **So no learner on staging is affected today.** The fix (`ra.role <> 'STUDENT'`) and its test are **still required**: the role exists in the enum, and the binding says *staff* role. With 0 rows, filtering `memegang_peran_staf` the same way is harmless, and I prefer it, so the two checks read alike.

### C155-1 and C155-2, MET (red ad02df41, fix 6ccffa75; migration 314 corrected in place, sha256 begins `fbdbf05691ca`) (2026-11-30 ~10:05Z)
- **C155-1, MET.**
  - `ra.role <> 'STUDENT'` is now in `boleh_kartu_kelas`'s "ever held" clause, in `memegang_peran_staf` (`create or replace` keeps its ACL; the restated revoke changes nothing) and in `staf_menunggu_peran`.
  - **The test I asked for is impossible as specified:** `role_assignments_role_check` refuses any STUDENT row, in replica mode too. That is a stronger invariant than I knew.
  - **D08's substitute is accepted:** it asserts the refusal (23514), the filter in both helpers (read from the catalogue) and a count of 0.
  - The corrected regex, now a `position()` match, is a stated change of the builder's own red test, and was red for the right reason.
- **C155-2, MET.**
  - `person_kind_records.person_id` is **DIJAGA**, with its guard trigger.
  - `reklasifikasi_orang` refuses an anonymised person **and** an unknown id with the same PR040 PERSON_UNKNOWN, **before** any other check, so there is no existence oracle.
  - D09 covers both refusals and the guard, and was red on 9432d5e3: an anonymised person was reclassified.
- **L-155's database half is MET.** The screen half follows, after the selftest-guard row.

### Build review, selftest guard row: MET on the database route, one condition on the HTTP route (red 7d6a015a and ce222aac, fix e4b37ea6) (2026-11-30 ~10:20Z)
- **What I read:** `selftest/basis-lokal.ts` in full, the diffs to `run.ts` and `a2a-skala.ts`, and `selftest/arb-jaga.test.ts`. The fix adds 164 lines across 6 files and changes nothing else.
- **My ruling is met, as written.**
  - **One guard, called first by both entry points.** `run.ts` calls it right after `.env.local` is loaded, before the run header and before the facilities are probed. `a2a-skala.ts` calls it before its first statement. Neither runs anything at module level before the guard.
  - **Host and port are checked, and the check fails closed.** The host must be `127.0.0.1` or `localhost` and the port must be 54322. A URL with no port is refused, and so is a URL that can't be parsed.
  - **A database holding the audit world is refused by its marker.** The only statement sent first is a read of `pg_catalog`.
  - **Refusals are exit 3 with a named REFUSED line.** The probe also requires that the run header is absent, which proves no suite started.
  - **There is a control case:** the clean local stack is not refused.
  - **Both probes were red first.** ARB-JAGA-02 found something my ruling had wrong: I had said `a2a-skala` would "inherit" the guard, but it is its own entry point. Second Eye's finding is correct, and my sentence is struck: ~~`a2a-skala`'s and A1-S08's pauses inherit it, so no per-test guard is needed~~ (A1-S08 does inherit it; `a2a-skala` needed its own call, which it now has).
  - **The probe writes only to the local stack, and only when the marker schema is absent.** It drops the marker afterwards.
  - **The probe never connects to a remote host.** Its non-local URLs are refused before any connection.
  - **A psql failure while reading the marker falls through to "not refused".** I accept this: it can only happen once the host and port are already local.
- **"No SUPABASE_DB_URL, nothing refused" is acceptable for the database route.** Without that URL the db facility is absent and every `db` suite is skipped.
- **Condition SG-1: the HTTP route is not guarded.**
  - **The route.** Some suites write through Supabase's HTTP API rather than psql:
    - `akun-terkunci` calls Auth's `admin/generate_link` with the service key;
    - `ci2` and `dr150b` make service-key calls;
    - the app suites sign in through `NEXT_PUBLIC_SUPABASE_URL`.
  - **The gap.** That URL and the service key are read from the environment or `.env.local`, and the guard never looks at them.
  - **The failure case.** A local `SUPABASE_DB_URL` with a `.env.local` that still names a hosted project and its service key passes the guard. Auth writes would then land on the hosted project.
  - **Required, before the freeze:**
    - `tolakanBasisData` (or a sibling called at the same point) also refuses when `NEXT_PUBLIC_SUPABASE_URL` is set and its host is not `127.0.0.1`/`localhost` on the local API port (54321).
    - It refuses on any `SUPABASE_SERVICE_ROLE_KEY` paired with such a URL.
    - It is red first, through a third case in ARB-JAGA-01, or a new id with a manifest row.
    - required: local selftest run green.
  - **Not affected:** the app-only `network` suites (UX1-*, DAISY-*-02, D168-B1-1, BOB19-A01) don't plant users, so they don't need `db`. They fall under the same URL check.
  - *Could reasonably have been anticipated:* yes, and by me. My ruling named only the database host. The suite's own manifest lists the `network` facility beside `db`.
- **CI:** no workflow run exists for e4b37ea6 at 10:15:57Z, because the branch runs CI only through a pull request. The only evidence so far is Second Eye's local 1344/0. required: ci (including guard-scan) green on the freeze head.

### SG-1 MET (red 6162e6a3, fix 425a5dfb); new condition SG-2, `scripts/dev/plants.mjs` (2026-11-30 ~11:00Z)
- **SG-1, MET.**
  - **One table.** `TITIK_LOKAL` lists the database, the owner's connection (`ADMIN_DB_URL`), the API (54321) and the app (any local port).
  - **One guard.** `tolakanLingkungan(process.env)` replaces the database-only check, and `run.ts` and `a2a-skala.ts` both call it first. It still fails closed: no port, or an unparseable URL, is refused. A local host on the wrong port is refused, and so is the right port on another host. Only then does it read the marker.
  - **ARB-JAGA-03** proves the API route.
  - **ARB-JAGA-04** fails any `process.env.*URL*` read under `selftest/` that the table doesn't list. That makes the next endpoint guarded by default.
  - **CI sets only local values,** by Second Eye's account. `ADMIN_DB_URL` appears only for dr150b's child scripts and the staging backup workflow, which runs no selftest.
  - **Evidence:** JAGA-01..04 pass, 4 of 4, in Second Eye's local run. required: ci (including guard-scan) green on the freeze head.
- **SG-2: a third entry point writes and is not guarded.** Required before the freeze.
  - **What it does:** `scripts/dev/plants.mjs` takes its database from `--db-url`, then `$PINTAR_PLANT_DB_URL`, then `$DB_URL`, and only then `$SUPABASE_DB_URL`. Its header says "point it at a clone".
    - It **installs schema defects** (planted mutations).
    - It runs the `selftest/db/*.sql` suites **directly through psql** (lines 100–190).
    - It restores the schema by digest afterwards.
  - **Why the guard misses it:** none of this goes through `run.ts`, so the guard never runs. `DB_URL` and `PINTAR_PLANT_DB_URL` are not in `TITIK_LOKAL`, and ARB-JAGA-04 scans only `selftest/`. Its regex also misses `.cjs` files and `process.env["…"]`.
  - **The risk:** a `DB_URL` naming a hosted clone, or worse, gets defects planted into it. If a restoration fails, the defect stays there.
  - **Why it matters:** CI runs it ten times, against the local stack (`ci.yml` 1776–1938), so it is a real entry point.
  - **Required:**
    - `plants.mjs` refuses with exit 3 and REFUSED, before its first statement, unless its chosen URL is local on 54322 with no world marker. It can share `basis-lokal`'s logic or use an equivalent `.mjs` check. It must check the URL it **actually uses**, which can come from the flag or from any of the three variables.
    - Red first, with a probe id and a manifest row.
    - ARB-JAGA-04's scan is widened to `scripts/dev/` and to `.cjs` files and `process.env["…"]`. The variables `DB_URL` and `PINTAR_PLANT_DB_URL` either join the table or are refused there.
    - required: the CI plant jobs green.
  - **Not required, noted:** `scripts/dev/golden-db.sh` builds on its own server (`PINTAR_PG`, default `localhost:55432`) and drops only databases it names. A host-only check there would be cheap, and it is left to the builder.
  - *Could reasonably have been anticipated:* yes, and by me. My ruling named `run.ts`, but the risk is "anything that writes to a database it was pointed at", and `plants.mjs` is the clearest case of it.

### L-155 screen half (red 1a51f694, fix cd520c32): MET on code; Daisy has the words and the screens (2026-11-30 ~11:00Z)
- **The tick reaches the server.**
  - `actions.ts` sends `p_staf` to `import_open`. Staff-ness is recorded by the database: `person_kind_records`, from migration 314, already MET.
  - The screens read it back from `import_preview`'s `staf` and never from the client: the preview, `DaftarNama` and the end of the import.
- **The activation screen.**
  - **Reading the waiting staff.** It calls `staf_menunggu_peran` once for each school on the page, at most 20 people. The database refuses a reader who may not provision, so that reader sees no staff line. A failed call shows nothing; it doesn't show a wrong state.
  - **A lapsed role** gets only «Perpanjang peran», which links to the roles screen.
    - That is a screen choice, not a boundary: an account activated without a live role grants nothing.
    - **The class card is still decided by the server's `boleh_kartu`** (`bolehKartu(o)`). The screen offers nothing beyond it.
  - **Names and dates are rendered as React text,** never as markup. The template is split on `{nama}`, and the name goes in a `<strong>`.
- **The configuration screen:** it shows the count of staff with no role only during setup, for the structure's school. It reads that from the same function.
- **Stated test changes, both narrow and accepted:**
  - AKTIVASI-KECUALI-01 now matches Daisy's «guru atau staf».
  - DAISY-20-NAMA-01's pattern allows an optional `staf={…}` prop and nothing more.
- **Evidence (Second Eye's account):**
  - The rendered walk (`audit/l155-layar.mjs`) is green at 1280, 390 and 320.
  - UX1-DATA-JUJUR-01 refused a first draft of the words, and the words changed, not the guard.
  - Local run: 1351 passed, 0 failed.
  - I read the code; I did not re-run it.
- **L-155 overall:** the database half and the screen code are MET. It closes with Daisy's PASS on the words and screens, and required: ci and journeys green on the freeze head.

### SG-2 MET (red cc97644a, fix dc8d3026); L-155 after Daisy's verdict (red 806cfaeb, fix 310e7fe5) (2026-11-30 ~11:20Z)
- **SG-2, MET.**
  - **One authority.** `scripts/dev/titik-lokal.mjs` holds the table and the guard, and `selftest/basis-lokal.ts` re-exports it, so there is still one table. `DB_URL` and `PINTAR_PLANT_DB_URL` join the table.
  - **Each script checks the URL it actually resolved, before its first statement:**
    - `plants.mjs`: `tolakanUrl(dbUrl)` runs before `run`, right after it resolves `--db-url`, then `PINTAR_PLANT_DB_URL`, then `DB_URL`, then `SUPABASE_DB_URL`. `list` reads no database.
    - `reachability.mjs` does the same.
    - `redcase-local.mjs` checks `--db-url` or `DB_URL`, and defaults to local.
  - **The checks fail closed,** as before: an unparseable URL, no port, a non-local host and the wrong port are all refused, followed by the marker read.
  - **ARB-JAGA-05** covers all four routes and checks that the guard comes before the first psql call. Its red run caught `plants.mjs` trying to load a suite into the non-local host.
  - **The builder's stated change to his own red test** (from "first mention" to "first call") is narrow, and I accept it.
  - **ARB-JAGA-04 is widened** to `scripts/dev/`, `.cjs` files and `process.env["…"]`.
  - **Port 55432 is accepted** for the plant routes only. It is golden-db's own local server, and the host must still be local. The builder decided this under ruling 117, and it is within SG-2's intent.
  - **Evidence (the builder's local runs; I read the code and did not re-run it):**
    - 195/195 plants proved their gate through the guarded harness;
    - JAGA-01..05: 5/5;
    - every static and db manifest case: 1352/0.
  - required: the CI plant jobs and guard-scan green on the freeze head.
- **L-155, Daisy's two fixes: still MET on code.**
  - **A staff entry with a lapsed role** now gets the same email activation as any staff entry, with «Perpanjang peran» as its second action. This replaces "Perpanjang only", which I had accepted as a screen choice.
    - No boundary moves. Email activation already exists for people with no role, and an account without a live role grants nothing that role-holding grants.
    - The card is still decided only by the server's `boleh_kartu`.
  - **The readiness line** becomes a «Belum» row. It is display only, from the same `staf_menunggu_peran` count.
  - L-155 closes on Daisy's PASS (her verdict 75f58d31 is now addressed), and required: ci and journeys green on the freeze head.

### L-127, database half (red cdd4e926, fix 1637b302; migration 315, 562 lines, sha256 begins `02fd3b005894d3fa`): MET with one condition, C127-1 (2026-11-30 ~11:45Z)
- **The NIS is guarded at the database (my pre-build addition), MET.**
  - **Access:** `person_nis` has RLS enabled. Its only grant is `select` to authenticated, and the policy is `can_on_node('CAN_PROVISION_PEOPLE', institution_id)`. There is no insert, update or delete grant, so only the SECURITY DEFINER intake writes it.
  - **Uniqueness:** a NIS is unique within a school and never matched across schools.
  - **The person's record:** `person_id` is DIJAGA, with its `_l1f4` trigger, so a NIS can't be attached to an anonymised person. `recorded_by` and `decided_by` are BEBAS, as actor records.
  - **Exposure:** the NIS is in no view, export, certificate or card, by the header and by grep. The audit payload of `import.pair_decided` carries only row numbers, the pair type and the choice: no name, no NIS.
- **The pairs, MET.**
  - `import_pasangan` has RLS and no client grants. `import_pasangan_daftar` is revoked from every client role.
  - **`import_putuskan_pasangan`** is SECURITY DEFINER with a pinned search_path, registered as STAFF / CAPABILITY CAN_PROVISION_PEOPLE.
    - It authorises through `import_job_for_admin`, as every import function does, and refuses PAIR_JOB_CONFIRMED, PAIR_CHOICE_INVALID, PAIR_UNKNOWN and PAIR_DECIDED. It locks the pair row (`for update`) and audits every choice.
    - **SAMA removes only import row b and b's undecided pairs, as my amendment requires.** No person is merged or deleted.
    - **Concurrent SAMAs that touch the same row** deadlock, and one is refused. Neither double-applies.
  - `import_confirm` refuses PAIRS_UNDECIDED, then revalidates on the current state of the data as before.
  - Re-validating keeps choices already made (`on conflict do nothing`).
- **The validation logic matches B5:**
  - the same NIS on two rows refuses both, by row;
  - every mapped column repeated marks the later row;
  - a different NIS on both rows, or a different birth date on both, means different people;
  - otherwise the rows are a pair, LAHIR or TANPA.
  - The builder's case decision (a NIS against a namesake without one is a pair) fails safe, toward asking the admin. Daisy accepted it, and so do I.
- **Each restated function keeps its PUBLIC and anon revoke.** The migration ends with a self-check on `person_nis`, `import_pasangan` and the policy.
- **C127-1 (required): an existing learner's own NIS, on re-import.**
  - A row that links an existing person (`person_id`) and carries the NIS that person already holds at this school is refused at validation («this NIS is already recorded at this school»). The check doesn't ask whose NIS it is.
  - A linked person who holds a **different** NIS passes validation. At provisioning it then hits `person_nis`'s primary key, and the row fails after «Catat» with a raw constraint error. It is contained by the per-row exception block, but it is unexplained.
  - **Required:**
    - The same NIS on the same linked person passes, and is a no-op at advance (`on conflict do nothing`, or the equivalent).
    - A NIS that belongs to another person stays refused.
    - A linked person holding a different NIS is refused at validation with a named reason. It is never silently overwritten: changing a recorded NIS is not an intake action.
    - Red first, with a test for each of the three cases. required: db suites green.
  - *Could reasonably have been anticipated:* yes. The re-link path (`person_id` rows) predates L-127, and B5 named NIS as identity within the school.
- **N127-1 (nit, optional):** SAMA decrements `row_count` whether or not the delete removed a row. In DRAFT and AWAITING every row is PENDING, so the counts can't drift today. Taking the decrement from `GET DIAGNOSTICS` would make that hold by construction.
- **The builder's stated test changes are accepted:**
  - Rina's row 3 gains a class, so it tests a pair and not sama_persis;
  - the bigint cast;
  - the baselines move from 314 to 315;
  - the a2a-l01 report is regenerated, 258 writers, 0 breaches;
  - `launch-readiness.sql` gains person_nis=S, for DR-D01.
- **Evidence:** I read the migration. L127-D01..D08 and S01 green, and DR-* and DOC-P01 at 21/0, are the builder's local runs. The last full sweep showed 1 failure (DR-D01), which the builder reports fixed. required: full local sweep and ci green on the freeze head.
- **Staging step 0 for this migration:** it creates tables and writes no existing rows. The BEFORE/AFTER needs counts of `person_nis` and `import_pasangan`, both 0 before.

### C127-1 ruled: the builder's proposal is accepted, and part of my condition is withdrawn (2026-11-30 ~12:20Z)
- **The builder's probe** (at head 81c76fb1, migration 315 unchanged at `02fd3b00…`; one rolled-back transaction, as the school's admin, on the local stack) shows both failure modes are already closed. I checked the reason in the code myself:
  - `import_row_problems` refuses a row that links a person who **already holds an institutional identity at this school** (WP5A, lines 44–50 of the restated function).
  - `person_nis` has a single writer: `import_advance`, after it issues that identity (line 427). Clients have no write grant, and the self-check at line 556 enforces that.
  - Identities are never deleted. The trigger in 20260926100000 raises «an institutional identity is never deleted», and that migration's own proof (lines 378–382) shows the delete is refused.
  - **So anyone with a NIS at a school holds an identity there and can't be re-linked by an intake there.** A linked person with a different NIS is refused at validation with a named reason, never after «Catat».
- **Withdrawn:** ~~"the same NIS on the same linked person passes, and is a no-op at advance"~~. That would lift the 4.0 rule that a person already registered at a school is never recorded there again, which I did not intend. *Could reasonably have been anticipated:* yes, by me. I read `import_row_problems`' NIS clause without reading its identity clause, six lines further down. That's the same lesson as L-152: read the whole definition.
- **C127-1 now means:**
  - **L127-D09:** a linked person's own NIS is refused **by the identity reason alone**. `nis_terpakai` is narrowed to another person's NIS (`n.person_id is distinct from v_person`), so the screen gives one true reason.
  - **L127-D10:** another person's NIS stays refused («already recorded at this school»).
  - **L127-D11:** a linked registered person with a different NIS is refused at validation. `person_nis` is never overwritten, and advance is never reached.
    - Advance keeps its plain `insert` with no `on conflict`, so a race fails the row (FAILED, with its reason recorded) and never overwrites.
    - **Added:** D11 also asserts the invariant this ruling rests on, that every `person_nis` row has an institutional identity for the same person and school. A future second writer then fails red.
  - **N127-1:** taken.
  - **Staging:** `person_nis` and `import_pasangan` counts go into the BEFORE/AFTER, both 0 before.
  - Red first. required: db suites green, and the corrected 315's sha256 reported.

### C127-1 and N127-1 MET (red f4e6475d, fix b5617090, invariant d0e46402); corrected 315 sha256 `0a2556d67d6f61846436b029d9f27ca630312cb9ef617b7f7a88998d32798392`. L-127 screen half MET on code (2026-11-30 ~12:30Z)
- **The sha is checked.** I recomputed the sha256 of 315 at d0e46402 myself, and it matches the builder's report. 315 is corrected in place and is on no shared database.
- **The 315 diff since 1637b302 has two changes and nothing else:**
  - `nis_terpakai` adds `and n.person_id is distinct from v_person`. A linked person's own NIS is now refused once, by the identity reason. Another person's NIS stays refused. `is distinct from` handles an unlinked row (`v_person` null) correctly: any recorded NIS refuses it.
  - SAMA's decrement is now `row_count - v_hapus`, taken from `get diagnostics` right after the `import_rows` delete. **N127-1 MET.**
  - `import_advance`'s plain insert is unchanged, so a race fails the row and never overwrites.
- **The invariant (d0e46402):**
  - D11 counts `person_nis` rows with no `institutional_identities` row for the same person and school, and requires 0.
  - Its plant writes such an orphan inside a block that raises, then undoes it, and requires 1. The invariant is proven to bite.
- **The red was right:** D09 was red because the own NIS gave two reasons. D10 and D11 were green before the fix, as expected: they pin behaviour that already held.
- **L-127 screen half (a0c0f3de red, 81c76fb1 and 7e727622 fix): MET on code. Daisy has the words.**
  - **The pair choice** goes only through `import_putuskan_pasangan`.
    - `putuskanPasanganAksi` first confirms that the job is in the reader's context (`pekerjaanDalamKonteks`).
    - It sends only an integer `a`, an integer `b` and BERBEDA/SAMA. The database authorises, refuses and audits.
    - A refusal returns to the preview, which shows the true state.
  - **The names and NIS in the refusal sentences** come from `barisDisebut`.
    - It reads only the cited rows' `display_name` and `nis` from `import_rows`, through the **user's own client** (`supabaseServer`) under `import_rows_select`, which is CAN_PROVISION_PEOPLE on the job's school. That is the same audience as `person_nis`.
    - The NIS shown is the row's own. **No other person's identity or NIS is disclosed.**
  - The NIS reaches only the intake screen.
- **Evidence (the builder's local runs; I read the code and did not re-run it):**
  - full sweep on a fresh reset: 1368/0;
  - L127-D01..D11 and S01: 16/16;
  - a2a-l01 unchanged.
- **Staging BEFORE/AFTER:** add `person_nis` and `import_pasangan` counts, both 0 before.
- **L-127 overall:** MET on database and code. It closes on Daisy's PASS on the words and screens, and required: ci and journeys green on the freeze head.

### Classification under ruling 117: AR-B's merge is NOT delegated. I agree with Bob (2026-11-30 ~12:55Z)
- **Why it is the owner's, by §2's "always the owner's" list:**
  - **Material security changes.** A new table holding personal data, with its own RLS (`person_nis`). New DIJAGA attachments, with PERSON_UNKNOWN refusals on anonymised people. A new STAFF client RPC (`import_putuskan_pasangan`). Staff-ness now changes who can hold a class card (`boleh_kartu`).
  - **Integrity changes.** Migrations 313–316 rewrite import and sign-in logic, and 313 writes existing data (`ai_permintaan`).
  - **Changes to authorisation boundaries.** The `ra.role <> 'STUDENT'` filter, and staff-without-role handling in `staf_menunggu_peran`.
  - Any one of these takes the batch out of delegation.
- **Checked:** the branch changes nothing under `.github`, `CLAUDE.md` or `.claude` against main (`git diff origin/main...origin/ar79/ar-b`, empty). So that exclusion does not apply, but it isn't needed.
- **Overnight plan:**
  - I review each row as it lands, then run the freeze verification on the frozen head: every row's condition met, the diff accounted for, and required: ci and journeys green from the API.
  - My FINAL goes to the owner, who decides the merge in the morning.
  - The staging promotion follows the merge as before: step 0 and BEFORE taken before the merge, including the `ai_permintaan`, `person_nis` and `import_pasangan` counts; then AFTER; then my verdict; then main ci.

### L-151, database half (red 6360f68a, fix 3c1bbf82; migration 316, 350 lines, sha256 `8ad5a590c66cd3555216bfae114857816e0286bd2691a9386a7262759b731167`): MET with one condition, C151-1 (2026-11-30 ~13:10Z)
- **I recomputed the sha256 of 316 at 3c1bbf82 myself.** It matches the builder's.
- **Step 0 (B6), MET.**
  - The migration raises with a **count and no name** if any stored `display_name` fails the pattern, so the owner decides before it runs.
  - Locally the count is 0 of 239. **Staging's count is Bob's to take before the merge, as a read inside step 0, and goes into the BEFORE.** A non-zero count stops the migration on its own.
- **The pattern matches my 05:51Z set exactly:** C0 from U+0001 (Postgres text can't hold NUL), DEL, C1, U+061C, U+200E/F, U+202A–E, U+2066–9, U+200B–D, U+2060, U+FEFF, U+00AD, U+180E, U+2028/9.
  - It is one function, `nama_bersih`, used identically by step 0, the `persons_display_name_bersih` CHECK (so every writer is covered), `nama_kanonik` and `import_row_problems`.
- **Flagging, MET.** `nama_perlu_periksa` flags digits and markup and never refuses them.
  - Its set is **wider than mine**: it adds `( ) # $ % ^ & * _ ~ + ; : " ! ? /`. A wider flag is only a prompt, not a safety question, so I accept it.
  - Whether `( )` in a name is common enough to make the prompt noisy is Daisy's call.
  - `-`, `.`, `,` and the apostrophe are never flagged.
- **`import_nama_benar`:**
  - RLS on and no client grants.
  - It references the row (job, ordinal) with `on delete cascade`, so a row removed by «hapus baris» takes its confirmation with it.
  - `confirmed_by` is BEBAS.
  - **A confirmation can't go stale:** an import row's payload is changed only by anonymisation, which sets it to `{}` (checked across migrations). Rows are never edited after intake.
- **`import_benarkan_nama`:**
  - SECURITY DEFINER with a pinned search_path, authorised by `import_job_for_admin`, and registered as STAFF / CAN_PROVISION_PEOPLE.
  - Refuses NAME_JOB_CONFIRMED, and refuses NAME_NOT_FLAGGED for an unknown row or an unflagged name.
  - Idempotent: a second confirmation writes no second audit.
  - The audit `import.name_confirmed` holds the ordinal only, **never the name**.
  - The two helpers, `_tanda_daftar` and `_sisa`, are revoked from every client role. `import_confirm` refuses NAMES_UNCHECKED.
- **C151-1 (required): `nama_bersih` is now executable by `authenticated`.**
  - The grant is needed: a CHECK runs with the writer's privileges, and the builder's rolled-back probe shows the direct `persons.photo_path` update is refused without it.
  - The function is IMMUTABLE, not SECURITY DEFINER, and reads nothing, so calling it as an RPC discloses nothing. **The grant is accepted.**
  - But it becomes a client-callable function that `client_rpc_registry` doesn't list. ADR-0021's rule is that every client-callable function is listed with its reason.
  - **Required:** list it, with an exposure and note saying it is a pure predicate that a CHECK needs and that it reads nothing. Alternatively, show me the registry invariant and its test deliberately cover only SECURITY DEFINER functions. Either way, required: db suites green.
  - *Could reasonably have been anticipated:* partly. This is the first CHECK in the schema that needs a client grant.
- **Email and exports (code), MET.**
  - **Email:** `susunPesan` builds one message. L151-S01 proves the text part is `text/plain; charset=utf-8` with the name as written, and that the HTML part escapes `<b>`.
  - **Exports:** `selAman` prefixes `'` on a leading `= + - @`, TAB or CR, then quotes per RFC 4180. L151-S02 makes every CSV or spreadsheet writer call it, or be listed with its reason. Only the two course-template writers are listed, and they hold no person data.
- **The plants are sound (L151-D04):** dropping the CHECK lets U+202E through, and the pre-L-151 `import_row_problems` passes a zero-width name. Both are caught and undone.
- **Stated test changes, accepted:**
  - fixture run-tags and fable06's numbered names are spelled in letters, because digits are now flagged;
  - the baselines move from 315 to 316;
  - a2a-l01 gains `import_benarkan_nama`.
- **Evidence:** the builder's full sweep on a fresh reset: 1375/0. I read the migration and the code, and did not re-run them.

### C151-1: MET by the second option; nothing changed (head e73d81f3, 316 unchanged at `8ad5a590…`) (2026-11-30 ~13:15Z)
- **I checked the builder's evidence myself:**
  - **The registry invariant is SECDEF-only by design.** `assert_engine_takes_no_identity` (20260913140000, lines 140–148) is commented «(a) every client-executable SECURITY DEFINER function is classified». Its predicate is `p.prosecdef and (has_function_privilege('authenticated' …) or … 'anon' …) and not exists (… client_rpc_registry …)`.
  - **Non-SECDEF client-executable functions are pinned by name in another place:** `docs/audit/launch-readiness.sql`'s `exec_release`.
    - Lines 73–96 hold the fixed list, «the helpers row security and CHECKs call as the caller». It already lists `validate_learner_text`, `role_rank`, `org_kind_level` and `members_of_node_at`.
    - `nama_bersih` now joins it, with its reason at line 86.
    - The check diffs the live grant set against the list in both directions (`+`/`-`), so any addition or removal fails G7 and DR-D01.
- **So `nama_bersih` is listed, with its reason, in the registry that is meant for its kind.** Adding it to `client_rpc_registry` would make that registry's first non-SECDEF entry and blur its meaning, so I don't ask for it.
- ~~Required: list it in `client_rpc_registry` …~~ That option is withdrawn, and the second option is met.
- *Could reasonably have been anticipated:* yes, by me. ADR-0021's two-part listing (SECDEF in the registry, caller-executed helpers in `exec_release`) was already in the repository, and I wrote the condition without reading `launch-readiness.sql`. It's the same lesson again: read the definition before ruling on it.
- **L-151's database half is MET.** Its screens go to Daisy, and I review them on code. Staging's step 0 count comes before the merge.

### L-151: 316 corrected again (sha256 `87f81e2fba4833dab2ecdbf1403b7b34a276a36978821029c98de43722e98a8a`); screens (red a87853ef, fix c84e3248) MET on code except C151-2 (2026-11-30 ~13:25Z)
- **I recomputed the sha256 of 316 at c84e3248.** It matches. The diff from `8ad5a590…` is one key in `import_nama_tanda_daftar`, «dikonfirmasi» renamed to «diperiksa», with no logic change. It is on no shared database. Earlier MET findings on 316 stand.
- **The screens:**
  - `benarkanNamaAksi` checks the job is in context, then sends only a positive integer ordinal. The database authorises and decides.
  - Approval is held while any pair or flagged name is open (`tahanSetuju`).
  - Every name is a React text child. There is no `dangerouslySetInnerHTML` in the intake or activation screens, and the journey asserts no `<b>` element.
- **C151-2 (required): the flagged name shown for «Nama ini benar» can differ from the stored name.**
  - The screen builds its sentence with `s(…).replace("{nama}", n.nama)` (`pendataan/[pekerjaan]/page.tsx:241`, and the pair sentence at :107).
  - When `String.prototype.replace` gets a string as its replacement, it expands `$&`, `` $` ``, `$'` and `$$`.
  - `$` is flagged but not refused (the flag set includes `$`), so the name is stored as written.
  - **Proof, run locally:**
    - «Citra $& Dewi» renders as «Citra {nama} Dewi»;
    - «Ab$`cd» renders with the sentence's own prefix spliced inside the name.
  - **The harm:** the admin confirms «Nama ini benar» against text that is not the name that will be recorded. That is exactly the check L-151 exists to make honest. It is not an injection: the output is still text.
  - **Required:**
    - Both pendataan sites substitute person-supplied values with a function replacer (`.replace("{nama}", () => nama)`) or the split pattern L-155 used.
    - Red first: a flagged name containing `$&` and `` $` `` is shown exactly as stored, in the S-test or the journey.
    - required: the focused suites and the journey green.
  - *Could reasonably have been anticipated:* yes. The flag list includes `$`, so a `$` name is a case this feature invites. L-155's activation line already avoided it with `split("{nama}")`.
- **P-151-1, pre-existing and outside AR-B's scope; for Bob's ledger, not a condition.**
  - The same `.replace("{…}", value)` pattern substitutes person-supplied names on about a dozen screens: certificate review, staff, studio review and integrity, report composition, and the print footer.
  - Effect: a name containing `$&`-type sequences displays wrongly. It is display only. React escapes the output, and the print footer's `css()` quotes via `JSON.stringify`, which keeps the text inside its CSS string.
  - **Not a security incident.** It is Low, and a post-4.1 hygiene item: one helper (`isi(templat, nilai)` with a function replacer) and a static test banning a string replacement of a placeholder with a variable.
  - I'm not expanding 4.1's scope for it. Owner instruction: no expansion of the approved 4.1 scope.

### L-151 staging step 0 (Bob, 13:03:01Z; I did not query staging)
- **Bob's read-only count**, on staging, used the migration's exact `chr()`-built class: **0 of 1,580** `persons.display_name` match. It agrees with his 07:38Z regex read.
- **This verdict rests on Bob's evidence.**
- With 0 matches, 316's own step 0 will pass on staging. The CHECK lands on clean data, and nothing awaits the owner's decision.
- 316 was corrected afterwards (now sha256 `87f81e2f…`), but the step 0 block and the class are unchanged, so this count still applies.
- It goes into the promotion's BEFORE.

### Staging step 0 and BEFORE queries for AR-B, queued for Bob's morning batch (2026-11-30 ~13:35Z)
These are read-only, counts only, with no names. I did not query staging myself. 317 and 318 follow when I've reviewed them.

```sql
-- 313 (ai_permintaan): every row the new constraints would refuse must be 0 AFTER the migration's own updates.
-- Before: counts as they stand, and each predicate the migration fixes or the constraints refuse.
select count(*) as total,
       count(*) filter (where hasil is not null) as terminal,
       count(*) filter (where hasil is not null and selesai_at is null) as terminal_tanpa_selesai,  -- the update sets these
       count(*) filter (where hasil is not null and hasil <> 'DRAFTED' and tujuan is not null) as tolak_dengan_tujuan, -- the update clears these
       count(*) filter (where hasil = 'REFUSED_ENTITLEMENT') as refused_entitlement,              -- expect 0
       count(*) filter (where hasil is not null and hasil not in ('DRAFTED','ALLOWANCE_EXHAUSTED','PLATFORM_CEILING',
         'NOT_ENTITLED','REFUSED_PERSONAL_DATA','PROVIDER_FAILED','PROVIDER_UNAVAILABLE','TEXT_CHANGED','TIMED_OUT',
         'INVALID_OUTPUT')) as hasil_di_luar_daftar,                                                 -- expect 0
       count(*) filter (where hasil is null and tujuan is null) as terbuka_tanpa_tujuan,           -- expect 0 (tolak_tanpa_isi)
       count(*) filter (where hasil = 'DRAFTED' and tujuan is null) as drafted_tanpa_tujuan        -- expect 0 (tolak_tanpa_isi)
  from public.ai_permintaan;
-- 314: (already read: STUDENT role_assignments 0 at 09:47:50Z.) BEFORE of the new table's source:
select count(*) as role_assignments_total, count(*) filter (where role = 'STUDENT') as student from public.role_assignments;
-- 315 and 316: the new tables don't exist before. AFTER expects person_nis = 0, import_pasangan = 0, import_nama_benar = 0.
-- 316 step 0: already read, 0 of 1,580 (13:03:01Z), and the migration repeats it.
select count(*) as persons_total from public.persons;
```

- **Expected:**
  - `refused_entitlement`, `hasil_di_luar_daftar`, `terbuka_tanpa_tujuan` and `drafted_tanpa_tujuan` are all **0**.
  - **If any of them is not 0, 313 would fail on staging, or need an owner decision.** In that case, stop before the merge.
  - The other counts are the BEFORE, against which the AFTER is checked.
- **AFTER, once migrated:**
  - `ai_permintaan`: the same total; `terminal_tanpa_selesai` = 0; `tolak_dengan_tujuan` = 0.
  - `person_nis`, `import_pasangan` and `import_nama_benar` all exist, each with 0 rows.
  - `persons_total` and `role_assignments_total` unchanged.

### L-142 / L-131 (B2), server half (red 75ec2be9, fix ea53f53f) and screens (red 27e3601c, fix 10448def): MET; the builder's case decision accepted; P-142-1 to the ledger (2026-11-30 ~13:55Z)
- **B2, MET.**
  - **One helper.** `_jawab.ts` holds `jawab`, `kembaliKe` and now `alihkan` (a 302/303 with `no-store`). All seven secret-bearing routes answer through it: `akun/aktivasi`, `assets/upload-url`, `assets/read-url`, `evaluation/assume`, `masuk/kartu`, `akun/foto` and `akun/kartu-kelas`.
  - **The proxy's /api 401** is now `no-store` as well. L142-A01 found that one.
  - **L142-S01** is the specific static guard B2 asked for: no listed route builds its own response, and a planted route is caught.
  - **L142-A01** covers every answer over the running app: refusals, the card with its PIN, the upload token, the read-url JSON and the assume redirects.
- **I checked the other `/api` routes that build `NextResponse` directly. None carries a secret:**
  - `certificates/issue` returns a status and `certificate_id`, never the opaque token;
  - `verifikasi/[token]` is the public check, and its body is the verification projection;
  - `draf-ai` returns a draft or a code;
  - `sertifikat/ganti`, `email/uji` and `buka-kembali/kirim` return no code or token.
  - So the list of seven is complete for today. L142-S01's list is fixed, so a **new** secret-bearing route has to join it by hand. That is accepted, and it's the same as the export list in L151-S02.
- **The PIN (L-131):**
  - `tanpaPin` strips it from a row's state, and only the card sheet shows it.
  - The journey (K1–K3) shows the PIN is not on the page after Back or Reload.
  - No PIN is in a URL.
  - A class run refreshes once. A single press refreshes nothing.
- **The builder's case decision, ACCEPTED: `POST /api/akun/aktivasi` now checks its origin (`asalSendiri`) and answers 403 `refused` with no account made.**
  - **The defect it closes is real and pre-existing:** L142-A01 made a class card with a foreign `Origin` and the admin's cookies.
  - **It is not an immediate, material incident:**
    - the session cookies are `SameSite=Lax`, so a real browser doesn't send them on a cross-site POST;
    - staging holds synthetic data only;
    - production is behind PR-22.
  - So this is defence in depth, rated Medium, and it is fixed inside L-142's own route list. It is consistent with `kartu-kelas`, which already checked.
- **P-142-1, pre-existing and outside AR-B's scope; for Bob's ledger, not a condition.**
  - *(Redacted from the public copy: P-142-1 route list (fixed in AR-B). Detail: restricted, maintained by Sharon.)*
  - The `SameSite=Lax` cookies cover a browser today. But a route-by-route check is exactly how `akun/aktivasi` got missed.
  - **Post-4.1:**
    - one origin check in `src/proxy.ts` for every non-GET `/api` request, using `asalSendiri`, with a list of named exceptions;
    - a static test that no state-changing route is outside it.
  - It ranks High on the ledger because it is a whole class of defect, though not urgent.
- **Stated test changes, accepted:**
  - DAISY-09 allows exactly one refresh, inside the class run;
  - the three render harnesses use a stand-in `AppRouterContext`;
  - the CLASSROOM_CARD row asserts that it carries no PIN;
  - L151-S04's `proves` wording is corrected (the builder's miss on c84e3248, stated).
- **Evidence (the builder's local runs; I read the code and did not re-run it):**
  - the static set at 10448def: 1020/0;
  - L142-S01..S04 and A01 green;
  - the journey K1–K3 green.
  - No migration.
- **Still open from L-151: C151-2** (the `$`-patterns in the name substitution on the intake screen) was not in this delivery.

### ~~C142-1 (required, blocking): `aktivasi`'s origin check breaks the production deploy smoke.~~ (The premise was wrong; see the correction below. C142-1 stands as defence in depth.) P-142-1's placement in AR-B is accepted, with conditions (2026-11-30 ~14:10Z)
- **~~The builder's case decision, ACCEPTED~~ → accepted in principle, but the order is wrong.**
  - At 10448def, `POST /api/akun/aktivasi` checks `asalSendiri` **before** it authenticates.
  - `asalSendiri` refuses a request with neither `Origin` nor `Sec-Fetch-Site`.
  - `deploy-vercel-production.yml` (lines 592–599) POSTs to that route anonymously with `curl`, which sends no Origin, and **requires 401**. ~~It would now get **403**, and the production deploy's functional step would fail.~~ (Wrong: the proxy answers it 401 first. See the correction below.)
  - **Required:**
    - authenticate first, so an anonymous caller still gets 401 as before;
    - then check the origin before anything is read from the body or written, so a signed-in caller from another origin gets 403 and nothing is made;
    - red first, with two cases: an anonymous POST with no Origin gets 401, mirroring the production smoke; a signed-in POST from a foreign origin gets 403 with no account.
    - required: the app suite and the journeys green.
  - **This takes away nothing.** A cross-site forgery needs the victim's cookies, so an unauthenticated request has nothing to forge.
  - *Could reasonably have been anticipated:* yes, by me. I accepted the case decision without searching the workflows for callers of that route.
- **P-142-1 in AR-B (Bob's placement): no objection, under these conditions.**
  1. **Scope it to requests that carry credentials.** The proxy's check applies to non-GET `/api` requests that carry the session cookies: Supabase's auth cookie, or PINTAR's own session cookies. A request with no credentials passes through to the route's own 401 or 403.
     - This keeps the production smoke and every server-to-server or `curl` caller as it is.
     - It loses no protection, for the same reason as C142-1.
  2. **Exceptions:** I agree to exactly one, `/api/dev/*`, which is a 404 outside development. Any other needs its name, its reason and my agreement. In the code I see none needed:
     - the journeys send `origin: BASE`;
     - `functional.mjs` uses GET;
     - no workflow POSTs with cookies.
  3. **Beacons:** `sesi/detak`, `sesi/kunci` and `sesi/keluar-semua` may be sent as beacons on pagehide or idle. Browsers send `Origin` and `Sec-Fetch-Site: same-origin` with them. Required: the idle-lock and sign-out journeys green.
  4. **The static test, red first:**
     - every non-GET `/api` route is under the proxy matcher, and none is excluded except the named exceptions;
     - a planted route outside the check is caught.
     - Route-level checks such as `kartu-kelas` and `aktivasi` may stay, as defence in depth. Each one must still put authentication first (C142-1).
  5. **Required:** the full app suite and the journeys green, plus the production-smoke mirror from C142-1.
- **Risk this late in the batch: acceptable.** Scoped to requests with credentials, it can't change what a caller without credentials sees, and a wrongly refused signed-in route fails loudly in the journeys.

### C151-2 MET (red 9c2f3b25, fix 168f78ea) (2026-11-30 ~14:15Z)
- **How it works:** `isiKalimat` (`pendataan-kontrak.ts:437`) fills placeholders in **one pass over the template**, through a function replacer.
  - Substituted values are never rescanned, so a name holding `{tanggal}` stays as written.
  - `$` patterns are not expanded.
  - An unknown placeholder stays as it is.
  - It looks keys up with `hasOwnProperty`, so `{constructor}`-style keys can't reach the prototype.
- **Both sites are fixed:** the intake page (`pendataan/`) has no `.replace("{nama}"` or `.replace("{tanggal}"` left.
- **The builder found a second defect:** the chained replace spliced the date into a name holding `{tanggal}`. The one-pass fill closes it too.
- **The test:** L151-S06 executes `isiKalimat` on `$&`, `` $` ``, `$'`, `$$`, `{tanggal}` and `$1` names, each shown exactly as stored. It was red first.
- **Evidence (the builder's local runs; I read the code):** the static set at 1021/0, and the l151 and l127 journeys K1–K3 green.
- **L-151 is MET on database and code.** It closes on Daisy's PASS and required: ci and journeys green on the freeze head.
- **Recommendation for P-151-1** (on the ledger, post-4.1): reuse `isiKalimat` as the shared helper.

### C142-1 MET (red 9bc8fc3d, fix 78be13b5; head afb70a71), and a correction to my premise (2026-11-30 ~15:05Z)
- **The correction.** At 10448def, `src/proxy.ts` (lines 274–277) answered every anonymous, non-public `/api` request with 401 `{"error":"unauthenticated"}`, **before any route ran.** I read it at 10448def myself.
  - So the production smoke's anonymous curl got 401 from the proxy and never reached `aktivasi`'s origin check. **The deploy was not broken.**
  - My claim is struck above. C142-1 stands as **defence in depth**: the route stays correct if the proxy changes.
  - *Could reasonably have been anticipated:* yes, by me. I read the route but not the proxy in front of it. That's the same lesson again, about reading the whole path.
- **MET:**
  - `aktivasi` now authenticates first, then checks the origin, then reads the body;
  - L142-S01 reads that order in the source;
  - L142-A01 sends the smoke's exact anonymous, Origin-less request and gets 401, and a signed-in foreign origin gets 403 with no account made.
- **Daisy's L-142 screen fix rides afb70a71.** The words are hers. The stated restatement, that POLISH2-ADMIN-01 checks the sign-in address on the sheet, is accepted.
- **Evidence (the builder's local runs; I read the code):** the static set at 1022/0 on a fresh database, L142-S01 and A01 green, and the l142 journey K1–K3 green.
- **For P-142-1:** the proxy already refuses anonymous `/api` requests with 401, so the cookie-scoped origin check fits naturally after that branch. Condition 1 stands as written.

### P-142-1 MET (red ff2e2215, fix d46669bd; regression red 8094fdb1, fix a74d7493) (2026-11-30 ~15:20Z)
- **The check (`src/lib/asal.ts`, read in full):**
  - `perluPeriksaAsal` returns true only for a non-GET, non-HEAD, non-OPTIONS request to `/api/`, outside `/api/dev` and `/api/dev/*`, that carries a session cookie: Supabase's `sb-*-auth-token`, whole or chunked, or a `pintar_*` / `pintar-*` cookie.
  - The proxy asks it **first**, and refuses with 403 `no-store` unless `asalSendiri`.
- **Against my five conditions:**
  1. **Only requests that carry credentials: MET.** A request with no cookies passes on to the proxy's 401, and the builder's curl against the build shows the deploy smoke still gets 401.
  2. **The only exception is `/api/dev*`: MET.** The table shows `/api/dev-lain` is checked.
  3. **The beacons and journeys: MET,** on the builder's account: b8-jalan (J2.9 «Keluar dari semua perangkat», J2.20 idle and lock) and L112-K1..K9 (the detak and kunci beacons) are green.
  4. **The static test, red first: MET.** P142-S01 covers a 15-row table, the proxy's order, every state-changing route under the matcher, and a planted matcher that leaves `api/akun` out.
  5. **The full app suite and the smoke mirror:** 233 passed, 1 failed.
     - The failure, F22-K06, depends on order: its persona comes from another database suite's fixture, and the builder reports it fails the same way at c84e3248 when run alone. I accept that explanation for now.
     - **required: the full app suite green in ci on the freeze head,** where the suites run in order.
     - The smoke mirror (L142-A01) is green.
- **Placement (first in the proxy, before Auth): ACCEPTED,** over my suggested "after the 401 branch".
  - It is gated on cookies, so a forged request costs no Auth call.
  - The only difference is a stale session cookie from another origin, which gets 403 instead of 401. Both refuse.
- **What it found:** `assets/upload-url` handed a signed upload token to a cross-origin request carrying the admin's cookies. That is now 403. It was pre-existing, covered by SameSite=Lax in browsers, and is closed now.
- **The regression it caught, ARA-A01, is fixed.** `issueIfEligible` (`sertifikat.ts:168`) makes a server-side self-call with the learner's cookies, and now sends `origin: new URL(appUrl()).origin`.
  - I checked: the only other server-side `${appUrl()}/api` fetch in `src` is the verification page's GET, which isn't state-changing.
  - P142-S01 pins the rule for the future.
- **The builder's miss, stated:** F09-C02 had failed since ea53f53f because of aktivasi's own origin check. It's restated in d46669bd (the admin posts from PINTAR's own origin, as a browser does). Accepted.
  - The lesson is the same as C142-1: **a full app suite run, not only focused tests, for any change to a check shared across routes.**
- **The route-level checks kept (17)** are allowed, since they cover doors whose callers have no session yet.
- **The workflows and scripts searched (Bob's standing rule):**
  - the deploy smoke is anonymous and unchanged;
  - `functional.mjs` is unchanged;
  - `journeys.mjs:253` now sends `origin: BASE`, as its aktivasi call already did.

### L-134, revised (a) (database: red a185ffec, fix 958715cf and 31355fd5; screens: red e0815617, fix fc73c447; restatement bd9cc053). Migration 317, sha256 `b5064e58b741211857264529346101e4ee9bf6c718a50d9d484ed61acac8e126`: MET on database and code (2026-11-30 ~16:05Z)
- **I recomputed 317's sha256 myself, and it matches.** 321 lines.
- **The helper `sesi_disisihkan_bagi_saya`:**
  - it is "an override row exists for this sitting **and** `not boleh_koreksi_sesi`", the same predicate the override table's policy uses, as I accepted at 06:20Z;
  - it is SECURITY DEFINER with a pinned search_path, never says why, and is revoked from public, anon and authenticated;
  - the terminal block asserts no client can execute it, and that **each of the five reads asks it and keeps its authenticated grant**.
- **The reads agree, as ruled:**
  - **P1** `assessment_result_readable` refuses an overridden sitting to a non-reviewer;
  - **F1 / F2** `dihitung` is false;
  - **F4** gives RESULT_NOT_VISIBLE;
  - **F14** skips the sitting, per ruling (iii);
  - the raw column is not revoked (ii); F15 is permitted (iv).
  - The ADR-0021 PUBLIC revokes change no grant in force.
- **The screens:**
  - `tidakDapatDihitung` is a hand-in state whose `dihitung` is false, distinct from the teacher's own NOT_COUNTED;
  - the learner's record and the Uji Cepat row say «Tidak dapat dihitung» and give Daisy's next step;
  - **no review, reviewer or reason is named,** and S03 scans for those;
  - no «Beri ulang» is built for a set-aside sitting, because T4 builds it from official results only.
  - The words are Daisy's.
- **The tests (D01–D05, red first, in a rolled-back A1 world)** cover P1, F1/F2, F4 and F14, plus three plants, each caught and undone.
- **The builder's stated changes, accepted:**
  1. The reviewer in the tests is the Kepala departemen, because the admin reads no result row (F37-D01, D5). That's right.
  2. Plant 1 moves to `pengerjaan_saya`, a reason carried in jsonb, instead of «a reason column added to `tujuan_belum_tercapai`». It proves the same thing: a reason leaking into a teacher read is caught. I don't need the drop-and-create version.
  3. F37-D01 Guru `hasil` 1 → 0, as accepted.
  4. The baselines move from 316 to 317, and MENGAJAR3-HASIL-01 and Z-K03-01 are restated.
  5. `a1.test.ts` exports its helpers.
- **A note on A1-S07:** my accepted list said «A1-S07 gains an override case». I don't see one in `a1.test.ts`. D01–D05 cover the same ground more thoroughly, so **I accept them in its place**, recorded as a stated substitution.
- **Evidence (the builder's local runs; I read the code):**
  - static and db on a fresh database: 1392/1, the one failure being Z-K03-01, restated and now green;
  - the app suite: 232/2.
    - F22-K06 is the known case that depends on test order.
    - BOB26-A02 failed on leftover mail in the local mail catcher and passed after clearing it.
    - required: **the full app suite green in ci on the freeze head.**
- **Callers:** none in the workflows or scripts.
- **Still open:** the teacher's-view journey with captures (a fixture is being built), and Daisy's verdict. **L-134 closes on Daisy's PASS and required: ci and journeys green on the freeze head.**
- **Staging:** 317 creates a function and replaces five. It writes no data, so no data step 0 is needed. AFTER: the helper exists with no client execute, and the five functions still hold their authenticated grant.

### L-134's "predicate gap" (builder 15:55Z): neither (a) nor (b). The gap is unreachable; the fixtures plant states the product refuses (2026-11-30 ~16:20Z)
- **Overrides can only reduce, and that is enforced on every write.**
  - `evidence_class_overrides_write` (20260912194513:95) is a **before insert, update or delete** trigger running `enforce_evidence_override` (latest definition: 20270112110000, around lines 120–145).
  - That function sets `from_class` to the current effective class and **raises «an override may only reduce eligibility … would promote it»** unless `evidence_class_min(current, to) = to`.
  - The order is `evidence_class_rank`: SYNTHETIC 0 < PUBLIC_DEMO 1 < PREVIEW 2 < OFFICIAL 3.
- **So both fixtures are promotions the product refuses:**
  - the test's SYNTHETIC → OFFICIAL (`arb-l134.test.ts:53`, inserted with `paksa`, which forces past the guards);
  - **and also the journey's SYNTHETIC → PREVIEW** (`l134-layar.mjs:133`, under `session_replication_role = replica`): PREVIEW ranks above SYNTHETIC.
  - A SYNTHETIC sitting has no lower class, so **no override can exist on it through the product.**
  - The real case is a sitting at OFFICIAL, or above SYNTHETIC, reduced by a reviewer.
- **Consequence:** with the trigger in place, "an override exists" means the effective class has been reduced, so it is already below whatever it started at. The proposed conjunct `effective_evidence_class(p_session) <> 'OFFICIAL'` adds nothing in any reachable state. **317 stays as it is, with sha256 `b5064e58…` unchanged.**
- **Required, C134-1: the fixtures make overrides the way the product does.**
  - Set up the sitting at **OFFICIAL**. Forcing the session's starting class past the guards is acceptable as fixture setup.
  - Then insert the override **as the reviewer, through the trigger**, with no `paksa` and no replica mode for that row. For example, OFFICIAL → SYNTHETIC or OFFICIAL → PREVIEW.
  - This applies to D01–D05 and to the journey (`l134-layar.mjs`). The captures are retaken if anything on the screen changes.
  - **Add one case:** an attempted promotion is refused by the trigger. This pins the invariant that the predicate relies on, so if the trigger is ever weakened, this case fails red.
  - required: L134-D01..D05 and the journey K1–K2 green.
- *Could reasonably have been anticipated:* yes. The rule «overrides reduce only» is the reason I accepted the predicate at 06:20Z, and a fixture forced past the guards can create states that rule forbids. The builder's own journey surfaced it, which is good: a fixture that bypasses a guard can test a state that can never happen.

### Staging step 0 and BEFORE for 317, added to the morning batch (2026-11-30 ~16:30Z)
- **317 writes no data.** It creates one function and replaces five, with ADR-0021 PUBLIC revokes, and its terminal block checks grants. So **no data step 0 is needed.** It reads `evidence_class_overrides`, and that count is recorded for context.

```sql
-- 317, BEFORE (read-only, counts and catalogue only)
select count(*) as overrides_total from public.evidence_class_overrides;
select p.proname,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec
  from pg_proc p
 where p.pronamespace = 'public'::regnamespace
   and p.proname in ('assessment_result_readable','daftar_pengerjaan','pengerjaan_saya','riwayat_hasil_sesi',
                     'teacher_question_evidence','sesi_disisihkan_bagi_saya')
 order by 1;
```

- **Expected BEFORE:**
  - five rows, each with `auth_exec = t` and `anon_exec = f`;
  - `sesi_disisihkan_bagi_saya` is absent.
- **Expected AFTER:**
  - the same five, each still `auth_exec = t` and `anon_exec = f`;
  - `sesi_disisihkan_bagi_saya` is present, with `auth_exec = f` and `anon_exec = f`;
  - `overrides_total` unchanged.
- **If any of the five shows `anon_exec = t` BEFORE,** that is a pre-existing grant. Record it, and don't stop.
- **Is a 318 expected?** At head 1b2d2f89, AR-B carries **313–317 only.** The plan's «318 if (a)» became 317, because L-134 went in after 316.
  - The remaining rows (the sign-in rows and C-9, L-99) may add a migration.
  - If they do, I'll add its queries here when I review it. **Until then, the batch is 313–317.**

### The rest of AR-B's build at f12b0a15: C134-1, the sign-in rows, migration 318, C-9 and L-99 (2026-11-30 ~17:30Z)
- **C134-1, MET (15a95f2c).**
  - The sittings start OFFICIAL (forced, as setup only).
  - The Kepala departemen sets one aside **through the trigger**, OFFICIAL → PREVIEW, with no `paksa` and no replica mode for that row (`arb-l134.test.ts:59`). The journey does the same, signed in through PostgREST.
  - A promotion back (PREVIEW → OFFICIAL) is refused by the trigger, and nothing is written (`:63–65`).
  - 317 is unchanged, at sha256 `b5064e58…`.
  - The builder reports D01–D05 and the journey K1–K3 green, with the captures retaken.
- **L-117, migration 318 (`20270128150000_sesi_buka_says_why_it_ended`, 67 lines). I recomputed its sha256: `7889d56d5d452b7189ff3acda5fde80e82a065fbd3aa2e8330d1d29e2ec81234`. It matches. MET.**
  - The BERAKHIR answer gains `alasan`, a **closed pair**: PIN_GAGAL (this session was ended by three wrong PINs) or LAIN (any other end). It carries no tries, account or lock state, or time. That meets my answer 3.
  - `sesi_buka` stays **service_role only**: revoked from public, anon and authenticated. The migration's own check refuses if a client can resume a session, or if the reason isn't stated.
  - The route passes on PIN_GAGAL alone, and `bacaJawabanBuka` accepts only that value.
  - L117-D01's plant (BERAKHIR with no reason) is caught.
  - **318 writes no data.** For staging, see the queries below.
- **L-113, MET on code** (by the builder's account and the diff summary).
  - `/akun` reads `sesi_periksa` and draws «Komputer ini» only on a declared computer, never for a CARD session. The learner's page draws no ID or card, so C17 holds.
  - The fix to L113-A01's ordering is a correction to the test, not the code. Accepted.
- **L-147, MET.** The language of the recovery email follows `currentLocale()` (the request), **never the account**.
  - So the reply can't reveal whether an account exists.
  - A send with no locale is ID, as before.
- **L-160, L-116, L-115 and L-76 are screens only. L-99 is the banner.** None changes a route, status, code or timing, and I spot-checked none of them. **I rely on the builder's account and on Daisy's verdicts for the words.**
  - For L-99, Bob's direction matches the build: no sign-out line for a learner, and `pita.biasa` reached only through `staf`.
- **Evidence (the builder's local runs; I read 318 and the L-134 fixture):**
  - sweep 1403/0;
  - app 234/1, the one failure F22-K06, the known partial-run case;
  - required: **the full app suite and the journeys green in ci on the freeze head.**
- **Callers:** the builder found none in the workflows or scripts for any changed route.

```sql
-- 318, BEFORE and AFTER (read-only catalogue): writes no data
select has_function_privilege('authenticated', 'public.sesi_buka(uuid, uuid, text)', 'execute') as auth_exec,
       has_function_privilege('anon', 'public.sesi_buka(uuid, uuid, text)', 'execute') as anon_exec,
       has_function_privilege('service_role', 'public.sesi_buka(uuid, uuid, text)', 'execute') as service_exec;
```
- **Expected, both BEFORE and AFTER:** `f`, `f`, `t`.
- **The batch is now 313–318.**

**Remaining before my FINAL:**
- Daisy's PASS on L-155, L-127, L-151, L-142, L-134, the sign-in rows, C-9 and L-99;
- the freeze head named by Bob;
- then my freeze verification:
  - every row's condition, checked on the frozen sha;
  - the diff accounted for against main;
  - the workflows searched for every changed route;
  - ci (including guard-scan) and the journeys green, read from the API.
