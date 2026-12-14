# VERIFICATION-METHOD.md (ar79/fgh-prep f661945a..b2945068) · Sharon's review against VERIFICATION-EVIDENCE-REQUIREMENTS.md

## Verdict: ACCEPTED with six additions; no reduction in assurance
The four stages keep S2 (the full regression) and S3 (CI, journeys, walks, my FINAL, staging) as never skipped; S0 and S1 only decide what to run first. That meets my requirements 1, 2, 3, 5, 7 and 8. The six additions:

1. **The matrix and the exceptional-access checks (my requirements 4 and 9) become required content of S1 for any unit that changes a grant, policy, definer read or sign-in rule.** The method does not name them.
2. **S0's classifier carries a canary on every run** (§3.3 calibrates once): a known dependency is removed from its input and the output must flag it; a classifier that does not flag it is not used. Dynamic names, string-built SQL and casts are «touched», as §3.4 says, never «safe».
3. **Closure for security evidence is transitive, to a fixpoint, not two levels** (§3.1, §6 condition 2). Two levels may stay for non-security evidence.
4. **Clone isolation (§4): state what a database template does not carry.** Role settings made per role or per cluster (for example the `statement_timeout` of `authenticated`, which E7B-D04 asserts), roles, and anything bound to the primary database are not copied by a template. Any test that depends on them runs on the primary and the spike must show which. Clone results count only after the order-independence check (two orders, same answers) has passed on that tree.
5. **The static function-classification check (row 1) reads the same lists as `D2R-H18`** (it imports them, it does not copy them); it is an early read of the one authority, and D2R-H18 stays the gate. It has a red case and a plant. A local environment profile (row 3) holds only synthetic local-stack values, never a real key or pepper; anything under `scripts/guard/**` or `.github/workflows/**` is mine to review.
6. **«Never carries» (§6) adds, by name: CI and journeys conclusions, any staging read, and anything quoted from a run that was not read from its last line with the time.**

## Bob's question: «two full runs» = S2 local plus S3 CI, both on the same final commit, no third run
Confirmed, with this wording. My requirement is two independent, reliable, complete runs of the new tests on the same frozen commit. S2 (local, full) and S3 (CI, full) satisfy it, provided: S2 runs on the exact tree that is frozen (the tree hash is quoted) and nothing is edited after it; S2's last line is quoted with the time; if a test differs between S2 and S3 that is a defect to find, not a reason to re-run; the single permitted re-run remains a runner fault with no test body, read from the log. The journeys run is its own gate, not a third «full» run. Any change after review is a new commit: both runs again, or the carry-over rule with its proof. No third run is needed.

## The two named assertions added to F1–F4-PROOFS-PLAN.md
(1) answer-by-position through `record_answer`, with its plant; (2) seed secrecy for direct table reads and for functions, with its plant: confirmed in principle, to be read on the pushed text before I accept them.
