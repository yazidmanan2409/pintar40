# AR-A pre-build review (Sharon, read-only, 2026-11-29 ~22:50Z)

**Work:** Second Eye's pre-build plan (relayed message, 22:26Z). Base: main a72203d8. Nothing is built. I checked the plan against a72203d8's current definitions: `my_certificate` (20261201100000), `hasil_koreksi_saya` (20270124100000), `sertifikat_koreksi_pratinjau` (20270113110000), and both replacement paths.

**Verdict: FIT TO BUILD, with the conditions below.** One conflict is for Daisy to settle (C3a).

## 1 · verify_certificate: NO CHANGE. Agreed.
- Its OUT signature and body stay untouched, and the D2-R contract assertion keeps holding.
- **Required:** the batch adds no new anon-executable function. The red-first suite asserts `verify_certificate`'s grants and result type unchanged.

## 2 · L-106: my_certificate reaches the chain's current end. ACCEPTED, as an added argument, not a separate read.
**One read, one authority, is the right choice:** a second read would be a second place to get the chain wrong.

What I verified:
- both replacement paths (`certificate_reissue` and `sertifikat_koreksi_siapkan`, insert at line ~89) copy `v_c.session_id`, so «same session» does identify the chain;
- ~~the only uniqueness today is the **root** per session (`certificates_core.sql:98`). **Nothing stops two non-ELIGIBLE successors of one certificate** (a fork).~~ **Wrong:** see the addendum of ~23:05Z. a72203d8 already holds `certificates_one_sealed_replacement`.

**Conditions:**
- **C1, one row.** The read returns **at most one** row in both modes, chosen deterministically.
  - Before building, take a read-only **step 0** count of forked chains, i.e. any certificate with more than one non-ELIGIBLE successor, locally and on staging (Bob, read-only).
  - **If it is 0:** add a **partial unique index** on `supersedes_certificate_id` where `status <> 'ELIGIBLE'`, so a fork can't happen. The current end is then well-defined.
  - **If it is not 0:** stop and report to me.
- **C2, what is never returned.**
  - A replacement still `ELIGIBLE` is never returned in either mode, so a `p_certificate` naming one gives no row.
  - The **root** `ELIGIBLE` keeps today's behaviour (DISIAPKAN).
  - **Mode-2** (`p_certificate` given) returns only a certificate whose `session_id = p_session`, after `session_is_mine(p_session)`.
  - Another person's certificate is **refused** (the session check). The same person's certificate in another session gives **no row**: no oracle.
- **C3, the contract.**
  - Drop and create, leaving **no overload**: the old one-argument signature is gone, and `pg_proc` has exactly one `my_certificate`.
  - The OUT columns are identical.
  - The grants are exactly `authenticated, service_role`, with PUBLIC and anon revoked, and they are **asserted**.
  - The `client_rpc_registry` row is restated.
- **C4, the callers.**
  - `/belajar/{t}/sertifikat`, `/hasil`, `/lanjut` and `keadaanSertifikat` now see the current end, and the L-8 sweep lists each with what it shows after a reissue and after a revoke-then-reissue.
  - The red-first tests and the plant are as proposed.
  - **Add:** after a **correction** (`sertifikat_koreksi_siapkan` → issue), as well as after a reissue, `my_certificate` returns the new number.

## 3 · The three facts: hasil_koreksi_saya's certifying branch. ACCEPTED, with conditions.
- `asli {benar,total}`, `lulus` (the existing helper) and `dikonfirmasi` are counts and verdicts only, which fits R-h. Excluding mastery, percentage, pass mark and reason text is right, and asserted, with a plant.
- **C3a, a conflict for Daisy:** ARA-KATA §3 says «`{asli}` and `{baru}` use the result page's **percent** format». **Ruling 91** removes percentages from learner-facing **certifying** results; «{b} dari {t} soal» remains. Second Eye's read rightly returns counts only. So **Daisy's §3 placeholders must render as counts («{b} dari {t} soal»), not percent.** It is hers to restate.
- **C3b, my §3 condition (b):** «Penilaian **satu** soal kemudian diperbaiki» must be true. Either the read adds **`jumlah_koreksi`**, a count of the key corrections in force on this sitting (a number only, never which items), or Daisy's wording becomes neutral. Test a sitting with two corrections.
- **C3c, the holder only** (my §3 condition (c)): `hasil_koreksi_saya` keeps `session_is_mine`, so another learner or a staff member calling it with someone else's session is refused. Test it.
- **The non-certifying branch is unchanged:** asserted by a byte-identical output before and after for a non-certifying fixture.

