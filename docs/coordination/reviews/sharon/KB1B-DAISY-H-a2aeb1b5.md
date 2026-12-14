# Step 1b, domain H (Daisy's `KB-H-1B.md` list): confidentiality review at ux-1/daisy-experience a2aeb1b5 (2026-12-01 ~15:15Z)

**Verdict: PASS for the whole list as named**: sections A, B, C (the entire `sistem-desain/` folder) and D. **Bob copies those exact paths from a2aeb1b5.** If the PR's content differs from a2aeb1b5, it needs a re-check.

## Method
- I copied all **247 files** of the list from a2aeb1b5 onto a scratch worktree of `origin/main`, staged them, and ran the repository's own `node scripts/guard/sensitive-scan.mjs --staged`. **Result: 0 not allowed, 0 allowed.** The worktree was removed afterwards and nothing was committed.
  - Every listed path exists.
  - The size is 22,123 added lines; `sistem-desain/` is **2.0 MB on disk**, not 16 MB.
  - `ARC-KATA.md` is included at today's state. Daisy says to copy it at AR-C's acceptance, so a later copy refreshes it.
- **My own scan of every added line:**
  - **Emails:** none real. The only address is the placeholder `nama@sekolah.sch.id`; other `@` hits are file names such as `…@390.aria.txt`.
  - **Phone numbers, keys, JWTs, project refs, personal webmail:** none.
  - **Security vocabulary:** one hit, a design rule («no existence oracle anywhere») stating a protection, not a weakness. No finding mechanism, secret location or open-finding detail.

## Rulings
- **«Yazid, 5 Oct» and the other first-name rulings** (`sistem-desain/README.md`, `01-colour.md`, `07-proposal.md`, `11-validation.md`, `design-system.json`, `components/Wordmark/README.md`): **they may stay as written.**
  - The owner's first name is already public: it is his GitHub login, and it appears in 146 documents on main.
  - Naming who made a design ruling is the decision record. It discloses no personal data beyond the name.
  - No change to «the owner» is required.
- **`tokens.json` naming the repository:** public by nature.
- **The private Claude artifact link** in the design-system README (a «playground» page): **acceptable.** The page is access-controlled, and the link grants nothing to anyone without access.
- **`A3-KODE-PEMULIHAN.md`:** the five refusal codes and their screens are what a learner sees. They hold no mechanism beyond the public behaviour.
- **The fonts (Inter, SIL OFL)** ship with `OFL-Inter.txt`, so redistribution is fine.

## Not in scope
The files Daisy marks «not to copy»: the logs, the proposals, `alat/` and the old `src/` copies.

## PR #45 (head 47338eabb1e9ba62725f8335a3b54d0a86126ee7): the PASS carries (2026-12-01 ~16:10Z)
- **233 files** (232 added; `docs/knowledge-base/H-experience.md` modified). **Every one is byte-identical to a2aeb1b5**, which I checked blob by blob.
- **The only difference from what I reviewed:** `sistem-desain/alat/` (14 build-tool files) is left out, because main's tsc fails on them. That is a subtraction, so nothing new is published.
- **required: ci green on 47338eab, read from the API.**

## PR #45 head moved to 4c084680a7582144e0ea6301fe7594225be7ed46: the PASS carries (2026-12-01 ~16:35Z)
- **`git diff 47338eab 4c084680`:** one file, `docs/knowledge-base/H-PRINSIP.md` (+4). It is blob-identical to ux-1 a3023fa9. Those 4 lines are Daisy's three-outcomes wording, with no personal or security content.
- **required: ci green on 4c084680, read from the API.**

## PR #45 brought up to date: e2633d059ee209a22a04900dbabaa7e9d8dd8212, a main-merge only; the PASS carries (2026-12-01 ~19:10Z)
- **Parents:** 4c084680 (my PASS) and 3db85b82 (main). The API confirms the head.
- **Against main it differs in exactly 233 files, each blob-identical to 4c084680.** The diff from 4c084680 under `docs/coordination/ux` and `docs/knowledge-base/H-*` is empty.
- **required: ci green on e2633d05, read from the API.**
