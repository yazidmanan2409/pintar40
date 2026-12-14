# F1 · the form foundation: build record (AR-F; the one form is «Ubah jadwal», L-120)

Unit branch `ar79/f1-proofs` (head at the time of writing `6cf6d993`), on main `1c3d6829`. The proofs commits come first (RAND-*, test-only); then the form foundation, two commits. Bob accepted UbahJadwal as F1's one form (19:04Z); Z-UX accepted `noValidate` with eight conditions (19:06Z); **Sharon's ruling on F-1 is still pending**; the foundation is built to Z-UX's eight.

## What changed in `src/` (8 files, +127 −17)
| file | change |
|---|---|
| `src/lib/bentuk.ts` (new) | `HasilBentuk` (`kode`, `bidang`, typed `nilai`, `nomor`); `tolakBentuk` returns the typed values of the NAMED fields only, throws for a field named like a secret, counts results; `idBidang`/`idGalat` |
| `src/components/bentuk/useBentuk.ts` (new, client) | the action's result as state (`useActionState`), `nilai()`, `galat()`, `sifat()` (aria-invalid, aria-describedby, cleared on input), focus once per result to the field or the whole-form line; no check of its own |
| `src/components/bentuk/GarisBidang.tsx` (new) | the line by a field = `BarisHasil` (role alert) in the field-line class, with the alert icon |
| `src/components/BarisHasil.tsx` | optional `fokus` (tabindex −1) so a whole-form refusal can take focus |
| `src/components/bentuk/TanggalDenganGema.tsx` | its own refusal line is the result line (announced) instead of a bare paragraph; the only other user is Siapkan's «Sampai» (S3a's page) |
| `src/components/mengajar/UbahJadwal.tsx` | client; `noValidate`; `required` and lengths kept; fields restored from the state; lines keyed per result; no `kode` prop |
| `src/app/mengajar/pengerjaan-aksi.ts` | `ubahJadwalAksi(prev, fd)` returns `tolakBentuk(...)` on a refusal (an unreadable closing time → the closing field; `SITTING_REASON_REQUIRED` → the reason; anything else → the top line) and still redirects on success |
| `src/app/mengajar/[kelas]/page.tsx` | no longer passes `kode` to UbahJadwal |
No new words: every sentence is an existing one (`pengerjaan.galat.window_invalid`, `pengerjaan.galat.sitting_reason_required`, `…sitting_failed`). No migration. The rule stays in the server action and the database behind it; there is no client copy.

## Z-UX's eight conditions: where each is shown, and the plant that turns it red
| # | condition | shown by | plant (red) |
|---|---|---|---|
| 1 | focus once, to the first bad field or the top line (tabindex −1) | browser walk (all six runs: focus on the reason after the refusal); F1-B03 | `sasaran.focus()` removed → the walk is red (focus empty, repeat refusal not returned); F1-B03 plants (no `.focus()`, not keyed on the result number) |
| 2 | role alert; an identical refusal twice is announced again; aria-invalid + describedby set and cleared | walk: line is a NEW element on the second identical refusal; invalid + describedby by its line; cleared on typing; A1-A01 | line not keyed per result → the walk is red in all six runs; aria-invalid dropped → A1-A01 red; F1-B03 plants |
| 3 | `required` stays, only the blocking goes | A1-A01 (the served form carries novalidate and `required` on the reason and the opening); walk | `noValidate` removed → A1-A01 red; `required` removed → F1-B03 red |
| 4 | typed values returned by the action and restored by defaultValue; never a password | A1-A01 (times and reason back in the page); walk (reason and opening back); F1-B01 (secret throws) | reason not given back → A1-A01 red; F1-B03 plant |
| 5 | no client pre-check | F1-B03 (no onSubmit, preventDefault, reportValidity, checkValidity, setCustomValidity) | a pre-check added → F1-B03 red |
| 6 | without script the form posts and the server renders the same line | A1-A01 posts the form with no script to the page it is on and reads the refusal by the field, the values, one line | — (the whole test is the evidence; a redirect restored → F1-B03 red) |
| 7 | at 320/390 the line sits by the field, focus ring visible, no horizontal scroll, ID and EN fit | browser walk: ID and EN × 1280, 390, 320: no horizontal scroll, ring visible | — (browser-only; screenshots in the walk output) |
| 8 | one line, no duplicate summary | A1-A01 and the walk: exactly one announced line in the panel | F1-B03 plant (the whole-form line also drawn for a field refusal) |

Evidence of the walk: `docs/post-4.1/f1/walk/walk-jadwal-14dec.json` (all six PASS, run on the build of the final markup); script `scripts/f1/walk-jadwal.mjs` (local stack, the learning-cycle seed, the teacher `siklus-guru`, Playwright). Z-UX's own walk, and the screen-reader pass, are still to be done by Z-UX; this walk is keyboard only and reads the DOM, it does not listen to a screen reader.

