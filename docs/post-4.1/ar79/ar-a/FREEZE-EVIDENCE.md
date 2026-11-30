# AR-A · freeze evidence

**Frozen:** `ar79/ar-a` at **a1536604b86977b951fd281a6215aa8bd0153af9**, based on main `a72203d8`, eighteen commits. Second Eye, 30 Nov 2026 (UTC). This is the settled candidate (owner ruling 115).

- ~~**Frozen:** 9e4c2f7d (02:18Z).~~ Void: Sharon's ARA-VERIFY-9e4c2f7d R1 and R2.
- ~~**Frozen:** 5c7f2f5d (03:54Z).~~ Superseded by owner rulings 112 (an integrity-lowered sitting reads no verdict) and 113 (fact 3 restated about the result). Sharon's FINAL PASS on it (03:57Z) is superseded by her pass of the delta to a1536604.

## Verification, read from the API at 05:21Z
| Run | Workflow | sha | Conclusion | Completed (UTC) |
|---|---|---|---|---|
| 46355163171 | ci | a1536604 | success | 2026-11-30 05:19:09 |
| 46355166406 | audit · end-to-end journeys (local stack) | a1536604 | success | 2026-11-30 05:17:28 |

- **ci:** all 19 jobs succeeded. The d2r red-case ran green (23 rows) and «19/19 plant(s) proved their gate», with d2r-17, d2r-18 and d2r-19 all caught (job 141638696081).
- **journeys:** job A and job B both succeeded.
- **The local pre-flight was void** (disk below the 10 GB minimum; runner uptime). **CI 46355163171 is the pre-flight** (Bob, 23:38Z, L-3).
- **Sharon:**
  - the ruling-112 delta 5c7f2f5d..3ed0df69 passed on the code (04:21Z);
  - ruling 113 is one hle key and no logic, as she ruled at 04:31Z;
  - the delta 3ed0df69..a1536604 was sent to her (04:48Z).
- **Daisy:**
  - the ruling-112 string was confirmed as written (63f2ce4a §17);
  - the ruling-113 words are hers (d6f8da1b §19).

## Rulings 112–115
- **Ruling 112 (Sharon a223bb3c: reachable through an integrity override after issue):**
  - **The read:** `hasil_koreksi_saya` gives `lulus` = `sertifikat_hasil_lulus(p_session)` only while `effective_evidence_class(p_session)` is OFFICIAL, otherwise null, and never the reason.
  - **The page:** with null, it shows the count alone, under the new key `sertifikat.fakta.dihitung_ulang_jumlah` («… dihitung ulang: {b_baru} dari {t_baru} soal.»), with no verdict word and nothing of the integrity action (L-134).
  - **Red first (614a0066):** D2R-H07's PREVIEW case expects null; an override-after-issue case expects null with no reason; ARA-A01 checks the page.
  - **Plants:** d2r-19 removes the guard and is caught; d2r-17 is re-aimed at the guarded line and still caught.
- **Ruling 113 (Z-UX; Sharon 04:31Z: the read is right, the words were misleading):**
  - `sertifikat.fakta.dikonfirmasi` is Daisy's §19, «Sekolah Anda sudah meninjau hasil yang dihitung ulang. Sertifikat ini berlaku.» / «Your school has reviewed the recalculated result. This certificate is valid.» (251df4b5).
  - **Rulings 113 and 114 (Bob 04:40Z):** «Sertifikat ini berlaku.» is pinned to valid certificates in ARA-A01 (251df4b5, a1536604). The session's review is checked as CONFIRMED first, so no case passes vacuously.
    - The certificate in force, revoked: absent.
    - Confirmed, reissued, then the replacement revoked: absent.
    - The replaced original opened by `?sertifikat={old}`: absent.
    - The replacement in force: present.
  - The read and the page already excluded every non-valid state, so no product change was made.
- **Ruling 115:** a1536604 is the settled candidate. Nothing was pushed to `ar79/ar-a` while its runs were in flight.

## R1 and R2 (Sharon ARA-VERIFY-9e4c2f7d)
- **Red first, test only (35400b62):** D2R-H07 (selftest/db/fable39.sql) gains two rolled-back cases on the issued all-right Uji Penguasaan, each with a baseline. It was red on 9e4c2f7d with Sharon's two findings exactly.
- **R1, in 5c7f2f5d:** `hasil_koreksi_saya`'s `lulus` is `public.sertifikat_hasil_lulus(p_session)`, CI-1's certifying rule (the captured purpose, OFFICIAL evidence, the gate, the mark), no longer restated inline. A sitting with its evidence reclassified away from OFFICIAL reads not lulus.
- **R2, in 5c7f2f5d:** `dikonfirmasi` is the latest review CONFIRMED **and not** `sertifikat_dipersoalkan(sertifikat_sesi_kini(p_session))`, as the school's panel reads it.
- **Plants (gate db-d2r-gates, expect_red D2R-H07):**
  - d2r-17 restores the inline rule («without official evidence reads lulus true»);
  - d2r-18 drops the not-questioned term («the helper now questions reads dikonfirmasi true»).
  - Both are caught, locally and in CI.
