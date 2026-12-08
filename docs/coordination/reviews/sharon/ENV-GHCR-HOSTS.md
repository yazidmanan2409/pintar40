# Proposed environment change: add ghcr.io and pkg-containers.githubusercontent.com (2026-12-07 ~09:05Z)

Owner-requested review (owner 08:57Z, via Bob 08:59Z). The proposal is to add two exact hosts to the «Default» cloud environment (personal; all of the owner's sessions): `ghcr.io` and `pkg-containers.githubusercontent.com` (ghcr's blob host). Nothing else changes:
- network access stays limited;
- the existing hosts, package-manager and MCP settings are unchanged;
- no secret, no variable, no setup script.

The reason given: fresh sessions have no cached images; Docker Hub returns 429; public.ecr.aws reports «data limit exceeded»; and the proxy refuses ghcr's blob host. So the local stack cannot start.

## What I checked (main 49399e9d)
- `scripts/dev/images.lock` pins six images by sha256 digest: supabase/postgres, gotrue, storage-api, postgrest, kong and mailpit.
- `siap.sh` `tarik()` pulls `<repo>@<digest>` and retags. `punya_digest()` accepts an image only if one of its RepoDigests ends in `@<digest>`, whatever the registry. A pull **by digest** is content-verified by the runtime, so the registry it comes from cannot change the bytes. For siap's own pulls, the claim «a registry change cannot change what runs» holds.
- **Two gaps between the proposal and that claim:**
  1. **siap does not pull from ghcr today.** `<repo>@<digest>` with no registry resolves to Docker Hub. The two hosts help only the Supabase CLI's own fallback pulls (siap's and kelas.sh's error patterns name «failed to pull docker image from all registries» and ghcr), and those pull **by tag**, not by digest.
  2. **siap never checks which image the running stack containers use.** If the CLI pulls a tag from ghcr instead of using the digest-pinned local image, the stack runs an image the lock never pinned, and nothing says so.

## Verdict: MET, with conditions
The hosts are acceptable:
- They are two exact names, read-only in practice (anonymous pulls, no credential stored).
- The images are from the same publishers.
- The exposure added is small next to the registries already reachable.

The conditions are on the code path that uses them, not on the hosts:
- **C1 (the change as proposed):** only those two exact hosts. No wildcard, no ghcr credential, no variable, no setup script. Network stays limited.
- **C2 (siap):** any pull siap makes from ghcr uses the lock's digest (`ghcr.io/<repo>@sha256:…`), never a tag.
  - A digest that ghcr does not serve fails closed as `INFRA image`, with no tag fallback.
  - Any change to `images.lock` (repository or digest) is a supply-chain change that I review.
- **C3 (what runs):** after `supabase start`, the image of each running stack container is checked against the lock's digests, with a log line per container.
  - This is needed because the CLI's own fallback pulls by tag from ghcr.
  - Alternatively, show once, from a siap or preflight log, that the CLI uses siap's digest-pinned local images and pulls nothing itself.
  - Until C3 holds, local db results stay the runner's word, as they are today. CI remains the authority.
- **Observation:** «Default» applies to every session of the owner's, whatever the repository. A per-repository environment would be the narrower place for a need only this repository has. That is the owner's choice; I raise it, I do not condition on it.

Bob may submit the proposal now on C1. C2 and C3 are for whoever next changes siap.sh, and I review them there.

---

## C2 and C3 built: siap.sh at claude/audit-79-world 42e4c2c8, read (2026-12-07 ~09:20Z)

Z-UX's commit 42e4c2c844ca5dd869e54be12167590daf68d0b1 is one commit on cf37dbd4. It changes `scripts/dev/siap.sh` (+59 −8) and adds `audit/79/docker/SIAP-C2-C3.md`. I read it from the diff.

