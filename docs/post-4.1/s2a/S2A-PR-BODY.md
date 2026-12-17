# S2a · Konfigurasi: a refusal stays where the form is, typed text comes back (DRAFT; sha, CI and walk lines are filled at the freeze)

## What this is
Studio's pattern (S1) lifted into the shared layer and applied to Konfigurasi: a refusal is said at the form that was pressed (by the field when its code names one from the form's closed list, otherwise at the form's one line), what a person typed comes back from the tab's own storage, never from the address, and the page reads every word in the reader's language.

## File split of commit 1b26613d7 (accepted by Sharon as one commit, no rewrite)
- renames: `src/components/studio/FormStudio.tsx` → `src/components/bentuk/FormAksi.tsx` (git `-M`: 77% similar);
- call sites renamed (name only): the Studio pages under `src/app/studio/**`, `src/components/HasilDi.tsx`, `src/components/studio/CatatanPeninjau.tsx`;
- new: the allow-list `src/lib/isian.ts` (PULIH, TIDAK_PULIH, the deny net, ID_PENCOCOK) and `selftest/s2a-pulih.test.ts` (S2A-B01, B02).
Evidence: `git diff -M --stat 1b26613d7~1 1b26613d7`.

## Rules applied (owner's and Sharon's, each with the test that holds it)
| Rule | Test |
|---|---|
| default NOT eligible; a field is restored only if declared (PULIH); destructive confirmations, passwords and one-time codes, sensitive recovery inputs, files, buttons never | S2A-B01 (every literal field name classified; none both; none eligible that matches the deny net; none listed that no form draws; plants), S2A-B02 (executed save/restore, hidden-field cases, plants) |
| hidden fields kept only as matching ids (ID_PENCOCOK) and only of the id shape; every ID_PENCOCOK name is drawn by some hidden input | S2A-B02, S2A-B01 (stale-name plant) |
| every SimpanIsian mount is listed (file, count, eligible names) | S2A-B03 |
| a SimpanIsian form key is its form's alone (no other element has that id) | S2A-B04 |
| plain forms hold no typed field (class P by a test), except «Minta pindah» | S2A-B05 |
| no typed free text in any redirect address; each key has a closed shape; the page re-checks before drawing; two presses give the same address | S2A-K01 (every plain server action executed with a canary in every text field and in the database's message/details/hint) |
| a refusal naming one field names it from the form's closed list | S2A-K02 |
| Studio actions refused in place (release move, library grant) | S2A-A01 |
| Daisy's 21 words | S2A-W01 |
| structure panel: noValidate, field marked, one success line, name selected on focus | S2A-S01 (red first, 07:4xZ) |
| the English reader | S2A-L01 (scanner findings 2 → 0) |

## Per-form table (lines filled at the freeze from the frozen source)
Class: C converted to FormAksi (typed field kept) · P in place only (no typed field; refusal at the section's line or form) · N nothing (GET search, hidden-only confirm).
| Form | Handler | Class | Typed (kept) | Field-named codes → field | Never restored / not kept | Test | Walk |
|---|---|---|---|---|---|---|---|
| Studio: release move | pindahkan… (studio/actions) | C | — | missing target → target (S2A-A01) | — | S2A-A01 | Z-UX GREEN 23fadc8b |
| Studio: library grant | grant… | C | — | first missing choice: release then institution | — | S2A-A01 | GREEN a21d53ab |
| Maintenance: schedule | jadwalkanPemeliharaanAction | C | alasan, pesan, umumkan | MAINTENANCE_REASON_INVALID → alasan_kode | selection (schools, classes, dates) in the address in closed shapes only | S2A-K01/K02 | GREEN e1901875 |
| Maintenance: extend | perpanjangPemeliharaanAction | C | alasan | MAINTENANCE_EXTEND_REASON → alasan | | S2A-K02 | GREEN |
| Maintenance: announce | terbitkanPengumumanAction | C | pesan | | | S2A-K01 | GREEN |
| Maintenance: withdraw | tarikPengumumanAction | C | alasan | ACTION_INPUT_INVALID → alasan | confirm | S2A-K02 | GREEN 1f8853e9 |
| Maintenance: change window | ubahPemeliharaanAction | C | alasan | ACTION_INPUT_INVALID → alasan | | S2A-K02 | GREEN |
| Maintenance: emergency stop | hentikanSekarangAction | C | alasan | | the confirmation phrase, the scope tick | S2A-B01 deny net | GREEN |
| Role: revoke | revokeRoleAction | C | alasan | ROLE_REASON_REQUIRED → alasan | | S2A-K02 | GREEN |
| Role: renew | perpanjangPeranAction | C | valid_until, alasan | ROLE_RENEW_UNTIL_INVALID → valid_until; ROLE_RENEW_REASON_REQUIRED → alasan | | S2A-K02 | GREEN d6519df4; date echo GREEN a81b008c |
| Role: grant | grantRoleAction | C | valid_until | ROLE_INPUT_INCOMPLETE → person / role / valid_until; ROLE_SCOPE_REQUIRED → scope (before the database is asked only) | the confirm step carries ids and a date only | S2A-K02 | Z-UX: pending |
| Role: first admin | tunjukAdminPertamaAction | C | valid_until | ROLE_INPUT_INCOMPLETE → person / valid_until | | S2A-K02 | pending |
| Transfer: reject | transferRejectAction | C | | | | S2A-K01 | no reachable refusal |
| Transfer: platform-wide request (evaluation persona) | transferRequestAction | C | reason | TRANSFER_INPUT_INCOMPLETE → from_enrollment / to_institution / to_period | | S2A-K02 | pending |
| Transfer: «Minta pindah» (school search first) | transferMintaAction | P (limit named) | reason NOT restored | none | | S2A-B05 | see limit 1 |
| Pass mark | tetapkanBatasAction | C | persen, alasan | PASS_MARK_INPUT_INCOMPLETE → persen / alasan | | S2A-K02 | GREEN a81b008c |
| End enrolment | akhiriPendaftaranAction | C | keterangan | ENROL_REASON_INVALID → alasan | | S2A-K02 | GREEN 5abeb3fe |
| Re-enrol | daftarkanKembaliAction | C | alasan | ENROL_KIND_INVALID → jenis; ENROL_REASON_REQUIRED → alasan | | S2A-K02 | GREEN |
| Problem report: move | pindahkanLaporanAksi | C | langkah | REPORT_NEXT_STEP_REQUIRED → langkah; REPORT_STATUS_INVALID → status | | S2A-K02 | pending |
| Staff: end of duty | akhiriTugasAksi | C | alasan | STAFF_CATEGORY_INVALID → kategori; STAFF_REASON_REQUIRED → alasan; STAFF_DATE_INVALID → tanggal | confirm | S2A-K01/K02 | pending |
| Staff: change role | ubahPeranAksi | N | — (hidden review fields; the reason was typed in the GET step) | | | S2A-K01 | |
| Request for another attempt: decide | putuskanKesempatanAksi | C (field named; reason NOT stored) | — | SITTING_REASON_REQUIRED → alasan | the reason is not kept: the decider holds CAN_REVIEW_INTEGRITY and the reason may speak of an integrity matter | S2A-B03 (not a mount) | pending |
| Structure panel (4 forms) | buatBagian/Tingkat/KelasAksi, ubahNama, nonaktifkan | C (client) | nama, tahun, alasan (own state) | STRUCTURE_NAME_*, YEAR_*, REASON_REQUIRED → field | | S2A-S01 | pending |
| Class move, place a learner, enrol a participant, school time zone, accept a transfer, save a report template | pindahKelasAction, tempatkanMuridAction, daftarkanPesertaAction, aturZonaWaktuAction, transferTerimaAction, saveReportTemplateAction | P | none (choices only) | | | S2A-B05 | unchanged |
| Transfer authorize / execute, grant confirm steps | transferAuthorizeAction, transferExecuteAction | N | none (hidden only) | | | | |
| GET searches and filters | | N | | | the search term is the person's own query | | |
| Certificate forms (FormTerbitUlang, FormCabut, /api/sertifikat/ganti) | | S3b | | | | | not S2a |
| AkunPlatform, PemulihanPin, FormEmailUji | | N | no storage at all (sensitive recovery inputs) | | all | | |

## Restated tests (honest restatements, each flagged for Sharon: old assertion → new → why)
Filled from the diff at the freeze (`git diff origin/main --stat -- selftest` and the list in S2A-RESUME-NOTE §restated): name-only renames (`<form action=` → `<FormAksi aksi=`, `name=` → `nama=`) across experience, studio3b, s1-render, s1-bentuk, s1-nolog, l4, a2b-batas, b5, c3w-z, e7-app, retro, z-ux, d006, arc-l166, a1-layar; changed assertions: S1-F01 (grant list), M148-S01, D168-K4-1 (three times: FormAksi+SimpanIsian before the origin and `result()` yields to the field; the problem-report row's line yields to the field; the closed set of `back(...)` bidang arguments), D168-B1-3, A2B-R03, A2B-S1A (CI only), B0-LAYAR (CI only), PENUTUPAN-L01/V01, BOB49-K01, KC1-A01 and D168-K2-1 (Daisy's text), H1-L06 plants (new Pesan props; every assertion unchanged). RV-2: alternations (`<form action=` | `<FormAksi`) are narrowed to FormAksi-only at the freeze, with a plant red for a form that is neither (listed there).

## Named limits
1. «Minta pindah» (the sending school's transfer request): the refusal is said at the section; the search is repeated; the typed reason is not restored (two-step form). Bob's ruling (A); a read-by-id is a later unit and a migration if it needs an RPC.
2. `masuk/buka-kembali` `pesan` stays eligible (Sharon RV-6): its owner is the constant «buka-kembali».
3. A2B-S1A and B0-LAYAR run only in CI; their first results are quoted at the freeze.
4. Neither the staff end-of-duty reason nor any other kept `alasan` carries an integrity matter (they decide a duty, a place, a window); the request-for-another-attempt reason is excluded from storage for that reason.
5. L-91: Option A (one at a time, name selected on focus); the duplicate refusal is the database's, proved by F10-S06 (`selftest/db/fable10.sql`: NAME_TAKEN, NAME_INVALID on create_bagian/create_tingkat/create_kelas/rename_school_node); no list words.
6. L-77 and L-120 are not this unit's (buka-kembali and Ubah jadwal were converted earlier); L-132 belongs to the assessment-rule screen (S3).

## Evidence (filled at the freeze)
Exact sha · six conditions (static preflight steps, static gate line, empty diff over the files touched, rpc preflight last line + exit, empty whole-branch diff over supabase/.github/src/lib/supabase and preflight.sh/ci.yml, the complete pull_request run's `conclusion` and time from the API) · journeys dispatched by Bob.