- **Noted (Sharon):** `sertifikat_koreksi_pratinjau` is back to `authenticated` only, as 20270113110000 set it, and the revoke also names service_role. Its one caller is the signed-in panel.
- **The consequence Sharon accepted:** a recalculated certificate from a certifying sitting that is not POST_TEST (an Asesmen Mandiri) used to get `lulus` null, so its fact 2 was absent. It now gets the helper's answer, so fact 2 shows «… dihitung ulang: {b_baru} dari {t_baru} soal · Lulus.» or «· Belum lulus.». Fact 3 never shows while the certificate is questioned. No copy keys changed.

## Red history and superseded heads
| Head | Runs | Outcome |
|---|---|---|
| 7ff34b3b, 89e6dbb9 | 46323475244/46323483482, 46323747028/46323749895 | cancelled, superseded |
| 256a4d92 | ci 46323900228, journeys 46323902769 | **failure**, root-caused in 374a34a7: F06-S01 revokes, F01-S01 verification block, F01-S04 wording, B5-CABUT-K01 heading, X01-KLIK-01 literal href, F06-S04 «proves», baselines 312, S27v stacked «Cabut» marker, S21j stale print |
| 374a34a7 | 46330371802/46330374845 | cancelled, superseded (pin only; Sharon 00:31Z required the current certificate on screen) |
| 4f77bd34 | 46330816590/46330819527 | cancelled at 00:55Z for 898649fd |
| 898649fd | 46331721796/46331725409 | cancelled. It re-added the pin on Sharon's 00:48Z text (bd0c1f28), which she had withdrawn at 00:52Z; the relays crossed. Reverted without rewriting history |
| 64243877 (tree = 4f77bd34) | ci 46331820866 success 01:29:55; journeys 46331823553 **failure** 01:29:23 | S21j's product checks all held; **the comparison plant was not caught**. Its MutationObserver re-pinned the attribute after React's commit, and AksiCetak's effect can read first, so the product failed closed. Test fix in 9e4c2f7d: the plant patches the read itself |
| **9e4c2f7d** | ci 46336151347 success 02:12:17; journeys 46336154473 success 02:11:38 | frozen 02:18Z, **void** at 02:25Z: Sharon's R1 (fact 2 restated the pass rule) and R2 (fact 3 ignored the questioned state) |
| 5c7f2f5d, attempt 1 | ci 46341969848 attempt 1 **failure** 02:55:24 | the runner could not bind 54322 at Start stack (bob50, d2r, zr1); no test ran; one infra re-run |
| 5c7f2f5d | ci 46341969848 attempt 2 success 03:39:50; journeys 46341973059 success 03:09:52 | frozen 03:54Z, **superseded** by rulings 112 and 113 |
| 3ed0df69 (ruling 112) | ci 46352279715, journeys 46352284368 | **cancelled** at 04:42Z when 251df4b5 was dispatched; no conclusion |
| 251df4b5 (ruling 113 words) | ci 46354941814, journeys 46354944602 | **cancelled** at 04:44Z: the head carried only one of the three non-valid pins |
| **a1536604** | ci 46355163171 success 05:19:09; journeys 46355166406 success 05:17:28 | **frozen** |

## Findings: each went red on a72203d8, then green, with a plant caught
| Finding | Test | Plant |
|---|---|---|
| L-44/L-16: three states («disiapkan», «belum», «tidak menghasilkan sertifikat») | ARA-A01 | «belum» branch disabled |
| L-86: the check-page link | ARA-A01 | red on a72203d8 |
| L-103: the A4 preview is hidden from screen readers | ARA-A01 | red on a72203d8 |
| L-66: the list goes by each certificate's own sitting | ARA-A01, ARA-K01 | red on a72203d8 |
| Unknown review read (Sharon §11(1)): list and page | ARA-A01 | fail-open on both, caught by four checks |
| Three facts in counts (ruling 96, Daisy §12/§13, Sharon C3a–C3c); two corrections, one voiding a question | ARA-A01, D2R-H07 | old hasil_koreksi_saya |
| L-70: the panel's recalculation line | ARA-A01 | old sertifikat_koreksi_pratinjau |
| L-106: the chain's end and links in both directions (Sharon C2–C4, C4 after sertifikat_koreksi_siapkan) | ARA-A01 | links ×3; ELIGIBLE filter removed (C2, C4) |
| C1: one live successor (already held by certificates_one_sealed_replacement) | ARA-A01 | index dropped |
| L-108: the panel heading | ARA-A01 | old heading |
| L-109 / C4a: the decided line is named; an unknown id shows nothing | ARA-A01 | names removed |
| L-107: the table fits at 1280 and stacks below 640 | browser measurement (SWEEP-L8.md) | red on 459f64f3: 816/858 in 710 |
| L-8 sweep correction: each list row keeps its own sealed title | ARA-A01 | the session-keyed read |
| L-68, L-82 | ARA-A01, ARA-K01 | red on a72203d8 |

