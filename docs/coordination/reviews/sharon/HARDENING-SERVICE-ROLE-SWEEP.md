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
