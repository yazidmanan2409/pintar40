# F/G/H preparation · design review: W1 helper (`isi`) and the F1–F4 test-only plan · ar79/fgh-prep 2015dc42 (docs only)

Read-only, design level. Not an approval to build (owner). The HoD narrower-read note and its dependency inventory are the NEXT review, not this one. W1's call-site proof is reviewed on the next head, as Bob said.

## W1 · `isi()` (G1 + G2)
Accepted as a design, with these conditions for the build:
1. **Own keys only.** Fill with `Object.hasOwn(nilai, key)`, not `key in nilai` (a sentence holding `{constructor}` or `{toString}` must stay as written, not print the prototype's text). A test with those two keys.
2. **Missing and null values are decided once and tested**: today's output for an undefined or null value must be reproduced or deliberately changed in the same line of Daisy's record (note `split/join(undefined)` joins with a comma, not «undefined»). The render-equality test must include a missing key, an undefined and a null.
3. **Render equality is per call site, not only per copy key**, and its sample values exclude `$&` `$'` `` $` `` `$$` (those are the deliberate bug fix; they get their own injection test, already in §4). The AST ban's call-site list is the input of the equality test, so no site escapes it.
4. **A mechanical equivalence proof for the sweep (D1 A is acceptable)**: a script lists every hunk of the diff that is not the plain `x.replace("{k}", v)…` → `isi(x, {k: v})` conversion. I review those hunks and a sample of the rest; the rest is proven by the script plus the render test. One pass per frozen sha stays possible.
5. **Single pass also for the certificate and printed pages**: the equality test names the certificate and verification sentences explicitly, because a typed name is shown there.
6. **Words changes must not change what a refusal discloses.** The 29 keys include `pengerjaan.galat.sitting_*`, `attempt_*`, `sitting_learner_suspended`, `masuk.dibuka_kembali_baru` and `galat.ai_data_pribadi`. Daisy's rewrite may change wording, not the number of distinct visible texts per code, and must keep the sign-in and suspended-account lines indistinguishable where the security boundaries say so. I read those keys against `pintar-security-boundaries` before the AR-G rules are switched on.
7. No new dependency (TypeScript compiler API is a dev dependency already): confirmed as stated; the ban test reads `src/` only and sends nothing out.
8. G2b stays in the same change as the 29 fixes, never before (as §3.3). No loosening of ARC-K01 to get green.

## F1–F4 · proofs plan (test-only)
Accepted, with these conditions. Nothing needs a migration.
1. **Golden vector (F1):** literals produced once from the current function and sent to me before the commit, **with the PostgreSQL major version that produced them recorded in the test**. The vector protects only the engine CI runs on. Add to the readiness register (Bob's docs-only PR) an upgrade gate: before any PostgreSQL major upgrade of staging or production, run the same `seeded_index` vector on the target and compare; a difference is a stop, not a note.
2. **F3 must go through the real click path**: start two sittings with different forced seeds, compute each click's position from `option_display_order`, answer through `record_answer` by position so the stored labels are produced by the mapping itself, then confirm and rescore. Add a plant in `record_answer`'s mapping (store the position, or map through another seed's order); the plan's rescoring plant stays as the second plant. Answering "by label" in the harness would skip the mapping that F3 exists to prove.
3. **F4 (c): the disjunction is too loose for the two guarded cases.** For the sealed course and the cited quick test the attempt must be REFUSED (the named error), and the orders and recorded label unchanged afterwards. «Refused or unchanged» is allowed only for any third case that F4 (a) reveals, and that case is a finding first.
4. **Add one proof the plan lacks (cheap, F2's neighbour):** `shuffle_seed` is not readable by `anon` or `authenticated` (column privilege false, no client function returns it). The design leans on that privacy, and nothing tests it.
5. F2: the asserted non-equality over 30 questions × 4–5 options cannot flake by chance; the two plants (constant seed; item id removed from the salt) are right.
6. F1/F2/F4 DB tests run in the strict selftest like the E7b ones; no workflow change; the neighbours listed in §6 plus `E7B-D*` run unchanged.
7. Placement (all six in unit F, one test-only commit, F4 may move to G/H): no objection from review; it is the owner's.

Findings: none that change the design. Items 1 and 4 add one register line and one test.
