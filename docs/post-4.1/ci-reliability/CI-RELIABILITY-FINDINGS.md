# CI reliability: CI-W54322 and selftest runtime variability

Read-only diagnosis, findings only. Written on `ar79/ci-reliability` from main `e9df266c`. Nothing here changes a workflow, a test or a unit. Any proposed `.github` change is a proposal to the Chief Architect; the owner approves it and Sharon reviews it.

Sources: the job logs and job records of the CI runs named below, read through the Actions API on 16 Dec 2026 (04:30Z–05:30Z). A log line is quoted as read. Where this note goes beyond a log, it says «hypothesis».

## 1. CI-W54322 — «failed to bind host port 0.0.0.0:54322/tcp: address already in use»

### 1.1 What the logs show (six occurrences read in full)

| Date | Run | Job | Bind refusals in the job |
|---|---|---|---|
| 26 Nov | 45763080807 (ci, `claude/ci-1b` 5cd81f9d) | red case · db · bob01 bob35 wp7 bob26 | 5 |
| 30 Nov | 46341969848 (ci, `ar79/ar-a` 5c7f2f5d) | red case · db · fable06 task2 bob06 bob50 bob25 d2r | 14 |
| 30 Nov | 46530287147 (ci, main b283c9f5) | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | 3 |
| 8 Dec | 48052773390 (ci) | red case · db · wp1 task1 bob36 bob02 wp8 | 5 |
| 10 Dec | 48556980693 (ci) | red case · db · bob01 bob35 wp7 bob26 | 8 |
| 16 Dec | 49708654286 attempt 1 (ci, M1 PR 4c65424c) | red case · db · tour r1 fable05 bob12 bob03 | 15 |

Every refusal names the same port, `0.0.0.0:54322/tcp`, and the same container, `supabase_db_pintar40`, from Docker («failed to set up container networking … failed to bind host port»). Every one comes from the `Start stack` step of `.github/actions/local-stack/action.yml`.

Pattern, identical in all six:

1. The first `supabase start` of the job fails within about three seconds of «Starting database…».
2. The step's own one retry (`supabase stop --no-backup`, `sleep 10`, start again) fails the same way about 12 seconds later, and the step fails.
3. **Every later case in the same job fails the same way.** The 16 Dec job runs five cases in one job (tour, r1, fable05, bob12, bob03). All five stack starts failed, between 03:22:25Z and 03:23:43Z (a window of 78 seconds), and each following step then ran with an empty `DB_URL` («plants: no database url»). So the port was not busy for a moment; it stayed busy for at least 78 seconds, across five stops and starts of the stack.
4. **The step's diagnostics print nothing.** After `::warning::supabase start failed; the ports and containers as found, then one retry`, the next log line is `Stopping containers…` in all six logs. So `ss -ltnp | grep ':543..'` found no listening socket on 543xx, and `docker ps -a` found no container.

(The seventh red-case failure in the last 100 ci runs, 9 Dec, run 48227344401, is a different matter: «F05-T14 stayed green with the defect planted». It is not a port failure and is not examined here.)

### 1.2 What the measure does and where it sits

`sudo sysctl -q -w net.ipv4.ip_local_reserved_ports=54320-54329` stops the kernel from handing a port in 54320–54329 to an outbound connection that asks for any local port. It does nothing for a socket that already holds such a port; it only governs choices made after it is set. The reasoning recorded in the action is that 54320–54329 lie inside the ephemeral range (32768–60999), so an outbound connection can be given 54322 as its source port.

Where it is set:

- `.github/actions/local-stack/action.yml`, first lines of the `Start stack` step. In the red-case job that is **after** checkout, setup-node and `npm ci` (16 Dec: `npm ci` ended 03:21:54Z, the sysctl ran at 03:21:54Z). Connections opened by those steps, and by the runner itself since job start, were made before the reservation existed.
- `.github/workflows/audit-journeys.yml` (lines 65 and 296), `diagnose-journeys.yml`, `restore-rehearsal.yml` and `restore-drill.yml`: set as an early step. The journeys workflow sets it before checkout.

The value is not read back. `-q` hides the command's output, so a log cannot show that the setting took effect.

### 1.3 What most likely still binds 54322 (hypothesis, not yet shown)

The facts of 1.1 (no listener, no container, persistent for the whole job, always 54322) fit one thing: **a connected, non-listening socket of some process on the runner whose local port is 54322.** A connected socket holds its local port in the kernel's bind table, and a later `bind()` of `0.0.0.0:54322` by Docker's proxy is refused with «address already in use» even though `ss -l` shows no listener. A TIME_WAIT socket would clear in 60 seconds; this one outlived 78 seconds across five restarts, so it is more likely a long-lived established connection (for example one the runner or another process on the host opened at job start, or a keep-alive connection from a step before the sysctl).

Why the measure misses it: it was set after those connections had already been given their source ports, and it cannot release one. The probability of any single connection landing in a ten-port window of a 28,232-port range is about 0.035 %. A rate of about one job in two hundred (see 1.4) would need on the order of a hundred such connections that outlive their step; the logs do not say how many a job holds, so this is not checked.

Why the step's diagnostics cannot tell: `ss -ltnp` lists listening sockets only. It cannot show a connected socket holding the port. This is the one thing that would confirm or refute the hypothesis, and the logs do not contain it.

### 1.4 How often

In the last 100 ci runs (7–16 Dec), attempt 1 only: 564 `red case · db …` jobs, 4 failed; 3 of the 4 are this port failure (0.5 %), the fourth is F05-T14. All three port failures are red-case db jobs; those jobs are about two thirds of all jobs that start a stack (564 of about 850), so the sample does not show that red-case db jobs are especially exposed. They do start the stack three to five times per job, and a failure in the first start fails the job's whole remaining sequence, which is why one occurrence costs a whole job and a re-run.

