# CI-T3-r1 · FINAL · PR #95 @ 05abe971f0dca59ea16c7d870f5ff78da1001115 (base main 1dbd4144)

Given 21:47Z, 16 Dec 2026 (clock read). All figures read from the API at the time stated.

## Verdict: FINAL (content MET, supply chain MET, ci and journeys on the exact sha)
- Content and supply chain: see CI-T3-r1-REVIEW-05abe971.md (two workflow files, +3/-3, only the Mailpit reference: ghcr.io/axllent/mailpit:v1.31.3 pinned by sha256:ed9b00c6…d10d, the digest in scripts/dev/images.lock; the registry returned that digest for the tag, read anonymously by me). Head and base unchanged at 21:47Z: head 05abe971, base 1dbd4144 = main.
- ci run 49903963212: pull_request, head 05abe971, attempt 1, conclusion **success**, updated 21:41:55Z; 19 of 19 jobs success. The «Mailpit sink (BOB-25)» step of the selftest job succeeded and its log shows the pull «ghcr.io/axllent/mailpit@sha256:ed9b00c6…: Pulling from axllent/mailpit».
- journeys run 49903974722: workflow_dispatch, head 05abe971, attempt 1, conclusion **success**, updated 21:38:10Z; jobs A and B success.
- Not a migration: no S8. Not user-visible: no Daisy, no Z-UX.
- Owner-approved workflow change (Bob) and my review as CLAUDE.md requires; a head or base move lapses this FINAL; Bob merges, pinned to 05abe971 after a fresh check.

## What this does not change
CI-W54322 stays open. The Docker Hub «toomanyrequests» fault on the journeys and the selftest Mailpit step (20:37Z to 21:11Z) was an infrastructure fault; this change removes that one dependency, not the general reliance on Docker Hub for the supabase stack images (those are pinned in images.lock and pulled by the CLI). After the merge, L1 merges main in and re-runs; its FINAL is on the new head.
