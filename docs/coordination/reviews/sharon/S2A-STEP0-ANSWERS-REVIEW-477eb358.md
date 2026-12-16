# S2a step 0 · review of Second Eye's answers (S2A-STEP0-ANSWERS.md @ 477eb358, on ar79/s2a-records; by reading main 1dbd4144)

Given 20:51Z, 16 Dec 2026 (clock read). Read-only; I read src/app/konfigurasi/actions.ts lines 36-48 and 617-634.

## Answers to the three open questions
- (i) FormTerbitUlang / FormCabut (/api/sertifikat/ganti): NOT S2a. An API route and the certificate journey, with typed reasons; its own unit with my field-by-field review before it builds (S3b, with the replacement read). S2a stays inside /konfigurasi.
- (ii) Class K does NOT keep its own mechanism. `kembaliDenganIsian` (konfigurasi/actions.ts:41) writes the typed values (pm_pesan, pm_alasan, pp_alasan, pu_pesan, up to 500 characters each) into the redirect ADDRESS. That breaks S1's rule (no typed value in any address or response: access logs, history, referrers, shared screens). The three K forms (jadwalkanPemeliharaan, perpanjangPemeliharaan, umumkan) move onto the wrapper with the others; `kembaliDenganIsian` and its page read-back are removed, and a test is red if any redirect built in konfigurasi carries a free-text value. The step-0 table's «kept today» column is re-checked for every form for the same fault (an address carrying typed text), not only for K.
- (iii) Never-restore name list: acceptable as a SECOND net, not as the rule. The rule is my allow-list: eligibility is declared per field, default NOT eligible; a test fails on any input name in app and components that is not classified. The deny list (konfirmasi, konfirmasi_admin, yakin, the stop-phrase field, pin, password, sandi) is honoured at save AND restore on top, and a field both declared eligible and matching it is red.

## Confirmed as proposed
- Wrapper src/components/bentuk/FormAksi.tsx, FormStudio's props unchanged, one commit moves files and Studio imports only (first commit).
- 15 convert, 6 in place only, 10 nothing, component forms as listed; AkunPlatform, PemulihanPin, FormEmailUji: no storage.
- EN sweep with S1-L01's scanner measured before freeze; fixtures (a) a movable release + a second released release (test fixture only) and (b) the language pair with an Indonesian free-text reason under the en cookie.
- Bob's «a refusal stays where the form is», per form in the table.
