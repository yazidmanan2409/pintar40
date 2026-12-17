# D1 foundation spec: re-read @ 87c82a5ff (the changes only: 8f7d6661b..87c82a5ff, one file, 13 insertions, 9 deletions)

Given 07:42Z 17 Dec 2026. Review of 8f7d6661b: D1-SPEC-REVIEW-8f7d6661.md.
- **S1 adopted:** no app route, no gallery in the product; a script renders the real components to markup in a child process, links the built CSS, writes one static page, served by the audit package on its own port (works in production-started journeys). Replacement checks: no gallery file or route under src/app; the production build's route manifest lists no gallery path. Met.
- **S2** (browser plants once in a plants mode in the final pass, counted in the floor), **S3** (root-relative path only, plants for each), **S4** (the closed list, one plant each), **S5** (a workflow change is the owner's with my review; none planned), **S6** (the floor names the browser layer separately): all written in. Met.
- The static-page table rows and the four questions for Second Eye are consistent with that.
Verdict: **the spec is acceptable to hand to Second Eye.** Evidence at the freeze: my six conditions, plus the quoted browser pass at the final sha and the route-manifest check from the production build.

## Re-read 08:18Z 17 Dec: head 3c122faf7 (diff 1fbf2398f..3c122faf7: section 7a, 3 lines)
My three precisions are in: (a) the annotation scan is case-sensitive and keyed to the markers (component or class marker, upper-case CATATAN and BARU badge strings, «Dijawab …» notes, review-page mock names, reader-pair labels, any import from docs/design), in src and the built output, one plant each; (b) a journey change is itself named where a ruling removes asserted text; (c) the Check P render test per cause and the rule that the neutral sentence is drawn only for a reader who is an audience of the figure. **Acceptable to hand to Second Eye at 3c122faf7.** Evidence at the freeze unchanged (my six conditions; the quoted browser pass; the production route-manifest check).
