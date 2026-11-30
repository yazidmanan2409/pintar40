# AR-A · freeze evidence

**Frozen:** `ar79/ar-a` at **9e4c2f7de4b246f9362538dfcb973dc9e320b28e**, based on main `a72203d8`, twelve commits. Second Eye, 30 Nov 2026 (UTC).

## Verification, read from the API at 02:16Z
| Run | Workflow | sha | Conclusion | Completed (UTC) |
|---|---|---|---|---|
| 46336151347 | ci | 9e4c2f7d | success | 2026-11-30 02:12:17 |
| 46336154473 | audit · end-to-end journeys (local stack) | 9e4c2f7d | success | 2026-11-30 02:11:38 |

- **Journeys detail:** job A passed. Job B passed 83/0, S21j included, so both plants were caught. Artifact 15341510413.
- **The local pre-flight was void** (disk below the 10 GB minimum; runner uptime). **CI 46336151347 is the pre-flight** (Bob, 23:38Z: CI's full run counts as the GREEN pre-flight here, L-3).
- **S21j's design is Sharon's binding ruling of 00:52Z** (ddfcb10f, ARA-PREBUILD.md): the id comparison alone, with no address pin. A press prints only if the certificate displayed after the re-read is the one displayed when «Cetak» was pressed. The plant removes the comparison (Element.prototype.getAttribute answers the old id), and the bare-address case catches it. ARA-K01 asserts the comparison in source.

## Red history and superseded heads
| Head | Runs | Outcome |
|---|---|---|
| 7ff34b3b, 89e6dbb9 | 46323475244/46323483482, 46323747028/46323749895 | cancelled, superseded |
| 256a4d92 | ci 46323900228, journeys 46323902769 | **failure**, root-caused in 374a34a7: F06-S01 revokes, F01-S01 verification block, F01-S04 wording, B5-CABUT-K01 heading, X01-KLIK-01 literal href, F06-S04 «proves», baselines 312, S27v stacked «Cabut» marker, S21j stale print |
| 374a34a7 | 46330371802/46330374845 | cancelled, superseded (pin only; Sharon 00:31Z required the current certificate on screen) |
| 4f77bd34 | 46330816590/46330819527 | cancelled at 00:55Z for 898649fd |
| 898649fd | 46331721796/46331725409 | cancelled. It re-added the pin on Sharon's 00:48Z text (bd0c1f28), which she had withdrawn at 00:52Z; the relays crossed. Reverted without rewriting history |
| 64243877 (tree = 4f77bd34) | ci 46331820866 success 01:29:55; journeys 46331823553 **failure** 01:29:23 | S21j's product checks all held; **the comparison plant was not caught**. Its MutationObserver re-pinned the attribute after React's commit, and AksiCetak's effect can read first, so the product failed closed. Test fix in 9e4c2f7d: the plant patches the read itself |
| **9e4c2f7d** | 46336151347 / 46336154473 | **success / success** |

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

## Diff accounting against main a72203d8 (24 files, plus 68 sweep captures; 92 in all)
**Migration:**
- `20270127100000_a_certificate_opens_at_its_chain_end_and_tells_its_three_facts.sql`: sha256 **f0b72dd74f7658b2576694b5780b31e3c41ded1d012c0d58396fe79cc126fb7a** (recomputed at 9e4c2f7d). The database then holds 312 migrations; a fresh `db reset` applies all of them, and CI's runs applied them.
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
- `audit/journey.mjs` S21j: the stale-page print on the bare address, the comparison plant, the chain's end BERLAKU, and the replaced one by its own id DIGANTIKAN.

**Records:** `docs/post-4.1/ar79/ar-a/SWEEP-L8.md` and `sapu/` (the sweep).

**Not touched:**
- CLAUDE.md, `.claude/**`, `.githooks/**`, `scripts/guard/**`, `.github/workflows/**`, `.github/*-request.txt`, `supabase/config.toml`.
- No new dependency.
- No staging or production change.

## Outside AR-A
`hasil.dikoreksi` («satu soal» on /belajar/{t}/hasil): placed in AR-C (Bob 23:32Z).

## Next
Bob retargets Z-UX A1/A2 to 9e4c2f7d. Then Sharon's verification, then Daisy's.
