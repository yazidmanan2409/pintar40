# S2b build (PR #133) · FINAL at 66bb8022

Unit @ sha: **S2b build @ 66bb8022165200e7580e379a49c5a609100547b0**, base 1174b8649 (main's tip, 0 behind). Read 2026-12-18 11:55Z.

## Evidence (API conclusions, one attempt)
- `ci` (pull_request) run 50280647308: **success**, 11:49:56Z, attempt 1, 19 of 19 jobs success (contract job 11:49:45Z, verdict 11:49:55Z). Contract job log: 1930 passed, 0 failed, 0 skipped, 0 contract problems.
- Journeys (workflow_dispatch, RELEASE_SHA = this sha) run 50281110741: **success**, 11:35:20Z.
- Named checks PASS in the log: Z-D6-01, S2B-U12 (sweep by call), S2B-U05f, S2B-U14, S2B-J01, S2B-J02 (real route), HOD05-K01, A2A-C716.
- Guarded paths (supabase, .github, .claude, CLAUDE.md, scripts/guard, .githooks): none touched. `preflight:rpc` not re-run by me; the builder's reading stands in the PR.

## Findings of the earlier heads, all closed at this head
J2, J3, Q1, Q2, the existence-probe fix, J4 (Z-D6-01 restated for Bagian), J5 (one authority, src/lib/peserta-kelas.ts, used by both leader evidence reads and the class report), ~~J6 (class headcount removed from the leader's view, with Bob's ruling)~~ J6 (**withdrawn 22 Dec**: only the participants card was removed; the class report's population line and the leaders' grid note still show a class's headcount. FAIL). Read in source at this head and confirmed by the tests above.

## Classified, not blocking
- **LATER:** about 19 route tests fetch pages under routes that stream a loading shell and read the text without the shell-resolving helper (`tersusun`). Not walked file by file; many may check only status or redirects. A post-4.1 sweep, with one refusal-of-weakness test: a route test must resolve the stream before comparing.
- **NOTE:** wording is Daisy's (her pin follows Z-UX's walk of this sha); D2 NOTEs and A2A-L03 carry as before.

## Verdict
Content **FINAL** at 66bb802. A head or base move lapses it; Bob merges sha-pinned after a fresh check.
