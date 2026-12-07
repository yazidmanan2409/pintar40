# Why Docker stops between runs: read-only findings (Bob 7 Dec 02:22Z, the owner's root-cause request)

Read only; nothing was changed. Read at 02:23–02:30Z on 7 Dec 2026, in this builder container (Z-UX).

Sources:
- the machine trace `~/pintar-preflight/jejak-mesin.log`: 371 lines from 23 Nov to 7 Dec, one per siap.sh check, with the boot id, uptime and memory;
- the first incident file captured by siap.sh's new automatic capture (7f20371d), [kejadian-20261207T020213Z-runtime.txt](kejadian-20261207T020213Z-runtime.txt);
- this session's own transcript timestamps: when each turn ended, and when the next message arrived.

The trace's planted-boot lines from the proof (boot `00000000-…`) are excluded.

## What stopped: the whole machine, not only dockerd
- **A new boot every time.** Each of the 23 boot changes in the trace is a new kernel boot id. The 7 Dec incident file shows a fresh kernel boot log at 02:00:47Z.
- **Every process was gone.** dockerd, containerd, the app server and background jobs were all lost. Only the disk persisted (`/tmp`, `$HOME`): the sockets and pid files left on it were dated before the boot.
- **dockerd did not shut down.** Its log simply stops: on 7 Dec its last line is 01:38:03Z, with no signal or shutdown line.
- **Not memory.** No OOM kill in any of the 371 trace lines (kernel and cgroup counters both 0). mem_failcnt is 0. The highest peak was 8.4 GB of the machine's 16 GB.

## When: on the session's idle and wake, never during a turn
Each boot, set against this session's transcript:

| | |
|---|---|
| Boots | 23 (23 Nov to 7 Dec) |
| Boots that came while a turn was running | 0 |
| Idle before the boot (since the last session event) | 282 s minimum on 7 Dec 02:00Z; usually 5–30 min; up to 4.4 days |
| The next event after the boot | in every case an incoming message (a queued notification, or the user), 2–12 s after the boot started |

Tonight's boots:

| Boot began | Session idle before it | The trace's last check before it |
|---|---|---|
| 22:03:29Z | 4.4 days | 2 Dec 13:17Z |
| 22:30:20Z | 567 s | 22:05:27Z |
| 23:50:22Z | 555 s | 23:38:55Z |
| 00:23:32Z | 1316 s | 23:56:44Z |
| 02:00:47Z | 282 s | 01:54:42Z |

In each case, a message arrived 2–3 s after the boot.

**Background work does not count as activity.** Twice a restart stopped work still running after the turn had ended:
- 25 Nov about 00:18Z: a J12 capture run;
- 2 Dec 02:15:12Z: a full preflight, 55 s after the turn ended.

Both were reported by the harness as «the container was restarted … background tasks … stopped». Other long background runs survived idle turns (the freeze walk, 00:33–01:25Z). So the threshold is the host's, and it is not a fixed time.

## Most likely cause
The hosting suspends or reclaims the session's machine while the conversation is idle (no turn running), and boots it again, with the same disk, when the next message arrives. Nothing in the environment starts dockerd at boot, so after each wake Docker and the stack are down until siap.sh recovers them.

This matches the environment's own description: the container «is reclaimed after a period of inactivity». It is not PINTAR: none of PINTAR's processes or tests stopped Docker, and no resource limit was reached.

What the evidence cannot say: whether the old machine stopped at the start of the idle period or only at the wake. dockerd's log gives only a lower bound, because idle containers log nothing.

## Confidence
- **High** that the whole machine restarts, not Docker alone: new boot ids, a fresh kernel log, no dockerd shutdown, and no OOM.
- **High** that it follows the session's idle and wake cycle: 23 of 23 boots with no turn running, each followed within 2–12 s by an incoming message.
- **Medium** on the threshold: the shortest idle before a restart was 55 s (with background work running) or 282 s; some long idle periods with background work did not restart.

## Outcome (the owner's direction)
- Keep the existing automatic recovery. siap.sh restarted the runtime and the stack in 9–60 s each time tonight.
- It already marks a run that a restart cut off as VOID: the trace's previous-boot check (`cek_mulai_ulang`).
- No keep-alive, no extra resource use, no PINTAR change, and no fix.
- For the rationalisation record: a long run left in the background while no turn is running can be lost to a restart. When that happens it is reported VOID, never as a result.
