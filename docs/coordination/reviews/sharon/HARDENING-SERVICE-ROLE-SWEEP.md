# Service-account grants on three older functions: assessment for the owner

Sharon, 2026-12-07. Read-only. Written at Bob's request after the owner (02:20Z) said this is to be assessed separately from AR-D.
Severity: Low, hardening only. Not a finding against AR-C or AR-D. No staging query by me; Bob runs any read.

## What is in the code

| Function | Grant to the service account (service_role) | Where | Called with it? |
|---|---|---|---|
| `my_cycle_state(uuid)` | Granted in the first version (20260913094000:47). The later restatement (20261010100000:567-568) revokes from public and anon and grants authenticated, but does not revoke service_role, and a replaced function keeps its earlier grants. So it very likely still holds. | migrations | No caller found |
| `session_outcome(uuid)` | Granted explicitly twice (20260913091500:253, 20261102100000:380). | migrations | No caller found |
| `daftar_pengerjaan` | Kept from its base (20270128170000:168). | migrations | No caller found |

Callers searched: `.github/workflows`, `scripts`, `audit`, `src/proxy.ts`, `src/app/api`, and `src/lib/assessment-engine`. The engine's header says the service-account client appears only under `src/app/api/`; none of those routes calls these three functions. The app calls them with the signed-in person's own client.

## Why it matters (and why it is only Low)

All three read as the person asking (`auth.uid()` inside). Under the service account `auth.uid()` is empty, so they should return nothing or refuse, not leak. The risk is a future caller that passes a service-account client and gets a quiet empty or mis-keyed answer, plus a grant nobody declared (ADR-0021 asks that every grant be declared). Same family as 322-G1 and 319-S1.

## Suggested handling (owner's choice)

1. One small migration revoking service_role on these three, with a DO assert on the grants and a plant that fails if one returns. Run the catalogue query first (Bob reads staging) so the revoke matches the live state, not my reading of the files.
2. Or leave as is and record the three as declared exceptions in the registry. I prefer 1: no caller exists, so nothing can break.
3. Not for AR-D. Keep it a separate change so AR-D stays reviewable on its own.

Could reasonably have been anticipated: yes. The default of giving the service account execute on a new function is documented, and the 20261010 restatement shows the author intended authenticated only.

---

## Addendum, 2026-12-07 ~02:55Z: the owner's two conditions, and what the correction must carry

Owner (via Bob, 02:36Z): option 1 as a separate, focused correction, if (i) the access is unnecessary and (ii) removing it preserves legitimate functionality.
(i) Unnecessary: no caller in `src` (the app calls all three with the signed-in client; the service client appears only under `src/app/api/`, and none of those routes calls them), `.github/workflows`, `scripts`, `audit`, `src/proxy.ts`, `supabase/functions` (none), or any seed. The scheduled jobs run inside the database as its owner, and other definer functions that call these run as their own owner, so neither uses the service account's grant. What I cannot see from files is a caller outside this repository; Bob's live read of the grants and, if he wishes, one look at the project's API logs for these three names under the service key settles that. Said plainly: established from the repository, not from production.
(ii) Preserved: with an authenticated-only grant every signed-in use is unchanged.
What the correction must carry (red first):
1. A migration revoking service_role on `my_cycle_state(uuid)`, `session_outcome(uuid)` and `daftar_pengerjaan(uuid, uuid)` by name, granting authenticated (already held), with a DO assert on all three.
2. Two existing tests pin the present state and must change with it, or the suite fails for the right reason: selftest/arc-c4.test.ts:222 expects `true|true|false|false` for daftar_pengerjaan (authenticated|service_role|anon|PUBLIC) and must expect `true|false|false|false`; selftest/arc-c1.test.ts's header says service_role may execute my_cycle_state and its check must follow. Search the selftest for the other two functions' grant pins before the migration is written.
3. A plant per function (a re-grant to service_role is caught), the registry rows unchanged, and the older restatements' grants read at the base head, not from this note.
4. Timing as the owner says: right after AR-D merges, as its own change with its own sha; I review it then.
