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
