## S2a · Konfigurasi: a refusal stays where the form is, typed text comes back, the page reads the reader's language

Frozen head: `f34ade215fccb5112187008d9df7e14e65a7a34b` (a plain merge of main `5a9a3fa3`, docs only, over `99586c136`+`e8f3b8fd6`). Branch `ar79/s2a-konfigurasi`, 37 commits over main, 60 files, +1851/−554 (src, selftest only; nothing in `supabase`, `.github`, `src/lib/supabase`, `scripts/dev/preflight.sh`).

### What this is
Studio's pattern (S1) lifted into the shared layer and applied to Konfigurasi. A refusal is said at the form that was pressed: by the field when its code names one from the form's closed list, otherwise on the form's one line. What a person typed comes back from the tab's own storage, never from the address. The page reads every word in the reader's language. Plus L-88a, L-90, L-91 (Option A), L-130, L-150 for their screens.

### File split of commit `1b26613d7` (accepted by Sharon as one commit, no rewrite)
- rename `src/components/studio/FormStudio.tsx` → `src/components/bentuk/FormAksi.tsx` (`git diff -M`: 77% similar);
- call sites renamed (name only): the Studio pages under `src/app/studio/**`, `src/components/HasilDi.tsx`, `src/components/studio/CatatanPeninjau.tsx`: `git diff -M --stat 1b26613d7~1 1b26613d7 -- src/components` = 3 files, 14+/14−;
- new: the allow-list `src/lib/isian.ts` and `selftest/s2a-pulih.test.ts` (S2A-B01, B02).

