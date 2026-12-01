# AR-A verification at the freeze 9e4c2f7de4b246f9362538dfcb973dc9e320b28e (Sharon, read-only, 2026-11-30 ~02:40Z)

## What I checked
- **The runs,** read by me from the API at ~02:30Z:
  - ci 46336151347: completed, **success**, updated 02:12:17Z;
  - journeys 46336154473: completed, **success**, updated 02:11:38Z.
- **The head:** origin/ar79/ar-a = 9e4c2f7d, with merge-base a72203d8 (main).
  - 92 files changed; no `.github` change.
  - The `src` changes are all in AR-A's scope: the certificate pages, the panel, AksiCetak, FormCabut and FormTerbitUlang, `sertifikat.ts`, the engine's `myCertificate` pass-through, the studio redirect for L-109, and `hle.ts`.
- **Migration 20270127100000:** sha256 begins `f0b72dd74f7658b2`, matching Second Eye's value.

**Verdict: NOT YET PASS.** One required change, R1, and one consistency change, R2. Everything else meets my conditions.

## Met
- **C1:**
  - no index is added; the verify block raises if `certificates_one_sealed_replacement` is gone, or if any certificate has two live successors;
  - the chain-end recursion follows only `status <> 'ELIGIBLE'` successors in the same session, with a depth guard.
- **C2:**
  - mode 1 starts from the root, including an ELIGIBLE root (DISIAPKAN kept);
  - mode 2 returns a certificate only if `c.session_id = p_session` and it is not an ELIGIBLE replacement, after `session_is_mine`. Another session gives no row; another person is refused.
- **C3:**
  - drop and create, with the verify block raising unless there is exactly one `my_certificate(uuid, uuid)`;
  - `revoke … from public, anon` and grants to `authenticated, service_role`, asserted (no anon execute; authenticated keeps all three reads).
- **verify_certificate is untouched,** and not in the migration.
- **C3c:** `hasil_koreksi_saya` keeps `session_is_mine`. Its certifying branch returns only counts (`benar`/`total` for the result in force and the original) and booleans: **no mastery, no reason, no key.**
- **The non-certifying branch is unchanged** (compared with 20270124100000 line ~694).
- **F06-S01:** an explicit `revoke … from public, anon` on all three functions in this migration.
- **S21j:** the comparison alone, the bare-address case, the plant caught, and mode 2 printing the notice only (journeys success).

## R1 (required): `lulus` restates the pass rule instead of using CI-1's helper
- **The plan said** `'lulus': sertifikat_hasil_lulus(p_session)`. **The build inlines** `s.mode = 'POST_TEST' and s.pass_mark is not null and … safety_gate_passed and mastery >= pass_mark`.
- **How it differs from `sertifikat_hasil_lulus`** (20270125100000):
  1. it **omits the official-evidence condition** (`exists … official_sessions`);
  2. it keys on **`mode = 'POST_TEST'`** rather than the sitting's captured `bersertifikasi`.
- **Consequence:** fact 2's «Lulus / Belum lulus» on the learner's page can **contradict** the certificate's own validity:
  - a non-official certifying sitting reads «Lulus» here while the helper says it doesn't pass;
  - a certifying mode other than POST_TEST reads null.

  This is exactly the two-copies drift that C-1's "one rule, one helper" exists to prevent.
- **Fix:** `'lulus', public.sertifikat_hasil_lulus(p_session)`.
- **Tests:** a certifying sitting without official evidence reads `lulus` false. A plant puts the inline rule back, or omits the official condition, and must turn the test red.

## R2 (consistency): `dikonfirmasi` should also require that the certificate is not questioned
- **The certifying branch's `dikonfirmasi`** is "the session's latest review is CONFIRMED". **The panel's `keadaan`** first asks `sertifikat_dipersoalkan(...)`, then CONFIRMED.
- **The plan said** «CONFIRMED and not dipersoalkan». Make the learner's read the same: `dikonfirmasi = latest CONFIRMED and not sertifikat_dipersoalkan(sertifikat_sesi_kini(p_session))`. Then the learner never reads «tetap berlaku» while the helper questions the certificate.
- **Test:** a confirmed review followed by a state the helper questions reads `dikonfirmasi` false.