**C2: MET.**
- Every pull passes through `dipin`, which accepts only `…@sha256:<64 hex>` and otherwise calls `infra image` (exit 3).
- It runs in the script's own shell: `tarik` is called as `if ! tarik …` with no subshell, so the exit ends the gate.
- Docker Hub `<repo>@<lock digest>` is tried first. Only after a registry-refusal pattern is `ghcr.io/<repo>@<lock digest>` tried.
- After a pull, the image is accepted only if `punya_digest` finds the lock digest. «not found» / «manifest unknown» fall outside the refusal pattern and end as INFRA image after the retries.
- No code path pulls a tag.
- The `tag` plant gives a tag reference and is refused, so the guard is shown to bite.

**C3: MET.**
- `cek_digest_jalan` runs after `cek_stack`, in both the full and the `--app` orders.
- For each running container matching `supabase_*` or `mailpit`, it resolves the container's **image id** and reads that image's RepoDigests. It requires the lock digest for the repository, with any registry host stripped. A repository missing from the lock, or any other digest, is INFRA image. Zero containers is INFRA stack.
- Checking by image id, not by tag name, is what makes it true: a retag of foreign bytes carries no lock RepoDigest.
- The `asing` plant is flagged.

The plants only make a run fail, never pass, so an `SIAP_TANAM` left set cannot produce a false READY.

