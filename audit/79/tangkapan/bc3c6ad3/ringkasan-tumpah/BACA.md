# 8K2's class report (/edukator/ringkasan) overflows sideways on main bc3c6ad3 too: PRE-EXISTING, not KC1

Same class (8K2: 6 learners, every one at 100%, Kenaikan 0; one chapter, one release, one test), world ard2-kisi + kc1-kisi loaded on main bc3c6ad3 (no KC1), ar-kc1.mjs step K1B at 390 and 320, ID.
Measured: document width 393 at a 390 viewport and 323 at 320 (3px over, the same as on f247bc16). Elements wider than their box (320): the report's main column (307 in 288), «Bagian A» 291 in 256, «Bagian B» strip 261 in 256 (a dot at 100% reaches the strip's edge), «Bagian C Kenaikan» 291 in 256.
So the overflow is in the base and depends on the class's figures (all at 100%, Kenaikan 0), not on KC1's change. For the AR-H entry H-ringkasan-390: class shape = all learners 100%, Kenaikan 0, 6 learners. 8S's report (a spread of results) does not overflow at 320 in the same build.
