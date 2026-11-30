# AR-C: reviews during the build (branch ar79/ar-c, stacked on 24242f6b)

## Row 0: the pre-commit hook runs eslint (`.githooks/pre-commit`). Design APPROVED with conditions (2026-11-30 ~22:20Z)
**Second Eye's design:**
- after the existing sensitive-scan, run `npx --no-install eslint` on the staged `*.ts`, `*.tsx`, `*.js`, `*.mjs` and `*.cjs` files;
- read them from the index (`git diff --cached --name-only --diff-filter=ACMR -z`, then `xargs -0`);
- any error refuses the commit, and warnings don't block;
- if no code file is staged, eslint isn't called;
- the new check is SEC-G03, red on 24242f6b.

**My conditions:**
1. **sensitive-scan stays first,** and its refusal still stops the commit. SEC-G03 plants **both** a staged explicit `any` (refused by eslint) **and** a key-shaped value (still refused by sensitive-scan).
2. **Fail closed:** if eslint can't run, the hook refuses with a named line. It never passes silently. This case is tested too.
3. It reads only staged files, from the index, safe with odd file names, and excludes deletions.
4. It is a new id, SEC-G03. SEC-G02 is unchanged.
5. **No change to `scripts/guard/**`,** the workflows or `CLAUDE.md`.
   - `--no-verify` can still skip the hook, so **ci stays the authority**, and the hook is an early warning.
6. **The local evidence includes lint, tsc and the static set,** the standing lesson from AR-B.

**Row 1:** C-1's helper and migration 319 come to me as a design first, per pre-review C. Its sha, and whether it writes data, follow as soon as the migration exists, so that step 0 and BEFORE are drafted the same hour.

## Row 1: C-1, the design of `sesi_berlaku`, `my_cycle_state` and migration 319. APPROVED, with rulings on questions 1 and 2 (2026-11-30 ~22:40Z)
- **Q1 (an internal helper with a person parameter): ACCEPTED, under two conditions.**
  - **(a) Make it `security invoker`, not definer.**
    - Its only callers (`hasil_belajar_sesi_orang`, `my_cycle_state`) are themselves SECURITY DEFINER, so it runs with their rights anyway.
    - If it were ever granted to a client by mistake, as an invoker function it would run under the caller's RLS, not as the owner. That makes a stray grant harmless.
    - It stays revoked from public, anon, authenticated and service_role.
    - *If an invoker helper can't read the rows under a definer caller, say so with the evidence, and definer stays, with (b) holding.*
  - **(b) The callers are pinned.** The terminal verification, or a db test, asserts that **the set of functions whose body calls `sesi_berlaku` is exactly** `{hasil_belajar_sesi_orang, my_cycle_state}`.
    - A new caller then fails red and comes to review, because each caller must authorise the person it passes.
    - Today, `my_cycle_state` passes `current_person_id()`, and `hasil_belajar_sesi_orang` passes a person its staff check has already authorised.
    - A plant (a third function calling it) must be caught.
  - A person-less helper would break condition 1 (one rule, shared), so the parameter stays.
- **Q2: BOTH `pre_in_force` and `post_in_force`.** C-5's map provenance needs the Pemetaan Awal's.
- **«In force» means which sitting, not whether it is countable.** The certificate consumers (L-66) still read eligibility only through the official reads, including L-134's override and the effective class. `sesi_berlaku` never replaces those. The consumer tests for sertifikat and asalSertifikat must show it with an overridden sitting.
- **Everything else is APPROVED as designed:**
  - the ordering is Z V2's (`finalized_at desc nulls last, created_at desc`), and the helper returns the id only;
  - `hasil_belajar_sesi_orang` calls the helper, with its shape, grants and registry row unchanged, and V2's assertion moved;
  - `my_cycle_state`:
    - its six columns are unchanged and two are appended;
    - CYCLE_NOT_ASSIGNED is unchanged, with no person parameter;
    - drop and create, `revoke … public, anon`, `grant … authenticated`, and the registry row upserted;
    - the terminal checks are as listed;
  - disclosure:
    - values only through `session_outcome`, `reading_map` and review, under `session_is_mine`;
    - a static check, with a plant, that no consumer passes the open retake's id;
    - Daisy's label;
  - red first per consumer (11), with the pinned case: attempt 1 FINALIZED, then the retake approved and attempt 2 IN_PROGRESS;
  - nothing else touched.
- **For staging:** send 319's sha, and whether it writes data, as soon as it exists.
  - From this design it **writes no data.** It creates a function, replaces one, and drops and creates one.
  - So step 0 is catalogue-only: `my_cycle_state`'s grants and the absence of `sesi_berlaku` BEFORE; the new grants and the helper's lack of any client execute AFTER.
- **Local evidence:** lint, tsc and the static set, with the row.
