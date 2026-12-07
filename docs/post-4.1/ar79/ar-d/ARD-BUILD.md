# AR-D · build notes (7 Dec)

## L1F4-K05: why it was red, and what was done (the owner, 02:36Z: «we should not return to normalising permanent red tests»)

**Symptom.** `L1F4-K05` failed with `a new certificate for an anonymised holder: P0001:not eligible: unknown session`, in AR-C's tree and in AR-D's alike, so it is not AR-D's. CI is green on it (main 2fb7a377, `selftest contract (strict, local stack)`: `L1F4-K05 PASS`).

**Cause: fixture dependence, not a defect of the code under test.** The case needs two finished, official, uncertified Uji Penguasaan of a class. The first it finds (the seed's one), the second it only *looked for*: `select … where mode = 'POST_TEST' and status = 'FINALIZED' … and exists (official_sessions) … and s.id <> v_sesi`. When the query found no row, `v_sesi` was null, `format('%L', null)` gave `certificate_prepare(NULL)`, and the answer was `unknown session` (not the refusal the case asserts).

**Measured, not guessed (local, 7 Dec):**

| state | `L1F4-K05` alone | full run |
|---|---|---|
| fresh `supabase db reset --local` (one finished official sitting, the seed's) | **red** (second sitting absent) | **green**: the earlier suites of the same run (the fable13 and fable38 worlds) have left a second one by the time l1f4 runs |
| the same database after that full run | **red** (the later suites cleared those rows: 3 finished uncertified, none official) | not repeated |

So the case was green only in full order on a fresh database (which is CI's condition), and red alone or on any database an earlier run had used. That is a hidden order dependence, and a red nobody should have had to explain away.

**Fix (`selftest/db/l1f4.sql`).** The second sitting is made in the case, with the helpers K08 already uses (`f13_kunci_dunia(2, 1)`, `f13_kunci_duduk`), and the case raises if what it made is not official (it would be refused for another reason). It no longer depends on what an earlier suite left. Result, measured 7 Dec: `L1F4-K05` **green alone on a database an earlier run had used** (it was red there), **green in a full run on a fresh reset** (02:53Z), and **green in a full run on a used database** (03:13Z). The case no longer depends on what an earlier suite left, so CI's fresh database is no longer a condition of it.
