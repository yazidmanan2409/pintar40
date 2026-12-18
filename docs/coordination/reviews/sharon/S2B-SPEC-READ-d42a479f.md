# S2b specification: FINAL on the spec @ d42a479ff9a1b2b1df4eb2da39d9637bc070139f (supersedes my FINAL at 4fbdf595f)

Reviewer: Sharon. Read 2026-12-18 01:30Z from git only. One new commit on 4fbdf595f (9 insertions, 9 deletions, docs/post-4.1/S2B-SPEC.md only).

What changed since 4fbdf595f, read line by line:
- Row 1: no cap at all (the slice is deleted; the «dan N tujuan lain» line is not built). Better than the cap I allowed; nothing to add.
- Row 2: the withheld-row rule now names BOTH row kinds that print a learner count today (the competency row and the cohort row); the six callers are listed; the educator keeps her progress line only for her OWN class, switched by the reader's relation to the class (not the dari=pimpinan link, not the persona word alone), and the stricter form (phrase alone) applies where the page cannot tell. This is the right switch and the right default.
- Row 3: the repeated paragraphs are located (KartuKetiadaan, grouped at the call sites); the block sentence replaces only the leader's «belum_cukup» cards (the moved and class causes included, one sentence for all three); the other three variants (tidak_untuk_anda, diganti, menunggu) are different states and stay; the school's own Murid total keeps its own line.
- U01, U02 (both row kinds), U07 (three places that print kesiapan.catatan) and J01 (both class routes, a non-UUID id) are restated to match.

Findings: BLOCKER none. Build condition (not a spec change): open point (e), the class report entry `/edukator/ringkasan?kelas=<id>` and the reader check, is closed in the build's evidence by a red-first test that a leader arriving by the dari=pimpinan link, and a reader whose relation to the class cannot be told, gets the phrase alone with no participants count, and that the educator's own-class report still keeps her progress line. NOTE carried: plants for S2B-U08 (a retired key back; a «pindah» reason on a leader surface).

Verdict: spec FINAL on d42a479ff. Any later change to a row comes back to me; the build is read separately on its own frozen head, with CI and journeys on that exact sha.
