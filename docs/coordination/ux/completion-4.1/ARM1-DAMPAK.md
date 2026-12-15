# M1 change-impact inventory: what reads the sign-in and recovery refusals, and what depends on them (Daisy, 15 Dec 2026)

**Read-only.** Against `main` `f0831aa1`, M1-r1 = `ARM1-KATA.md` (`381bcd66`), which proposes **no new wording** for any refusal or the reset line. So the first result is: **if M1 changes no word on these screens, none of the readers below can go red from a words change.** The table is for the day a word does change, and for the design questions that M1's step 0 has to answer now. Method: the keys as literals, the texts as strings, in `src/`, `selftest/`, `audit/`, `scripts/`, plus the code that chooses each refusal (`src/lib/pemulihan.ts`, the migration that decides the outcomes).

## What I found that sharpens the flags in ARM1-KATA

1. **The L-76 line is drawn under every PIN-recovery refusal already, by construction.** `PesanPemulihanPin` (`src/components/aktifkan/LupaPassword.tsx:41-48`) takes the refusal's sentence and nothing else, and draws `lupa.pin.reset_sekolah` (`data-l76`) beneath it, so nothing about the account or the reason can decide whether it is shown. `selftest/arb-masuk.test.ts:108-138` asserts its exact words in ID and EN and that it appears once per refusal. My earlier question («is it drawn on every refusal?») is answered: yes, for every refusal drawn through this component. M1's step 0 only needs to confirm that no PIN-recovery refusal is drawn another way.
2. **`lupa.pin.terkunci` and `lupa.pin.ditangguhkan` do not disclose an account's state; they disclose the ladder's.** `recovery_attempt` (migration `20270116130000`, line ~42) inserts a ladder row for **any well-formed typed ID**, whether or not a person holds it, and «the PIN of a person who is suspended or closed never matches, so the answer is WRONG and the ladder counts it, exactly as for a wrong PIN». `PIN_TERKUNCI` is «the third wrong at a level, or tried while locked»; `PIN_DITANGGUHKAN` is «the ladder's own stop after too many wrong PINs». So an unknown ID, a closed account and a live one all climb the same ladder and meet the same two sentences: the words reveal **nothing about whether the ID exists or what state the account is in**. That is what L-78 is about, and in words it is met. (Whether the *timing* and the count are identical for an unknown ID is the database's property; `selftest/bob28.test.ts` and `selftest/db/fable16.sql` are the tests; I did not read them as a proof.)
3. **What remains, and it is a design question, not a words one:** a stranger can drive any typed ID up the ladder and so lock **PIN recovery for the real owner** of that ID (a denial of one recovery route), and the sentence then tells the owner that «beberapa PIN tidak cocok» were typed (true, and useful to the owner). The lines already say the way on («Anda tetap bisa memulihkan akun lewat email»). Whether a lock that anyone can cause is acceptable is for Sharon and Second Eye; it changes no word.
4. **One refusal missing from ARM1-KATA:** `PIN_TUNGGU` («lupa.pin.sering», the per-address wait, `pemulihan.ts:293`). It is uniform per address (`kunciIdentitas("pulih-pin-alamat", …)`), carries the wait the route gave, and is drawn through the same component, so it also gets the L-76 line. No flag; add it to the uniform list.

## Readers and dependents, by key

| Key | Reader (code) | Tests and journeys that assert it | If its words change |
|---|---|---|---|
| `lupa.pin.reset_sekolah` | `LupaPassword.tsx:47` (public persona) | `arb-masuk.test.ts:110-111, 138` (exact ID and EN; once per refusal) | red: `arb-masuk` |
| `lupa.pin.salah` | `jawaban.ts:194` (`PIN_TIDAK_COCOK`) | via the `KALIMAT` map (`kalimat()`); the sweeps over the copy table | no test pins the words; the sweeps only |
| `lupa.pin.terkunci` | `jawaban.ts:230` (`PIN_TERKUNCI`, with the wait) | `bob28.test.ts` (the ladder), `kalimatTunggu` format | the wait clause must still follow («…, lalu coba lagi.») |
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
2. **Is a lock that any stranger can cause on a typed ID acceptable?** (Finding 3: Sharon and Second Eye.) The alternatives are code or database design (per-address rather than per-ID counting, a longer wait, or a notice to the owner by email, which `alat.kabari(peristiwa, …)` in `pemulihan.ts:306` already sends for a notice); no word changes under any of them.
3. **L-78's remaining surface is not in these screens' words.** The other half of L-78 (a locked account's state detectable from outside Auth) is the migration's `banned_until` and the sign-in refusals, which `auth.pw_gagal` and `auth.card_failed` already answer uniformly; the open work is CI-2's, a database matter.
4. **Nothing on the screens is neither a refusal nor the reset line that I have not already covered;** if M1 wants to rewrite a label or a hint, bring it to me, and the table above says which tests to move with it.
