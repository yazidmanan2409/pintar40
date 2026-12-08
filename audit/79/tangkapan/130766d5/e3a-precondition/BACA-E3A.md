# E3a walk step (Studio «Pindahkan», button #4): built, but it cannot be red-first on main 130766d5

Script audit/perjalanan/ar-e3a.mjs; world ard2-kisi + kc1-kisi. Assertions: E3A-keadaan-ditawarkan (a STARTED assignment's «Pindahkan» is not offered and says why, with the RELEASE_MOVE_STARTED word,
BEFORE any press) and E3A-sepakat (the state and the press-time refusal agree: an offered button is accepted, a not-offered button's line equals the refusal word).
Why it stops on main: the Studio page offers «Pindahkan» for an assignment only when it sits on a release other than the line's published one. A STARTED class in that state arises through the product only with KC1
(a correction leaves a started class on the original release). On main a correction moves every class, so no started assignment is left on the old release, and the page shows no move form at all.
I tried to write the state by SQL: the product's own guard refuses it («a release move is recorded first: use move_learning_assignment_release()»), and the fixture never writes past a guard, so that fixture was removed.
The precondition PRE-E3a-mulai-di-rilis-lama reads the database and is RED on main (8K1 not on the original release): «a world that cannot show the fault fails». Evidence: id/.
Order: KC1 merges first (Bob's ruling); then this step is run red on the KC1-merged main (the page then offers a move for the started 8K1) and, after E3a, green.
Not in the world, stated: a movable (not-started) assignment on an older release cannot arise after KC1; the NO_CYCLE_DEFINITION case needs a target release without cycle definitions; the stale offered state is Second Eye's test.
