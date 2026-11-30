# H0: baseline log of Bob's session activations (ruling 109)

**Method** (no extra spend): at the end of each working day, Bob counts from his own session record:
- messages **in** (each one wakes Bob), by sender;
- messages **out** (each one wakes the recipient), by recipient;
- **relays** (another's words forwarded unchanged);
- **crossings** (corrections caused by messages passing in transit).

**Limitation:** this counts only traffic through Bob. Messages between specialists that bypass Bob are not seen here. Today there are few (Daisy→Second Eye, Z-UX→Second Eye). **Wakes are not tokens:** tokens per wake are measured only if H1 shows a clear drop (ruling 109, point 8).

| Day (UTC window) | In | Out | of which relays | Crossings | Notes |
|---|---|---|---|---|---|
| 29 Nov 22:00 – 23:59 (30 Nov 05:00–06:59 WIB) | ~25 | ~36 (4 of them resume messages) | ~15 | 3 | AR-A from pre-build to candidate; approximate, counted after the fact |
| 30 Nov 00:00 – (07:00 WIB –) | running | | | 1 (Z-UX: the 23:38Z correction arrived 21 min late) | the coordination rule is applied: decide, don't forward |

**Observed 30 Nov (morning):** 3 crossings, all with Z-UX.
1. An instruction arrived 21 min late.
2. A dispatch cancelled the run that instruction meant to protect (the workflow's per-branch concurrency).
3. An acknowledgement was considered, and not sent.

The waste is **stale messages, not only many messages.** This leads to P2 in PROPOSAL-3.
- 30 Nov 00:45–00:51Z: **crossing** (AR-A S21j). Sharon's ruling and Second Eye's build passed each other, and Bob relayed the stale ruling at 00:51Z. Rework: one hold message plus one reconciliation request. With a direct line plus P2, Sharon would have seen `4f77bd34` before ruling.
- 30 Nov 00:54Z: **crossing 2**, a consequence of the 00:51Z stale relay. Rework: one commit plus a revert, and two pairs of cancelled CI runs (about one CI cycle lost). Root cause: Bob relayed a ruling without checking the head it assumed (a P2 failure on Bob's side).
