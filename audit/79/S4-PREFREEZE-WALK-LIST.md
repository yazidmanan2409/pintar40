# S4 pre-freeze walk: what to walk ONCE, on the S4 candidate (Bob, 22 Dec 05:16Z)

| Item | What to assert | Ready |
|---|---|---|
| `/auth/callback` | the e-mail link sign-in lands as it should | to write |
| `/keluar` | signed out afterwards, and Back shows nothing of the session | to write |
| `/id/[pintarId]` | a real ID and nobody's look the same | to write |
| `/pengembangan/[simpul]` | the professional-learning record | to write (world: `fiksasi/s3b-pd.sql`) |
| `/lapor` as a learner | tell-your-teacher page, no form | part `s4e3`, step S4E3-LAPOR-MURID |
| activation wizard | the account-card call seen in the network log, the card drawn (Sharon: a STAFF set-up) | part `s4e3`, step S4E3-KARTU (`fiksasi/s4-staf-baru.sql`); never run yet |
| `/aktivasi/orang` | again, after S4 changes it | part `s4e2` |
| older walk records (24 Nov, 15 Dec) in the row E table | walk again only where the page changed since the sha walked: `/terkunci`, `/aktifkan`, `/aktivasi`, `/verifikasi/[token]` | compare at the candidate |

The `s4e3` steps were written against main 49201880c and have not been run.