## Existing pins restated (same intent; none skipped or loosened)
- **A1-A01** («Ubah jadwal» refusals): a refusal used to redirect with `kode=WINDOW_INVALID`; it is now a 200 page with the sentence on the one line (top) or by the field, the field marked and described, one announced line, and the typed times and reason given back; added: an empty reason, a too-short reason, the form carries novalidate with `required`, and a refused change writes no audit row. The success path (redirect, stored instants, audit) is unchanged.
- **MENGAJAR3-JENDELA-01**: Siapkan's «Sampai» refusal is the same line under the same field after its echo with the alert icon and the server's sentence, now the result line (`<div id=… class="pin-galat-bidang pin-hasil-gagal" role="alert">`) instead of a bare `<p>`.
- (TANGGAL-03 and DAISY-18-DENGAR-01 failed on my first version and were met by fixing the code, not the tests: literal ids, and the one result line instead of a raw `role="alert"` paragraph.)

## Dependent screens (L-8)
`TanggalDenganGema` is also used by Siapkan (`/mengajar/[kelas]/siapkan`, S3a's page), Konfigurasi, Pendataan and others; only the refusal line (the `galat` prop) changed, and only Siapkan passes `galat`. `BarisHasil` gained an optional prop; its 59 users are unchanged. The sign-in, activation, recovery and card forms are untouched.

## Not done in F1 (by design)
The other eight rows of the finding table close in their own pass (S1: L-84, L-125; S2a: L-88a, L-90, L-91, L-130, L-150; S2b: L-88b; M1: L-77, L-88c; L-120's page by S3a), each on this foundation. The two «to confirm» rows are confirmed at their pass's step 0.

## Gates
Local static gate on the final tree: 711 passed, 8 failed (the eight environment failures that fail identically on clean main), 0 contract problems. A1-A01 green on the final markup. The one S2 preflight is running on `6cf6d993`; its conclusion is quoted from its last line when it ends.

## The L-76/L-78 single-line class, untouched (F1-B04 holds it)
By the inventory's rule (a file with a form on a sign-in, activation, recovery or card path) the class is these 12 files on the final tree; none imports the foundation, none is in the diff:

- `src/app/aktivasi/orang/page.tsx`
- `src/app/masuk/buka-kembali/page.tsx`
- `src/app/masuk/page.tsx`
- `src/components/aktifkan/Langkah.tsx`
- `src/components/aktifkan/LupaPassword.tsx`
- `src/components/aktifkan/MintaKode.tsx`
- `src/components/aktifkan/PinBaru.tsx`
- `src/components/aktifkan/WizardAktivasi.tsx`
- `src/components/aktivasi/FormKoreksiEmail.tsx`
- `src/components/aktivasi/KartuJadiEmail.tsx`
- `src/components/keamanan/PemulihanPin.tsx`
- `src/components/masuk/LayarMasuk.tsx`

Bob's count is thirteen; the regex finds twelve files with a form, so one of his thirteen carries no form of its own (or sits outside the paths named). F1-B04 requires at least eight and checks every one it finds.

## Added after Sharon's six conditions (c25510eb, 58412273)
F1-B04 (secrets, echo, class), F1-B05 (36 refusal codes' sentences), and A1-A01 now also holds that the refused response is not cacheable (no-store/private) and sets no cookie with the typed reason.

## Sharon's notes on F-1 (20:22Z), answered
1. **The one text change:** a refusal code that is not one of the sitting contract's used to show no line; it now shows `pengerjaan.galat.sitting_failed` (`kalimatKode`). Every one of the 36 contract codes says exactly what it said (F1-B05).
2. **The secret guard:** F1-B01 runs the helper over twelve secret-like names (password, kata_sandi, pin, pin_baru, token, otp, kode_sekali_pakai, recovery_code, kode_pulih, kartu, card_secret, kata_rahasia): each throws; and over names that only look like them (mulai, sampai, alasan, spinner, pinggir): each is given back. F1-B04's plants add a secret name to the form's list (red) and to a helper's call (unreadable names, red).
3. **noValidate hands the server what the browser used to stop** (A1-A01, posted without script): empty reason → `xa` (the reason's line, times kept); a reason of 4 characters → `xb`; a reason of 301 characters → `xl`; an empty opening → `xm`; every field empty → `xk`; an unreadable closing time → `xx`; a closed window → `x0`. Each is a 200 page with the form's refusal, and a refused change writes no audit row.
4. Each further form comes to Sharon as its list of field names and refusal codes before it is built; the sign-in, activation, recovery and card forms stay out.
5. The salts addition is confirmed on the final tree with the ids and CI lines at FINAL.
