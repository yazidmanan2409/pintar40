# The scripts/dev safeguard PR: siap.sh C2/C3 and the test where an unpinned container makes C3 red (Z-UX, 7 Dec 2026)

Branch **claude/z-ux-safeguards** at **0b4eb62e**, one commit on main 735eb057 (5 files: scripts/dev/siap.sh, scripts/dev/README.md,
selftest/siap-digest.test.ts, selftest/static.test.ts, selftest/manifest.json). Nothing under .github, CLAUDE.md or .claude. No PR is open (Bob: after AR-D2 merges).
The audit branch's siap.sh is 453 lines against main's 284 (it also holds the walk gate and the incident capture); only the C2/C3 hunks were ported, and the
`SIAP_TANAM` plant hooks were left behind: the unit tests do that job.

## Red first: SIP-01..06 on main 735eb057's own siap.sh (the tests added alone, before the port)
```
SIP-01      FAIL    every container on the lock's digest: exit 3, expected 0; no «digests ok (6 running stack containers …)» line; not one «digest <name> ok» line per container (6); a FOREIGN or INFRA line was printed; the container whose image name carr
SIP-02      FAIL    a container on a foreign digest: no «digest supabase_kong_pintar40 FOREIGN» line; the FOREIGN line does not say why (/the lock pins sha256:/); the last word is not «INFRA image: … supabase_kong_pintar40»; the other containers were not
SIP-03      FAIL    an unpinned container: no «digest supabase_inbucket_pintar40 FOREIGN» line; the FOREIGN line does not say why (/supabase\/mailpit is not in images\.lock/); the last word is not «INFRA image: … supabase_inbucket_pintar40»
SIP-04      FAIL    the pin guard: «axllent/mailpit:v1.31.3» was not refused (exit 3, «INFRA image: supabase/postgres:17.6.1.167 was pulled but does not carry sha256:6942962433a569e87f228b4d4ab7e11db5deca64e43babb3a038443ad6c4f1bb»); «axllent/mailpit@sha2
SIP-05      FAIL    no container at all: exit 3, last «INFRA image: supabase/postgres:17.6.1.167 was pulled but does not carry sha256:6942962433a569e87f228b4d4ab7e11db5deca64e43babb3a038443ad6c4f1bb»; the gate's flow does not run cek_digest_jalan after cek_s
SIP-06      FAIL    the plant «the foreign check turned into a pass (an off-lock container no longer collected)» could not run: the plant could not be made in siap.sh: «bad="$bad $name"» not found; the plant «a foreign digest taken as ok» could not run: 
0 passed, 6 failed, 0 skipped, 0 contract problem(s) → RED
```
(The first red run was muddied by a bug in the test itself: sourcing a script without arguments hands it the caller's, so siap.sh read the repo path as an unknown
argument and exited 2. That was fixed before the red above, which is for the product's reason: no digest check, no pin guard, no flow call.)

## Green on 0b4eb62e
```
SIP-01      PASS    6 running stack containers, each on the lock's digest for its repository (one carrying a registry host in its name): «digests ok», exit 0, a line each
SIP-02      PASS    a container carrying another digest than the lock's (a retag of foreign bytes) is FOREIGN: INFRA image, exit 3, named; the others stay ok
SIP-03      PASS    an unpinned container (supabase/mailpit:v1.30.2, a repository the lock does not hold) makes C3 red: FOREIGN with its reason, INFRA image, exit 3, named
SIP-04      PASS    dipin refuses 4 references that are not <repo>@sha256:<64 hex> (a tag, a short digest, a non-hex digest) with exit 3, and accepts 2 that are, with or without a registry host
SIP-05      PASS    a stack with no container is INFRA stack, never «ok»; and the gate runs the digest check after the stack check and before the port check
SIP-06      PASS    4 plants, each caught: an off-lock container not collected, a foreign digest taken as ok, the pin guard turned off, the flow without the digest check
6 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN
```
`eslint` and `tsc --noEmit` clean; the manifest contract reports 0 problems.

## The ported gate on a real machine (full mode, after an idle restart of the container)
It recovered the runtime and the stack by itself, then: `siap: digest <name> ok …` for mailpit, supabase_db, storage, rest, auth and kong, `siap: digests ok (6 running
stack containers on the lock's digests)`, `siap: port 3999 ok (free)`, `READY`, exit 0.

## What is NOT in this branch, and why (asked of Bob 14:04Z)
- The walk guards (paket.mjs exit 4, no ACCEPTED without AUDIT_BRANCH, uji-putusan.mjs) live in audit/perjalanan/, which does not exist on main; they stay on claude/audit-79-world (Sharon: MET, 98691993) unless Bob brings audit/perjalanan/ to main.
- The crawl's Mailpit (audit-journeys.yml:96 and diagnose-journeys.yml:84 start the stack without «-x …,mailpit», so supabase/mailpit:v1.30.2 runs beside a second sink on 54335/54334) is a .github/workflows change: ACTIVE-GOVERNANCE §2 makes that merge the owner's, never delegated. C3 (SIP-03) catches such a container whichever way Bob rules.
