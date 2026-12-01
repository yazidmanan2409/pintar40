# PR 38 · the `kunci-anthropic` scanner rule (V-2), head 64a7eb17: PASS on content (2026-11-30 ~15:15Z)
- **What I read, via the REST API:**
  - two files against main c9a7203b: `scripts/guard/rules.mjs` (+2) and `selftest/secguard.test.ts` (+4/−1);
  - no workflow, `CLAUDE.md` or `.claude` change.
- **The rule:** `/\b(?<v>sk-ant-[a-z]+\d{2}-[A-Za-z0-9_-]{20,})/g`, of class `kredensial`.
  - **I probed it locally** with values built from pieces:
    - `sk-ant-api03-…` (30 characters) is caught;
    - `sk-ant-admin01-…` is caught;
    - `sk-ant-oat01-…` is caught too, so OAuth-style tokens are covered by the same shape;
    - `${PINTAR_ANTHROPIC_KEY}` is not caught;
    - a stub shorter than 20 characters after the prefix is not caught.
  - The rule has no trailing `\b`. That is correct, because the key body may end in `-` or `_`.
- **The test:** SEC-G01 gains two red cases (an api03 key in a curl header and an admin01 key in a note) and one green case (the variable reference).
  - The planted values are built from pieces, so the tree itself holds no key shape.
  - Red first: 407c04e1, per Bob.
- **Does it weaken a safeguard?** No. It only adds a refusal.
- **CI:** at 14:15:44Z, 3 of 4 check runs had completed, none failing, and 1 was still running.
  - required: ci green on 64a7eb17, read from the API, before the owner merges.
- **Verdict: PASS on content.** The owner merges, because it is security tooling. It satisfies V-2 and checklist item 1 once it is on main with main's ci green.

## CI on 64a7eb17: green, read from the API at 15:06:41Z
- 19 of 19 check runs succeeded. My condition is met: **PASS.** The owner merges.
