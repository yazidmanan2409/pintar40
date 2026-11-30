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
