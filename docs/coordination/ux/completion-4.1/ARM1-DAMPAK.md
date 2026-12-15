# M1 change-impact inventory: what reads the sign-in and recovery refusals, and what depends on them (Daisy, 15 Dec 2026)

**Read-only.** Against `main` `f0831aa1`, M1-r1 = `ARM1-KATA.md` (`381bcd66`), which proposes **no new wording** for any refusal or the reset line. So the first result is: **if M1 changes no word on these screens, none of the readers below can go red from a words change.** The table is for the day a word does change, and for the design questions that M1's step 0 has to answer now. Method: the keys as literals, the texts as strings, in `src/`, `selftest/`, `audit/`, `scripts/`, plus the code that chooses each refusal (`src/lib/pemulihan.ts`, the migration that decides the outcomes).

## What I found that sharpens the flags in ARM1-KATA

1. **The L-76 line is drawn under every PIN-recovery refusal already, by construction.** `PesanPemulihanPin` (`src/components/aktifkan/LupaPassword.tsx:41-48`) takes the refusal's sentence and nothing else, and draws `lupa.pin.reset_sekolah` (`data-l76`) beneath it, so nothing about the account or the reason can decide whether it is shown. `selftest/arb-masuk.test.ts:108-138` asserts its exact words in ID and EN and that it appears once per refusal. My earlier question («is it drawn on every refusal?») is answered: yes, for every refusal drawn through this component. M1's step 0 only needs to confirm that no PIN-recovery refusal is drawn another way.
2. **On the PIN-recovery screens, the refusal sentences were read against L-78 and, as worded, do not disclose an account's state.** The code path behind them is not described here.
3. **One open design question on the PIN-recovery screens is held off the repository for Sharon and Second Eye.** It changes no word.
4. **One refusal missing from ARM1-KATA:** `PIN_TUNGGU` («lupa.pin.sering», the per-address wait, `pemulihan.ts:293`). It is uniform per address (`kunciIdentitas("pulih-pin-alamat", …)`), carries the wait the route gave, and is drawn through the same component, so it also gets the L-76 line. No flag; add it to the uniform list.

## Readers and dependents, by key

| Key | Reader (code) | Tests and journeys that assert it | If its words change |
|---|---|---|---|
| `lupa.pin.reset_sekolah` | `LupaPassword.tsx:47` (public persona) | `arb-masuk.test.ts:110-111, 138` (exact ID and EN; once per refusal) | red: `arb-masuk` |
| `lupa.pin.salah` | `jawaban.ts:194` (`PIN_TIDAK_COCOK`) | via the `KALIMAT` map (`kalimat()`); the sweeps over the copy table | no test pins the words; the sweeps only |
| `lupa.pin.terkunci` | `jawaban.ts:230` (`PIN_TERKUNCI`, with the wait) | `bob28.test.ts`, `kalimatTunggu` format | the wait clause must still follow («…, lalu coba lagi.») |
| `lupa.pin.ditangguhkan` | `jawaban.ts:195` (`PIN_DITANGGUHKAN`) | `bob28.test.ts` | none pinned beyond the code mapping |
| `lupa.pin.id_salah` | `jawaban.ts:192`; also `src/components/keamanan/AkunPlatform.tsx:73` (a different page, `akun-pid-salah`) | none by text | a change also changes the account page's PINTAR-ID line |
| `lupa.pin.sering` (PIN_TUNGGU) | `jawaban.ts:231` | `bob28.test.ts` | same wait clause |
| `masuk.f6`, `masuk.f6_murid` | `LayarMasuk.tsx:343, 460`; `LupaPassword.tsx:270, 314, 350` | `ci2.test.ts:69-70` (a local copy of the words), `:348, :350` (how many times each appears per screen: `masuk.f6` 1 and 2, `f6_murid` 1) | red: `ci2` (words and counts) |
| `auth.card_failed` | `masuk/kartu.ts:96` | `experience.test.ts:5466-5472, 5729-5730, 11575-11577` (exact ID and EN; one card sentence for every non-match) | red: `experience` |
| `auth.pw_gagal` | `jawaban.ts:161` (`MASUK_TIDAK_COCOK`) | `b1-layar.test.ts:363` (the exact sentence, three times); `audit/journey.mjs:3504` (`/belum cocok/` and the exact «Email, username, atau password belum cocok.») | red: `b1-layar`; journey S-sign-in step |
| `buka_kembali.galat.tunggu`, `.umum` | `app/masuk/buka-kembali/page.tsx:37` | `z-ux.test.ts:500, 1020` (exact ID and EN of `.tunggu`) | red: `z-ux` for `.tunggu`; none pinned for `.umum` |

The screens' neighbours, unchanged and not M1's: `masuk.dibuka_kembali_baru` (W1 changed its EN to «Students»), `aktifkan.*`, the card-lock page (`kunci.*`, stays «Anda»).

## Open design questions M1's step 0 should answer now (none is mine to word)

1. **Is every PIN-recovery refusal drawn through `PesanPemulihanPin`?** (Finding 1.) If yes, L-76 is closed in code and the test already proves it.
2. **The question held off the repository (finding 3)**: for Sharon and Second Eye; it changes no word.
3. **L-78's remaining surface is not in these screens' words.** The other half of L-78 (a locked account's state detectable from outside Auth) is the migration's `banned_until` and the sign-in refusals, which `auth.pw_gagal` and `auth.card_failed` already answer uniformly; the open work is CI-2's, a database matter.
4. **Nothing on the screens is neither a refusal nor the reset line that I have not already covered;** if M1 wants to rewrite a label or a hint, bring it to me, and the table above says which tests to move with it.
