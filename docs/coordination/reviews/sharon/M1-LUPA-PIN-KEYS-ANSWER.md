# M1: who can reach lupa.pin.terkunci and lupa.pin.ditangguhkan

Read from main 5576e3e6, code only (hypothesis until M1's red-first walk).

**Path.** `periksaPinPemulihan` (src/lib/pemulihan.ts) takes `recovery_attempt` (migration 20270116130000, ladder keyed by the typed ID, not by a person). LOCKED gives PIN_TERKUNCI; SUSPENDED gives PIN_DITANGGUHKAN. The ladder row is inserted for any well-formed ID before any person lookup, and the same hashing work runs for a missing person. The two states are reached by wrong PINs alone.

**Who reaches them.** Any caller, no sign-in, for any well-formed ID, held or not. A held ID and an unheld ID walk the same steps (wrong x3, lock 1 h, 4 h, suspended) and answer the same keys. Locked, closed and anonymised persons answer WRONG and count, so account state is not disclosed.

**Classification.** Not the L-78 shape (the answer does not depend on the account's state). The existing disclosure test is preserved: held and unheld IDs are indistinguishable. Residual (pre-existing design, per-address pace limits it): a stranger can push an ID's PIN recovery into lock or suspension; email recovery stays. The owner is told only for a held ID (notice), never for an unheld one.

**AKUN_BELUM_AKTIF** (NOT_ELIGIBLE) needs the right PIN, so it is reachable only by the PIN's holder.

**M1 proceeds as pre-reviewed.** Red-first items: (1) a test that a held ID and an unheld ID give the same key at every ladder step; (2) lupa.pin.reset_sekolah drawn on every PIN-recovery refusal, including these two; (3) nothing in the wording says the ID exists or is held.
