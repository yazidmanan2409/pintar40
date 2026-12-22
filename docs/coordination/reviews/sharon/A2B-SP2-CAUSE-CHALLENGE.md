# A2B-SP2: the Chief Architect's likely cause, challenged

22 Dec 2026, reading only at d08ea53a2. ~~**Status of the failure: unresolved** until the deliberate red and green are shown.~~ **01:04Z: shown by the builder (mechanism proven locally); the CI instances are consistent with it, not captured. `S3B-DELTA-READ-2ef249a7.md`.** **Classified UNRESOLVED by the owner (22 Dec):** «Unless new evidence establishes its cause and demonstrates its resolution». The local reproduction and the fixture change are evidence, not closure: CI never recorded its own reason. If it fails again, the printed reason goes to the Chief Architect and the reviewer before any rerun.

**The theory:** `adhocSql` (`selftest/a2b-mulai.test.ts`) copies the Siklus school's first OPEN PRE_TEST by id, with no membership condition; an S3b fixture leaves one in a class the learner is not in.

**It holds against what I checked.** Only the standalone leg copies this way (the cycle leg copies the learner's own). All three standalone presses fail alike, and `NO_ACTIVE_MEMBERSHIP` is answered before maintenance. The test posts its own form data without reading the page, so a wrong assignment shows as 500, not as a missing button. Assignment ids are random, so it passes or fails from run to run.

**One hole in my own account, and it matters for the fix.** `selftest/s3b-dunia.ts` makes its participant classes as «Kelas Guru S3b …». The `bersihkan()` that S3B-U12 calls removes only «Kelas A1 …» and «Kelas PD A1 …». So that fixture stays **even when S3B-U12 passes**, locally too. ~~The crash that skips cleanup is what leaves it.~~ Removing the debug write does not remove the leftover.

**So:**
- The fix belongs in `adhocSql`: copy the learner's own assignment (`dunia().asli`), as the cycle leg does. It also covers the two database tests that use it. Cleaning the S3b fixture as well is optional, LATER.
- The proof that counts for the fix: with the leftover sorted **first**, red before (reason `NO_ACTIVE_MEMBERSHIP`), green after. «Sorted last is green» shows the mechanism only.
- A reproduction shows the mechanism is enough; the CI failures' reason was never captured. Keep the reason print so a later failure names itself.
- The 500 itself is the product's known breach (a refused «Mulai»), which its own unit fixes. A test fix closes no part of that.
