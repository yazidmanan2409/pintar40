# E6 (L-152 the last school administrator: the dynamic plant): my content checklist · Sharon, 2026-12-10 22:30Z

Test-only: the refusal (`ROLE_LAST_SCHOOL_ADMIN`, migration 20270113170000, `peran_terakhir_kode`) is built and walked (B0-C01 holds the race with two real connections); what is missing is the proof that the LOCK is what holds it.

## What the tests must prove
1. **The plant:** a dynamic plant on B0-C01 removes `for update` from `peran_terakhir_kode` (a `pg_get_functiondef` replace with a guard that raises if the text is not found, as E4A-D03 does); with it, the race goes RED (both revocations pass, a school is left with no administrator); unplanted, GREEN.
2. **Deterministic by construction, not by timing:** the harness holds the first transaction open until the second connection's count has returned, or proves the second is blocked in `pg_locks`; no sleeps. Without the lock the second counts before the first commits and both pass: that is the red. Run the plant five times red and the control five times green before registering; record the runs.
3. **The ending paths are a table, not one race each.** For every path that ends or neutralises an INSTITUTION_ADMIN: `revoke_role`, expiry, person suspension, anonymisation, account close, and any other the builder finds (grep every writer of the role assignment's status and the person's status): state whether it goes through the trigger (then the one lock plant covers it), has its OWN guard (then that guard gets its OWN removal plant), or is UNGUARDED. An unguarded path is a FINDING sent to me, not a silent gap and not fixed inside this unit. In particular «usable admin» also depends on suspension and account state: a test (or an explicit finding) that none of them can leave a school with no usable administrator.
4. **The platform's row and the school's row** (`peran_terakhir_kode` counts both): a test for the school whose only other administrator is the platform's; the exemption for an active platform administrator stays as written.

## What must stay unchanged
The migration 20270113170000 and every product file (no `src/`, no SQL migration, no new migration number, so no count pin and no S8); the existing B0 tests byte for byte (a plant is added; nothing is loosened or restated); the function's grants and body (a plant replaces text in a transaction that is rolled back or in a throwaway schema; it never changes the live function); `.github/workflows` untouched unless the plant must be a `ci.yml` red-case (then it is a workflow change, the owner's to authorise first; prefer the plant inside the selftest, as in E4A-D03).

## Evidence
The five red and five green runs; ci concluded success on the exact sha (API conclusion with the time), the plant's red line read from CI's own log; the paths table in the PR body or a record; the manifest entry says what it proves (`proves`); no walk, no Daisy (no screen, no word). A head or base move lapses FINAL.

**Stops:** a plant that depends on a sleep; a lock proven only by reading the function text; an unguarded path left unnamed; any product change folded in.
