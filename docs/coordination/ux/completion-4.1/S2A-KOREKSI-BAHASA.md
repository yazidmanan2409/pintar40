# S2a correction: the Perpindahan section follows the signed-in person's language (Daisy, 14 Dec 2026)

**For:** Second Eye (S2a build), Bob and Sharon copied. **Status:** words and one correction to a finding of mine; no code from me. Read against `main` `407c5eed3e13`.

## The ruling (10–11 Dec), restated
A signed-in person's own screen follows the language **they** chose (the ID/EN switch). A school's language governs only what is written *for others* (a certificate, a letter to a family, a notice another person reads). The transfers section at `/konfigurasi/transfers` is a screen for the signed-in admin: it follows the account's language, not the school's. That is carry items 15 and 18 together.

## Correction to my own finding
I wrote on 11 Dec that the section «follows the school's language, not the account toggle». **That was wrong about the cause.** The page does not read any school language at all (`src/lib/locale.ts` says an institution default does not exist yet; the language is a cookie only). The cause is one missing argument:

| Where | What it does |
|---|---|
| `src/app/konfigurasi/page.tsx` line 165, inside `Konfigurasi()` | `const s = (event: HleEvent) => { const v = t(event, "staff"); … }`: **no `{ locale }`**, so `t` returns the default language (Indonesian) whatever the cookie says. |
| `src/app/konfigurasi/page.tsx` line 723 | `const sl = (event: HleEvent) => t(event, "staff", { locale });`: **passes the locale**. |
| line 87 | a second module-level `s` with the same omission (shadowed by line 165 inside the page). |

The transfers section (lines 1928 to 2108) draws about 35 strings through `s(...)` (`pindah.keluar.judul`, `pindah.keluar.arti`, `pindah.masuk.*`, `pindah.cari.*`, `config.label.destination_*`, `config.action.request_transfer`, `config.action.authorize`, `config.action.execute`, `config.action.reject`, `config.label.reason`, `config.label.enrollment`, `tombol.*`, `bentuk.opsional`, `config.empty`, `galat.transfer_search_short`) and a few through `sl(...)`. So the heading and the strings read through `sl` can come out in English while the body stays Indonesian, which is what Z-UX saw. **The same omission means every `s(...)` string on the whole `/konfigurasi` page stays Indonesian in an English session, not only transfers.** `/konfigurasi` «Yang menunggu» (carry item 15) is the same cause.

## What S2a does (words)
1. **No word changes.** Every key already has its EN. The fix makes the page ask for it: `s` takes the request's locale (read once, before any call to `s`, since `locale` is awaited at line 589 after `s` is defined at 165; define or bind `s` where `locale` is known, or read the locale lazily inside it).
2. **Item 15, the heading «Yang menunggu»** on `/konfigurasi` (`config.menunggu.judul`, drawn at page.tsx line 890 through `s`): its words today are ID «Yang menunggu», EN «Waiting»; with the locale fix the EN page shows «Waiting», and the pair still differs from the register word shipped for the other side (`menunggu.judul`: ID «Menunggu Anda», EN «Waiting for you»). **Change the existing key's words, no new key:** `config.menunggu.judul` ID **Menunggu Anda**, EN **Waiting for you** (a `config.` key: staff-only, so `INTERNAL_WORDS` does not apply). Check that the heading still names the section's contents at 320 (it is short).
3. **Dates and numbers** on this section already take `locale` (`tanggal(…, locale)`, `format.number(…, locale)`); the walk checks that nothing else on the page was formatted in ID in an EN session.
4. **The three words I could not see** until now come with the fix: `galat.transfer_tak_dapat_dijalankan` (EN «This transfer cannot be carried out right now. Ask the sending school's admin.») and the E5 transfer-source line. S2a's walk draws them in EN for the first time.

## Check for the build (S2a's own walk, ID and EN at 1280, 390 and 320)
- In EN, open `/konfigurasi/transfers`: heading, the sending form, the receiving form, every button and every empty line read in English; no Indonesian word is left.
- In ID, nothing changes byte for byte.
- One request, one language: no section mixes the two.

## Same omission elsewhere (to sweep, not claimed fixed)
`grep` on `main` finds two more `t(…, "staff")` calls with no locale: `src/app/evaluasi/page.tsx` line 8 and `src/app/studio/_lib.ts` line 20 (`export const s`, used across Studio). (`src/lib/jejak-audit.ts` takes `locale` as an argument and is fine.) I have not walked any of them in English. If Studio has the same effect, its EN is silently Indonesian today. S2a's sweep should decide each one: add the request's locale, or state why the string is meant to be fixed in one language (a record written for others).