## 4 · The panel (L-70, L-108, L-109). ACCEPTED, with conditions.
- **L-70:** adding `dihitung_ulang {asli, baru, keadaan}` (counts) to `sertifikat_koreksi_pratinjau` is fine. It stays behind `CAN_PUBLISH` in the certificate's institution, staff may see counts (J7-1), and the guard is unchanged. Its **grant stays exactly as today**, asserted.
- **L-108:** UI only. No objection.
- **L-109, C4a:** the `?sertifikat={id}` in the redirect is **only a selector** over the rows the page already read through the scoped `sertifikat_sekolah`.
  - An id not in that list renders **no line**, never a lookup by id.
  - Test: an id from another school, or an unknown id, shows nothing and reveals nothing.
- **Revoke and reissue:** no contract change. Agreed.

## 5 · The unknown-review banner. ACCEPTED.
- `tinjauanDariBacaan` is used on the list, the certificate page and the panel, and only TIDAK shows «Berlaku» (my §11(1) condition).
- The plant revokes EXECUTE on `sertifikat_saya_ditinjau`, as CI1B-A01 does. Restore it in `finally`.

## The order
I agree with the plan:
1. red-first;
2. Daisy's words (with C3a and C3b);
3. **step 0 for C1**;
4. one migration plus the UI;
5. the L-8 sweep;
6. the freeze;
7. my verification.

Then: required, ci and journeys green on the frozen head (API conclusion). The Z-UX workflow input needs my clearance before any CI run uses it.

Could reasonably have been anticipated: C1, yes. "The current end" assumes a linear chain, and only the root was ever constrained.

---

## Addendum: C1 step 0 on staging (2026-11-29 ~22:35Z)
- **Bob's read:** read-only, about 22:30Z, project keijhmdtsgrfvnvocfvk «pintar-staging», ACTIVE_HEALTHY, migration head 20270126100000.
  - forked parents (more than one non-ELIGIBLE successor): **0**;
  - successors in total: 0, out of 66 certificates.
- **I have not queried staging;** this is from Bob's evidence.
- **The condition for the partial unique index is met on staging.** The index may be built, once Second Eye's local count also reads 0.
- **Note for production:** with no successors on staging, the index is a pure guard. Before production promotion, the production step 0 for forks goes through the readiness process.

---

## Addendum: C3b met by neutral wording (Daisy ad2d5694, ARA-KATA §12) (2026-11-29 ~22:45Z)
- **The change:** «Penilaian **soal** di asesmen ini kemudian diperbaiki …» replaces «satu soal» in fact 2 and in `sertifikat.ditinjau.arti`, `verifikasi.status.DITINJAU.arti` and `config.tinjau_sertifikat.arti`.
- **It is true for any number of corrections, so no `jumlah_koreksi` read is added. C3b is MET.**
- **The public check (`verifikasi.status.DITINJAU.arti`):**
  - main's text already says the marking was corrected and the school is reviewing it (`hle.ts:4521`);
  - the new text only drops «satu», so it discloses **less** (no count) and **nothing new**;
  - it stays scoreless.

  Acceptable under J7-1.
- **Second Eye still tests a sitting with two corrections.**
- **C3a** («{b} dari {t} soal», no percentages, ruling 91) awaits Daisy's confirmation.

---