## Diff accounting against main a72203d8 (28 files, plus 68 sweep captures; 96 in all)
**Migration:**
- `20270127100000_a_certificate_opens_at_its_chain_end_and_tells_its_three_facts.sql`: sha256 **690e7994093e078d52aa2d0ad0d13b05110faa001151a699000bafdf772cc035** (recomputed at a1536604; ~~753f8a9a…94f0ea at 5c7f2f5d~~, ~~f0b72dd7…26fb7a at 9e4c2f7d~~; corrected in place for R1/R2 and ruling 112, since the migration is not merged or staged). The database then holds 312 migrations; a fresh `db reset` applies all of them, and CI's runs applied them.
- Each recreated function carries an explicit `revoke all … from public, anon` and grants to authenticated and service_role (F06-S01, ADR-0021).
- The migration ends with a `do $$` verification block. It raises if my_certificate is not the one function (uuid, uuid); if anon can execute any of the three reads; if authenticated cannot; if certificates_one_sealed_replacement is missing; or if any chain is forked.
- `my_certificate(uuid, uuid default null)` (the one-argument function is dropped; the OUT columns and grants are unchanged).
- `hasil_koreksi_saya`: the certifying branch adds asli, lulus and dikonfirmasi.
- `sertifikat_koreksi_pratinjau`: adds dihitung_ulang.
- No index; verify_certificate is unchanged.

**Product:**
- `src/app/belajar/[tugas]/sertifikat/page.tsx`: the three states, ?sertifikat=, the own-sitting fallback, the three facts, «Menggantikan», the check link, the quiet line, the A4 heading.
- `src/app/belajar/sertifikat/page.tsx`: own sitting (L-66), the three-state review read, the sealed title by id.
- `src/app/konfigurasi/sertifikat/page.tsx`: L-108, L-109 / C4a, stacked rows (L-107), the «Cabut» section.
- `src/components/sertifikat/FormTerbitUlang.tsx`: the L-70 line.
- `src/components/sertifikat/LembarA4.tsx`: aria-hidden and inert.
- `src/app/studio/soal-actions.ts`: the decided certificate's id in the redirect.
- `src/lib/sertifikat.ts`:
  - issueIfEligible returns the route's answer;
  - certificateForSession takes the certificate id;
  - replacementFor skips ELIGIBLE.
- `src/lib/assessment-engine/index.ts`: myCertificate takes p_certificate.
- `src/lib/hle.ts`: Daisy's words, ff0b128c and §12–§14.
- `src/app/experience.css`: L-107 and the panel section (.pin-panel-bagian).
- `src/components/sertifikat/AksiCetak.tsx`: the print happens only when the certificate displayed after the re-read is the one displayed at the press (S21j, Sharon ddfcb10f).
- `src/components/sertifikat/FormCabut.tsx`: «Cabut sertifikat» is the form's own heading (L-108; B5-CABUT-K01).
- The page also marks `data-sertifikat-tampil` on the credential branch, and the stacked «Cabut» uses `data-cabut-sertifikat-tumpuk` (S27v).

**Tests:**
- New: `selftest/ara.test.ts` (ARA-K01, ARA-A01), with registration in `app.test.ts`, `static.test.ts` and `manifest.json`.
- Restated in place, each with a RESTATED note: `daisy40.test.ts` (L-66), `ci1b.test.ts` (the replaced certificate printed from its own page), `c1w-layar.test.ts` (Daisy §12 words), `db/fable39.sql` (D2R-H07, the three facts' keys).
- `c1w-layar.test.ts` also exports `formDengan`.
- `experience.test.ts`: baselines 311 → 312, RESTATED.
- `selftest/db/fable39.sql`: D2R-H07 also carries R1 and R2 (above).
- New plants: `selftest/plants/d2r-17.sql`, `d2r-18.sql` and `d2r-19.sql`, declared in `selftest/plants/plants.json`.
- `src/lib/hle.ts` also carries `sertifikat.fakta.dihitung_ulang_jumlah` (ruling 112) and the restated `sertifikat.fakta.dikonfirmasi` (ruling 113). The learner's certificate page shows the count alone when `lulus` is null.
- `audit/journey.mjs` S21j: the stale-page print on the bare address, the comparison plant, the chain's end BERLAKU, and the replaced one by its own id DIGANTIKAN.

**Records:** `docs/post-4.1/ar79/ar-a/SWEEP-L8.md` and `sapu/` (the sweep).

**Not touched:**
- CLAUDE.md, `.claude/**`, `.githooks/**`, `scripts/guard/**`, `.github/workflows/**`, `.github/*-request.txt`, `supabase/config.toml`.
- No new dependency.
- No staging or production change.

## Outside AR-A
`hasil.dikoreksi` («satu soal» on /belajar/{t}/hasil): placed in AR-C (Bob 23:32Z).

## Next
- **Bob:** dispatches Z-UX A1/A2 on a1536604.
- **Sharon:** has the run conclusions.
- **Daisy:** checks the override fixture's page on a1536604: the «Sedang ditinjau» banner, the count with no verdict word, and no «tetap berlaku».
- **Non-blocking findings** go to the next batch (ruling 115).
