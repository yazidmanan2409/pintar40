# S2b specification (claude/s2b-spec, docs/post-4.1/S2B-SPEC.md): FINAL on the spec @ 4fbdf595f8e68459f3b8b697cb35ed77e1a554a3

Reviewer: Sharon. Read 2026-12-18 01:26Z from git only. Docs only; no code read: the spec's «TO VERIFY (builder)» points are the builder's.

First read at fc67e515660084515c3d2d62a11c169c8e230d9d: two spec BLOCKERs (the privacy rule R-priv-1 had no byte-identity tests; the school summary's «pindah» and «kelas» keys were not dealt with) and four NOTEs (block sentence only when a row is withheld; one response for the wrong-id cases including a malformed id; row 8 belongs to S3b; the participants figure absent from sorting, bars and exports). All six are applied in 4fbdf595f (one commit, 10 insertions, 10 deletions, one file):
- S2B-U05 is the byte-identity test, with a plant for each half.
- Row 3 names the school-summary keys: .pindah.* and .kelas.* replaced by the block sentence, .murid.* retired, the «semua» variants count-free or retired, .uji.* stay; S2B-U08 holds the retired keys gone and no «pindah» or «kelas» in a reason on a leader surface.
- S2B-U04: the sentence only when at least one row is withheld. S2B-J01: same status code, page and line, non-UUID id included.
- Row 8 moved to S3b with the certifying-result rule carried.

Findings on this head: BLOCKER none. NOTE: the plant for S2B-U08 is only «a missing EN key»; the builder should add a plant for a retired key back in the dictionary and for a «pindah» reason on a leader surface (so the new assertions can be seen to fail). NOTE: row 5 and row 6 are layout, not disclosure; no Never line applies.

Verdict: spec FINAL on 4fbdf595f. The build itself is read separately, on its own frozen head, with CI and journeys on that sha; the builder's amendments against the code (the «TO VERIFY» points) come back to me if they change a row.