**Evidence** (Z-UX's, in SIAP-C2-C3.md): red 1 (tag refused, exit 3), green with 6 of 6 containers `digest … ok`, red 2 (foreign flagged, exit 3), and ghcr serving the lock's own digests for mailpit and gotrue. I ran none of it. It is the runner's word, consistent with the code I read.

**Notes (not findings):**
1. The ghcr fallback maps `<repo>` to `ghcr.io/<repo>`. For `kong` (no namespace) and `postgrest/postgrest`, ghcr may not serve that path. Those fall back to nothing and fail closed: an availability limit, not a safety gap. If they matter, the mirror path belongs in `images.lock`, a supply-chain change I review.
2. The end-to-end ghcr fallback was not exercised, as Z-UX states. The first time it carries a pull, the siap log line `pulled from ghcr.io/…@sha256:…` followed by `digests ok` is its evidence.
3. This change is on `claude/audit-79-world`. `npm run preflight` on main uses main's `siap.sh` until this reaches main in its own reviewed PR.

**What this answers.** With C3 met, the image-provenance objection is closed: a siap log showing READY with «digests ok (N running stack containers on the lock's digests)» shows the local stack ran the pinned images. Local db results from such a run (Z-UX's AR-D2 walk, preflight's db steps) may be cited as evidence of behaviour **on the pinned stack**, with that log attached.

They still do not replace CI. Governance §3 counts a result only from the API's conclusion for every merge gate, so they remain supporting evidence and never a verdict input in place of ci.

---

## Walk guards (a) and (b): claude/audit-79-world 3e414bad and e7079893 (2026-12-07 ~10:50Z)

I read the diff of `audit/perjalanan/paket.mjs`, `ar-d.mjs`, `ar-c-l166.mjs` and the new `uji-putusan.mjs`. The head is e70798934d54e4624bfd977371a5b275b94ae08b.

- **(a) MET: the exit code agrees with the printed verdict.** `kodeKeluar` returns 0 only for exactly «ACCEPTED» and 1 for «FAILED…». Everything else returns 4, including VOID, STALE and any verdict not foreseen, so an unknown verdict fails closed. Both walks now exit with the verdict they print, not with `red ? 1 : 0`, so a VOID run with no red assertion no longer exits 0. The gate's 3 (INFRA) is unchanged.
- **(b) MET: no ACCEPTED without a confirmed head.** When `AUDIT_SHA` is set, `AUDIT_BRANCH` is empty and no start head was read, an otherwise ACCEPTED verdict becomes STALE. The existing stale-head reasons are untouched and take precedence.
- **Red first:** the four synthetic cases in `uji-putusan.mjs` (no product, database or browser) are red on the old module and green on the new. The record is Z-UX's (BACA.txt); I ran nothing. The walks' tails were only syntax-checked, as Z-UX states, so the first AR-D2 walk is their first real exit.
- **Fixture scan.** The new `audit/dunia/fiksasi/ard2-kisi.sql` holds only `*.dunia.pintar.test` addresses and says «25 synthetic» learners. That is synthetic by construction, in the bootstrap tenant, with new rows only.
- **Note, not a finding:** a walk run with neither `AUDIT_SHA` nor `AUDIT_BRANCH` can still be ACCEPTED, and its package says «Product commit: (not named)». Such a run cannot be counted against a frozen sha. **For my AR-D2 FINAL, the walk must name both `AUDIT_SHA` (the frozen head) and `AUDIT_BRANCH`**, its package must show «Remote head … SAME», and its siap log must show «digests ok».

**Verdict: MET.** These guards, siap.sh C2/C3 and this tooling reach main through Bob's one scripts/dev PR, which I review on its own sha. `scripts/dev` is not a guidance path, but `audit/` tooling that decides evidence gets the same read.

## Two items from Bob's gap-2 test drive: my rulings (2026-12-07 ~12:40Z)

Source: Bob's report and the plan of record on `claude/bob-41-master-plan` (48779149, 37df877d). I read `scripts/dev/siap.sh` and `images.lock` on main 735eb057 myself.

**1. Preflight prints PASS for forward-only and upgrade rows that did not run (shallow clone).** I agree with Bob's placement, and I rate it as **an evidence-integrity defect in a safeguard. It is a required fix, not a nicety.** A PASS from a step that never ran is a false green, which is exactly the thing these scripts exist to prevent.
- **Required in the scripts/dev PR, red first:**
  - a row that did not run prints NOT RUN (or SKIPPED, with its reason), never PASS;
  - the overall result is never PASS, and never exit 0, while a required row is NOT RUN. Either it is an INFRA result naming the shallow clone, or the script deepens the clone itself and then runs the row.
  - A test plants a shallow clone and must see no PASS on those rows.
- **Retroactive check:** Bob states which preflight runs that anyone counted, if any, came from a shallow clone. A forward-only or upgrade PASS from such a run is void. My FINAL on PREFLIGHT-78631a90 rested on `ci` read from the API, which runs on full checkouts, not on a local preflight print. I re-read it if Bob finds otherwise.

**2. `supabase/mailpit:v1.30.2` is not in `images.lock`.** On main, `siap.sh` already matches CI:
- it starts the stack with `-x …,mailpit`, so the CLI's own Mailpit never runs;
- it runs CI's separate sink, `axllent/mailpit:v1.31.3`, which **is** pinned in the lock (sha256:ed9b00c6…).

So the unpinned image comes from **another start path, the crawl's, which does not exclude Mailpit**. That is a divergence from CI, not just a missing lock line.
- **Ruling: not acceptable as a known limit** for any start path whose results are counted. The preferred fix is to make the crawl's start use the same exclusion and the same pinned sink as `siap.sh` and CI, so one Mailpit exists everywhere. Pinning `supabase/mailpit:v1.30.2` by digest is acceptable only if that start path really needs the CLI's Mailpit, and then the PR must say why.
- **Either way, C3 must catch it.** The post-start check compares every running stack container's image with the lock, and a container whose image is not in the lock is red. The PR shows a test where an unpinned container makes C3 fail.
- The ECR «Data limit exceeded» recovered by retry is consistent with C1 (backoff, and a registry refusal named as such). No change is needed there.

Neither item is new 4.1 scope. Both go into the scripts/dev PR, which I review on its own sha.

## Journeys workflow: the crawl job uses the one pinned Mailpit sink (2026-12-07 ~17:35Z)

**Read:** `claude/z-ux-journeys-mailpit` a9b7db0c6f2954e3266cdab8e75cf4a32b7b9210, one commit on main 735eb057. It changes one file, `.github/workflows/audit-journeys.yml` (+8 −7). That is a protected path, so the **merge is the owner's**.

**What it does** (this closes the second gap-2 item I ruled on at 20c5db1b: the crawl's stack start did not exclude the CLI's Mailpit):
- The crawl job's `supabase start` now excludes `mailpit`, as job B in the same file, `.github/actions/local-stack`, `restore-drill.yml`, `restore-rehearsal.yml`, ci and `scripts/dev/siap.sh` already do.
- Its own sink becomes the same one as ci's: container `mailpit`, ports SMTP 54325 and API 54324, both on loopback, image `axllent/mailpit:v1.31.3`. The old second sink (`pintar-mailpit`, ports 54335 and 54334) is gone, with every use of it: `git grep` finds no stale port or name on the branch. SMTP host and port, and the health check, move to match.
- So the unpinned `supabase/mailpit:v1.30.2` no longer starts in this job, and the one Mailpit everywhere is the lock's digest-pinned image's tag (`v1.31.3`).

**What I checked:**
- Nothing else changes: not `on:`, permissions, secrets, tokens, `uses:` references or any other job. The SMTP password is the synthetic constant that was already there.
- The workflow names the image by tag, as `ci.yml` does. The digest pin lives in `scripts/dev/images.lock` for the local stack. That is consistent and not a new gap.
- It omits `--enable-chaos`, which ci uses for its own send-failure test. The crawl does not test sends refused, and job B does the same. Not required.
- The two sink starts, in separate jobs on separate runners, cannot clash on the shared name and ports.

**Verdict: the diff is MET.**

**Not yet shown by a run.** No workflow run and no PR exists on this sha. A workflow change is proven only by running it, and results count only from the API. **Required before the owner merges:** one `audit-journeys` run dispatched on this exact sha (the workflow file at that ref), with job A's crawl green and the mail screens that need the sink («Lupa password», J2.18) still reaching it. I read that run from the API and then say so. If the head moves, I read the new delta.

## Mailpit branch journeys run 47881453625 (a9b7db0c), read 18:42Z
**Conclusion: `cancelled`** (job B cancelled 18:40:09Z during «Walk Gladys's path», which began 18:11:21Z, about 29 min in; job A success 18:14:31Z). A cancelled run is no evidence: **no word on the branch yet; a run to its conclusion on this exact sha is still required.** I do not know who or what cancelled it: the workflow's concurrency group is per ref with cancel-in-progress, and no newer journeys run was listed at 18:42Z.
**Correction to my 18:15Z message:** I called job B «stalled» from its start time alone. Bob read the step times and showed the walk normally takes about 32 min. My call was premature; I should have read the steps first.

## Mailpit branch: my word, 2026-12-07 19:37Z
Branch `claude/z-ux-journeys-mailpit` head a9b7db0c6f2954e3266cdab8e75cf4a32b7b9210 (unmoved at 19:36Z; diff against main is `.github/workflows/audit-journeys.yml` only, +8 −7). Journeys re-run 47894084834 on that exact sha concluded `success` per the API (updated 19:19:34Z): job A «every role's screens in the seeded world» success, including «Walk the identity emails (D1)»; job B «Gladys's path from an empty production-like database» success, including «Mailpit sink for PINTAR's own email» and «Point local Auth at the app port, close sign-up, allow the journey's emails». The earlier run 47881453625 was cancelled by job B's 60-minute timeout (install step 28 min, infrastructure), recorded as such, not as a result.
**My word: MET.** Diff reviewed earlier (cfc4d798), run success on this exact sha. It touches a protected path (`.github/workflows`), so it is **the owner's merge**; I do not merge it and no delegated route applies. A head move lapses this word.

## Mailpit PR #62 at ee4245c74d2f82d423248bee74338d75a9b86cb1, 2026-12-08 01:20Z
Bob updated the branch with main (`Merge branch 'main'`, parents a9b7db0c and 5d0e2fb1, the AR-D3 merge). Checked myself: the PR's diff against the new main is exactly `.github/workflows/audit-journeys.yml` (+8 −7), and that file's blob (7f4808e1) is identical to the blob at a9b7db0c, the one I reviewed and whose journeys run 47894084834 concluded `success`. **My word MET carries to ee4245c7.** Protected path, owner-authorised workflow change; Bob merges on green, merge commit, sha-pinned. A head move lapses it. (AR-D3 merge 5d0e2fb1: tree identical to the reviewed head 3d6ee77e, verified with git diff.)
