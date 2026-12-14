# M1 addendum (draft): the sign-in and recovery screens (Daisy, 15 Dec 2026)

**Status:** a flag list, not wording. Read against `main` `5576e3e6`. M1's words are bound by **L-76** and **L-78**, and Sharon reviews before any change, so I propose **no new wording for any refusal or for the reset line**. What follows names what is there, what each ledger row requires, and which keys M1 must not touch without her.

## What the ledger rows require
- **L-76:** one line, for everyone, revealing nothing about the account: «Bila PIN Anda baru diatur ulang oleh sekolah, pulihkan lewat email atau tanyakan kepada admin sekolah.» It must show on **every** PIN-recovery refusal, never conditioned on a reset, with response and timing unchanged (Sharon: CONFIRMED, it reveals nothing, on those terms).
- **L-78:** a locked account's state must not be detectable from outside Auth. A refusal that differs by account state is the leak. (Sharon: HIGH, a production blocker; fix is CI-2.)

## Keys that are refusals or the reset line (flagged; Sharon rules, not me)

| Key | Says today (ID) | Why it is flagged |
|---|---|---|
| `lupa.pin.reset_sekolah` | Bila PIN Anda baru diatur ulang oleh sekolah, pulihkan lewat email atau tanyakan kepada admin sekolah. | **This is the L-76 line, already in the table.** Its words are as ruled. M1 must make sure it is drawn on every PIN-recovery refusal (a code question, not a words one). |
| `lupa.pin.salah` | PINTAR ID atau PIN tidak cocok. Periksa keduanya, lalu coba lagi. | The generic refusal. Its text is fine for L-78; it must be the **only** line for an unknown ID, a wrong PIN and (per L-78) a locked account. |
| `lupa.pin.terkunci` | Pemulihan dengan PIN untuk PINTAR ID ini ditutup sementara setelah beberapa PIN tidak cocok. Anda tetap bisa memulihkan akun lewat email. | **Differs from `lupa.pin.salah`**: it tells the reader the ID is temporarily closed after wrong PINs, so it discloses a state of that ID. If a person who does not hold the PIN can reach this line for someone else's ID, that is the L-78 shape. Whether it is reachable that way is a code and database question for Sharon and Second Eye. |
| `lupa.pin.ditangguhkan` | Pemulihan dengan PIN untuk PINTAR ID ini dihentikan setelah terlalu banyak PIN tidak cocok. Pulihkan akun lewat email, lalu buat PIN baru di Akun saya… | Same shape, a stronger state («dihentikan»). Same question. |
| `lupa.pin.id_salah` | Periksa PINTAR ID: 8 huruf dan angka, seperti A14C D7ST. | A format message about the typed text, not about an account; fine as long as it fires on the shape alone (never on «this ID does not exist»). |
| `masuk.f6`, `masuk.f6_murid` | Bila akun Anda ditutup atau ditangguhkan, Anda dapat meminta dibuka kembali. / … tanyakan kepada admin sekolah Anda. | General information shown to everyone on the sign-in page; reveals nothing by itself. Flagged only so M1 keeps it unconditional (never shown because *this* account is closed). |
| `auth.card_failed`, `auth.pw_gagal` | Belum cocok. Coba periksa nomor kartu dan PIN… / Email, username, atau password belum cocok. Periksa lagi… | The sign-in refusals. As worded they are uniform and give no state. They must remain the one line for every failure of that form. |
| `buka_kembali.galat.tunggu`, `buka_kembali.galat.umum` | Tunggu sebentar, lalu coba lagi. / Permintaan belum terkirim. Coba lagi. | The reopening form's refusals; uniform, no state. Keep. |

## What I would change in M1's words, if Sharon allows (nothing that touches the above)
Nothing is proposed. The register stays «Anda» on all of these pages (the decision, rule 3: sign-in and recovery are pages an SD learner shares with an adult). EN parity and the `INTERNAL_WORDS` guard are checked as for every unit, and `masuk.dibuka_kembali_baru` already reads «Students» in EN since W1.

## Handed to M1's step 0
1. Which refusal lines a request can reach, by account state (the two flagged rows are the ones I cannot judge from the table).
2. Whether the L-76 line is drawn on every PIN-recovery refusal today.
3. Anything on the sign-in or recovery screens that is neither a refusal nor the reset line (labels, hints): bring it to me and I word it; I have found none on `main`.
