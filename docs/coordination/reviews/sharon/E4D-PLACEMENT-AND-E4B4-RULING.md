# E4d placement, and E4b4's lock test: ruling (05:50Z)

Order from the owner (via Bob): after E4a, E4b1, E4b4, E4d, E5, E6, E7, under my existing pre-build rulings.

## 1. Z-UX's 22:52Z probe: (a), (b), (c)
All three are the same root cause as E4d (a receiving school's staff reaching content that only the owner's school can read), so they join E4d as one sweep, not as separate units. Fix the cause once, at its one authority, and sweep every dependent screen (L-8).
- **(a) the Ulang page refuses the receiving teacher.** `bahanUlang` (the Ulang page's read) reads the content tables directly, so a receiver gets zero rows and the page draws a refusal while the school's own content works. It is a direct read of the nine content tables, already on my E4d sweep list. The fix is a narrow database read authorised the same way as the act (capability in the school, the same empty answer for everyone else, codes and the fields the page draws, no owner name), not a policy widening.
- **(b) the class page's «pindahkan» link lands on the owner's /studio/paket.** For a receiver that page is closed by design. The link must lead a receiver to the receiver's own place for the move (the Pustaka form E4a gives it), and only the owner's school may be sent to /studio/paket. E4d sets the destination by who holds the release, decided in the database, not guessed on the page. E4d comes after E4a in the order, so the destination exists.
- **(c) satuHal is unproven, and its reuse of `distributed_releases()` is open to teachers.** Stands as I ruled in Addendum 2, with two conditions: a POSITIVE control (a teacher in a receiving school sees the distributed course; red first against main) and a plant that drops the school scoping. `distributed_releases()` may stay open to staff of the receiving school ~~only because it answers the caller's own school, and only the four columns (course_title, subject, stage, grade_label): no owner name, no count, no reason (C-3).~~ (ERRATUM 22:30Z: the function returns more than four columns, owner_name, the dates and WITHDRAWN rows included; the YES rests on the checks in E4D-CONTENT-CHECKLIST.md, «Erratum and satuHal checks».) The test must show a teacher of another school and a learner get nothing.

E4d's walk must press every swept screen as a receiving teacher and as the owner's teacher, ID and EN at 1280/390/320, and the sweep map must list every direct read of the nine content tables and every link into /studio, each marked fixed, owner-only by design, or not reachable by a receiver.

## 2. E4b4: the lock must be proven with two concurrent transactions
Confirmed. An ordinary check passes even when the rule is only a read followed by a write, which is the race. The test must:
- open transaction 1 on one connection and assign release A of a line to a class, UNCOMMITTED;
- from a second connection, start the same class and the same line root with release B, and show it WAITS (observed in pg_locks or by the lock-wait, not by a sleep), then, when transaction 1 commits, is REFUSED with the rule's own code; when transaction 1 rolls back instead, it succeeds;
- show a different class, or a different line root, is NOT blocked;
- carry a plant that removes the lock; with it, both commit and the test turns red.
The lock is taken on (class, line root) in the one function that writes the assignment, so no path can skip it. Deterministic, no timing sleeps, local stack only, rolled back or cleaned up.