### 1.5 What would settle it, and proposals (for the Chief Architect; none applied)

1. **Observe, before changing.** In the retry branch of the `Start stack` step, replace the listener-only diagnostic with one that shows connected sockets and the setting: `ss -tanpe '( sport = :54322 or dport = :54322 )'`, `ss -tan state all | grep -c ':543'`, `sysctl net.ipv4.ip_local_reserved_ports` and `docker ps -a`. One occurrence then names the holder (its process and state). Read-only; changes no behaviour.
2. **Set the reservation earlier**, as the first step of every job that will start a stack (as `audit-journeys.yml` already does), not inside the action after `npm ci`; and read the value back and fail the step if it is not what was set. This closes the window for connections opened by the job's own steps. It cannot close it for connections opened by the runner before step one.
3. **Only if the holder is found to be pre-existing and outside our control:** move the stack's published host ports out of the ephemeral range (for example the database to a port below 32768) in `supabase/config.toml`'s CI copy. This is a larger change (every URL that names 54322 would move) and should wait for 1.
4. The step's retry does not help when the holder persists (it did not help in any of the six): a different retry (a changed port, or a job-level retry that lands on another runner) is the only retry that could.

## 2. Selftest runtime variability

### 2.1 Numbers

Job «selftest contract (strict, local stack)», attempt 1, the last 100 ci runs (7–16 Dec): 78 successful runs, wall-clock from job start to job end.

- minimum 16.5 min, 25th percentile 18.5, median 21.9, mean 21.8, 75th percentile 23.4, 90th percentile 27.3, maximum 29.9 minutes.
- **Three successful runs ended at 29.9 minutes**, within seconds of the job's 30-minute limit; the run on main 710b5148 (49705703980) was cancelled at 30.2 minutes.
- Daily mean, successful runs (minutes, runs per day in brackets): 7 Dec 19.7 (13), 8 Dec 20.0 (16), 9 Dec 20.0 (5), 10 Dec 19.9 (9), 11 Dec 22.6 (10), 12 Dec 23.2 (4), 14 Dec 25.0 (13), 15 Dec 25.9 (4), 16 Dec 25.5 (4).
- Within one day the spread is as large as the whole trend: 11 Dec 17.9–27.8; 14 Dec 20.5–29.9.

The raw table is `selftest-contract-durations.tsv` (run, conclusion, start, end).

### 2.2 Where the time goes (three runs, from timestamps in the job logs)

| Section | M1 PR attempt 2 (49708654286), success, 25.7 min | K1 PR 460b0f89 (49697918131), success, 26.5 min | main 710b5148 (49705703980), cut at 30.2 min |
|---|---|---|---|
| job start (checkout, setup, `npm ci`) to stack start | 1.0 | 1.1 | 1.1 |
| stack start + database reset | 2.0 | 2.1 | 2.2 |
| database suites (`[db]`) | 1.3 | 1.4 | 1.6 |
| production build | 0.5 | 0.6 | 0.7 |
| **static section** | **14.7** | **15.1** | **17.5** |
| **app section** | **5.9** | **5.9** | **≥ 6.9 (cut before it ended)** |

Fixed-cost steps in the same three jobs (stack start / database reset, seconds): 78.8 / 42.8, 78.4 / 45.6, **83.3 / 48.5**. The slowest run was also the slowest on steps that do not depend on the suite, by about 6 % and 6–13 %. Its static section was 19 % longer and its app section at least 17 % longer than the other two.

Suite size (manifest ids): 1,672 on 7 Dec, 1,726 on 9 Dec, 1,763 on 11 Dec, 1,807 on 14 Dec, 1,835 on 16 Dec (+9.7 % over the window). Between the three runs above: 1,827 (710b5148) and 1,835 (M1) ids, 0.4 %.

### 2.3 Reading

- **Suite growth** accounts for a part of the trend: ids +9.7 % against a daily mean +29 % between 7 and 16 Dec. The added tests are not equal in cost (app and database tests that start servers and wait cost far more than static ones), so the id count understates the growth; the logs do not carry a per-test time, so this cannot be split further from them.
- **Runner speed** accounts for most of the run-to-run spread: the same day shows 1.4× between fastest and slowest runs of near-identical suites, and the cut run was slower on the fixed-cost steps as well as on both suite sections, by a similar proportion. A few slow tests would show as one section longer while the fixed-cost steps stayed level; here all three moved together.
- **A few slow tests** are not shown by anything in the logs. The runner prints no per-test duration.
- Consequence: with a median of 22 minutes, a 90th percentile of 27 and three successes at 29.9, a 30-minute limit leaves no margin for the trend. The limit change in CI-T1 (#90, 30 to 45) addresses this directly and is not repeated here.

### 2.4 Proposals (for the Chief Architect; none applied)

1. Have the selftest runner print each test's elapsed time and a per-section total on its last lines (read-only for results; touches `selftest/run.ts`). Then a slow run can be told apart as runner speed or a test, from one log.
2. Record the job's section totals and the fixed-cost step times in the job summary so a trend is read from the run page, not from logs.
3. Review, from item 1's output, the tests whose cost is a wait (deliberate waits of one to two seconds, fixed-wait floors, app starts) for those that can share a server or database setup.

## 3. Files

- `CI-RELIABILITY-FINDINGS.md` (this note)
- `selftest-contract-durations.tsv`: the 91 selftest-contract rows of the sample, skipped ones left out (run, conclusion, start, end), attempt 1
- `sections.py`: the script that reads section times from downloaded job logs (set `D` to the folder holding them)