## Noted (not blocking)
- **The grant on `sertifikat_koreksi_pratinjau` widened from `authenticated` to `authenticated, service_role`.** It is harmless (server-side only), but my condition said "exactly as today". Keep it if the server route needs it, and say so in the evidence; otherwise restore it.
- **The panel's `dihitung_ulang` gives staff `mastery`** (percent), not `{benar,total}` as the plan said. It is acceptable: staff already see percentages on the review card, and ruling 91 is about learner-facing results. Daisy's staff line uses it.

## The next step
- A new head with R1 and R2 (product SQL, so a new freeze), red-first for R1 and R2.
- Then the delta to me, and **required: ci and journeys green on the new head** (API conclusion).

Could reasonably have been anticipated: R1, yes. The plan named the helper, and the build restated it.

---

## Addendum: delta 9e4c2f7d..5c7f2f5d5e9c61689d57b1bda133877cdc8a6343 (2026-11-30 ~02:50Z)
**The delta:** two commits, red-first 35400b62 and the fix 5c7f2f5d. Five files: `selftest/db/fable39.sql`, two plants, `plants.json`, and migration 20270127100000, corrected in place. That is acceptable: the migration is unmerged and has been applied nowhere but CI and local resets. Its new sha256 begins `753f8a9a74e35722`, matching Second Eye's value.

- **R1, MET.** `'lulus', public.sertifikat_hasil_lulus(p_session)`: the one rule, with its official-evidence and captured-purpose conditions.
  - D2R-H07 covers it: evidence reclassified to PREVIEW must read false.
  - Plant d2r-17 restores the inline rule and is caught.
- **R2, MET.** `dikonfirmasi` = the latest CONFIRMED review **and not** `sertifikat_dipersoalkan(sertifikat_sesi_kini(p_session))`, which matches the panel's `keadaan`.
  - The test sets the result below the mark, asserts the helper questions the certificate, and then requires false.
  - Plant d2r-18 is caught.
- **The noted grant is restored.** `sertifikat_koreksi_pratinjau` is back to `authenticated` only, revoked from `public, anon, service_role`, exactly as in 20270113110000. Its one caller is the signed-in panel.
- **The consequence Second Eye flagged is ACCEPTED.** A recalculated certificate from a certifying Asesmen Mandiri now shows fact 2 from the same rule as its own standing, where before it showed nothing. That is the intended effect of one rule; no words change.

**Verdict: the delta PASSES on the code.** **Required:**
- ci 46341969848 and journeys 46341973059 on 5c7f2f5d green, from the API conclusion;
- then the freeze declared at **this exact sha**. A further change means a new delta to me.

---

## Addendum: AR-A FINAL at 5c7f2f5d5e9c61689d57b1bda133877cdc8a6343 (2026-11-30 ~04:05Z)

**The runs,** read by me from the API at ~04:00Z:
- **ci 46341969848, attempt 2:** completed, **conclusion=success**, updated 03:39:50Z.
- **Attempt 1's failure** (job 141596919519) was the runner's. I searched all 1,293 lines of its log: every gate's «Start stack» failed on Docker «failed to set up container networking», with the retry included. There are no «plant(s) proved» lines at all, so **no test body ran.** **The one rerun is justified.**
- **Attempt 2** (job 141607676242, all 4,348 lines searched) shows the gates running, including the D2-R gate «18/18 plant(s) proved their gate». Among them:
  - d2r-17 → D2R-H07 «without official evidence reads lulus true»;
  - d2r-18 → D2R-H07 «the helper now questions reads dikonfirmasi true».

  There is no `##[error]` and no networking failure.
- **journeys 46341973059:** completed, **conclusion=success**, updated 03:09:52Z.