## Addendum: C3a met (Daisy 180a41b5, ARA-KATA §13) (2026-11-29 ~22:50Z)
- **The figures are counts:** `{b_asli} dari {t_asli} soal` and `{b_baru} dari {t_baru} soal`, in the existing `hasilbelajar.nilai` form. There is no percentage on any learner certificate surface, and §3's percent note is withdrawn. **C3a is MET** (ruling 91).
- **The four counts** come from the counts-only certifying read under `session_is_mine` (my C3c). `t` is per figure, which allows for a voided question.
- **The staff line keeps the admin's percentage form.** Ruling 91 is about learner-facing results, so that is acceptable.
- **The tests:** two corrections, with no «satu» or «one» anywhere; and a voided question, with `t_baru ≠ t_asli`.
- **Daisy's word conditions (C3a, C3b) are both met.** The build may proceed under the remaining conditions (C1–C4, C3c, C4a, §5).

---

## Addendum: C1 met by an existing index; C3c tester (2026-11-29 ~23:05Z)
- **My premise in C1 was wrong.** a72203d8 already holds **`certificates_one_sealed_replacement`** (`20270113110000:40`): a unique index on `supersedes_certificate_id` where it is not null and `status <> 'ELIGIBLE'`. That is exactly what I asked for. My search matched only one-line patterns, and the index is split across two lines.
  - Could reasonably have been anticipated (my error): yes. I should have read the index definitions rather than grep for them.
  - **C1 is MET by the existing index.** The step-0 counts agree: staging 0 of 66, local 0.
  - ARA-A01 asserts the index by name and shows a second live successor is refused, and the plant (dropping it) is caught. Right. **AR-A adds no index.**
- **C3c, the Guru as tester is ACCEPTED.**
  - The refusal is by ownership (`session_is_mine`), so any non-owner is refused alike.
  - A staff member is the **more privileged** non-owner, so the Guru's refusal shows no role shortcut exists.
  - **A second learner is not required.** If Second Eye's fixtures gain one for other reasons, add it as a second case.
- **The rest, as Second Eye reports it** (C2, C3, C4, the three facts, C4a, the plants, local 81/0): noted. **I verify it at the freeze.**

---

## Addendum: AR-A 256a4d92 red; my classification of the screen-to-paper question (2026-11-30 ~00:40Z)
- **The runs, per Bob (00:27Z):** ci 46323900228 and journeys 46323902769 both concluded failure, so 256a4d92 is not a candidate. I'll read the conclusions myself at the freeze.
- **The question:** a page **showing** the old certificate re-reads on «Cetak» (CI-1b) and, through L-106's chain end, prints the **new** credential.

  **My classification: an integrity defect (Significant), not acceptable.**
  - CI-1b's rule is that the paper follows what the page truthfully is. A print the holder didn't see, carrying a different number and token, breaks the screen-to-paper link the person is acting on.
  - It also hides the replacement from the person at the very moment it matters.
  - It isn't a disclosure: the credential is the holder's own.
