# S4 spec, row E: the DECIDE routes (reconciled by Z-UX, 22 Dec)

Reconciliation only: nothing re-audited. **Tests** are on main `49201880c` (the files and ids exist there; presence is checked, not a fresh run). **Walk records** are files on `claude/audit-79-world`, with the product sha they walked and its date: an older sha means the page may have changed since. «Not verified» = I found no such evidence.

| Route | Unit | Test on `49201880c` (selftest/) | Walk record (product sha, date; under `audit/79/tangkapan/`) | Exemption left |
|---|---|---|---|---|
| `/terkunci` | M1 | `bob29.test.ts` BOB29-K01, BOB29-S01 | `d70f3222` (24 Nov) J10 L5, L7, L8: `d70f3222/j10/j10/standar-id-390/langkah.json` | none |
| `/aktifkan` | M1 | `bob26.test.ts` BOB26-A01 | `d70f3222` (24 Nov) J10 L1, same file | none |
| `/aktivasi` | S2b | `app.test.ts` F09-C02; `akun-terkunci.test.ts` AUTH-K01 | `829668c9` (15 Dec): `829668c9/h1-after/surfaces/ar-h1-h1dkonfigurasi-id/ar-h1-konfigurasi/standar-id-390/langkah.json` | none |
| `/aktivasi/orang` | S2b | `b4.test.ts` B4-ORANG-K01 | not verified (only a probe, `62911280/s2b-probe/probe-id-1280.jsonl`, 17 Dec; not an acceptance walk) | none |
| `/auth/callback` | M1 | `login.test.ts` L1-SENSUS-01; `experience.test.ts` UX1-MASUK-KONTRAK-01; `bob38.test.ts` BOB38-K01 | not verified | none |
| `/keluar` | M1 | `sesi.test.ts` BOB05-K01; `experience.test.ts` DAISY-02-KELUAR-01; `bob29.test.ts` BOB29-K01 | not verified as a step of its own (J10 presses «Keluar», `audit/perjalanan/j10.mjs:170`, and asserts nothing about the route) | none |
| `/verifikasi/[token]` | S3b | `app.test.ts` DAISY-04-TIDAK-ADA-01; `b6c.test.ts` B6C-DATA-01 | real token: `63ff05e9` (24 Nov) `63ff05e9/j7/j7/standar-en-1280/langkah.json`; unknown token: `829668c9/h1-after/surfaces/ar-h1-h1dpublik-id/ar-h1-publik/standar-id-390/langkah.json` | none |
| `/id/[pintarId]` | M1 | `bob28.test.ts` BOB28-A01 (the same page for a real ID and nobody's) | not verified | none |
| `/edukator/ringkasan` | S3a | `b5a.test.ts` B5A-LAPORAN-K01; `hod09.test.ts` HOD09-K01 | `ea255814` (21 Dec): `ea255814/s3a-walk/ar-s1-s3e_1280-id.ar-s1.jsonl` | none |
| `/pengembangan/[simpul]` | S3a | `bob43.test.ts` BOB43-S01; `b5a.test.ts` LAPORAN-FASILITATOR-01; `audit/b6-cetak.mjs` step P5 (print) | not verified | none |
| `/akun` | S4 | `b5.test.ts` AKUN-K01; `bob28.test.ts` BOB28-A02 | `08f36e34` (22 Dec): `08f36e34/s4p-leader/s4p-1280-id.jsonl`; `d70f3222` J10 L1 | none |

## Also asked by row E

| Item | Evidence |
|---|---|
| Account-card handler on `/akun` | walked `08f36e34` (the card drawn on `/akun`, four leaders, `s4p-leader/`); `bob26.test.ts` BOB26-A01 reads it |
| Account-card handler on the M1 activation wizard | **not verified**: the source calls it (`components/aktifkan/WizardAktivasi.tsx:77`); I found no test or walk record that observes that call. `bob26.test.ts` asserts the 403 while set-up is required, and reads the card itself after the wizard |
| Exemptions left after S4 | `src/components/pelajaran/Halaman.tsx` (1, the lesson page) stays. `src/app/evaluasi/page.tsx` is listed today and leaves with row A4 (`selftest/arc-lokal.test.ts` MASIH_ADA) |
| L-31: no response time promised | `d2r.test.ts` D2R-L01 (period guard with a planted period) |
| L-31: a non-staff reader gets the tell-your-teacher page, never the form | `bob15.test.ts` BOB15-S01 (source check: the form only for staff, `lapor.murid` otherwise); BOB15-D01 (a report reaches no other reader). No walk record of the non-staff page: not verified on screen |
| Cross-unit journeys on the frozen head | not verified: there is no frozen head yet |