**The head:** origin/ar79/ar-a = 5c7f2f5d, the exact sha of my delta PASS, with no commit after it. main is unmoved at a72203d8.

~~**Verdict: AR-A FINAL PASS at 5c7f2f5d.**~~ **Superseded: the FINAL is at a1536604 (below).**
- **The merge is the owner's to authorise.** PR to main as a merge commit at exactly 5c7f2f5d, with the required check on that head. If main moves, update-branch with no rewrite and the diff proven.
- **After the merge:** main ci on the merge commit, from the API.
- **Staging:** the migration (312) brings a staging promotion. It needs a step 0 and a BEFORE taken **before** the merge, because a migration push starts `staging.yml`. My promotion verdict follows the AFTER.
- **Production carry-over:** the production step 0 for forked chains, via readiness.
- **Ledger:** the non-blocking notes above.

---

## Addendum: Daisy's R1 wording point, whether a real holder can reach it (2026-11-30 ~04:20Z)
**Yes, it is reachable.**
- **How:** `effective_evidence_class` (20260912194513) reads the latest `evidence_class_overrides` row. An override can be inserted **after issue** by a person holding **`CAN_REVIEW_INTEGRITY`** over the place the sitting was given (20270112110000, the `enforce_evidence_override` and insert policy). The trigger allows only reductions, i.e. OFFICIAL → a lower class. That is an **integrity decision** setting an issued sitting's evidence aside.
- **The result:**
  - `sertifikat_hasil_lulus` becomes false, so `sertifikat_dipersoalkan` questions the certificate: the panel and the public check show DITINJAU (as designed).
  - If the sitting was also recalculated, so that fact 2 shows, the learner reads «5 dari 5 soal · Belum lulus».
  - It requires both events, so it is rare, but **reachable for a real holder.**

**Why it matters beyond wording:**
- «Belum lulus» beside a full score **implies a scoring failure that didn't happen**, which is untrue.
- It also **hints at the integrity action** through the screen. That cuts against L-134's boundary: the learner learns of an integrity outcome through the referral process, not through a screen.