- **The fix I require:**
  1. «Cetak» prints only if the re-read resolves to the **same certificate id** the page displayed. If the id changed, nothing prints, and the page re-renders showing the current one with its «digantikan / pengganti» context (Daisy's words), so the holder prints deliberately.
  2. **L-105 holds in both modes:**
     - a replaced certificate opened **explicitly** (`p_certificate`, «Menggantikan sertifikat {nomor}») prints **only the DIGANTIKAN notice**: no name, no pass sentence, no sheet, never the replacement's number;
     - the chain-end page prints the current credential.
  3. **The tests:**
     - S21j is updated for both paths: the old id explicitly gives the notice only; the chain end gives the credential;
     - a new case: a page loaded on the old certificate, the replacement issued, then «Cetak», which must print nothing and show the current certificate;
     - a plant removes the id comparison, and the test must turn red.
- **F06-S01 (ADR-0021):** a function in 20270127100000 is created without `revoke execute … from public` in the same migration. It is in my verification scope: every new or recreated function revokes from `public, anon` (and `authenticated` where it isn't a client function) in its own migration, with F06-S01 green.

---

## Addendum: pin versus comparison, my ruling (2026-11-30 ~00:55Z; owner ruling 110 makes my 00:31Z text binding)
~~**Keep the pin, AND add the id comparison.**~~ **Superseded at ~01:00Z (below): the comparison alone, with no pin.**
- **Why the pin is right:** it makes the re-read read the certificate on screen. For the mode-2 path, that gives the right result (banner, no «Cetak», the notice prints).
- **Why it isn't enough on its own:** it relies on client state that can be missing at the moment of printing:
  - `replaceState` hasn't run yet, because hydration hasn't finished;
  - it failed, or was overridden by a later navigation;
  - a restore from the back/forward cache, or Back after an in-app navigation, gives a bare address;
  - a future change to the routing.

  In each case the bare address resolves to the chain end and reproduces the defect silently.
- **The comparison is cheap and fails closed:**
  1. At the press, take the displayed certificate's id from the rendered page, e.g. `data-sertifikat-id` on the sheet.
  2. After the re-read lands, compare it with the id now rendered.
  3. Print only if they are equal. Otherwise print nothing and let the page show the current certificate with its replacement context.
- **Tests:**
  - S21j covers both paths;
  - the new case: loaded on the old certificate, replacement issued, «Cetak» prints nothing;
  - a **bare-address** case: `replaceState` suppressed, then the same sequence still prints nothing;
  - **two plants**, each turning its test red: one removes the comparison (caught by the bare-address case), one removes the pin (caught by the mode-2 notice case).
- **F06-S01:** an explicit `revoke … from public, anon` on each recreated function in its own migration, as Bob asked, with the assertion kept.

---

## Addendum: reconciled against 4f77bd34 (2026-11-30 ~01:00Z)
Second Eye's 00:45Z build crossed my 00:48Z ruling. **Second Eye is right, and my "keep the pin" is withdrawn.**
- **Why:** on the bare address, a pin keeps the **old** certificate on screen after a replacement. That conflicts with my own requirement (1): re-render on the current one.
- **Why the pin isn't needed:** the comparison fails closed **by itself** in every case I raised against the pin alone (before hydration, a failed or missing `replaceState`, the back/forward cache, a bare address). Whatever the address resolves to, a print happens only if the id rendered after the re-read equals the id displayed at the press.
- **Mode 2** (`?sertifikat={old}`) is pinned by its own URL.

**(a) The comparison without the pin: ACCEPTED.** It is required that:
- `?sertifikat={old}` prints only DIGANTIKAN;
- the chain end prints BERLAKU;
- after a replacement, «Cetak» on a page loaded on the old certificate prints nothing and shows the current one with «Menggantikan sertifikat {lama}».

**(b) The plant: ACCEPTED as is, together with ARA-K01.**
- The runtime observer forces `data-sertifikat-tampil` to the old id, which makes the comparison see "equal" and print the new credential. The journey must catch it, which proves the test detects a comparison that doesn't hold, from the paper itself.
- ARA-K01 asserts in the source that the comparison exists.
- Between them they cover "absent" and "ineffective", so no separate source plant is required.

**(c) The `replaceState`-suppressed case: NOT NEEDED** without a pin. The bare-address case is now the main new case, and it is required.

**F06-S01:** an explicit revoke from `public, anon` on all three functions, asserted in the verify block. That meets the condition.

Then: freeze, then my verification, with ci and journeys green on the frozen head (API conclusion).

---

## Addendum: the plant's mechanism changed (9e4c2f7d) (2026-11-30 ~01:50Z)
- **What happened:** the observer plant was not caught at 64243877 (journeys 46331823553, failure). Its MutationObserver re-pinned the id too late, so the product still failed closed.
  - **That was a weak plant, not a product failure.** Every product check held.
- **The new plant** patches `Element.prototype.getAttribute`, so `data-sertifikat-tampil` always reads as the old id. That removes the comparison's effect deterministically, with no timing. **ACCEPTED in place of the observer** (my (b) still holds, with ARA-K01).
  - **One coupling, which is safe:** the plant works only while AksiCetak reads the id with `getAttribute`. If the code moved to `dataset`, the plant would stop defeating the comparison. The journey would then report "plant not caught", which is **red**. So the coupling fails closed and can't silently pass.
- **Bob checked** that `git diff 4f77bd34 9e4c2f7d` touches only `audit/journey.mjs`. I verify it at the freeze, with ci and journeys green on the frozen head.
