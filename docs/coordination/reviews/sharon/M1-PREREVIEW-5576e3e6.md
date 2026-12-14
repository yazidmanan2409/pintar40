# M1 pre-review (records only): the sign-in and recovery screens · on main 5576e3e6 · Sharon

Not an approval to build. M1 opens only after its step 0 and my review of it. L-76 and L-78 (CI-2) bind the words and the behaviour of these screens. Neutral wording: what must stay equal is stated; how a distinction could be probed is not.

## 1. What M1 is
By the finding table (F1-FINDING-TABLE): L-77 and L-88c, the reopening request form's short-message check, drawn as PINTAR's own line by the field with the typed value kept. The form is `src/app/masuk/buka-kembali/page.tsx`, posting to the door `src/app/api/masuk/buka-kembali/kirim/route.ts` (checks in `src/lib/buka-kembali.ts`; lines `buka_kembali.galat.isian|tunggu|umum`, `buka_kembali.terkirim`). Everything else on these screens is words or layout adopted from H1 and K1, which is why the class was held back from F1.

## 2. The 13-file class: what M1 may touch
| Tier | Files | M1 may |
|---|---|---|
| A: the target | `masuk/buka-kembali/page.tsx` (and its door route and `lib/buka-kembali.ts`, which are not in the 13) | the field line and the kept value, under section 4 |
| B: sign-in and recovery screens | `masuk/page.tsx`, `components/masuk/LayarMasuk.tsx`, `aktifkan/LupaPassword.tsx`, `aktifkan/MintaKode.tsx`, `aktifkan/PinBaru.tsx`, `aktifkan/Langkah.tsx`, `aktifkan/WizardAktivasi.tsx` | adopt H1's shared layout classes and K1's register for words that are not refusal, reset or status lines; every changed hunk listed in step 0 and read by me; no hunk may touch a line that chooses or draws a refusal, status or reset text, or any branch, order or timing |
| C: named like the class, not sign-in | `aktivasi/orang/page.tsx`, `aktivasi/FormKoreksiEmail.tsx`, `aktivasi/KartuJadiEmail.tsx`, `keamanan/PemulihanPin.tsx` (staff forms behind sign-in; one of them shows a new PIN), `pimpinan/KartuKeputusan.tsx` (a leadership decision card; matched by its name only) | not M1: their owners are by journey (S4 for the account-card handler as the plan says, S2b for the decision card); each comes to me as a field-and-code list before it is converted |
Never in M1: the server doors (`api/masuk/*`, the code and PIN-recovery routes), `akun-terkunci.ts`, `kartu-masuk`, anything under `supabase/`. A change there is a new unit with my review.

## 3. What must stay equal, line by line (the facts M1 changes nothing of)
1. **Sign-in non-match:** the same visible refusal and the same two static lines under it (`masuk.dibuka_kembali_baru`, `masuk.f6`, `masuk.f6_murid`) on every screen that draws them, unconditionally (L-76, L-78, CI-2).
2. **PIN recovery:** the text per status code of `STATUS_LUPA_PIN` (ID_TIDAK_SAH, PIN_KOSONG, PIN_TIDAK_COCOK, PIN_TERKUNCI, PIN_DITANGGUHKAN, PIN_TUNGGU, AKUN_BELUM_AKTIF, LAYANAN_TIDAK_TERSEDIA) in both languages, and the equality that a suspended or closed person's answer reads exactly as a wrong PIN (E3B-D01, L76-S01); the L-76 line shown on every refusal, never conditioned on an account.
3. **Code requests (name to code, email to code):** the same confirmation for every address, the same validity figure, the same resend pace; no sentence or state that differs by whether an account exists.
4. **Activation wizard:** the number of distinct visible texts for an invalid, expired, finished or unknown link stays as it is (`aktifkan.tidak_berlaku`, `aktifkan.sudah_selesai`, the `aktifkan.kode.*` set); no second wording appears and none merges.
5. **The reopening form:** `buka_kembali.terkirim` identical for every identity; `ISIAN` decided from what was typed alone; `TUNGGU` from the caller's address alone; `GAGAL` from the server alone; the fixed wait before every answer except the pace refusal as today; the typed identity and message never in a URL, a Location header, a cookie or a log line.
6. **Secrets:** a password, PIN, one-time code or token is never returned to a form or kept by a field helper, whatever its name; the new-PIN and password fields of `PinBaru` and `Langkah` keep their reveal control and are never echoed.
7. L-75 stays withdrawn: no change tells a closed account's holder anything the single refusal does not.

## 4. The reopening form, specifically
The input check depends only on what was typed, so a line by the field («the message is 10 to 500 characters») discloses nothing. Keep the existing client-side keep (`SimpanIsian`, this tab only) and do not move the typed identity into server state, a URL or a response body: the door is a route that answers by redirect, and the foundation's server-state echo is not used on an anonymous identity field. If the door gains a field-level code, the set is closed (identity short or long, message short or long, plus the existing three) and an unknown code draws the generic line, as now. The words are Daisy's; any new sentence is input-shape only.

## 5. Red-first checks I require
1. **A before-and-after digest of every refusal, status and reset text of tier A and B screens** (the W1-G01 method: captured from the unconverted tree, ID and EN, every code of `STATUS_LUPA_PIN`, the sign-in non-match with its two static lines, the code-request confirmations, the activation codes, the four reopening lines), equal after; a plant (one code's text changed) turns it red.
2. **The existing family unchanged and green on the final sha:** CI2-K01, G01, U01, R01, T01, B01, P01, N01, Z01, H01, F01; L76-S01; E3B-D01; the arb-masuk renders (L113, L115, L116, L117, L147, L160); the S-12 route checks.
3. **Reopening form, posted without script:** empty identity; empty message; 9 and 501 characters; whitespace only; 255-character identity; an unknown identity and a closed identity: status, Location and body byte-identical; the wait floor held; repeated posts reach the pace line; each refusal a 200 page with the right line.
4. **No echo:** identity and message absent from every URL, header, cookie and server log line of those requests; response not cacheable. Plant: put the identity in the redirect; red.
5. **A static check of the door:** every `kembali({ kode: … })` literal is in the closed set; a plant adds a code; red.
6. Z-UX's keyboard and screen-reader walk of the reopening form (ID and EN, three widths) and a before and after of each tier B screen showing only the approved layout or register change; Daisy's lines for any word touched.
7. Step 0 from Second Eye with the hunk list for tier B before any build; my review of it; then the build, one frozen sha, ci and journeys, S2 and S3 on one commit, my FINAL.

## 6. Order and size
A small unit if tier B is only adoption: the reopening form is one form, one door check, two lines. If a tier B file needs more than layout or register, it comes back to me before it is touched.
