# S3b delta read · ar79/s3b-belajar @ f144415c5 (from 007a835b3)

21 Dec 2026, git only, nothing run. Main a10b84ae9, 0 behind; no guarded path. CI run 50922847395 in progress at 23:16Z; no journeys run on this branch yet. **Not a PASS and not a FINAL.**

## What changed
One file: each `SimpanIsian` mount on `konfigurasi/sertifikat` takes a `key` of its form id and `sp.hasil`. Scope as ruled: the two certificate mounts only.

## Read
- **Success:** the key changes, the mount runs again and removes the entry. Condition 3's found case is answered, by reading.
- **A second identical refusal:** the key holds the result only, so it does not change (my amendment, a fresh key per render, crossed with this push). Which form this touches: the **revoke** form is a server action, redrawn without a page load. The replacement form posts to an address and loads a new page, so it is not touched. ~~Add the second-refusal restore check on the replacement form.~~ (My aim was wrong in `S3B-DELTA-READ-007a835b.md`.)
- **The test cannot settle it:** for the refused revoke B5-W1b asserts only that no entry is left. That also passes if nothing was written. It never reads that a refused revoke brings the typed reason back.
- The builder reports B5-W1b green, and red with the result out of the key. A local run; I quote no conclusion for it. By reading alone I cannot say why the second press of that step succeeds with the confirmation still open, so I do not rest the point on my reading either way.

## Before FINAL
1. In B5-W1b, on the **revoke** form: a refused revoke brings the typed reason back, and a second refusal brings the second one back (different number of spaces). If it fails, use the fresh key per server render.
2. A journeys run on the frozen head with B5-W1b passing. The red-first run is still owed by conclusion (007a835b3 can still be dispatched; one run at a time on the branch).

Condition 3 stays **open** until 2; the repeated refusal is open until 1.