### Rules applied, and the test that holds each (all `runner: static`, each seen red by its plant)
| Rule | Test |
|---|---|
| default NOT eligible; destructive confirmations, passwords and one-time codes, sensitive recovery inputs, files, buttons never restored; a select is restored only if the stored value is still one of its options | S2A-B01, S2A-B02 |
| hidden fields are kept only as declared matching ids of the id shape; every matching-id name is drawn by some hidden input | S2A-B02, S2A-B01 |
| every `SimpanIsian` mount is listed with its eligible names; a typed field named `person`, `scope` or `status` in a mounting file is red | S2A-B03 |
| a `SimpanIsian` form key is its form's alone (no other element has that id) | S2A-B04 |
| plain forms hold no typed field (class P by a test) except «Minta pindah»; a plain form with a required field is `noValidate` | S2A-B05 |
| no typed free text in any redirect address; each key has a closed shape; the page re-checks each value; two presses give one address | S2A-K01 (every plain server action of Konfigurasi, kenaikan, staf and kesempatan executed with a canary in every text field and in the database's message, details and hint) |
| a refusal naming one field names it from the form's closed list, before the database is asked (no oracle on who holds what) | S2A-K02 (21 presses, plus the three codes of «Akhiri tugas», the problem-report move and the attempt queue) |
| Studio actions refused in place | S2A-A01 |
| Daisy's 23 words (21 ARS2A + the two English sentences of the emergency stop; the Indonesian is byte-identical) | S2A-W01 |
| structure panel: every form `noValidate`, the field marked, one success line, name selected on focus, focus placed | S2A-S01 (seen red before the fix) |
| the English reader: scanner findings 2 → 0; ratchet entry removed | S2A-L01 |

### Per-form table (lines of the frozen head, `src/app/konfigurasi/page.tsx` unless named)
Class: **C** converted to `FormAksi` · **P** in place only (choices only, or the named limit) · **N** nothing (GET search, hidden-only step).
| Form | Line | Handler | Class | Typed (kept) | Field-named codes → field | Not kept / never restored | Walk |
|---|---|---|---|---|---|---|---|
| Studio: release move, library grant | `src/app/studio/**` | Studio actions | C | — | first missing choice | — | Z-UX GREEN (23fadc8b, a21d53ab) |
| Maintenance: schedule | 1489 | jadwalkanPemeliharaanAction | C | alasan, pesan, umumkan | MAINTENANCE_REASON_INVALID → alasan_kode | selection (ids, flags, strict dates) only in the address | GREEN e1901875 |
| Maintenance: extend / announce / withdraw / change | 1636 / 1715 / 1694 / 1566 | perpanjang… / terbitkan… / tarik… / ubah… | C | alasan, pesan | MAINTENANCE_EXTEND_REASON, ACTION_INPUT_INVALID → alasan | | GREEN |
| Maintenance: emergency stop | 1785 | hentikanSekarangAction | C | alasan | — | the confirmation phrase (one fixed token in both languages, marked `lang="id"` under English); the scope tick | GREEN |
| Role: revoke | 2193 | revokeRoleAction | C | alasan | ROLE_REASON_REQUIRED → alasan | | GREEN |
| Role: renew | 2131 | perpanjangPeranAction | C | valid_until, alasan | ROLE_RENEW_UNTIL_INVALID → valid_until; ROLE_RENEW_REASON_REQUIRED → alasan | | GREEN d6519df4, a81b008c |
| Role: grant | 2220 | grantRoleAction | C | valid_until; person, role, scope (choices) | ROLE_INPUT_INCOMPLETE → person / role / valid_until; ROLE_SCOPE_REQUIRED → scope | the confirm step (ids and a date only) | GREEN 13fa8e1b |
| Role: first admin | 2237 | tunjukAdminPertamaAction | C | valid_until, person | ROLE_INPUT_INCOMPLETE → person / valid_until | | GREEN 13fa8e1b |
| Transfer: reject | 1969 | transferRejectAction | C | | | | no reachable refusal |
| Transfer: platform-wide request (no working context) | 2072 | transferRequestAction | C | reason | TRANSFER_INPUT_INCOMPLETE → from_enrollment / to_institution / to_period | | not reachable in the walk world; held by S2A-K02 |
| Transfer: «Minta pindah» | 2044 | transferMintaAction | **P, named limit 1** | reason NOT restored | none (the section's line) | | walk of 4eb767ec pending |
| Pass mark | 1082 | tetapkanBatasAction | C | persen, alasan | PASS_MARK_INPUT_INCOMPLETE → persen / alasan | | GREEN a81b008c |
| End enrolment / Re-enrol | 1177 / 1246 | akhiriPendaftaranAction / daftarkanKembaliAction | C | keterangan, alasan | ENROL_REASON_INVALID → alasan; ENROL_KIND_INVALID → jenis; ENROL_REASON_REQUIRED → alasan | | GREEN |
| Problem report: move | 1390 | pindahkanLaporanAksi | C | langkah, status | REPORT_NEXT_STEP_REQUIRED → langkah; REPORT_STATUS_INVALID → status | | GREEN 13fa8e1b |
| Staff: end of duty | `konfigurasi/staf/page.tsx` 246 | akhiriTugasAksi | C | alasan | STAFF_CATEGORY_INVALID → kategori; STAFF_REASON_REQUIRED → alasan; STAFF_DATE_INVALID → tanggal | | GREEN |
| Staff: change role | `konfigurasi/staf/page.tsx` | ubahPeranAksi | N | — (hidden review fields; the reason was typed in the GET step) | | | |
| Request for another attempt: decide | `components/kesempatan/DaftarAntrean.tsx` 81 | putuskanKesempatanAksi | C (field named) | **reason not kept** | ATTEMPT_REASON_REQUIRED → alasan | the reason: the decider holds CAN_REVIEW_INTEGRITY and it may speak of an integrity matter | GREEN 13fa8e1b |
| Structure panel (add Bagian/Tingkat/Kelas, rename, deactivate) | `components/struktur/PanelStruktur.tsx` | buat…/ubahNama/nonaktifkan… | C (client state) | nama, tahun, alasan | STRUCTURE_NAME_*, STRUCTURE_YEAR_*, STRUCTURE_REASON_REQUIRED → field | | GREEN refusals; focus fixed in 13fa8e1b |
| Class move, place a learner, enrol a participant, school time zone, accept a transfer, save a report template | 1164 / 1215 / 1296 / 1893 / 1992 / 2441 | pindahKelasAction, tempatkanMuridAction, daftarkanPesertaAction, aturZonaWaktuAction, transferTerimaAction, saveReportTemplateAction | P | none (choices only) | | | unchanged; now `noValidate` |
| Transfer authorize / execute; grant confirm steps | 1954 / 1962 / 2220 | | N | none (hidden only) | | | |
| GET searches and filters | | | N | | | the term is the person's own query | |
| Certificate forms (FormTerbitUlang, FormCabut, /api/sertifikat/ganti) | | | S3b | | | | not S2a |
| AkunPlatform, PemulihanPin, FormEmailUji | | | N | no storage at all (sensitive recovery inputs) | | all | |

Other "section home" redirects (kesempatan, kenaikan, staf): only for a forged or missing hidden id, never for a missing choice a person made.

### Restated tests (old assertion → new → why; none weakened)
25 test files changed besides the new S2A files: `git diff origin/main...HEAD -- selftest ':!selftest/s2a-*' ':!selftest/manifest.json' ':!selftest/static.test.ts'` (106+/95−; the full patch is `docs/post-4.1/s2a/S2A-RESTATED-TESTS.patch` on `ar79/s2a-records`).
- **Name only** (`<form action=` → `<FormAksi aksi=`, `name=` → `nama=`, `aria-label=` → `ariaLabel=`): experience, studio3b, s1-render, s1-bentuk, s1-nolog, l4, a2b-batas, b5, c3w-z, e7-app, retro, z-ux, d006, bob15, bob49, a1-layar, arc-l166-kata, m148, kc1-app.
- **A changed assertion:** S1-F01 (grant list: institution, release); D168-K4-1 ×3 (the form carries FormAksi + SimpanIsian before the origin; the result line yields to a field-named refusal; the closed set of arguments of `back(...)`); D168-B1-3 (FormAksi `aksi=`/`ariaLabel=`); A2B-R03 (RadioAksi); A2B-S1A and B0-LAYAR (app tests, CI only: BL-1 selection yes, typed text no; the label wraps the input); PENUTUPAN-L01/V01 (`if (ditolak) { isi();`); BOB49-K01; KC1-A01 and D168-K2-1 (Daisy's text); H1-L06 (plants re-anchored to the new props, every assertion unchanged); W1-G01 (the golden of one sentence: MAINTENANCE_CONFIRMATION, Daisy's English); ARC-L1668 (`!sebutBidang`).
- **RV-2, alternations narrowed to FormAksi only at the freeze, each with a plant red for a plain form:** the maintenance origin loop in D168-K4-1 (three forms with only hidden fields stay plain by name), D168-B1-3, PENUTUPAN (revoke), BOB49 (pass mark), M148 (schedule, emergency stop). The one scanner that must read both kinds (experience's button check) stays generic.

### Named limits
1. **«Minta pindah»** (the sending school's transfer request): the refusal is said at the section's line, the search is repeated, the typed reason is not restored (two-step form: the form exists only while the search term is in the address). Bob's ruling (A). A read-by-id is a later unit, and a migration if it needs an RPC.
2. `masuk/buka-kembali` `pesan` stays eligible (Sharon, RV-6): its owner is the constant «buka-kembali».
3. A2B-S1A and B0-LAYAR run only in CI; their first result is read from the run at the freeze.
4. Neither kept `alasan` (the staff end of duty; a transfer reason) carries an integrity matter; the request-for-another-attempt reason is excluded from storage for that reason.
5. L-91: Option A (one at a time; the name selected on focus and focus placed after a press). The duplicate refusal is the database's, shown by F10 in `selftest/db/fable10.sql` (18 passed on the local stack, 07:55Z); no list words.
6. L-77 and L-120 were converted earlier; L-132 belongs to the assessment-rule screen (S3).
7. The emergency stop's confirmation phrase is one fixed Indonesian token in both languages (Daisy's ruling); under English it is marked `lang="id"`.

### Evidence (exact sha `f34ade215fccb5112187008d9df7e14e65a7a34b`, clean tree, no `[skip ci]`)
1. Static preflight steps (`--langkah=lint,typecheck,build-identity,build,scan,baseline,forward-only`): all PASS, read 09:17Z (`evidence: f34ade21-20261217T091558Z`).
2. Static gate: `770 passed, 0 failed, 414 skipped, 15 justified skips accepted (local only), 0 contract problem(s) → RED` (the label is the 414 database-facility skips), read 09:22Z, runner exit 1 for that label.
3. Empty diff over the files touched: no change in `supabase`, `.github`, `src/lib/supabase` (three-dot and two-dot, empty), and none in `scripts/dev/preflight.sh` / `.github/workflows/ci.yml`.
4. `preflight:rpc`: last line «330 identity-bearing argument(s); 18 declared, 312 undeclared», exit 0, read 09:22Z.
5. CI: the complete `pull_request` run on this sha: filled in from the API when it concludes.
6. Journeys: dispatched by Bob from the branch with RELEASE_SHA = this sha.

Walks: Z-UX early walks on `a81b008c`, `b6459e15`, `293c74ff`, `13fa8e1b` (not verdicts); his full-plan walk on this sha, Daisy's final check (the 23 keys and the counts at 0, 1 and many) and Sharon's freeze read follow.
