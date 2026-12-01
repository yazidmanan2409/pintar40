# The sensitive-scan personal-email rule: specification (KB-E item (ii); Sharon, 2026-12-01 ~15:20Z)

**Owner approval:** KB-E (ii), 1 Dec. Sharon specifies, and independently reviews whoever builds it. **The address itself is never written here or in the change.**

## What I found when reading the code
- **The rule exists and works.** `scripts/guard/rules.mjs` `surel-pribadi` matches any address whose domain is not synthetic, an example school or an allowed role address. It matches the owner's address.
- **The address passes because the allow-list lets it.** The entry is `nilai_sidik` `c36e91689fa2` («the owner's own personal address (+guru alias) … removal awaits the owner»), and a fingerprint entry is honoured in **every file**. So the same value could appear in any new record (as it did in `docs/recovery/JOURNEY-LOG.md`) and the hook would let it through.
- **A false positive:** GitHub's own committer address (local part `noreply`, domain `github.com`) is refused, because only `users.noreply.github.com` is on the allowed-domain line. My own record hit this today.
- **Out of the scanner's reach, by design:** commit author and committer metadata.

## Required changes
1. **Scope a fingerprint allowance to paths.** A `nilai_sidik` entry may carry a `jalur` list. When present, the value is allowed **only** in those exact paths.
   - Give entry `c36e91689fa2` exactly `.github/staging-human-request.txt` and `.github/workflows/staging-human-setup.yml`, the two functional files.
   - Anywhere else the same value is refused.
   - When the owner replaces the address with a role address, the entry is deleted.
2. **Allow GitHub's own no-reply addresses**: the local part `noreply` at `github.com`, and any address at `users.noreply.github.com`. Both are public by construction. **Nothing broader**: no other `github.com` local part, and no new domain wildcard.
3. **Keep everything else as it is.** Synthetic domains, example schools and role addresses at `pintarselalu.com`, and the rule that the scanner **never prints a matched value**.

## Optional, the owner's (it is a workflow change)
4. **A CI check that the commits in a PR carry no personal author or committer email.** It reads the commit metadata from the API and applies the same domain rules. It would have caught nothing today, because team sessions already commit as no-reply and the owner's privacy setting now covers his web merges. This is defence in depth only.

## Red first (the tests the builder adds)
- **R1:** the allowed value in a file **outside** its `jalur` (a fixture copy of a Markdown record) is refused. It is red on today's code.
- **R2:** the same value in each of the two functional files is still allowed.
- **R3:** `noreply` at `github.com` and a `users.noreply.github.com` address are allowed; any other local part at `github.com` is still refused.
- **R4:** a plain personal webmail address in a new Markdown file is refused, as today.
- **R5:** `--history` still counts the registered value, so no exposure is hidden from the audit mode.
- **Each fixture builds the address at runtime** from parts or a placeholder, so no test file holds the real value.

## Review
I review the change at its exact sha:
- the diff of `rules.mjs`, `sensitive-scan.mjs` and `allowlist.json`;
- R1–R5 red, then green;
- `--tree` still at 0 not allowed;
- lint and tsc in the local evidence.

It touches `scripts/guard`, the CI guard, so the merge is under the usual ACTIVE-GOVERNANCE §2 conditions.

## PR #48: the build, reviewed at 5ec13de8d3ac6a16c04af02a4de67b7ab7168592 (red 790b2b58): PASS (2026-12-01 ~19:25Z)
- **The fix:** 3 lines of logic across 3 files.
  - `diizinkan` honours an entry's `jalur` by exact path.
  - `rules.mjs` allows `noreply` at `github.com` and **no other local part there**.
  - `allowlist.json` scopes entry `c36e91689fa2` to the two functional files.
  - Nothing broader. **This is exactly the owner-approved scope.**
- **SEC-G04 covers R1–R5 plus the real entry's scope.** Every address is built from parts at run time, so no real address is in the test.
- **My own run, in a scratch worktree at 5ec13de8 (removed afterwards):**
  - SEC-G01, SEC-G02 and SEC-G04 PASS;
  - with `scripts/guard` reverted to 790b2b58, **SEC-G04 FAILS on R1, R3, R5 and the scope.** R2 and R4 pass, as Bob reported;
  - `--tree`: 0 not allowed, 29 allowed;
  - eslint on the three touched files exits 0.
- **R5 in `--history`:** older blobs holding the value outside its paths now show as findings. **Confirmed, that is the intent:** no exposure is hidden, and `--history` never fails a build.
- **required: ci green on 5ec13de8, read from the API.** This changes the CI guard (`scripts/guard`), so the merge is under ACTIVE-GOVERNANCE §2.
- **Publishing this spec:** once #48 merges, the gap is closed, and this record (with its pre-fix description) may then go to main.
- **PR #48 updated to f200f93482c4bf667f8545c52160a12bcf7cb07e (~19:50Z): the PASS carries.** It is a main-merge only (parents 5ec13de8 and fe52bee1). `git diff 5ec13de8 f200f934` over the five files is empty, and against main the PR still differs in exactly those five. **required: ci green on f200f934, read from the API.**
- **PR #48 at da03439312af52cc075c37a1ed2ea7e345219ea0 (~20:40Z): PASS, re-reviewed because the assertion changed.**
  - **Why it changed:** ci's full selftest was red on f200f934 (CI-W02: code that CI runs may not name a staging request file). The fix touches `selftest/secguard.test.ts` only; `scripts/guard` and `allowlist.json` are unchanged.
  - **The test now takes its paths from the real entry, and still pins them as strongly:** exactly two distinct exact `.github/` paths with no pattern characters, the human-staging workflow, and the request derived from its name. An empty, widened or patterned scope fails, and R1–R5 run over those paths.
  - **My own run** (scratch worktree, removed):
    - CI-W02, SEC-G01, SEC-G02 and SEC-G04 PASS;
    - with `scripts/guard` reverted to main 3db85b82, SEC-G04 FAILS on R1, R3, R5 and the scope;
    - eslint is clean.
  - **required: ci green on da034393, read from the API.**
  - *Lesson (Bob's, and in my evidence rule too):* a targeted run is not the gate. Run the stage that owns the file, here the static stage with CI-W02.
