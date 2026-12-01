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
- **30 Nov 04:46Z: crossing 3** (Bob's 04:48Z request for per-case tests reached Second Eye after it had already added them at `a1536604`; `251df4b5`'s runs had been cancelled for the same purpose).
- **30 Nov tally (00:00–04:50Z):** 3 crossings; 4 pairs of ci+journeys runs cancelled before a conclusion (`374a34a7`, `4f77bd34`, `898649fd`, `251df4b5`), plus 2 Z-UX runs on superseded heads.
  - **Mechanism:** both workflows run with `cancel-in-progress: true` per branch (ci.yml:65, audit-journeys.yml:29, since early Nov). Any new dispatch on `ar79/ar-a` kills the run in flight. Not new; not from Agent Skills.
  - **Causes (Bob's reading):**
    1. **Serial post-freeze questions.** Each reviewer's point (S21j pin, R1/R2, the R1 wording, the replacement line, the non-valid cases) was raised, ruled and built one at a time, and each moved the head. Five head moves after the first freeze.
    2. **Dispatch on every push.** Second Eye starts ~40-min runs immediately, while questions on that head are still open.
    3. **Bob's relay latency.** Scheduled messages land 2–3 min later; Sharon and Second Eye message each other directly in seconds, so Bob's relays arrive after the fact. Bob relayed one stale ruling (crossing 1).
  - **Not the cause:** Agent Skills, P1/P2 (P2 made the crossings visible), and H1 (not active).
- **Why the earlier measures did not hold (ruling 115, point 7).** The staging checkpoint, Z and D2-R lessons («every branch runs before its freeze», «a code reading is a hypothesis until walked») governed the builder's own pre-freeze checks. Nothing governed **when acceptance runs start**, or **reviewer findings arriving one by one after a freeze**. P2 (stating the assumed version) was adopted, but Bob did not apply it to his own relays.
  - **Concrete change:**
    - acceptance runs start only on Bob's «settled» message (plan §4);
    - no push while runs are in flight;
    - Bob checks ls-remote before every instruction, and does not relay direct exchanges.
  - **Measured from this record:** crossings, cancelled run pairs and freeze re-dos per batch. The AR-A baseline is 3 crossings, 4 cancelled pairs and 5 head moves after the first freeze.
- **30 Nov 11:45Z: a CHANGE IN CONDITIONS for the comparison.** The owner approved a direct line between Daisy and Second Eye now, ahead of H1 (ruling 109's 11 Dec). Sharon already had a direct line to Second Eye.
  - Counts from here are tagged «post-direct-line».
  - Bob relays only gates, disagreements and owner matters. The relay count should fall; any crossing involving Daisy is noted.
