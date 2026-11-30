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
