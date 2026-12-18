# S2b build (PR #133) · read at c203434b1 · NOT FINAL

Read 2026-12-18 09:15Z, base 1174b8649 (main's tip), head c203434b15147fb120ab7fe07de815f406b8ca7d.

## Evidence (API conclusions, one attempt)
- `ci` (pull_request) run 50255376426: **failure**, 09:07:50Z, attempt 1; 17 jobs success, 2 failure: «selftest contract (strict, local stack)» and the verdict job.
- Journeys (workflow_dispatch) run 50255883344: **success**, 08:57:20Z.
- The one red line in the contract job's log: `Z-D6-01 FAIL`. No other FAIL line.

## Source read (git, same head)
- J2, J3, Q1, Q2 and the existence-probe fix confirmed in code (phrase alone; no cause sentence; no participants card for a leader; one refusal page for empty and unseen class ids). Pimpinan pages on the Bagian primitive and row-links. J01 has its same-school out-of-scope fixture.

## Finding
- **S2B-J4 · BLOCKER.** `selftest/z-d6.test.ts` (Z-D6-01) still matches the old markup of the Pimpinan feedback section; S2b moved that section onto the Bagian primitive, so the check fails though the guard itself is still in place in the app. A dependent test missed by the sweep. Fix: restate the check to the new form with the same strength (the section drawn only when the flag is true), red first on a plant that removes the guard; then sweep every other test that matches the old section markup in source.

## Verdict
Content NOT FINAL at c203434b1. A new head gets a fresh complete run and a fresh journeys run on its exact sha.