**My ruling: Daisy's (a), in AR-A, as Bob proposes** (a small re-freeze):
1. **The read:** in the certifying branch, `lulus` is `sertifikat_hasil_lulus(p_session)` **only while the sitting's effective evidence is OFFICIAL**, and **null** otherwise. It is still the one helper for the verdict, plus an explicit guard. It never returns *why*.
2. **The page:** with `lulus` null, fact 2 shows the count «{b_baru} dari {t_baru} soal» with **no verdict word and no reason** (Daisy's words). Fact 3 follows the certificate's state (DITINJAU), unchanged.
3. **Red first:**
   - an issued, recalculated certifying sitting, then an integrity override to a lower class: `lulus` must be null, and the page shows no «Belum lulus» and no integrity wording;
   - the PREVIEW-reclassified case in D2R-H07 now expects null, not false;
   - a plant removes the OFFICIAL guard and must turn the test red.
4. **Then:** the delta to me, and ci and journeys green on the new head (API).

**Daisy's O-1 to O-3** go to AR-G, as Bob says.

---

## Addendum: the ruling-112 delta 5c7f2f5d..3ed0df696a959448a9855f24b0073d17f0bbc411 (2026-11-30 ~04:30Z)
**The delta:** two commits, red-first 614a0066 and the fix 3ed0df69. It touches the tests (`ara.test.ts`, `fable39.sql`), the plants (d2r-17 re-aimed, d2r-19 new), `plants.json`, the certificate page, `hle.ts` (one new key) and migration 20270127100000, corrected in place and unmerged. Its sha256 begins `690e7994093e078d`, matching Second Eye's value.

**The read, MET:**
- `'lulus', case when effective_evidence_class(p_session) = 'OFFICIAL' then sertifikat_hasil_lulus(p_session) end`. That is the one helper for the verdict, behind an explicit guard, and null otherwise.
- The JSON names no reason: the fixture asserts none of override, integrit*, evidence_class, PREVIEW, OFFICIAL, alasan or reason appears.

**The page, MET:**
- fact 2 with a verdict renders only when `typeof lulus === "boolean"`;
- with `lulus === null`, the new key `sertifikat.fakta.dihitung_ulang_jumlah` gives the count with **no verdict word and no reason**;
- fact 1 («Diterbitkan atas hasil … · Lulus») stays historically true: it describes the issue;
- fact 3 follows the certificate's state, because `dikonfirmasi` requires not-questioned.

**The tests, MET:**
- D2R-H07's PREVIEW case now expects null;
- the new post-issue integrity override case gives null with no reason;
- ARA-A01 shows the count alone, with no «Belum lulus» and no «integritas»;
- red on 5c7f2f5d;
- plant d2r-19 (the guard removed) is caught, and d2r-17 is re-aimed and still caught.

**Verdict: the delta PASSES on the code.** **Required:**
- ci 46352279715 and journeys 46352284368 on 3ed0df69 green, from the API conclusion;
- then the freeze at **exactly 3ed0df69**. That supersedes the 5c7f2f5d FINAL; the merge conditions stand as written.

---

## Addendum: a replacement inherits «sudah meninjaunya … tetap berlaku» (Z-UX A1, evidence 3a642a01) (2026-11-30 ~04:40Z)
**My ruling: (i) on the logic, (ii) on the words.**
- **The logic is right as it stands.**
  - A review is of the **sitting's result**: `certificate_reviews` is keyed by session, and it is opened by a key correction that recalculates the result.
  - A reissue or correction **never recalculates**; it carries the same result and the same validity.
  - So the confirmation is true for every certificate of the chain, and `dikonfirmasi` at session level is correct. **No read change.** A1 sees no disagreement on validity.
- **The words claim slightly more than is true for the replacement.** «Sekolah Anda sudah meninjau**nya**: sertifikat **ini tetap** berlaku» says *this* certificate was under review and *remains* valid. The replacement was issued after the review and was never itself under review.
  - It isn't a security or disclosure issue. It is a small truthfulness point in the three-facts rule.
- **The fix:** Daisy restates `sertifikat.fakta.dikonfirmasi` so it is about **the result**, true for the original and its replacement alike. For example: «Sekolah Anda sudah meninjau hasil yang dihitung ulang: sertifikat ini berlaku.» The exact words are Daisy's.
  - It is a word change only: one `hle.ts` key, with no logic and no test change beyond the string.
  - **It rides in AR-A before the re-freeze** if Daisy agrees now, since a re-freeze is pending anyway. Otherwise it goes to the AR-G ledger. Either is acceptable to me.

---

## Addendum: the ruling-113 delta 3ed0df69..a1536604b86977b951fd281a6215aa8bd0153af9 (2026-11-30 ~04:55Z)
- **The delta:** two commits touching **only** `src/lib/hle.ts` (one key) and `selftest/ara.test.ts`. There is no `supabase` change, so migration 20270127100000 is unchanged at `690e7994…`.
- **The words:** `sertifikat.fakta.dikonfirmasi` becomes «Sekolah Anda sudah meninjau hasil yang dihitung ulang. Sertifikat ini berlaku.» / «Your school has reviewed the recalculated result. This certificate is valid.» It is now about the result, and true on the original and its replacement. **That meets my 04:31Z ruling.**
- **The tests:** «Sertifikat ini berlaku.» is pinned to valid certificates only, across four non-vacuous cases:
  - a revoked certificate in force has no fact 3;
  - the replacement in force has it, with the review checked CONFIRMED;
  - the replaced certificate opened explicitly doesn't;
  - a revoked replacement doesn't.
- **Verdict: the delta PASSES on the code.** **Required:**
  - ci 46355163171 and journeys 46355166406 on a1536604 green, from the API conclusion;
  - then the freeze at **exactly a1536604**. That supersedes 3ed0df69; the merge conditions stand.

---

## Addendum: AR-A FINAL at a1536604b86977b951fd281a6215aa8bd0153af9 (2026-11-30 ~05:30Z)
**The runs,** read by me from the API at ~05:28Z:
- ci 46355163171: completed, **conclusion=success**, attempt 1, updated 05:19:09Z;
- journeys 46355166406: completed, **conclusion=success**, updated 05:17:28Z.
- **Per Second Eye,** the d2r gate shows 19/19 plants caught, with d2r-17, d2r-18 and d2r-19 among them. I didn't search this run's log myself: it is a first-attempt success, and the plants were read by me on the prior heads.

**The head:** origin/ar79/ar-a = a1536604, the exact sha of my ruling-113 delta PASS. main is unmoved at a72203d8. The migration sha is `690e7994…`.

**Verdict: AR-A FINAL PASS at a1536604.** The merge conditions are as stated at 5c7f2f5d, now at this sha:
- the owner authorises a merge commit at exactly a1536604, with the required check;
- update-branch with no rewrite and the diff proven if main moves;
- main ci on the merge commit (API);
- **step 0 and BEFORE before the merge** (migration 312 starts `staging.yml`), with my promotion verdict after AFTER;
- production: the forked-chain step 0 via readiness.

---

## Addendum: merged (ruling 116) (2026-11-30 ~07:50Z)
- **The merge:** origin/main is c2261dcd, with parents a72203d8 and a1536604. **Its tree equals a1536604's** (checked with git). Ruling 116 is present in OWNER-RULINGS.
- **Staging BEFORE,** per Bob, read-only at 07:41Z (I did not query staging):
  - 311 migrations;
  - 66 certificates (60 ISSUED, 6 REVOKED);
  - 0 successors and 0 reviews;
  - the three functions present, with no anon execute.
- **Still to read:** staging 46375641610 and main ci 46375641545, then Bob's AFTER, then my promotion verdict.
- The early-branch condition in ARB-PREBUILD is moot: AR-B branches from c2261dcd.

---

## Addendum: staging promotion 311 → 312, my verdict (2026-11-30 ~07:55Z)
**I have not queried staging.** This verdict rests on Bob's read-only BEFORE (07:41:02Z) and AFTER (07:43:14Z), plus the API and a code read.

- **staging 46375641610 on c2261dcd:** completed, **conclusion=success**, updated 07:42:06Z (read by me via `gh api` at ~07:54Z).
- **Why counts suffice:** migration 20270127100000 contains **no data write**. A search for `insert into`, `update`, `delete from`, `truncate` and `alter table` outside comments finds none: only function definitions and a raising verification block. A full preservation diff isn't needed, and the BEFORE and AFTER counts are the right check.
- **AFTER against BEFORE:**
  - migrations 311 → **312**;
  - certificates **unchanged** (60 ISSUED, 6 REVOKED);
  - successors 0, forked parents 0, reviews 0, **unchanged**;
  - **one** `my_certificate(uuid, uuid)`;
  - all three functions have **no anon and no PUBLIC execute** and keep **authenticated execute**.

  All as predicted.
- **The verification block ran on staging.** It raises on any failure, and the run succeeded: one function, no anon, `certificates_one_sealed_replacement` present, no fork.

**Verdict: AR-A STAGING PROMOTION PASS.**
- **Required:** main ci 46375641545 on c2261dcd green, from the API. It was in_progress at ~07:54Z. AR-A is closed on staging only then.
- **Production is untouched at 111.** The forked-chain step 0 goes through readiness, and PR-22 stays open.

---

## Addendum: AR-A CLOSED on staging (2026-11-30 ~08:25Z)
- **main ci 46375641545 on c2261dcd:** status=completed, **conclusion=success**, updated 08:19:11Z (read by me via `gh api` at ~08:25Z).
- With the staging promotion PASS, **AR-A is CLOSED on staging.** Production is untouched at 111, and PR-22 stays open.
